// Runs the page and the real api/ code against a pretend GitHub and AI Gateway. Needs Playwright: npm test
import {createRequire} from 'module';import http from 'http';import fs from 'fs';import path from 'path';import assert from 'assert';import {fileURLToPath} from 'url';
const {chromium}=createRequire(import.meta.url)('playwright'),root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../public');
const log=await import('../api/log.js'),voice=await import('../api/voice.js');
process.env.GITHUB_TOKEN='gh';
let data={weeks:{'2026-12-27':{plants:{2:'watered',20:'watered'},note:'¼ cup <b>x</b>'}}},sha='s0',puts=[],clash=false,ghStatus=0,aiStatus=0,signedOut=false,oidc='vt',asked=[];
let said='text',answer={plants:[],note:'',unclear:''};
globalThis.fetch=async(url,o={})=>{
  url=String(url);const j=(b,s=200)=>new Response(JSON.stringify(b),{status:s});
  if(url.startsWith('https://api.github.com/repos/tuckergordon/plants/contents/log.json')){
    assert.equal(o.headers.authorization,'Bearer gh');if(ghStatus)return j({},ghStatus);
    if(o.method!=='PUT'){const r=j({sha,content:Buffer.from(JSON.stringify(data)).toString('base64').replace(/(.{60})/g,'$1\n')});if(clash){clash=false;sha='other';data.weeks['2027-01-03']={plants:{1:'watered'},note:''}}return r}
    const d=JSON.parse(o.body);if(d.sha!==sha)return j({},409);assert.equal(d.branch,'data');
    data=JSON.parse(Buffer.from(d.content,'base64'));sha='s'+puts.push(d);return j({content:{sha}});
  }
  assert(url.startsWith('https://ai-gateway.vercel.sh/'),url);assert.equal(o.headers.authorization,'Bearer vt');
  if(aiStatus)return j({},aiStatus);
  const b=JSON.parse(o.body);
  if(url.endsWith('/v4/ai/transcription-model')){assert.equal(o.headers['ai-model-id'],'google/gemini-transcribe-1');asked.push(['audio',b.mediaType,Buffer.from(b.audio,'base64').length,b.providerOptions.google.customVocabulary]);return j({text:said})}
  assert(url.endsWith('/v1/chat/completions'),url);asked.push(['chat',b.messages]);return j({choices:[{message:{content:JSON.stringify(answer)}}]});
};
const srv=http.createServer(async(q,s)=>{
  const u=new URL(q.url,'http://localhost'),api={'/api/log':log,'/api/voice':voice}[u.pathname];
  if(api){
    if(signedOut){s.writeHead(302,{location:'https://vercel.com/sso-api'});return s.end()}
    const c=[];for await(const x of q)c.push(x);
    const r=await api[q.method](new Request(u,{method:q.method,headers:{...q.headers,...(oidc&&{'x-vercel-oidc-token':oidc})},...(q.method==='POST'&&{body:Buffer.concat(c)})}));
    s.writeHead(r.status,Object.fromEntries(r.headers));return s.end(await r.text());
  }
  const f=path.join(root,u.pathname==='/'?'index.html':u.pathname);if(!fs.existsSync(f)){s.writeHead(404);return s.end()}
  s.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.png':'image/png'}[path.extname(f)]});s.end(fs.readFileSync(f));
});
await new Promise(r=>srv.listen(0,r));const url='http://localhost:'+srv.address().port+'/';
const b=await chromium.launch({args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']});
try{
  const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,permissions:['microphone']}),p=await c.newPage();
  p.on('pageerror',e=>{console.error('page error',e);process.exitCode=1});p.on('console',m=>/Content Security|Refused/.test(m.text())&&(console.error(m.text()),process.exitCode=1));
  await c.route('https://fonts.*/**',r=>r.abort());
  await p.clock.install({time:new Date('2027-01-03T10:00:00')});await p.goto(url);
  const text=i=>p.textContent('#'+i),until=async(f,m)=>{for(let i=0;i<60;i++){if(await f())return;await p.waitForTimeout(50)}assert.fail(m+' | '+await text('save')+' | '+await text('rh')+' '+await text('rmsg'))},saved=()=>until(async()=>await text('save')==='All changes saved','not saved');
  const w=()=>data.weeks['2027-01-03'],later=ms=>p.clock.runFor(ms);
  await saved();assert.equal(await p.locator('.off').count(),6);assert.equal(await text('count'),'0 of 14 done');assert.match(await text('past'),/¼ cup <b>x<\/b>/);
  if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+'/v-top.png'});

  // Several edits become one commit; undo and skip stick; an earlier week is untouched
  await p.click('#p2 .hit');await p.click('#p5 .skip');await p.click('#p3 .hit');await p.click('#p3 .hit');await p.fill('#note','5 damp ¼');await later(1000);await later(5000);await saved();
  assert.equal(puts.length,1);assert.deepEqual(w(),{note:'5 damp ¼',plants:{5:'skipped',3:'',2:'watered'}});assert.equal(data.weeks['2026-12-27'].note,'¼ cup <b>x</b>');
  // Another device saves in between: both survive
  clash=true;await p.click('#p4 .hit');await later(5000);await saved();
  assert.equal(w().plants[1],'watered');assert.equal(w().plants[4],'watered');
  // Failures keep edits, explain themselves, and recover
  ghStatus=401;await p.click('#p6 .hit');await later(5000);await until(async()=>/token/.test(await text('save')),'token message');ghStatus=0;
  signedOut=true;await p.click('#p7 .hit');await later(5000);await until(async()=>/signed out/.test(await text('save')),'sign-in message');signedOut=false;
  await p.reload();await until(async()=>w().plants[7]==='watered','edits after reload');assert.equal(w().plants[6],'watered');

  // Edits waiting from before the renumbering are flipped once, and pages that old can't read or save
  await p.evaluate(()=>localStorage.setItem('plant-pending-v1',JSON.stringify({'2026-12-20':{plants:{20:'watered'}}})));
  await p.reload();await until(async()=>data.weeks['2026-12-20']?.plants[1]==='watered','old edits flipped');assert.equal(await p.evaluate(()=>localStorage.getItem('plant-pending-v1')),null);
  assert.equal((await log.GET(new Request(url))).status,409);assert.equal((await log.POST(new Request(url,{method:'POST',body:JSON.stringify({edits:{'2026-12-20':{plants:{20:'watered'}}}})}))).status,409);

  // Voice: record, review, fix one, save
  const talk=async()=>{await p.click('#mic');await until(async()=>/Stop/.test(await text('mic')),'recording');await p.waitForTimeout(1300);await p.click('#mic');await until(()=>p.isVisible('#review'),'review')};
  const before=puts.length;
  said='$9 done, um, 11, no sorry 14 has mushy stems so I skipped it, private chat, and that spiky one';
  answer={plants:[{n:9,action:'watered'},{n:14,action:'skipped'},{n:16,action:'watered'},{n:99,action:'watered'}],note:'14: mushy stems',unclear:'that spiky one'};
  await talk();assert.equal(puts.length,before,'saved before review');
  assert.equal(await p.locator('#rows .row').count(),3);assert.match(await text('unclear'),/spiky/);
  if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+'/v-review.png'});
  await p.selectOption('select[data-n="16"]','none');const old=w().note||'';await p.click('#keep');await later(50);await until(async()=>w().plants[9]==='watered','voice saved');
  assert.equal(w().plants[14],'skipped');assert.equal(w().plants[16],undefined);assert.equal(w().note,(old?old+'\n':'')+'14: mushy stems');
  assert(!JSON.stringify([data,puts.map(x=>Buffer.from(x.content,'base64')+x.message)]).includes('private chat'),'transcript leaked');
  const audio=asked.find(a=>a[0]==='audio'),sys=asked.find(a=>a[0]==='chat')[1][0].content;
  assert(/^audio\/(webm|mp4)$/.test(audio[1])&&audio[2]>500,String(audio));assert(audio[3].includes('Tall dracaena')&&audio[3].includes('Calathea'));assert.match(sys,/5, Tall dracaena, Living room, yellow, due/);assert.match(sys,/10, .*red, not due/);
  // Discard saves nothing; a failure keeps the recording for another try
  const n=puts.length;await talk();await p.click('#drop');await later(6000);assert.equal(puts.length,n);
  aiStatus=429;await talk();assert.match(await text('rmsg'),/busy.*still here/s);aiStatus=0;await p.click('#again');await until(()=>p.isVisible('#rows .row'),'retry');await p.click('#drop');
  for(const[s,m]of[[402,/free voice credit/],[403,/turned this down/],[500,/Couldn’t reach/]]){aiStatus=s;await talk();assert.match(await text('rmsg'),m);await p.click('#drop')}aiStatus=0;
  oidc='';await talk();assert.match(await text('rmsg'),/turned this down/);await p.click('#drop');oidc='vt';

  // The API refuses bad input and other sites
  const post=(b,h={})=>log.POST(new Request(url+'?v=2',{method:'POST',headers:h,body:b}));
  for(const x of['{}','no',{edits:{'2027-01-03':{plants:{1:'<x>'}}}},{edits:{__proto__x:{}}}])assert.equal((await post(typeof x==='string'?x:JSON.stringify(x))).status,400);
  assert.equal((await post('{}',{'sec-fetch-site':'cross-site'})).status,403);

  const want={'Jan 3':'greenyellow','Jan 10':'green','Jan 17':'greenyellowred','Jan 24':'green','Jan 31':'greenyellow','Apr 4':'greenyellow','Apr 11':'greenyellowred','Oct 3':'green','Oct 10':'greenyellow','Oct 17':'green','Oct 24':'greenyellowred'};
  for(let i=0;i<43;i++){const d=(await text('day')).replace('Sunday, ','');if(want[d]){assert.equal(await text('what'),want[d],d);delete want[d]}await p.click('#next')}
  assert.deepEqual(want,{});assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),390);
  if(!process.exitCode)console.log('All passed');
}catch(e){console.error(e);process.exitCode=1}
await b.close();srv.close();
