// sound in, sound out
import {AU,MY,FILES} from './content.js';
import {kv} from './store.js';
let ctx=null;export const ac=()=>ctx||(ctx=new (window.AudioContext||window.webkitAudioContext)());
export const el=new Audio();el.preload='auto';
let unl=false;
export function unlock(){try{const c=ac();if(c.state!=='running')c.resume().catch(()=>{})}catch(e){}
  if(!unl){unl=true;try{if(!cur){el.src='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAgD4AAAB9AAACABAAZGF0YQAAAAA=';el.play().catch(()=>{})}}catch(e){}}}
export function beep(f=880,ms=200,v=.16){try{const c=ac(),t=c.currentTime,o=c.createOscillator(),g=c.createGain();o.frequency.value=f;o.connect(g).connect(c.destination);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.setValueAtTime(v,t+ms/1e3-.03);g.gain.linearRampToValueAtTime(0,t+ms/1e3);o.start(t);o.stop(t+ms/1e3+.02)}catch(e){}}
/* ---- clips: each pack is one file, clips are byte ranges inside it ---- */
const packs=new Map(),urls=new Map();
async function grab(u){let er;for(let k=0;k<3;k++){try{const r=await fetch(u);if(!r.ok)throw new Error('HTTP '+r.status);return await r.arrayBuffer()}catch(e){er=e;await new Promise(z=>setTimeout(z,500*(k+1)))}}throw er}
export function pack(p){if(packs.has(p)){const v=packs.get(p);packs.delete(p);packs.set(p,v);return v}
  const j=p==='my'?MY.audio():grab(AU.p[p][0]);packs.set(p,j);j.catch(()=>packs.delete(p));if(packs.size>7)packs.delete(packs.keys().next().value);return j}
export const info=id=>AU.c[id]||(MY.ok&&MY.au[id])||null;
export const hasClip=id=>!!info(id);
async function clip(id){const c=info(id);if(!c)throw new Error('no clip '+id);let u=urls.get(id);if(!u){const b=await pack(c[0]);u=URL.createObjectURL(new Blob([b.slice(c[1],c[1]+c[2])],{type:'audio/mpeg'}));urls.set(id,u);if(urls.size>40){const k=urls.keys().next().value;if(k!==id){URL.revokeObjectURL(urls.get(k));urls.delete(k)}}}return{u,d:c[3],off:c[4]}}
let cur=null;const say=(id,on)=>document.dispatchEvent(new CustomEvent('au',{detail:{id,on}}));
export const playing=()=>cur&&cur.tag;
export function stop(){waveStop();if(cur){const c=cur;c.end('stop')}}
// play one clip (or sentence k of it); resolves 'end' | 'stop' | 'fail'
export async function play(id,{part=null,rate=1,tag}={}){
  stop();const me=cur={id,tag:tag||(part==null?id:id+'#'+part),end:null};let go=true,fin;const done=new Promise(r=>fin=r);let iv=0,wd=0;
  me.end=v=>{if(!go)return;go=false;clearInterval(iv);clearTimeout(wd);el.onended=el.onerror=el.onloadedmetadata=null;if(cur===me){cur=null;try{el.pause()}catch(e){}}say(me.tag,false);fin(v)};
  say(me.tag,true);
  let c;try{c=await clip(id)}catch(e){console.warn(e);me.end('fail');return done}
  if(!go)return done;
  const seg=part!=null&&c.off&&c.off[part]||null,a=seg?seg[0]:0,b=seg?seg[1]+.12:null;
  const start=()=>{if(!go)return;el.playbackRate=rate;if(a)try{el.currentTime=a}catch(e){}el.play().catch(e=>{if(go)me.end(e.name==='NotAllowedError'?'blocked':'fail')})};
  el.onended=()=>me.end('end');el.onerror=()=>me.end('fail');el.onloadedmetadata=start;el.src=c.u;el.load();
  if(b!=null)iv=setInterval(()=>{if(el.currentTime>=b-.04)me.end('end')},25);
  wd=setTimeout(()=>me.end('end'),((b!=null?b-a:c.d-a)/rate+7)*1e3);return done}
/* ---- microphone ---- */
const TY=['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/ogg;codecs=opus'];
export const micCan=()=>!!(!FILES.art&&window.isSecureContext&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&window.MediaRecorder);
export const micErr=e=>{const n=e&&e.name||'';if(FILES.art||!window.isSecureContext||!navigator.mediaDevices)return['이 화면에서는 녹음이 막혀 있어요',`녹음과 점수는 크롬에서 ${FILES.url.replace(/^https:\/\/|\/$/g,'')} 주소로 열면 돼요.`];
  if(/NotAllowed|Security/.test(n))return['마이크 권한이 꺼져 있어요','주소창 왼쪽 아이콘을 누르고 권한 → 마이크 → 허용으로 바꾼 뒤 다시 시도해 주세요. 홈 화면 앱이라면 앱 아이콘을 길게 눌러 앱 정보 → 권한에서 켤 수 있어요.'];
  if(/NotFound|Overconstrained/.test(n))return['마이크를 찾지 못했어요','이어폰을 쓰고 있다면 뺐다가 다시 꽂고 시도해 주세요.'];
  if(/NotReadable|Abort/.test(n))return['다른 앱이 마이크를 쓰고 있어요','통화나 녹음 앱을 끄고 다시 시도해 주세요.'];return['마이크를 열지 못했어요',String(e&&e.message||e)]};
export const mic={tok:0,st:null,an:null,src:null,mr:null,ch:[],buf:null,noise:-60,last:0,max:-120,
  live(){const t=this.st&&this.st.getAudioTracks()[0];return !!t&&t.readyState==='live'},
  async open(){
    if(this.live())return;this.close();if(!micCan())throw Object.assign(new Error('no mic'),{name:'NoMic'});
    const o={echoCancellation:false,noiseSuppression:true,autoGainControl:true},k=this.tok;let s;
    try{s=await navigator.mediaDevices.getUserMedia({audio:o})}catch(e){if(/NotAllowed|Security|NotFound/.test(e.name))throw e;await new Promise(z=>setTimeout(z,500));s=await navigator.mediaDevices.getUserMedia({audio:true})}
    if(k!==this.tok){s.getTracks().forEach(t=>t.stop());throw Object.assign(new Error('closed'),{name:'AbortError'})}
    this.st=s;const c=ac();if(c.state!=='running')c.resume().catch(()=>{});
    this.src=c.createMediaStreamSource(s);this.an=c.createAnalyser();this.an.fftSize=1024;this.src.connect(this.an);this.buf=new Float32Array(1024);this.noise=-60;this.max=-120;this.last=0;this.nf=[]},
  close(){this.tok++;if(this.mr&&this.mr.state!=='inactive')try{this.mr.stop()}catch(e){}this.mr=null;try{this.src&&this.src.disconnect()}catch(e){}this.src=this.an=null;if(this.st)this.st.getTracks().forEach(t=>t.stop());this.st=null},
  // loudness now, in dB; keeps the quietest level as the room noise
  level(){if(!this.an)return-120;this.an.getFloatTimeDomainData(this.buf);let s=0;for(const v of this.buf)s+=v*v;const d=10*Math.log10(s/1024+1e-12);if(d>-119){this.nf.push(d);if(this.nf.length>180)this.nf.shift();if(this.nf.length%15===0){const q=[...this.nf].sort((a,b)=>a-b);this.noise=q[Math.floor(q.length*.12)]}}if(d>this.max)this.max=d;return d},
  voice(d){return d>Math.max(-52,Math.min(this.noise+12,-34))},
  start(){const t=TY.find(x=>MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(x)),m=new MediaRecorder(this.st,{...(t?{mimeType:t}:{}),audioBitsPerSecond:48000});this.ch=[];this.max=-120;this.t0=performance.now();m.ondataavailable=e=>{if(e.data&&e.data.size)this.ch.push(e.data)};m.start(1000);this.mr=m},
  hold(on){const m=this.mr;try{if(m&&on&&m.state==='recording')m.pause();else if(m&&!on&&m.state==='paused')m.resume()}catch(e){}},
  stop(){const m=this.mr;this.mr=null;if(!m)return Promise.resolve(null);return new Promise(r=>{let d=false;const f=()=>{if(d)return;d=true;r(this.ch.length?new Blob(this.ch,{type:m.mimeType||'audio/webm'}):null)};m.onstop=f;setTimeout(f,2500);try{m.state==='inactive'?f():m.stop()}catch(e){f()}})}};
// scrolling level meter
export function meter(cv,onf){const g=cv.getContext('2d'),B=46;let h=new Array(B).fill(0),on=true,last=0;const cs=getComputedStyle(cv),col=cs.getPropertyValue('--w1').trim(),line=cs.getPropertyValue('--w0').trim();
  const f=t=>{if(!on)return;requestAnimationFrame(f);if(t-last<50)return;last=t;const d=mic.level(),v=Math.max(0,Math.min(1,(d+62)/48)),vo=mic.voice(d);h.push(v);h.shift();onf&&onf(d,vo,t);
    const r=Math.min(2,devicePixelRatio||1),w=cv.clientWidth,H=cv.clientHeight;if(cv.width!==Math.round(w*r)){cv.width=Math.round(w*r);cv.height=Math.round(H*r)}g.setTransform(r,0,0,r,0,0);g.clearRect(0,0,w,H);const s=w/B;h.forEach((x,i)=>{const y=Math.max(2,x*(H-4));g.fillStyle=x>.12?col:line;g.beginPath();g.roundRect?g.roundRect(i*s+1,(H-y)/2,Math.max(2,s-2.5),y,2):g.rect(i*s+1,(H-y)/2,s-2.5,y);g.fill()})};
  requestAnimationFrame(f);return()=>{on=false;const w=cv.clientWidth;g.clearRect(0,0,cv.width,cv.height)}}
export async function decode(blob,rate=16000){const ab=await blob.arrayBuffer(),C=window.OfflineAudioContext||window.webkitOfflineAudioContext,o=new C(1,rate,rate),b=await o.decodeAudioData(ab);if(b.numberOfChannels===1)return b.getChannelData(0);const x=b.getChannelData(0),y=b.getChannelData(1),z=new Float32Array(x.length);for(let i=0;i<z.length;i++)z[i]=(x[i]+y[i])/2;return z}
export function peaks(p,n=150){const o=new Uint8Array(n),s=p.length/n;let m=.02;const v=new Float32Array(n);for(let i=0;i<n;i++){let a=0;for(let j=Math.floor(i*s);j<Math.floor((i+1)*s);j++){const q=Math.abs(p[j]);if(q>a)a=q}v[i]=a;if(a>m)m=a}for(let i=0;i<n;i++)o[i]=Math.round(v[i]/m*255);return o}
/* ---- my recording: waveform with the pauses marked, exact seeking ---- */
let wp=null;const wcache=new Map();
export function drawWave(cv,pk,seg,dur,pos=0){const r=Math.min(2,devicePixelRatio||1),w=cv.clientWidth,H=cv.clientHeight;if(!w)return;cv.width=w*r;cv.height=H*r;const g=cv.getContext('2d'),cs=getComputedStyle(cv),c=n=>cs.getPropertyValue(n).trim();g.scale(r,r);
  if(seg&&dur){let e=0;const gap=(a,b)=>{if(b-a>=1.5){g.fillStyle=b-a>=3?c('--g2'):c('--g1');g.beginPath();g.roundRect?g.roundRect(a/dur*w,0,(b-a)/dur*w,H,6):g.rect(a/dur*w,0,(b-a)/dur*w,H);g.fill()}};seg.forEach(s=>{gap(e,s[0]);e=s[1]});}
  const N=Math.max(24,Math.min(pk.length,Math.floor(w/4.2))),s=w/N,x=pos/(dur||1)*w,A=c('--wp'),Z=c('--w1');for(let i=0;i<N;i++){let m=0;for(let j=Math.floor(i*pk.length/N);j<(i+1)*pk.length/N;j++)if(pk[j]>m)m=pk[j];const h=Math.max(3,m/255*(H-8));g.fillStyle=i*s<x?A:Z;g.beginPath();g.roundRect?g.roundRect(i*s+.6,(H-h)/2,Math.max(1.6,s-1.6),h,1.5):g.rect(i*s+.6,(H-h)/2,Math.max(1.6,s-1.6),h);g.fill()}}
const wsay=(rec,on,t)=>document.dispatchEvent(new CustomEvent('wv',{detail:{rec,on,t}}));
export function waveStop(){if(wp){const p=wp;wp=null;clearInterval(p.iv);try{p.n.onended=null;p.n.stop()}catch(e){}p.fin('stop');wsay(p.rec,false,p.now())}}
export const wavePlaying=()=>wp&&wp.rec;
export async function wavePlay(rec,from=0){stop();const c=ac();if(c.state!=='running')await c.resume().catch(()=>{});let b=wcache.get(rec);
  if(!b){const bl=await kv.get(rec);if(!bl)return'fail';try{b=await c.decodeAudioData(await bl.arrayBuffer())}catch(e){return'fail'}wcache.set(rec,b);if(wcache.size>4)wcache.delete(wcache.keys().next().value)}
  return new Promise(res=>{waveStop();const n=c.createBufferSource(),g=c.createGain();let m=0;const d=b.getChannelData(0);for(let i=0;i<d.length;i+=7){const q=Math.abs(d[i]);if(q>m)m=q}g.gain.value=Math.min(4,.85/Math.max(.1,m));n.buffer=b;n.connect(g).connect(c.destination);const t0=c.currentTime-from,p=wp={rec,n,fin:res,now:()=>Math.min(b.duration,c.currentTime-t0)};
    n.onended=()=>{if(wp===p){wp=null;clearInterval(p.iv);wsay(rec,false,0);res('end')}};n.start(0,Math.min(from,b.duration-.01));p.iv=setInterval(()=>wsay(rec,true,p.now()),60);wsay(rec,true,from)})}
/* ---- keep the screen on during a test ---- */
let wl=null,want=false;export async function awake(on){want=on;if(!on){try{wl&&wl.release()}catch(e){}wl=null;return}try{wl=await navigator.wakeLock.request('screen')}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(want&&document.visibilityState==='visible')awake(true)});
