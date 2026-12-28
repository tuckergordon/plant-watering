// Runs the page against a pretend GitHub. Needs Playwright: node test/page.test.js
const {chromium}=require('playwright'),assert=require('assert'),path=require('path');
(async()=>{
  const b=await chromium.launch(),url='file://'+path.resolve(__dirname,'../index.html');
  let log={weeks:{'2026-12-27':{plants:{19:'watered',1:'watered'},note:'¼ cup <b>x</b>'}}},sha='s0',puts=[],clash=false;
  const open=async(token,opts={})=>{
    const c=await b.newContext({viewport:{width:390,height:900},...opts}),p=await c.newPage();
    p.on('pageerror',e=>{throw e});
    await c.route('https://fonts.*/**',r=>r.abort());
    await c.route('https://api.github.com/**',async r=>{
      const q=r.request(),a=q.headers().authorization,h={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'};
      const send=(status,json)=>r.fulfill({status,headers:h,json});
      if(q.method()==='OPTIONS')return r.fulfill({status:204,headers:h});
      if(a&&a!=='Bearer good')return send(401,{});
      if(q.method()==='GET')return send(200,{sha,content:Buffer.from(JSON.stringify(log)).toString('base64').replace(/(.{60})/g,'$1\n')});
      const d=q.postDataJSON();if(clash){clash=false;sha='other';log.weeks['2027-01-03']={plants:{20:'watered'},note:''}}
      if(!a)return send(401,{});if(d.sha!==sha)return send(409,{});
      assert.equal(d.branch,'data');log=JSON.parse(Buffer.from(d.content,'base64'));sha='s'+puts.push(d);send(200,{content:{sha}});
    });
    await p.clock.install({time:new Date('2027-01-03T10:00:00')});
    await p.goto(url);await p.waitForTimeout(150);
    if(token){await p.click('summary');await p.fill('#token',token);await p.click('#form button');await p.waitForTimeout(150)}
    return p;
  };
  const text=(p,i)=>p.textContent('#'+i),later=async(p,ms)=>{await p.clock.runFor(ms);await p.waitForTimeout(200);await p.clock.runFor(10);await p.waitForTimeout(100)};

  // No token: saved weeks show, taps stay on the device and survive a reload
  let p=await open();
  assert.match(await text(p,'save'),/isn’t connected/);
  assert.equal(await p.locator('.off').count(),6);assert.equal(await text(p,'count'),'0 of 14 done');
  assert.match(await text(p,'past'),/¼ cup <b>x<\/b>/);
  await p.click('#p19 .hit');await later(p,5000);assert.equal(puts.length,0);
  await p.reload();await p.waitForTimeout(150);assert.equal(await text(p,'count'),'1 of 14 done');
  // Bad token, then a good one uploads what was waiting
  await p.click('summary');await p.fill('#token','bad');await p.click('#form button');await p.waitForTimeout(150);
  assert.match(await text(p,'err'),/didn’t accept/);
  await p.fill('#token','good');await p.click('#form button');await p.waitForTimeout(150);await later(p,10);
  assert.equal(log.weeks['2027-01-03'].plants[19],'watered');assert.equal(await text(p,'save'),'All changes saved');
  // Several edits become one commit; undo and skip stick; an earlier week is untouched
  await p.click('#p16 .skip');await p.click('#p18 .hit');await p.click('#p18 .hit');await p.click('#p11 .hit');await p.fill('#note','16 damp ¼');await later(p,1000);await later(p,5000);
  assert.equal(puts.length,2);
  assert.deepEqual(log.weeks['2027-01-03'],{note:'16 damp ¼',plants:{11:'watered',16:'skipped',18:'',19:'watered'}});
  assert.equal(log.weeks['2026-12-27'].note,'¼ cup <b>x</b>');
  // Another device saves first: both edits survive
  clash=true;log.weeks['2027-01-03']={plants:{},note:''};await p.click('#p17 .hit');await later(p,5000);
  assert.equal(log.weeks['2027-01-03'].plants[20],'watered');assert.equal(log.weeks['2027-01-03'].plants[17],'watered');
  assert.equal(await text(p,'save'),'All changes saved');

  // Schedule
  const want={'Jan 3':'greenyellow','Jan 10':'green','Jan 17':'greenyellowred','Jan 24':'green','Jan 31':'greenyellow','Apr 4':'greenyellow','Apr 11':'greenyellowred','Oct 3':'green','Oct 10':'greenyellow','Oct 17':'green','Oct 24':'greenyellowred'};
  for(let i=0;i<43;i++){const d=(await text(p,'day')).replace('Sunday, ','');if(want[d]){assert.equal(await text(p,'what'),want[d],d);delete want[d]}await p.click('#next')}
  assert.deepEqual(want,{});
  if(process.env.SHOT){await p.click('#now');await p.click('summary');await p.screenshot({path:process.env.SHOT+'/top.png'});const q=await open();await q.click('summary');await q.locator('#setup').scrollIntoViewIfNeeded();await q.evaluate(()=>scrollTo(0,1e6));await q.screenshot({path:process.env.SHOT+'/setup.png'});
    const i=await b.newPage({viewport:{width:180,height:180}});await i.setContent('<body style="margin:0;background:#c5e8c4"><svg style="position:absolute;inset:0" width="180" height="180" viewBox="4 12 112 112"></svg>');
    await i.evaluate(h=>document.querySelector('svg').innerHTML=h,await q.innerHTML('#p17 .art>svg'));await i.screenshot({path:process.env.SHOT+'/icon.png'})}
  await b.close();console.log('All passed');
})().catch(e=>{console.error(e);process.exit(1)});
