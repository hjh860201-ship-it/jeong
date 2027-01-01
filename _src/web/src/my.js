// personal sentences: two encrypted files next to the app. The key only travels in the part of the link after '#', which browsers never send to the server.
import {MY,FILES} from './content.js';
const K='tz-my';const b64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
async function open(u,key){const r=await fetch(u);if(!r.ok)throw new Error('HTTP '+r.status);const b=new Uint8Array(await r.arrayBuffer());return crypto.subtle.decrypt({name:'AES-GCM',iv:b.subarray(0,12)},key,b.subarray(12))}
export async function unlockMy(k){if(!FILES.my||MY.ok||!crypto.subtle)return MY.ok;let s=k;try{s=s||FILES.key||localStorage.getItem(K)}catch(e){}if(!s)return false;
  const key=await crypto.subtle.importKey('raw',b64(s),'AES-GCM',false,['decrypt']);const d=JSON.parse(new TextDecoder().decode(await open(FILES.my[0],key)));
  Object.assign(MY,d,{audio:()=>open(FILES.my[1],key),ok:true});try{localStorage.setItem(K,s)}catch(e){}return true}
