// speech-to-text worker: downloads the model once, keeps it in Cache Storage, then works offline
import {Whisper,vad} from './core.js';
const CN='asr-model-1';let W=null,loading=null;
const post=(m,t)=>self.postMessage(m,t||[]);
async function part(base,f,onb){
  const c=await caches.open(CN),u=new URL(f.n,base).href;let r=await c.match(u);
  if(r){const b=await r.arrayBuffer();if(b.byteLength===f.s){onb(f.s);return b}await c.delete(u)}
  for(let k=0;;k++){let got=0;try{
      r=await fetch(u,{cache:'no-store'});if(!r.ok)throw new Error('HTTP '+r.status);
      const rd=r.body.getReader(),ch=[];for(;;){const{done,value}=await rd.read();if(done)break;ch.push(value);got+=value.length;onb(value.length)}
      if(got!==f.s)throw new Error('size '+got);
      const b=new Uint8Array(got);let o=0;for(const x of ch){b.set(x,o);o+=x.length}
      try{await c.put(u,new Response(b,{headers:{'content-type':'application/octet-stream'}}))}catch(e){post({op:'warn',m:'cache '+e.name})}
      return b.buffer;
    }catch(e){onb(-got);if(k>=2)throw e;await new Promise(z=>setTimeout(z,900*(k+1)))}}
}
async function load(base){
  const man=await(await fetch(new URL('manifest.json',base),{cache:'no-cache'}).catch(async e=>{const r=await(await caches.open(CN)).match('manifest');if(r)return r;throw e})).json();
  (await caches.open(CN)).put('manifest',new Response(JSON.stringify(man)));
  const tot=man.files.reduce((a,f)=>a+f.parts.reduce((x,p)=>x+p.s,0),0);let got=0;const onb=n=>{got+=n;post({op:'prog',got,tot})};
  const raw={};for(const f of man.files){const bs=[];for(const p of f.parts)bs.push(await part(base,p,onb));raw[f.k]=await new Response(new Blob(bs).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}
  post({op:'init'});
  const ort=await import(new URL('ort.js',base).href);
  ort.env.wasm.numThreads=self.crossOriginIsolated?Math.min(4,Math.max(1,(navigator.hardwareConcurrency||4)>>1)):1;ort.env.wasm.wasmPaths={mjs:new URL('ort-glue.js',base).href};ort.env.wasm.wasmBinary=raw.wasm;ort.env.logLevel='error';
  const so={executionProviders:['wasm'],graphOptimizationLevel:'all',logSeverityLevel:3};
  const enc=await ort.InferenceSession.create(new Uint8Array(raw.enc),so),dec=await ort.InferenceSession.create(new Uint8Array(raw.dec),so);
  const vb=new Uint8Array(raw.vocab),v=[];for(let i=0;i<vb.length;){const n=vb[i];v.push(vb.subarray(i+1,i+1+n));i+=n+1}
  const sup=new Uint8Array(50257);man.sup.forEach(i=>{if(i<50257)sup[i]=1});
  W=new Whisper(ort,enc,dec,v,{L:man.L,D:man.D,sup});return true;
}
let q=Promise.resolve();
self.onmessage=e=>{const d=e.data;
  if(d.op==='has'){caches.open(CN).then(async c=>{const r=await c.match('manifest');if(!r)return post({op:'has',id:d.id,ok:false});const m=await r.json();let ok=true;for(const f of m.files)for(const p of f.parts)if(!await c.match(new URL(p.n,d.base).href))ok=false;post({op:'has',id:d.id,ok})}).catch(()=>post({op:'has',id:d.id,ok:false}));return}
  if(d.op==='load'){loading=loading||load(d.base);loading.then(()=>post({op:'ready',id:d.id}),er=>{loading=null;post({op:'fail',id:d.id,m:String(er&&er.message||er)})});return}
  if(d.op==='run'){q=q.then(async()=>{try{if(!W)await(loading=loading||load(d.base));const t=performance.now(),r=await W.transcribe(d.pcm);post({op:'text',id:d.id,r,ms:Math.round(performance.now()-t)})}catch(er){loading=W?loading:null;post({op:'fail',id:d.id,m:String(er&&er.message||er)})}})}
};
