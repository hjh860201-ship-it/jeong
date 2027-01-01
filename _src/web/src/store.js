// recordings and sessions live in IndexedDB (same database as the first version, so old recordings stay), settings and progress in localStorage
import {dayKey} from './ui.js';
let dbp=null;const mem=new Map();export let noDB=false;
const open=()=>dbp||(dbp=new Promise((res,rej)=>{let r;try{r=indexedDB.open('toss',1)}catch(e){return rej(e)}
  r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains('kv'))r.result.createObjectStore('kv')};
  r.onsuccess=()=>{const d=r.result;d.onversionchange=()=>{d.close();dbp=null};d.onclose=()=>{dbp=null};res(d)};r.onerror=()=>rej(r.error);r.onblocked=()=>rej(new Error('blocked'))}).catch(e=>{dbp=null;throw e}));
const tx=async(m,f)=>{const d=await open();return new Promise((res,rej)=>{let t;try{t=d.transaction('kv',m)}catch(e){dbp=null;return rej(e)}const q=f(t.objectStore('kv'));t.oncomplete=()=>res(q&&q.result);t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error||new Error('abort'))})};
const safe=async(f,g)=>{if(noDB)return g();try{return await f()}catch(e){if(e&&/quota/i.test(e.name+e.message))throw e;try{return await f()}catch(e2){console.warn('db',e2);if(!dbp)noDB=true;return g()}}};
export const kv={
  get:k=>safe(()=>tx('readonly',s=>s.get(k)),()=>mem.get(k)),
  set:(k,v)=>safe(()=>tx('readwrite',s=>s.put(v,k)),()=>{mem.set(k,v)}),
  del:k=>safe(()=>tx('readwrite',s=>s.delete(k)),()=>{mem.delete(k)}),
  keys:()=>safe(()=>tx('readonly',s=>s.getAllKeys()),()=>[...mem.keys()]),
  range:p=>safe(()=>tx('readonly',s=>s.getAll(IDBKeyRange.bound(p,p+'\uffff'))),()=>[...mem].filter(x=>x[0].startsWith(p)).map(x=>x[1]))};
/* ---- state ---- */
const K='tz',DEF={v:1,set:{theme:'auto',goal:180,exam:'',dir:true,mode:'real',pmode:'prac',cnt:{1:1,2:2,3:2,4:1,5:1},src:{},size:0},done:{},days:{},notes:[],card:{},week:{}};
export const S=(()=>{let o={};try{o=JSON.parse(localStorage.getItem(K)||'{}')}catch(e){}const s={...structuredClone(DEF),...o};s.set={...DEF.set,...(o.set||{})};s.set.cnt={...DEF.set.cnt,...(s.set.cnt||{})};return s})();
export function save(){try{localStorage.setItem(K,JSON.stringify(S))}catch(e){console.warn('save',e)}}
export const replaceState=o=>{for(const k in S)delete S[k];Object.assign(S,structuredClone(DEF),o);save()};
export const today=(t)=>{const k=dayKey(t);return S.days[k]||(S.days[k]={a:{},nw:[],ok:{},c:0,nt:0,pl:0,sec:0})};
// one finished answer
export function mark(k,sec){const d=today(),x=S.done[k]||(S.done[k]={c:0});if(!x.c)d.nw.push(k);x.c++;x.t=Date.now();d.a[k]=(d.a[k]||0)+1;d.sec=Math.round((d.sec||0)+(sec||0));save()}
export function markScore(k,r){const x=S.done[k];if(!x)return;x.l=+r.toFixed(3);x.b=Math.max(x.b||0,x.l);save()}
/* ---- sessions ---- */
export const SESS=[];const KEEP=40;
export async function loadSessions(){
  SESS.length=0;const l=(await kv.range('s_'))||[];l.sort((a,b)=>b.id-a.id);SESS.push(...l);
  // recordings made with the first version
  if(!S.mig){try{const old=(await kv.get('sessions'))||[];for(const x of old){if(!x||!x.ns||!x.ns.length||SESS.some(y=>y.id===x.id))continue;
      const s={id:x.id,kind:'test',set:x.t,mode:'real',old:1,title:`모의고사 ${x.t+1}회`,items:[1,2,3,4,5,6,7,8,9,10,11].map(n=>({k:`t${x.t}.${n}`,...(x.ns.includes(n)?{rec:`rec_${x.id}_${n}`}:{})})),pos:11,end:1};
      for(const n of x.ns){const k=`t${x.t}.${n}`,d=S.done[k]||(S.done[k]={c:0});d.c++;d.t=Math.max(d.t||0,x.id)}SESS.push(s);await kv.set('s_'+s.id,s)}
    SESS.sort((a,b)=>b.id-a.id);S.mig=1;save()}catch(e){console.warn('mig',e)}}
  await newPhotos().catch(e=>console.warn('photos',e));
}
// the first 20 photos were replaced on 1 January 2027: answers about them keep their text and score, but are not compared with the new photos
const P2=/^(d2\.|t\d+\.[34]$)/;
export const oldPhotos=s=>{let n=0;for(const x of s.items||[])if(P2.test(x.k)&&!x.o&&(x.rec||x.gone||x.st||x.text!=null||x.p!=null)){x.o=1;n++}return n};
export const dropOld=D=>{for(const k in D)if(P2.test(k))delete D[k]};
async function newPhotos(){if(S.cv===2)return;for(const s of SESS)if(oldPhotos(s))await kv.set('s_'+s.id,s);dropOld(S.done);S.cv=2;save()}
const timers={};
export function saveS(s,now){clearTimeout(timers[s.id]);const w=()=>{delete timers[s.id];return kv.set('s_'+s.id,s).catch(e=>{console.warn(e)})};if(now)return w();timers[s.id]=setTimeout(w,250)}
export const flush=()=>{for(const id in timers){const s=SESS.find(x=>x.id==id);if(s)saveS(s,true)}};
export async function addS(s){SESS.unshift(s);await saveS(s,true);let n=0;for(const x of SESS){if(!x.items.some(i=>i.rec))continue;if(++n>KEEP)for(const i of x.items)if(i.rec){await kv.del(i.rec);delete i.rec;i.gone=1;saveS(x)}}}
export async function delS(id){const i=SESS.findIndex(x=>x.id===id);if(i<0)return;const s=SESS.splice(i,1)[0];clearTimeout(timers[id]);for(const x of s.items)if(x.rec)await kv.del(x.rec);await kv.del('s_'+id)}
export const getS=id=>SESS.find(x=>x.id===+id);
addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')flush()});addEventListener('pagehide',flush);
