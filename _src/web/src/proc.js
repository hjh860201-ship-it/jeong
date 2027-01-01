// after an answer: measure the pauses, turn it into text, score it. One at a time, in the background.
import {kv,saveS,SESS,markScore} from './store.js';
import {item,gq} from './content.js';
import {decode,peaks} from './media.js';
import {asr,asrRun} from './asr.js';
import {score,timing,asks,canon,words} from './grade.js';
import {vad} from '../asr/vad.js';
const Q=[];let on=false,cur=null;
const emit=(s,i)=>document.dispatchEvent(new CustomEvent('item',{detail:{id:s.id,i}}));
export const textOn=()=>asr.state==='ready'||asr.state==='saved'||asr.state==='load';
export const pending=s=>s.items.filter((x,i)=>x.rec&&!x.err&&(!x.st||(textOn()&&x.text==null))).length;
export const working=(s,i)=>!!cur&&cur.s===s&&cur.i===i;
export function add(s,i,front){if(Q.some(q=>q.s===s&&q.i===i))return;front?Q.unshift({s,i}):Q.push({s,i});pump()}
export function catchUp(s){s.items.forEach((x,i)=>{if(x.rec&&(!x.st||(textOn()&&x.text==null)))add(s,i)})}
async function pump(){if(on)return;on=true;try{while(Q.length){cur=Q.shift();const{s,i}=cur;try{await one(s,i)}catch(e){console.warn('proc',e);s.items[i].err=String(e&&e.message||e).slice(0,80);saveS(s)}cur=null;emit(s,i)}}finally{on=false;cur=null}}
export function quickOK(it,x){const t=x.text||'',n=words(t).length,A=asks(it.q),H=canon(t).map(y=>y.t).join(' '),hit=A.length?A[0].re.test(H):n>3,f=x.st?x.st.first:9;return n>=4&&f<=2.5&&hit?2:n>=3&&f<=4?1:0}
export function grade(s,i){const x=s.items[i],it=item(x.k);if(!it||x.text==null||!x.st)return null;const g=score(gq(it),x.text,x.st);
  if(s.kind==='quick'){x.qk=quickOK(it,x);return g}
  x.p=+g.p.toFixed(2);x.max=g.max;markScore(x.k,g.p/g.max);if(it.ph&&x.k[0]==='t')markScore('d2.'+it.ph,g.p/g.max);return g}
async function one(s,i){const x=s.items[i];if(!x||!x.rec)return;delete x.err;const b=await kv.get(x.rec);if(!b){x.err='녹음 파일이 없어요';delete x.rec;x.gone=1;saveS(s);return}
  const pcm=await decode(b);
  if(!x.st){const v=vad(pcm);x.seg=v.seg.map(a=>[+a[0].toFixed(2),+a[1].toFixed(2)]);x.st=timing(v.seg,pcm.length/16000);x.pk=peaks(pcm);x.lv=Math.round(v.peak);saveS(s);emit(s,i)}
  if(!x.seg.length){x.text='';x.ch=[];grade(s,i);saveS(s);return}
  if(textOn()&&x.text==null){let r;try{r=await asrRun(pcm)}catch(e){if(asr.state==='fail'||asr.state==='none')return;throw e}
    x.ch=r.r.map(c=>[+c.a.toFixed(1),+c.b.toFixed(1),c.t.trim()]);x.text=x.ch.map(c=>c[2]).join(' ').replace(/\s+/g,' ').trim();x.ms=r.ms}
  if(x.text!=null)grade(s,i);saveS(s)}
// typed correction by the user
export function retext(s,i,t){const x=s.items[i];x.text=t.trim();x.ch=null;x.ed=1;grade(s,i);saveS(s);emit(s,i)}
