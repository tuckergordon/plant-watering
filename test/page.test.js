const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();
const mock=`(()=>{const store={'2026-12-27':{plants:{19:'watered',17:'watered',13:'watered',1:'watered'},note:'seed <b>x</b>'}};let cb;window.__s=store;const fire=()=>cb&&cb({docs:Object.entries(store).map(([id,d])=>({id,exists:true,data:()=>JSON.parse(JSON.stringify(d))})),metadata:{fromCache:false}});
const db={collection:()=>({onSnapshot:f=>{cb=f;setTimeout(fire,50);return()=>{}}}),doc:p=>{const k=p.split('/')[1];return{get:async()=>({exists:k in store}),set:async d=>{store[k]=JSON.parse(JSON.stringify(d));fire()},update:async d=>{if(!(k in store))throw{code:'invalid_argument'};store[k]={...store[k],...d,plants:{...store[k].plants,...d.plants}};fire()}}}};
window.claude={use:async n=>n==='db'?db:null}})()`;
for(const [name,w,scheme] of [['phone',390,'light'],['pane',720,'dark']]){
 const p=await b.newPage({viewport:{width:w,height:900},colorScheme:scheme});p.on('pageerror',e=>console.log('ERR',e.message));
 await p.clock.install({time:new Date('2027-01-03T10:00:00')});await p.addInitScript(mock);await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.clock.runFor(500);
 const st=()=>p.evaluate(()=>({day:day.textContent,count:count.textContent,off:document.querySelectorAll('.off').length,save:save.textContent,sw:document.documentElement.scrollWidth}));
 console.log(name,await st());
 if(name==='phone'){
  const seq=[];for(let i=0;i<4;i++){seq.push(await p.evaluate(()=>[day.textContent,what.textContent]));await p.click('#next')}
  for(let i=0;i<9;i++)await p.click('#next');for(let i=0;i<3;i++){seq.push(await p.evaluate(()=>[day.textContent,what.textContent]));await p.click('#next')}
  for(let i=0;i<23;i++)await p.click('#next');for(let i=0;i<4;i++){seq.push(await p.evaluate(()=>[day.textContent,what.textContent]));await p.click('#next')}
  console.log(JSON.stringify(seq));await p.click('#now');
  await p.click('#p19 .hit');await p.click('#p16 .skip');await p.click('#p11 .hit');await p.click('#p18 .hit');await p.click('#p18 .hit');
  await p.fill('#note','16 damp');await p.clock.runFor(1500);
  console.log(await st(),JSON.stringify(await p.evaluate(()=>__s['2027-01-03'])),await p.evaluate(()=>[past.textContent,localStorage['plant-pending-v1']]));
 }}
await b.close()})()
