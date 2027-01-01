// small view helpers: no framework, strings in, events delegated by data-a
export const $=(s,r=document)=>r.querySelector(s);
export const $$=(s,r=document)=>[...r.querySelectorAll(s)];
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const P={
 home:'<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',test:'<path d="M8.5 5H6.2A1.2 1.2 0 0 0 5 6.2v13.1a1.2 1.2 0 0 0 1.2 1.2h11.6a1.2 1.2 0 0 0 1.2-1.2V6.2A1.2 1.2 0 0 0 17.8 5h-2.3"/><rect x="8.5" y="3.5" width="7" height="3.4" rx="1"/><path d="M8.8 13.6l2.3 2.3 4.3-4.6"/>',
 part:'<path d="M4 6h3M4 12h3M4 18h3M10 6h10M10 12h10M10 18h10"/>',card:'<rect x="3.5" y="7" width="14" height="12" rx="1.5"/><path d="M7 4h12a1.5 1.5 0 0 1 1.5 1.5V15"/>',log:'<path d="M4 19h16M6 15l4-5 4 3 5-7"/>',
 gear:'<circle cx="12" cy="12" r="3"/><path d="M12 3.5v2.6M12 17.9v2.6M3.5 12h2.6M17.9 12h2.6M6 6l1.8 1.8M16.2 16.2L18 18M6 18l1.8-1.8M16.2 7.8L18 6"/>',
 back:'<path d="M15 5l-7 7 7 7"/>',next:'<path d="M9 5l7 7-7 7"/>',play:'<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>',pause:'<path d="M8.5 6v12M15.5 6v12" stroke-width="3"/>',stop:'<rect x="7" y="7" width="10" height="10" fill="currentColor"/>',
 ok:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',no:'<path d="M7 7l10 10M17 7L7 17"/>',mic:'<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>',redo:'<path d="M19.5 12a7.5 7.5 0 1 1-2.4-5.5M19.5 3.5v4.2h-4.2"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',copy:'<rect x="8.5" y="8.5" width="11" height="11" rx="1.5"/><path d="M15.5 5.5v-1h-11v11h1"/>',share:'<path d="M12 15V4M8 7.5L12 3.5l4 4M5 12v7.5h14V12"/>',down:'<path d="M12 4v11M8 11.5l4 4 4-4M5 20h14"/>',
 eye:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',pen:'<path d="M5 19l1-4L16.5 4.5l3 3L9 18z"/>',bin:'<path d="M5 7h14M10 7V4.5h4V7M7 7l.8 12.5h8.4L17 7"/>',ear:'<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3.5" y="14" width="4" height="6" rx="1.5"/><rect x="16.5" y="14" width="4" height="6" rx="1.5"/>',lock:'<rect x="5.5" y="10.5" width="13" height="9.5" rx="1.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>'};
export const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${P[n]||''}</svg>`;
export const attrs=o=>Object.entries(o||{}).map(([k,v])=>v===false||v==null?'':v===true?` ${k}`:` ${k}="${esc(v)}"`).join('');
// button with an action name and a string argument
export const btn=(a,label,o={})=>{const{c='',v,i,...r}=o;return `<button type="button" class="btn ${c}" data-a="${a}"${v!=null?` data-v="${esc(v)}"`:''}${attrs(r)}>${i?ic(i):''}${label}</button>`};
export const pl=(id,label='듣기')=>`<button type="button" class="pl" data-a="say" data-v="${esc(id)}" aria-label="${esc(label)}">${ic('play')}</button>`;
export const ov=(n,cls='',o={})=>`<button type="button" class="ov ${cls}"${attrs(o)}><i><span>${n}</span></i></button>`;
export const seg=(a,list,cur)=>`<div class="seg" role="group">${list.map(([v,l])=>`<button type="button" data-a="${a}" data-v="${esc(v)}" aria-pressed="${String(v)===String(cur)}">${l}</button>`).join('')}</div>`;
export const row=(a,v,t,s,o={})=>`<button type="button" class="row" data-a="${a}" data-v="${esc(v)}">${o.pre||''}<div><b>${t}</b>${s?`<span class="sm">${s}</span>`:''}</div>${o.post||''}${o.nx===false?'':ic('next')}</button>`;
export const top=(t,o={})=>`<div class="top">${o.back?`<a class="ic" href="${o.back}" aria-label="뒤로">${ic('back')}</a>`:''}<div>${o.s?`<span class="sm">${o.s}</span>`:''}<h1 tabindex="-1">${t}</h1></div>${o.r||''}</div>`;
// ---- marked passage -> html
export const passage=r=>esc(r).replace(/\{([^|}]*)\|[^}]*\}/g,'$1').replace(/\s*\/\/\s*/g,' <u>//</u> ').replace(/\s\/\s/g,' <u>/</u> ').replace(/\*([^*]+)\*/g,'<b>$1</b>').replace(/\^/g,'<span class="ar" aria-label="올림">↗</span>').replace(/_/g,'<span class="ar" aria-label="내림">↘</span>');
export const plain=s=>s.replace(/\{([^|}]*)\|[^}]*\}/g,'$1').replace(/\/\/?/g,' ').replace(/[*^_]/g,'').replace(/\s+/g,' ').trim();
export const star=s=>esc(s).replace(/\*([^*]+)\*/g,'<b>$1</b>').replace(/\^/g,'<span class="ar">↗</span>').replace(/_/g,'<span class="ar">↘</span>');
// ---- toast and bottom sheet
let tt;export function toast(m,ms=2600){let t=$('#to');if(!t){t=document.createElement('div');t.id='to';t.setAttribute('role','status');document.body.append(t)}t.innerHTML=`<span>${esc(m)}</span>`;clearTimeout(tt);tt=setTimeout(()=>t.remove(),ms)}
let shut=null;export const sheetOpen=()=>!!shut;
export function sheet(html,o={}){
  if(shut)shut();const d=document.createElement('div'),back=document.activeElement;d.id='sh';d.innerHTML=`<div role="dialog" aria-modal="true" tabindex="-1">${html}</div>`;document.body.append(d);
  const box=d.firstChild;(o.focus?$(o.focus,box):box)?.focus({preventScroll:true});
  let cw=null;try{if('CloseWatcher'in window&&!o.must){cw=new CloseWatcher();cw.onclose=()=>{cw=null;shut&&shut(null)}}}catch(e){}
  return new Promise(res=>{shut=v=>{if(!shut)return;shut=null;if(cw){const w=cw;cw=null;try{w.destroy()}catch(e){}}o.onclose&&o.onclose();d.remove();document.removeEventListener('keydown',k);back&&back.isConnected&&back.focus({preventScroll:true});res(v)};
    const k=e=>{if(e.key==='Escape'&&!o.must){e.preventDefault();shut(null)}else if(e.key==='Tab'){const f=$$('button:not(:disabled),a[href],input,textarea,select',box).filter(x=>x.offsetParent);if(!f.length)return;if(e.shiftKey&&(document.activeElement===f[0]||document.activeElement===box)){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&document.activeElement===f[f.length-1]){e.preventDefault();f[0].focus()}}};document.addEventListener('keydown',k);
    d.addEventListener('click',e=>{if(e.target===d&&!o.must)return shut(null);const b=e.target.closest('[data-r]');if(b){e.stopPropagation();const v=o.read?o.read(b.dataset.r,box):b.dataset.r;if(v!==undefined)shut(v)}});o.init&&o.init(box,v=>shut&&shut(v))});
}
export const closeSheet=v=>shut&&shut(v);
export const ask=(t,p,yes,no='취소',o={})=>sheet(`<h2>${t}</h2><p class="sm">${p}</p><div class="bts"><button class="btn w ${o.d?'d':'p'}" data-r="y">${yes}</button><button class="btn w q" data-r="n">${no}</button></div>`,o).then(v=>v==='y');
export const env={bip:null};
export const wait=ms=>new Promise(r=>setTimeout(r,ms));
export const mmss=s=>{s=Math.max(0,Math.ceil(s-.02));return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`};
export const mb=n=>n<1e6?`${Math.max(1,Math.round(n/1e3))}KB`:`${(n/1e6).toFixed(n<1e7?1:0)}MB`;
const WD='일월화수목금토';
export const dayKey=(t=Date.now())=>{const d=new Date(t);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
export const when=t=>{const d=new Date(t);return `${d.getMonth()+1}월 ${d.getDate()}일(${WD[d.getDay()]}) ${d.getHours()}:${String(d.getMinutes()).padStart(2,'0')}`};
export const when1=t=>{const d=new Date(t);return `${d.getMonth()+1}/${d.getDate()}`};
export const longday=t=>{const d=new Date(t);return `${d.getMonth()+1}월 ${d.getDate()}일 ${WD[d.getDay()]}요일`};
export async function copy(t){try{await navigator.clipboard.writeText(t);return true}catch(e){const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}a.remove();return ok}}
