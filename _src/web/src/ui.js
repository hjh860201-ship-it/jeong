// small view helpers: no framework, strings in, events delegated by data-a
export const $=(s,r=document)=>r.querySelector(s);
export const $$=(s,r=document)=>[...r.querySelectorAll(s)];
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const P={
 home:'<path d="M4.2 10.6L12 4l7.8 6.6v7.6a1.8 1.8 0 0 1-1.8 1.8H6a1.8 1.8 0 0 1-1.8-1.8z"/><path d="M9.6 15.6h4.8"/>',home1:'<path d="M4.2 10.6L12 4l7.8 6.6v7.6a1.8 1.8 0 0 1-1.8 1.8H6a1.8 1.8 0 0 1-1.8-1.8z" fill="currentColor"/><path d="M9.6 15.6h4.8" stroke="var(--paper)"/>',
 test:'<circle cx="12" cy="13.4" r="7.4"/><path d="M12 13.4V9.2M9.6 2.9h4.8M18.4 6.2l1.3 1.3"/>',test1:'<circle cx="12" cy="13.4" r="7.4" fill="currentColor"/><path d="M12 13.4V9.2" stroke="var(--paper)"/><path d="M9.6 2.9h4.8M18.4 6.2l1.3 1.3"/>',
 part:'<path d="M4 9.5v5M8 7v10M12 4.5v15M16 7v10M20 9.5v5" stroke-width="2.3"/>',part1:'<path d="M4 9.5v5" stroke="var(--p1)" stroke-width="3.1"/><path d="M8 7v10" stroke="var(--p2)" stroke-width="3.1"/><path d="M12 4.5v15" stroke="var(--p3)" stroke-width="3.1"/><path d="M16 7v10" stroke="var(--p4)" stroke-width="3.1"/><path d="M20 9.5v5" stroke="var(--p5)" stroke-width="3.1"/>',
 card:'<rect x="3.5" y="8" width="13.4" height="11.6" rx="2"/><path d="M7.2 4.6h11.1a2.2 2.2 0 0 1 2.2 2.2v8.6"/>',card1:'<rect x="3.5" y="8" width="13.4" height="11.6" rx="2" fill="currentColor"/><path d="M7.2 4.6h11.1a2.2 2.2 0 0 1 2.2 2.2v8.6"/>',
 log:'<path d="M4.5 19.5h15M6.5 15.5v-3M12 15.5V5M17.5 15.5V9" stroke-width="2.1"/>',log1:'<path d="M4.5 19.5h15"/><path d="M6.5 15.5v-3M12 15.5V5M17.5 15.5V9" stroke-width="4"/>',
 gear:'<path d="M4 7.5h9M17.5 7.5H20M4 16.5h2.5M11 16.5h9"/><circle cx="15.2" cy="7.5" r="2.3"/><circle cx="8.8" cy="16.5" r="2.3"/>',
 back:'<path d="M15 5l-7 7 7 7"/>',next:'<path d="M9 5l7 7-7 7"/>',prev:'<path d="M17.5 6v12L8.5 12z" fill="currentColor"/><path d="M6 6v12"/>',skip:'<path d="M6.5 6v12l9-6z" fill="currentColor"/><path d="M18 6v12"/>',play:'<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>',pause:'<path d="M8.5 6v12M15.5 6v12" stroke-width="3"/>',stop:'<rect x="7" y="7" width="10" height="10" fill="currentColor"/>',
 ok:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',no:'<path d="M7 7l10 10M17 7L7 17"/>',mic:'<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>',redo:'<path d="M19.5 12a7.5 7.5 0 1 1-2.4-5.5M19.5 3.5v4.2h-4.2"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',copy:'<rect x="8.5" y="8.5" width="11" height="11" rx="1.5"/><path d="M15.5 5.5v-1h-11v11h1"/>',share:'<path d="M12 15V4M8 7.5L12 3.5l4 4M5 12v7.5h14V12"/>',down:'<path d="M12 4v11M8 11.5l4 4 4-4M5 20h14"/>',
 eye:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',pen:'<path d="M5 19l1-4L16.5 4.5l3 3L9 18z"/>',bin:'<path d="M5 7h14M10 7V4.5h4V7M7 7l.8 12.5h8.4L17 7"/>',ear:'<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3.5" y="14" width="4" height="6" rx="1.5"/><rect x="16.5" y="14" width="4" height="6" rx="1.5"/>',lock:'<rect x="5.5" y="10.5" width="13" height="9.5" rx="1.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>'};
export const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${P[n]||''}</svg>`;
export const attrs=o=>Object.entries(o||{}).map(([k,v])=>v===false||v==null?'':v===true?` ${k}`:` ${k}="${esc(v)}"`).join('');
// button with an action name and a string argument
export const btn=(a,label,o={})=>{const{c='',v,i,...r}=o;return `<button type="button" class="btn ${c}" data-a="${a}"${v!=null?` data-v="${esc(v)}"`:''}${attrs(r)}>${i?ic(i):''}${label}</button>`};
export const pl=(id,label='듣기')=>`<button type="button" class="pl" data-a="say" data-v="${esc(id)}" aria-label="${esc(label)}">${ic('play')}</button>`;
// segmented control: [value, label] or [value, title, explanation]
export const seg=(a,list,cur)=>`<div class="seg${list[0][2]?' two':''}" role="group">${list.map(([v,l,d])=>`<button type="button" data-a="${a}" data-v="${esc(v)}" aria-pressed="${String(v)===String(cur)}">${l}${d?`<small>${d}</small>`:''}</button>`).join('')}</div>`;
const inner=(t,s,o)=>`${o.pre||''}<div><b>${t}</b>${s?`<span class="sm${o.en?' en':''}"${o.en?' lang="en"':''}>${s}</span>`:''}</div>${o.post||''}${o.nx===false?'':ic(o.i||'next')}`;
export const row=(a,v,t,s,o={})=>`<button type="button" class="row" data-a="${a}" data-v="${esc(v)}">${inner(t,s,o)}</button>`;
export const link=(h,t,s,o={})=>`<a class="row" href="${esc(h)}">${inner(t,s,o)}</a>`;
export const num=(p,c='')=>`<span class="nb p${p} ${c}" aria-hidden="true">${p}</span>`;
// page heads. Plain: white with a bar that stays at the top; part: in the colour of the part; stage: dark, for scores
const bar=(o,c,t)=>`<div class="bar${c?' '+c:''}">${o.back?`<a class="ic" href="${o.back}" aria-label="뒤로">${ic('back')}</a>`:''}<b aria-hidden="true">${t}</b>${o.r||''}</div>`;
export const top=(t,o={})=>(o.back?bar(o,'',t):'')+`<header class="top${o.back?' sub':''}" data-tc="paper"><div>${o.s?`<span class="sm">${o.s}</span>`:''}<h1 tabindex="-1">${t}</h1></div>${!o.back&&o.r||''}</header>`;
export const phead=(p,t,o={})=>bar({back:o.back||'#/p',r:o.r},'p'+p+(o.big?' hi':''),o.big?`Part ${p} ${t}`:t)+`<header class="phd p${p}${o.big?' big':''}" data-tc="p${p}"${o.big?` style="view-transition-name:pf${p}"`:''}><div>${o.s&&!o.big?`<span>${o.s}</span>`:''}<h1 tabindex="-1"${o.big?` aria-label="Part ${p} ${t}"`:''}>${o.big?`<i>${p}</i>`:''}${t}</h1>${o.s&&o.big?`<span>${o.s}</span>`:''}</div>${o.art||''}${o.x||''}</header>`;
export const stage=(t,o={},h='')=>(o.back?bar(o,'st',t):'')+`<header class="stage" data-tc="stage">${o.back?'':`<div class="bar st in"><span>${o.s||''}</span>${o.r||''}</div>`}<h1 tabindex="-1">${t}</h1>${o.back&&o.s?`<span class="sm">${o.s}</span>`:''}${h}</header>`;
/* ---------- the score dial: where I am, where the goal is ---------- */
const DY=194,pt=(r,a)=>[180+r*Math.sin(a*Math.PI/180),DY-r*Math.cos(a*Math.PI/180)],xy=(r,a)=>pt(r,a).map(v=>v.toFixed(1)).join(' '),arc=(r,a,b)=>`M${xy(r,a)}A${r} ${r} 0 0 1 ${xy(r,b)}`;
const SC={200:[100,200,5,10,20],3:[0,3,.25,.5,1],5:[0,5,.5,.5,1],10:[0,10,1,1,2]};
export function dial(o){const[lo,hi,st,md,mj]=SC[o.max]||SC[200],A=v=>-62+(Math.max(lo,Math.min(hi,v))-lo)/(hi-lo)*124,has=o.v!=null&&o.v!=='',v=has?+o.v:lo,a=A(v),g=o.goal,is=(x,m)=>Math.abs(x/m-Math.round(x/m))<1e-6;let t='';
  for(let i=0,n=Math.round((hi-lo)/st);i<=n;i++){const x=lo+i*st,M=is(x,mj),m=is(x,md),r=g!=null&&x>=g-1e-6,q=pt(173,A(x));t+=`<path d="M${xy(M?146:m?149:152,A(x))}L${xy(158,A(x))}" class="${r?'r':has&&x<=v+1e-6?'l':''}" stroke-width="${M?3:m?2:1.4}"/>`;if(M)t+=`<text x="${q[0].toFixed(1)}" y="${(q[1]+4.5).toFixed(1)}" class="${r?'r':''}">${x}</text>`}
  return`<div class="dial ring${o.go?' go':''}"><svg viewBox="0 0 360 190" aria-hidden="true"><path class="tr" d="${arc(134,-62,62)}"/>${g!=null?`<path class="gl" d="${arc(134,A(g),62)}"/>`:''}${has&&a>-61?`<path class="lit" pathLength="1" d="${arc(134,-62,a)}"/>`:''}${t}<path class="nd" style="--a:${a.toFixed(1)}deg" d="M180 32L183.6 104H176.4Z"/></svg><div class="dn"><b${String(o.big??o.v).length>4?' class="t"':''}>${o.big??o.v}</b><span>${o.cap||''}</span></div></div>`}
// small pictures of what each part asks for: lines to read, answers of 15, 15 and 30 seconds, a schedule, 60 seconds split into steps
const GL={1:'<path d="M4 12h38M58 12h34M4 32h22M42 32h44M4 52h52" stroke-width="7"/><path d="M53 3l-6 18M37 23l-6 18M72 43l-6 18M78 43l-6 18" stroke-width="3" opacity=".55"/>',
 3:'<path d="M32 4h24a6 6 0 0 1 6 6v2a6 6 0 0 1-6 6H26v-8a6 6 0 0 1 6-6z" fill="currentColor" stroke="none" opacity=".42"/><path d="M32 25h24a6 6 0 0 1 6 6v2a6 6 0 0 1-6 6H26v-8a6 6 0 0 1 6-6z" fill="currentColor" stroke="none" opacity=".66"/><path d="M32 46h54a6 6 0 0 1 6 6v2a6 6 0 0 1-6 6H26v-8a6 6 0 0 1 6-6z" fill="currentColor" stroke="none"/><path d="M6 11h10M6 32h10M6 53h10" stroke-width="5" opacity=".55"/>',
 4:'<rect x="4" y="4" width="88" height="56" rx="6" stroke-width="3.4"/><path d="M4 18h88" stroke-width="3.4"/><path d="M14 29h14M14 39h14M14 49h14" stroke-width="4.4"/><path d="M38 29h42M38 49h34" stroke-width="4.4" opacity=".55"/><path d="M38 39h46" stroke-width="2.4"/>',
 5:'<path d="M8 60V46M24 60V35M40 60V40M58 60V6M76 60V43" stroke-width="11" stroke-linecap="butt"/><path d="M2 62h90" stroke-width="2.4" opacity=".5"/>'};
export const glyph=p=>`<svg class="gl" viewBox="0 0 96 64" aria-hidden="true">${GL[p]||''}</svg>`;
// ---- marked passage -> html
export const passage=r=>esc(r).replace(/\{([^|}]*)\|[^}]*\}/g,'$1').replace(/\s*\/\/\s*/g,' <u>//</u> ').replace(/\s\/\s/g,' <u>/</u> ').replace(/\*([^*]+)\*/g,'<b>$1</b>').replace(/\^/g,'<span class="ar" aria-label="올림">↗</span>').replace(/_/g,'<span class="ar" aria-label="내림">↘</span>');
export const plain=s=>s.replace(/\{([^|}]*)\|[^}]*\}/g,'$1').replace(/\/\/?/g,' ').replace(/[*^_]/g,'').replace(/\s+/g,' ').trim();
export const star=s=>esc(s).replace(/\*([^*]+)\*/g,'<b>$1</b>').replace(/\^/g,'<span class="ar">↗</span>').replace(/_/g,'<span class="ar">↘</span>');
// ---- toast and bottom sheet
let tt;export function toast(m,ms=2600){let t=$('#to');if(!t){t=document.createElement('div');t.id='to';t.setAttribute('role','status');document.body.append(t)}t.innerHTML=`<span>${esc(m)}</span>`;clearTimeout(tt);tt=setTimeout(()=>t.remove(),ms)}
let shut=null;export const sheetOpen=()=>!!shut;
export function sheet(html,o={}){
  if(shut)shut();const d=document.createElement('div'),back=document.activeElement;d.id='sh';if(o.cls)d.className=o.cls;d.innerHTML=`<div role="dialog" aria-modal="true" tabindex="-1"${o.label?` aria-label="${o.label}"`:''}>${html}</div>`;document.body.append(d);
  const box=d.firstChild;(o.focus?$(o.focus,box):box)?.focus({preventScroll:true});
  let cw=null;try{if('CloseWatcher'in window&&!o.must){cw=new CloseWatcher();cw.onclose=()=>{cw=null;shut&&shut(null)}}}catch(e){}
  return new Promise(res=>{shut=v=>{if(!shut)return;shut=null;if(cw){const w=cw;cw=null;try{w.destroy()}catch(e){}}o.onclose&&o.onclose();d.remove();document.removeEventListener('keydown',k);back&&back.isConnected&&back.focus({preventScroll:true});res(v)};
    const k=e=>{if(e.key==='Escape'&&!o.must){e.preventDefault();shut(null)}else if(e.key==='Tab'){const f=$$('button:not(:disabled),a[href],input,textarea,select',box).filter(x=>x.offsetParent);if(!f.length)return;if(e.shiftKey&&(document.activeElement===f[0]||document.activeElement===box)){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&document.activeElement===f[f.length-1]){e.preventDefault();f[0].focus()}}};document.addEventListener('keydown',k);
    d.addEventListener('click',e=>{if(e.target===d&&!o.must)return shut(null);const b=e.target.closest('[data-r]');if(b){e.stopPropagation();const v=o.read?o.read(b.dataset.r,box):b.dataset.r;if(v!==undefined)shut(v)}});o.init&&o.init(box,v=>shut&&shut(v))});
}
export const closeSheet=v=>shut&&shut(v);
export const ask=(t,p,yes,no='취소',o={})=>sheet(`<h2>${t}</h2><p class="sm">${p}</p><div class="bts"><button class="btn w ${o.d?'d':'p'}" data-r="y">${yes}</button><button class="btn w q" data-r="n">${no}</button></div>`,o).then(v=>v==='y');
export const env={bip:null};
export const still=()=>{try{return matchMedia('(prefers-reduced-motion:reduce)').matches}catch(e){return true}};
export const buzz=ms=>{try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}};
export const wait=ms=>new Promise(r=>setTimeout(r,ms));
export const mmss=s=>{s=Math.max(0,Math.ceil(s-.02));return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`};
export const mb=n=>n<1e6?`${Math.max(1,Math.round(n/1e3))}KB`:`${(n/1e6).toFixed(n<1e7?1:0)}MB`;
const WD='일월화수목금토';
export const dayKey=(t=Date.now())=>{const d=new Date(t);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
export const when=t=>{const d=new Date(t);return `${d.getMonth()+1}월 ${d.getDate()}일(${WD[d.getDay()]}) ${d.getHours()}:${String(d.getMinutes()).padStart(2,'0')}`};
export const when1=t=>{const d=new Date(t);return `${d.getMonth()+1}/${d.getDate()}`};
export const longday=t=>{const d=new Date(t);return `${d.getMonth()+1}월 ${d.getDate()}일 ${WD[d.getDay()]}요일`};
export async function copy(t){try{await navigator.clipboard.writeText(t);return true}catch(e){const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}a.remove();return ok}}
