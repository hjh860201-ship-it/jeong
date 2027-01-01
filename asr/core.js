// Whisper (base.en, int8) in plain JS on top of onnxruntime-web. No network, no server.
const SR=16000,NFFT=400,HOP=160,NMEL=80;
const SOT=50257,EOT=50256,NOTS=50362,PREV=50360;
/* ---------- log-mel ---------- */
let HANN,FILT;
function setup(){
  if(HANN)return;
  HANN=new Float32Array(NFFT);for(let i=0;i<NFFT;i++)HANN[i]=.5-.5*Math.cos(2*Math.PI*i/NFFT);
  const sp=200/3,ml=1000/sp,ls=Math.log(6.4)/27,h2m=f=>f<1000?f/sp:ml+Math.log(f/1000)/ls,m2h=m=>m<ml?m*sp:1000*Math.exp(ls*(m-ml));
  const top=h2m(SR/2),pts=[];for(let i=0;i<NMEL+2;i++)pts.push(m2h(top*i/(NMEL+1)));
  FILT=[];for(let m=0;m<NMEL;m++){const[a,b,c]=[pts[m],pts[m+1],pts[m+2]],n=2/(c-a),w=[];let s=-1;
    for(let k=0;k<=NFFT/2;k++){const f=k*SR/NFFT,v=Math.min((f-a)/(b-a),(c-f)/(c-b));if(v>0){if(s<0)s=k;w.push(v*n)}}FILT.push([s<0?0:s,Float32Array.from(w)])}
}
// mixed radix FFT for n=400 (2^4 * 25), real input
const TW={};function tw(n){if(!TW[n]){const c=new Float32Array(n),s=new Float32Array(n);for(let i=0;i<n;i++){c[i]=Math.cos(2*Math.PI*i/n);s[i]=-Math.sin(2*Math.PI*i/n)}TW[n]=[c,s]}return TW[n]}
function fft(x,off,st,n,re,im,o){
  if(n%2){const[c,s]=tw(n);for(let k=0;k<n;k++){let a=0,b=0;for(let j=0;j<n;j++){const q=(k*j)%n,v=x[off+j*st];a+=v*c[q];b+=v*s[q]}re[o+k]=a;im[o+k]=b}return}
  const h=n/2;fft(x,off,st*2,h,re,im,o);fft(x,off+st,st*2,h,re,im,o+h);const[c,s]=tw(n);
  for(let k=0;k<h;k++){const a=re[o+k],b=im[o+k],p=re[o+h+k],q=im[o+h+k],u=p*c[k]-q*s[k],v=p*s[k]+q*c[k];re[o+k]=a+u;im[o+k]=b+v;re[o+h+k]=a-u;im[o+h+k]=b-v}
}
export function mel(pcm,tail){
  setup();const len=pcm.length+Math.round(tail*SR);let T=Math.floor(len/HOP);T-=T%2;T=Math.min(T,3000);
  const out=new Float32Array(NMEL*T),buf=new Float32Array(NFFT),re=new Float32Array(NFFT),im=new Float32Array(NFFT),P=new Float32Array(NFFT/2+1);let mx=-1e9;
  const N=pcm.length,at=i=>{if(i<0)i=-i;return i<N?pcm[i]:0};
  for(let t=0;t<T;t++){const s=t*HOP-NFFT/2;
    if(s>=N){for(let m=0;m<NMEL;m++)out[m*T+t]=-10;continue}
    for(let i=0;i<NFFT;i++)buf[i]=at(s+i)*HANN[i];fft(buf,0,1,NFFT,re,im,0);for(let k=0;k<=NFFT/2;k++)P[k]=re[k]*re[k]+im[k]*im[k];
    for(let m=0;m<NMEL;m++){const[b,w]=FILT[m];let v=0;for(let j=0;j<w.length;j++)v+=w[j]*P[b+j];v=Math.log10(Math.max(v,1e-10));out[m*T+t]=v;if(v>mx)mx=v}}
  const lo=mx-8;for(let i=0;i<out.length;i++)out[i]=(Math.max(out[i],lo)+4)/4;return{data:out,T};
}
/* ---------- speech activity: where the voice is, where it stops ---------- */
export function vad(pcm){
  const H=320,n=Math.floor(pcm.length/H),db=new Float32Array(n);for(let i=0;i<n;i++){let s=0;for(let j=i*H;j<(i+1)*H;j++)s+=pcm[j]*pcm[j];db[i]=10*Math.log10(s/H+1e-10)}
  const so=Float32Array.from(db).sort(),q=p=>so[Math.min(n-1,Math.floor(p*n))]??-100,noise=q(.1),peak=q(.95),th=Math.max(-62,Math.min(noise+Math.max(8,(peak-noise)*.3),peak-10));
  const seg=[];let s=-1,last=-1;const gap=15;for(let i=0;i<n;i++){if(db[i]>th){if(s<0)s=i;last=i}else if(s>=0&&i-last>gap){seg.push([s,last+1]);s=-1}}if(s>=0)seg.push([s,last+1]);
  const v=seg.map(([a,b])=>[a*.02,b*.02]).filter(([a,b])=>b-a>=.12&&!(b<.3&&b-a<.22));
  return{seg:peak<-58?[]:v,db,th,noise,peak};
}
/* ---------- repeated-sentence guard (short clips can make the model echo itself) ---------- */
const nw=s=>s.toLowerCase().replace(/[^a-z0-9' ]/g,' ').split(/\s+/).filter(Boolean);
export function echo(t){const w=nw(t);for(let p=5;p<=25;p++)for(let i=0;i+2*p<=w.length;i++){let ok=true;for(let j=0;j<p&&ok;j++)if(w[i+j]!==w[i+p+j])ok=false;if(ok)return true}return false}
export function dedupe(t){const s=t.match(/[^.?!]+[.?!]*/g)||[t],o=[];for(const x of s){const k=nw(x).join(' ');if(k&&o.length&&nw(o[o.length-1]).join(' ')===k)continue;o.push(x)}return o.join('').trim()}
/* ---------- recogniser ---------- */
export class Whisper{
  constructor(ort,enc,dec,vocab,meta){Object.assign(this,{ort,enc,dec,vocab,...meta});this.td=new TextDecoder()}
  text(ids){let n=0;const p=ids.map(i=>this.vocab[i]).filter(Boolean);for(const a of p)n+=a.length;const u=new Uint8Array(n);n=0;for(const a of p){u.set(a,n);n+=a.length}return this.td.decode(u)}
  async chunk(pcm,prev=[],tail=5,min=0){
    const{ort,L,D}=this,{data,T}=mel(pcm,Math.max(tail,min-pcm.length/SR));
    const eo=await this.enc.run({mel:new ort.Tensor('float32',data,[1,NMEL,T])});
    const ck=eo.n_layer_cross_k,cv=eo.n_layer_cross_v,maxTok=Math.min(200,Math.ceil(pcm.length/SR*7)+16);
    const start=(prev.length?[PREV,...prev.slice(-60)]:[]).concat([SOT,NOTS]),ctx=Math.min(448,Math.ceil((start.length+maxTok+2)/32)*32);
    let sk=new ort.Tensor('float32',new Float32Array(L*ctx*D),[L,1,ctx,D]),sv=new ort.Tensor('float32',new Float32Array(L*ctx*D),[L,1,ctx,D]);
    let toks=start,off=0;const out=[];let lpSum=0;
    while(out.length<maxTok){
      const r=await this.dec.run({tokens:new ort.Tensor('int64',BigInt64Array.from(toks.map(BigInt)),[1,toks.length]),in_n_layer_self_k_cache:sk,in_n_layer_self_v_cache:sv,n_layer_cross_k:ck,n_layer_cross_v:cv,offset:new ort.Tensor('int64',BigInt64Array.from([BigInt(off)]),[1])});
      const V=r.logits.dims[2],lg=r.logits.data,b=(toks.length-1)*V;off+=toks.length;sk=r.out_n_layer_self_k_cache;sv=r.out_n_layer_self_v_cache;
      let best=-1,bv=-1e9;const first=out.length===0;
      for(let i=0;i<=EOT;i++){if(this.sup[i]||(first&&(i===220||i===EOT)))continue;const v=lg[b+i];if(v>bv){bv=v;best=i}}
      if(best===EOT||best<0)break;
      let se=0;for(let i=0;i<=EOT;i++){const d=lg[b+i]-bv;if(d>-20)se+=Math.exp(d)}lpSum-=Math.log(se);
      out.push(best);toks=[best];if(this.loops(out))break;
    }
    return{ids:out,lp:out.length?lpSum/out.length:0};
  }
  loops(o){const n=o.length;for(let p=1;p<=12;p++){if(n<p*4)break;let ok=true;for(let i=0;i<p*3&&ok;i++)if(o[n-1-i]!==o[n-1-i-p])ok=false;if(ok){o.length=n-p*3;return true}}return false}
  // split at real pauses so that every pause keeps its exact place in the text
  plan(pcm,cut=1.6,max=27){
    const{seg}=vad(pcm);if(!seg.length)return[];const ch=[];let c=null;
    for(const[a,b]of seg){if(c&&(a-c[1]<cut&&b-c[0]<=max))c[1]=b;else if(c&&a-c[1]<.9&&c[1]-c[0]<4&&b-c[0]<=max)c[1]=b;else{if(c)ch.push(c);c=[a,b]}
      while(c[1]-c[0]>max){let z=c[0]+max*.9;ch.push([c[0],z]);c=[z,c[1]]}}
    ch.push(c);return ch;
  }
  async transcribe(pcm,opt={}){
    let pk=0;for(let i=0;i<pcm.length;i++){const v=Math.abs(pcm[i]);if(v>pk)pk=v}const g=pk>0?Math.min(.9/pk,30):1,x=new Float32Array(pcm.length);for(let i=0;i<x.length;i++)x[i]=pcm[i]*g;
    const res=[],ch=this.plan(x,opt.cut,opt.max);let prev=[];
    for(const[a,b]of ch){const s=Math.max(0,Math.floor((a-.2)*SR)),e=Math.min(x.length,Math.ceil((b+.25)*SR));
      let r=await this.chunk(x.subarray(s,e),prev),t=this.text(r.ids).trim();
      if(echo(t)){r=await this.chunk(x.subarray(s,e),[],5,30);t=this.text(r.ids).trim();if(echo(t))t=dedupe(t)}
      if(t&&!(b-a<1.2&&r.lp<-1.1)&&!/^[\W_]*$/.test(t)){res.push({a:+a.toFixed(2),b:+b.toFixed(2),t,lp:+r.lp.toFixed(2)});prev=prev.concat(r.ids)}
      opt.onchunk&&opt.onchunk(res)}
    return res;
  }
}
