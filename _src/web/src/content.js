// every question in the app is addressed by a key: t0.5 (test 1, Q5) · d1.3 (passage) · d2.7 (photo 7) · d3.4.6 · d4.2.9 · d5.11
import DATA from 'app-data';
import {plain} from './ui.js';
import {topicWords} from './grade.js';
export const {T,PH,D,ST,SYS,AU,FILES,VER}=DATA;
export const PART=[0,1,1,2,2,3,3,3,4,4,4,5],PREP=[0,45,45,45,45,3,3,3,3,3,3,45],RESP=[0,45,45,30,30,15,15,30,15,15,30,60],MAX=[0,3,3,3,3,3,3,3,3,3,3,5];
export const QS={1:[1,2],2:[3,4],3:[5,6,7],4:[8,9,10],5:[11]};
export const PN=ST.parts.map(p=>p.name);PN.unshift('');
const ROUND=n=>`모의고사 ${n+1}회`;
const ph=i=>({ph:i,ks:PH[i-1].k,np:!!PH[i-1].np,ko:PH[i-1].p,a:PH[i-1].s.map(x=>x[1]).join(' '),s:PH[i-1].s,w:PH[i-1].w,au:`ph${i}m`});
// photos 1-40 belong to the mock tests, the rest are for practising Part 2 on its own
export const P2N=40;
// Part 5 questions in the order of their types, so that the numbers on the screen run on
const TYO=[...new Set(D.p5.map(d=>d.ty))],P5O=D.p5.map((d,i)=>i).sort((a,b)=>TYO.indexOf(D.p5[a].ty)-TYO.indexOf(D.p5[b].ty)||a-b);
const memo={};
export function item(k){if(memo[k]===undefined){const x=make(k)||null;if(x&&x.ko)x.ko=x.ko.replace(/ · /g,', ');memo[k]=x}return memo[k]}
function make(k){
  const [h,x,y]=k.split('.'),i=+h.slice(1);
  if(h[0]==='t'){const t=T[i],n=+x,b={k,n,part:PART[n],g:`t${i}.p${PART[n]}`,src:ROUND(i),t:i};if(!t)return null;
    if(n<3)return{...b,r:t.r[n-1],read:plain(t.r[n-1]),ko:'지문 '+n,au:k+'m',a:plain(t.r[n-1])};
    if(n<5)return{...b,...ph(t.ph[n-3])};
    if(n<8)return{...b,ko:t.p3.ko,intro:t.p3.intro,ai:`t${i}.i3`,q:t.p3.q[n-5],aq:k,a:t.p3.a[n-5],au:k+'m',u:t.p3.u[n-5]};
    if(n<11)return{...b,ko:t.p4.ko,tb:t.p4,call:t.p4.call,ac:`t${i}.c`,q:t.p4.q[n-8],aq:k,a:t.p4.a[n-8],f:t.p4.f[n-8],au:k+'m'};
    return{...b,ko:t.p5.ko,ty:t.p5.ty,q:t.p5.q,aq:k,a:t.p5.a,u:t.p5.u,st:t.p5.st,au:k+'m'}}
  const p=+h[1],j=+x;
  if(p===1){const d=D.p1[j];return d&&{k,n:1,part:1,g:k,src:'새 지문',ko:d.ko,r:d.r,read:plain(d.r),a:plain(d.r),au:k+'m'}}
  if(p===2)return PH[j-1]&&{k,n:3,part:2,g:k,src:`사진 ${j>P2N?j-P2N:j}`,...ph(j)};
  if(p===3){const d=D.p3[j],n=+y;return d&&{k,n,part:3,g:`d3.${j}`,src:`새 질문 ${j+1}세트`,ko:d.ko,intro:`Imagine that a marketing firm is doing research in your area. You have agreed to participate in a telephone interview about ${d.en}.`,q:d.q[n-5],aq:k,a:d.a[n-5],au:k+'m',u:d.u[n-5]}}
  if(p===4){const d=D.p4[j],n=+y;return d&&{k,n,part:4,g:`d4.${j}`,src:`새 표 ${j+1}`,ko:d.ko,tb:d,call:d.call,ac:`d4.${j}.c`,q:d.q[n-8],aq:k,a:d.a[n-8],f:d.f[n-8],au:k+'m'}}
  const d=D.p5[j];return d&&{k,n:11,part:5,g:k,src:`새 질문 ${P5O.indexOf(j)+1}`,ko:d.ko,ty:d.ty,q:d.q,aq:k,a:d.a,au:k+'m',u:d.u,st:d.st,memo:d.memo};
}
// what the scorer needs
export const gq=it=>({n:it.n,read:it.read,k:it.ks,np:it.np,q:it.q,f:it.f,rw:it.part===3||it.part===5?(it.rw=it.rw||topicWords(it.q,it.part===3?it.intro:'',it.a)):null});
// question groups of a part: [{g,keys,ko}]
const K=s=>s.replace(/ · /g,', ');
export const groups=(p,from='new')=>{
  if(from==='test')return T.flatMap((t,i)=>p===1||p===2?QS[p].map(n=>({g:`t${i}.${n}`,keys:[`t${i}.${n}`],ko:item(`t${i}.${n}`).ko,l:`${i+1}회 ${n}번`})):[{g:`t${i}.p${p}`,keys:QS[p].map(n=>`t${i}.${n}`),ko:item(`t${i}.${QS[p][0]}`).ko,l:`${i+1}회`}]);
  if(p===1)return D.p1.map((d,i)=>({g:`d1.${i}`,keys:[`d1.${i}`],ko:K(d.ko)}));
  if(p===2)return PH.slice(P2N).map((d,i)=>({g:`d2.${i+1+P2N}`,keys:[`d2.${i+1+P2N}`],ko:K(d.p)}));
  if(p===3)return D.p3.map((d,i)=>({g:`d3.${i}`,keys:[5,6,7].map(n=>`d3.${i}.${n}`),ko:K(d.ko)}));
  if(p===4)return D.p4.map((d,i)=>({g:`d4.${i}`,keys:[8,9,10].map(n=>`d4.${i}.${n}`),ko:K(d.ko)}));
  return P5O.map(i=>({g:`d5.${i}`,keys:[`d5.${i}`],ko:K(D.p5[i].ko),ty:D.p5[i].ty}));
};
export const UNIT={1:'지문',2:'사진',3:'세트',4:'표',5:'질문'};
// rough running time of a list of keys, in seconds
export const secs=(keys,real=true)=>{let s=0,g='';for(const k of keys){const it=item(k);if(it.g!==g){g=it.g;if(it.part===3)s+=14;if(it.part===4)s+=58}s+=PREP[it.n]+RESP[it.n]+(it.n>4?7:3)+(it.n===10?8:0)}return s};
export const photo=i=>FILES.ph[i-1],thumb=i=>FILES.th[i-1];
// personal answers (encrypted in the public build, opened with a private link)
export const MY={ok:false};
export function bank(id){if(!MY.ok)return null;const [p,n]=id.split('.');const x=(p==='3'?MY.p3:MY.p5)[+n-1];return x?{id,ko:x[0],en:x[1],l:`P${p}-${n.padStart(2,'0')}`,au:`b${p}.${n}`}:null}
