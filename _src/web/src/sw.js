// offline support. App files are replaced together per version; sounds and photos are kept and only changed ones are fetched again.
const V='{{V}}',APP='app-'+V,MED='media-1',PRE='{{PRE}}',LIST='{{LIST}}';
const abs=u=>new URL(u,self.registration.scope).href;const inList=new Set(LIST.map(abs)),pre=new Set(PRE.map(abs));
self.addEventListener('install',e=>e.waitUntil(caches.open(APP).then(c=>c.addAll(PRE.map(u=>new Request(abs(u),{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('app-')&&k!==APP)await caches.delete(k);const m=await caches.open(MED);for(const r of await m.keys())if(!inList.has(r.url))await m.delete(r);await self.clients.claim()})()));
async function page(q){const c=await caches.open(APP),old=()=>c.match(abs('./'));try{const r=await Promise.race([fetch(q.url,{cache:'no-store'}),new Promise((_,n)=>setTimeout(()=>n(new Error('slow')),4500))]);if(r.ok)return r;return await old()||r}catch(e){return await old()||Response.error()}}
async function first(q,n){const c=await caches.open(n),h=await c.match(q,{ignoreVary:true});if(h)return h;const r=await fetch(q);if(r.ok&&r.status===200)c.put(q,r.clone()).catch(()=>{});return r}
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;const u=q.url.split('#')[0].split('?')[0];if(!u.startsWith(self.registration.scope))return;
  if(q.mode==='navigate')return e.respondWith(page(q));if(inList.has(u))return e.respondWith(first(new Request(u),MED));if(pre.has(u))return e.respondWith(first(new Request(u),APP))});
