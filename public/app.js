// The watering page. Plants and schedule are in plants.js.
import {PLANTS,NAMES,due} from './plants.js';
import {ART} from './art.js';
const $=i=>document.getElementById(i);
const key=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const day=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)};
const add=(k,n)=>{const d=day(k);d.setDate(d.getDate()+n);return key(d)};
const thisSunday=()=>{const d=new Date(),w=d.getDay();d.setDate(d.getDate()+(w<4?-w:7-w));return key(d)}; // Mon-Wed: catch up on last Sunday; Thu on: next one
const long=k=>day(k).toLocaleDateString('en-US',{month:'long',day:'numeric'}),short=k=>day(k).toLocaleDateString('en-US',{month:'short',day:'numeric'});
// ---- State: saved weeks, overlaid with edits not saved yet. api/log.js keeps them in the repo.
const LS='plant-pending-v2',LOG='/api/log?v=2'; // v2: plants were renumbered from 20-1 to 1-20
let cur=thisSunday(),server={},pend={},loaded=false,busy=false,timer=0,problem='';
const obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};
// Keep only what the page understands, whatever the file holds
const clean=w=>{const o={};for(const[k,v]of Object.entries(obj(w))){if(!/^\d{4}-\d\d-\d\d$/.test(k))continue;
  const p={};for(const[n,x]of Object.entries(obj(obj(v).plants)))if(['watered','skipped',''].includes(x))p[n]=x;
  o[k]={plants:p};if(typeof obj(v).note==='string')o[k].note=v.note}return o};
try{
  pend=clean(JSON.parse(localStorage.getItem(LS)));
  const v1=clean(JSON.parse(localStorage.getItem('plant-pending-v1'))); // edits left from before the renumbering
  for(const k in v1)pend[k]={...v1[k],plants:Object.fromEntries(Object.entries(v1[k].plants).map(([n,x])=>[21-n,x])),...pend[k]};
  localStorage.setItem(LS,JSON.stringify(pend));localStorage.removeItem('plant-pending-v1');
}catch{}
const stash=()=>{try{localStorage.setItem(LS,JSON.stringify(pend))}catch{}};
const week=k=>{const s=server[k]||{},p=pend[k]||{};return{plants:{...s.plants,...p.plants},note:p.note??s.note??''}};
const say=t=>{if($('save').textContent!==t)$('save').textContent=t};
const merge=(a,b)=>({...a,...b,plants:{...a?.plants,...b?.plants}});
function edit(k,patch){pend[k]=merge(pend[k],patch);stash();soon(4000)}
function soon(ms){clearTimeout(timer);timer=setTimeout(save,ms);status()}
async function api(url,o={}){ // a redirect means Vercel wants a new sign-in
  const r=await fetch(url,{cache:'no-store',redirect:'manual',...o});
  if(r.type==='opaqueredirect'||r.status===401)throw Error('signin');
  const j=await r.json().catch(()=>({}));
  if(!r.ok)throw Error(j.error||'failed');
  return j;
}
const explain=e=>e.message==='signin'?'You’ve been signed out. Reload the page to sign in. Your taps are kept on this device.':e.message==='github-token'?'GitHub rejected the server’s token. It may have expired: replace GITHUB_TOKEN in Vercel. Your taps are kept on this device.':'';
async function load(){
  if(busy)return;busy=true;status();
  try{server=clean((await api(LOG)).weeks);loaded=true;problem=''}catch(e){problem=explain(e)||'Can’t reach your saved check-offs. Your taps are kept on this device.'}
  busy=false;draw();status();if(Object.keys(pend).length&&!problem)soon(0);
}
async function save(){ // everything waiting, in one commit
  clearTimeout(timer);timer=0;
  if(!Object.keys(pend).length)return status();
  if(busy)return soon(1000);
  busy=true;status();let wait=0;
  try{
    const sent=structuredClone(pend);
    server=clean((await api(LOG,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({edits:sent}),keepalive:document.hidden})).weeks);
    loaded=true;problem='';
    for(const k in sent){ // keep only edits made while this was saving
      const p=pend[k],left={plants:{}};
      if(p.note!==undefined&&p.note!==sent[k].note)left.note=p.note;
      for(const n in p.plants)if(p.plants[n]!==sent[k].plants[n])left.plants[n]=p.plants[n];
      if(Object.keys(left).length>1||Object.keys(left.plants).length)pend[k]=left;else delete pend[k];
    }
    stash();if(Object.keys(pend).length)wait=2000;
  }catch(e){problem=explain(e);if(!problem){problem='Not saved yet. Trying again…';wait=15000}}
  busy=false;draw();status();if(wait)soon(wait);
}
function status(){say(problem||(!loaded?'Loading your check-offs…':Object.keys(pend).length?'Saving…':'All changes saved'))}
// ---- Drawing: cards are built once and patched
const cards={};
let html='',room='';
for(const p of PLANTS){
  if(p.room!==room){html+=(room?'</div></section>':'')+`<section><h2>${p.room}</h2><div class="g">`;room=p.room}
  html+=`<div class="c" id="p${p.n}"><button class="hit" data-n="${p.n}"><span class="art a${p.c}"><svg viewBox="0 0 120 121" aria-hidden="true">${ART[p.n]}</svg><span class="num">${p.n}</span><span class="tick"><svg viewBox="0 0 20 20"><path d="M3 10.5l5 5L17 5" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg></span></span><span class="t"><b>${p.name}</b><span class="do">${p.cup?p.cup+', no more (no hole)':p.how||'Soak, then empty the saucer'}</span>${p.tip?`<span>${p.tip}</span>`:''}<span class="last"></span></span></button><button class="skip" data-s="${p.n}">Still damp, skip</button></div>`;
}
$('list').innerHTML=html+'</div></section>';
for(const p of PLANTS)cards[p.n]=$('p'+p.n);
function draw(){
  const w=week(cur),d=due(cur),list=PLANTS.filter(p=>d.includes(p.c)),weeks=[...new Set([...Object.keys(server),...Object.keys(pend)])].sort().reverse();
  $('day').textContent=`${thisSunday()===cur?'Sunday, ':''}${short(cur)}`;
  $('what').innerHTML=[...d].map(c=>`<span style="white-space:nowrap;margin-right:14px"><i class="dot ${c}"></i>${NAMES[c]}</span>`).join('');
  const done=list.filter(p=>w.plants[p.n]).length;
  $('fill').style.width=done/list.length*100+'%';
  $('count').textContent=done===list.length?`All ${done} done. Next up: ${short(add(cur,7))}, ${[...due(add(cur,7))].map(c=>NAMES[c]).join(' + ')}`:`${done} of ${list.length} done`;
  for(const p of PLANTS){
    const s=w.plants[p.n]||'',on=d.includes(p.c),el=cards[p.n];
    el.className='c '+(s||(on?'':'off'));
    const hit=el.querySelector('.hit');hit.setAttribute('aria-pressed',s==='watered');
    hit.setAttribute('aria-label',`${p.n}, ${p.name}. ${s==='watered'?'Watered':s==='skipped'?'Skipped':on?'Due':'Not due'}. ${el.querySelector('.do').textContent}`);
    const sk=el.querySelector('.skip');sk.hidden=!on||s==='watered';sk.textContent=s==='skipped'?'Skipped (undo)':'Still damp, skip';sk.setAttribute('aria-pressed',s==='skipped');
    const last=weeks.find(k=>k<cur&&week(k).plants[p.n]==='watered');
    el.querySelector('.last').textContent=last?'Last watered '+short(last):'';
  }
  if(document.activeElement!==$('note')||$('note').dataset.k!==cur){if($('note').value!==w.note)$('note').value=w.note;$('note').dataset.k=cur}
  $('now').hidden=cur===thisSunday();
  const old=weeks.filter(k=>k!==cur&&(week(k).note||Object.values(week(k).plants).some(Boolean)));
  $('pastbox').hidden=!old.length;
  $('past').replaceChildren(...old.map(k=>{
    const v=week(k),a=document.createElement('article'),h=document.createElement('h3');h.textContent=long(k)+', '+k.slice(0,4);a.append(h);
    for(const[s,l]of[['watered','Watered'],['skipped','Skipped']]){const ns=PLANTS.filter(p=>v.plants[p.n]===s).map(p=>p.n);if(ns.length){const e=document.createElement('p');e.textContent=`${l}: ${ns.join(', ')}`;a.append(e)}}
    if(v.note){const e=document.createElement('p');e.textContent=v.note;a.append(e)}
    return a}));
}
// ---- Events
$('list').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  const n=b.dataset.n||b.dataset.s,to=b.dataset.n?'watered':'skipped';
  edit(cur,{plants:{[n]:week(cur).plants[n]===to?'':to}});draw();
});
let typing;
const saveNote=()=>{clearTimeout(typing);typing=0;const k=$('note').dataset.k;if($('note').value!==week(k).note)edit(k,{note:$('note').value})};
$('note').addEventListener('input',()=>{clearTimeout(typing);typing=setTimeout(saveNote,700)});
$('note').addEventListener('blur',saveNote);
addEventListener('pagehide',()=>{saveNote();save()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){saveNote();save()}else load()});
const go=k=>{saveNote();cur=k;draw()};
$('prev').onclick=()=>go(add(cur,-7));$('next').onclick=()=>go(add(cur,7));$('now').onclick=()=>go(thisSunday());
// ---- Voice: record, let api/voice.js work out what was meant, review, save
let rec=null,clip=null,week0,tick=0,lock=null,result=null;
const MAX=240; // seconds; keeps a clip under Vercel's upload limit
const append=(a,b)=>a&&b?a.replace(/\s+$/,'')+'\n'+b:a||b;
function micLabel(t,on,off){$('mic').textContent=t;$('mic').className=on?'rec':'';$('mic').disabled=!!off}
async function record(){
  micLabel('Starting…',0,1);let stream;
  try{stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}})}
  catch(e){micLabel('Talk');return show('No microphone',e?.name==='NotAllowedError'?'Allow the microphone for this site in your browser’s settings, then try again.':'This browser can’t record here. You can still type notes.')}
  const type=['audio/webm;codecs=opus','audio/mp4','audio/ogg;codecs=opus'].find(t=>MediaRecorder.isTypeSupported(t));
  const parts=[];week0=cur;
  rec=new MediaRecorder(stream,{...(type&&{mimeType:type}),audioBitsPerSecond:32000});
  rec.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};
  rec.onstop=()=>{clearInterval(tick);stream.getTracks().forEach(t=>t.stop());lock?.release?.().catch(()=>{});lock=null;clip=new Blob(parts,{type:rec.mimeType||type||'audio/mp4'});rec=null;understand()};
  stream.getAudioTracks()[0].onended=stop; // a call or a locked screen can take the mic away
  rec.start(1000);const t0=Date.now(),show=()=>{const s=Math.floor((Date.now()-t0)/1000);micLabel(`Stop  ${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`,1);if(s>=MAX)stop()};
  show();tick=setInterval(show,500);
  try{lock=await navigator.wakeLock?.request('screen')}catch{}
}
function stop(){if(rec?.state!=='inactive')rec?.stop()}
async function understand(){
  if(!clip?.size){micLabel('Talk');return show('Nothing recorded','Try again, and wait for the timer before you talk.')}
  micLabel('Working it out…',0,1);
  try{
    if(clip.size>4.2e6)throw Error('too-long');
    result=await api('/api/voice?week='+week0,{method:'POST',headers:{'content-type':clip.type.split(';')[0]},body:clip});
    clip=null;review();
  }catch(e){show('That didn’t work',explain(e)||({'too-long':'That recording was too long to send. Try shorter ones.','gateway':'Vercel’s AI Gateway turned this down. Check that it’s set up under AI Gateway in Vercel.','credit':'This month’s free voice credit is used up. You can still tap plants and type notes.','busy':'The voice service is busy. Wait a minute and try again.'}[e.message]||'Couldn’t reach the voice service.')+(e.message==='too-long'?'':' Your recording is still here.'),e.message!=='too-long')}
  micLabel('Talk');
}
function show(title,msg,retry){$('rh').textContent=title;$('rmsg').textContent=msg;$('rmsg').hidden=false;$('got').hidden=true;$('keep').hidden=true;$('again').hidden=!retry;$('drop').textContent=retry?'Discard':'Close';if(!$('review').open)$('review').showModal()}
function review(){
  const r=result;
  if(!r.plants.length&&!r.note&&!r.unclear){return show('Didn’t catch anything',r.transcript?`I heard “${r.transcript}”, with nothing to log.`:'I didn’t hear any words.')}
  $('rh').textContent=week0===cur?'Is this right?':`Is this right for ${long(week0)}?`;$('rmsg').hidden=true;$('got').hidden=false;$('keep').hidden=false;$('again').hidden=true;$('drop').textContent='Discard';
  $('unclear').hidden=!r.unclear;$('unclear').textContent='Not sure about: '+r.unclear;
  $('rows').replaceChildren(...r.plants.map(x=>{
    const d=document.createElement('div'),b=document.createElement('b'),s=document.createElement('select'),name=PLANTS.find(p=>p.n===x.n).name;
    d.className='row';b.textContent=`${x.n}  ${name}`;s.dataset.n=x.n;s.setAttribute('aria-label',name);
    for(const[v,l]of[['watered','Watered'],['skipped','Skipped'],['none','Leave as is']])s.add(new Option(l,v,false,v===x.action));
    d.append(b,s);return d}));
  $('rnote').value=r.note;$('heard').textContent=r.transcript;
  if(!$('review').open)$('review').showModal();
}
$('mic').onclick=()=>rec?stop():record();
$('again').onclick=()=>{$('review').close();understand()};
$('drop').onclick=()=>$('review').close();
$('review').addEventListener('close',()=>{result=null});
$('keep').onclick=()=>{
  saveNote();const plants={},w=week(week0);
  for(const s of $('rows').querySelectorAll('select'))if(s.value!=='none')plants[s.dataset.n]=s.value;
  edit(week0,{plants,note:append(w.note,$('rnote').value.trim())});
  $('review').close();draw();soon(0);
};
draw();load();
