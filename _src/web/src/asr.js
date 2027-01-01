// speech to text on the phone itself. The model is fetched once (only when asked) and stays in the browser.
import {FILES} from './content.js';
const CN='asr-model-1',base=new URL('asr/',document.baseURI).href;
let w=null,n=0,idle=0,lp=null;const wait=new Map();
export const asr={state:'unknown',got:0,tot:FILES.asr||0,err:''};
const tell=()=>document.dispatchEvent(new CustomEvent('asr'));
const set=(s,e='')=>{asr.state=s;asr.err=e;tell()};
export const asrCan=()=>!!(FILES.asr&&window.isSecureContext&&window.Worker&&window.caches&&window.DecompressionStream);
export async function asrCheck(){if(asr.state==='ready'||asr.state==='load')return asr.state;if(!asrCan()){set('no');return'no'}
  let ok=false;try{const c=await caches.open(CN),r=await c.match(new URL('manifest',base).href);if(r){const m=await r.json();ok=true;for(const f of m.files)for(const p of f.parts)if(!await c.match(new URL(p.n,base).href))ok=false}}catch(e){}
  set(ok?'saved':'none');return asr.state}
function boot(){if(w)return;w=new Worker(new URL('worker.js',base),{type:'module'});
  w.onmessage=e=>{const d=e.data;if(d.op==='prog'){asr.got=d.got;asr.tot=d.tot;tell()}else if(d.op==='init'){asr.got=asr.tot;tell()}
    else if(d.op==='warn')console.warn('asr',d.m);else{const q=wait.get(d.id);if(q){wait.delete(d.id);d.op==='fail'?q.rej(new Error(d.m)):q.res(d)}}};
  w.onerror=e=>{kill(e.message||'worker');set('fail',e.message||'이 휴대폰에서 글자 변환을 시작하지 못했어요')}}
function kill(m){if(w)w.terminate();w=null;lp=null;for(const q of wait.values())q.rej(new Error(m||'stopped'));wait.clear()}
const ask=(o,t)=>new Promise((res,rej)=>{const id=++n;wait.set(id,{res,rej});w.postMessage({...o,id,base},t||[])});
const rest=()=>{clearTimeout(idle);idle=setTimeout(()=>{if(!wait.size&&w){kill();if(asr.state==='ready')set('saved')}},240000)};
export function asrLoad(){if(lp)return lp;clearTimeout(idle);asr.got=0;set('load');boot();return lp=ask({op:'load'}).then(()=>{set('ready');rest();try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}},e=>{kill(e.message);set('fail',e.message);throw e})}
export async function asrRun(pcm){await asrLoad();clearTimeout(idle);const c=new Float32Array(pcm);try{return await ask({op:'run',pcm:c},[c.buffer])}finally{rest()}}
export async function asrDrop(){kill();await caches.delete(CN);set('none')}
