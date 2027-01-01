import {env,$,$$,esc,ic,toast,sheet,ask,closeSheet,sheetOpen,copy,wait,when1,dayKey,mb,btn,still,buzz} from './ui.js';
import {T,item,groups,QS,MY,FILES,VER,photo} from './content.js';
import {S,save,kv,SESS,loadSessions,getS,saveS,delS,addS,today,replaceState,oldPhotos,dropOld} from './store.js';
import {play,stop,playing,wavePlay,wavePlaying,waveStop,unlock,mic,micErr,micCan,meter,decode,beep,info,pack} from './media.js';
import {asr,asrCheck,asrLoad,asrDrop} from './asr.js';
import {add,catchUp,retext,textOn} from './proc.js';
import {begin,running,quit} from './run.js';
import {speak} from './speak.js';
import * as V from './views.js';
import * as C from './cards.js';
import * as I from './drill.js';
import {sum,prompt,bindWaves} from './review.js';
import {unlockMy} from './my.js';
import {vad} from '../asr/vad.js';
/* ---------- routes ---------- */
let logN=20,use=null;
const TABS=[['#/','홈','home'],['#/t','모의고사','test'],['#/p','파트별','part'],['#/c','암기','card'],['#/h','기록','log']];
const RT=[[/^#\/?$/,()=>V.home(),0],[/^#\/t$/,()=>V.tests(),1],[/^#\/p$/,()=>V.partsHome(),2],[/^#\/p\/([1-5])$/,m=>V.part(m[1]),2],[/^#\/q\/([\w.]+)$/,m=>V.group(m[1]),2],[/^#\/r\/(\d+)$/,m=>V.result(m[1]),4],[/^#\/h$/,()=>V.log(logN),4],[/^#\/s$/,()=>V.settings(use),0],
 [/^#\/c$/,()=>C.cards(),3],[/^#\/c\/go\/(\w+)$/,m=>C.go(m[1]),3],[/^#\/c\/list\/(\w+)$/,m=>C.list(m[1]),3],[/^#\/c\/listen\/(\w+)$/,m=>C.listen(m[1]),3],[/^#\/c\/story(?:\/(\d+))?$/,m=>C.story(m[1]),3],[/^#\/c\/script(?:\/(\d+))?$/,m=>C.script(m[1]),3],
 [/^#\/d\/words$/,()=>V.words(),2],[/^#\/d\/nums$/,()=>C.go('nums'),2],[/^#\/d\/idea$/,()=>I.idea(),2],[/^#\/d\/frames\/([2-5])$/,m=>V.frames(m[1]),2]];
const M=()=>$('main');let cur='',stack=[],late=false;
// the colour of the phone's status bar follows the top of the screen
const tint=()=>{const r=getComputedStyle(document.documentElement),n=running()?'':$('[data-tc]',M())?.dataset.tc||'bg',c=running()?'#1c1a20':r.getPropertyValue('--'+n).trim();$$('meta[name=theme-color]').forEach(m=>{if(c)m.content=c})};
// a part grows from its colour band into its own page and back; every other change is instant
const PAIR=(a,b)=>/^#\/p\/\d$/.test(a)?/^#\/(p)?$/.test(b):/^#\/p\/\d$/.test(b)&&/^#\/(p)?$/.test(a);
function draw(o={}){const h=location.hash||'#/';if(h!==cur&&PAIR(cur,h)&&document.startViewTransition&&!still()&&document.visibilityState==='visible'){try{const t=document.startViewTransition(()=>paint(o));t.ready.catch(()=>{});t.finished.catch(()=>{});t.updateCallbackDone.catch(()=>{});return}catch(e){}}paint(o)}
function paint(o={}){const h=location.hash||'#/';if(/^#my=/.test(h))return;let html=null,tab=0;for(const[r,f,t]of RT){const m=h.match(r);if(m){try{html=f(m)}catch(e){console.error(e);html='<header class="top"><h1 tabindex="-1">화면을 그리지 못했어요</h1></header><section class="sec"><p>'+esc(e.message)+'</p></section>'}tab=t;break}}
  if(html==null){if(h!=='#/')return location.replace('#/');html=''}
  const m=M(),same=h===cur,y=scrollY,op=same?$$('details[open]',m).map(d=>$$('details',m).indexOf(d)+'|'+(d.closest('[data-q]')?.dataset.q??'')+'|'+d.querySelector('summary').textContent):[],val=same?$$('input[type=text]',m).map(x=>[x.id,x.value]):[];
  m.innerHTML=html;$('#tabs').innerHTML=`<div>${TABS.map(([u,l,i],k)=>`<a href="${u}"${k===tab?' aria-current="page"':''}>${ic(k===tab?i+'1':i)}<span>${l}</span></a>`).join('')}</div>`;
  if(same){const D=$$('details',m);op.forEach(k=>{const[i,q,t]=k.split('|');const d=D.find(d=>(d.closest('[data-q]')?.dataset.q??'')===q&&d.querySelector('summary').textContent===t&&!d.open)||D[+i];if(d)d.open=true});val.forEach(([i,v])=>{const x=i&&$('#'+i,m);if(x&&v)x.value=v})}
  const r=h.match(/^#\/r\/(\d+)$/);if(r){const s=getS(r[1]);if(s){bindWaves(s,m);if(m.querySelector('.ring'))setTimeout(()=>{s._seen=1},1400)}}
  C.swipe(draw);mark();tint();if(same)scrollTo(0,y);else{cur=h;const k=stack.lastIndexOf(h);if(o.back&&k>=0){const p=pos.get(h)||0;stack.length=k+1;scrollTo(0,p)}else{stack.push(h);scrollTo(0,0)}const t=$('h1',m);if(t){t.focus({preventScroll:true});document.title=(h==='#/'?'':(t.getAttribute('aria-label')||t.textContent)+' | ')+'토익스피킹 모의고사'}}}
const pos=new Map();let pop=false;
addEventListener('popstate',()=>{pop=true});addEventListener('scroll',()=>{if(cur)pos.set(cur,scrollY)},{passive:true});
function route(){const h=location.hash;if(/^#my=/.test(h))return openMy(h.slice(4));
  if(running()){if(h!=='#/run'){history.pushState(null,'','#/run');if(!sheetOpen())quit();else closeSheet('go')}return}
  if(h==='#/run')return location.replace('#/');
  if(sheetOpen())closeSheet(null);if(!/^#\/c\/listen/.test(h))C.listenStop();if(h!=='#/d/idea')I.ideaStop();if(h!==cur)stop();
  const b=pop&&stack.length>1&&stack[stack.length-2]===h;pop=false;draw({back:b});if(h==='#/s')stats()}
addEventListener('hashchange',route);
// redraw without disturbing someone who is typing
let up=false;const soft=()=>{if(!up||running()||/^#my=/.test(location.hash))return;const a=document.activeElement;if(sheetOpen()||(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&M().contains(a))){late=true;return}late=false;draw()};
document.addEventListener('focusout',()=>{if(late)setTimeout(()=>{if(late)soft()},150)});
async function openMy(k){try{if(await unlockMy(k)){toast('내 암기 문장을 열었어요. 이 휴대폰에서는 계속 열려 있어요.',3600);location.replace('#/c')}else location.replace('#/')}catch(e){console.warn(e);toast('링크가 맞지 않아요. 링크 전체를 다시 눌러 주세요.',4000);location.replace('#/')}}
/* ---------- playing state ---------- */
function mark(){const t=playing();$$('[data-a=say]').forEach(b=>{const on=t&&b.dataset.v===t;if(b.classList.contains('on')!==!!on){b.classList.toggle('on',!!on);const v=b.querySelector('svg');if(v)v.outerHTML=ic(on?'pause':'play')}})}
document.addEventListener('au',mark);
document.addEventListener('wv',e=>{if(e.detail.on&&!e.detail.t){today().pl++;save()}});
document.addEventListener('item',e=>{if(location.hash==='#/r/'+e.detail.id||/^#\/(t|h)?$/.test(location.hash))soft()});
let as='';document.addEventListener('asr',()=>{const b=$('#asrb');if(asr.state==='load'&&as==='load'&&b){const p=asr.tot?Math.min(1,asr.got/asr.tot):0;b.querySelector('b').textContent=p<1?`글자 변환 파일 받는 중 ${mb(asr.got)} / ${mb(asr.tot)}`:'글자 변환을 준비하는 중';b.querySelector('.prog span').style.width=(p*100).toFixed(1)+'%';return}
  if(as!==asr.state){const was=as;as=asr.state;if(asr.state==='ready'&&was==='load'&&first){first=false;toast('글자 변환 준비가 끝났어요.')}soft()}});let first=false;
/* ---------- starting something ---------- */
const go=c=>{begin(c);setTimeout(tint,0)};
const startPart=(p,keys,o={})=>go({kind:'part',part:+p,title:`Part ${p}만`,mode:o.mode||S.set.pmode,dir:false,keys});
const startPool=(p,src,n,mode)=>{const g=V.pool(+p,src).slice(0,+n);if(!g.length)return toast('아직 점수가 나온 문제가 없어요.');startPart(p,g.flatMap(x=>x.keys),{mode})};
const rnd=a=>a[Math.floor(Math.random()*a.length)];
function same(p){p=+p;const ks=Object.keys(today().a).filter(k=>item(k)&&item(k).part===p).sort((a,b)=>S.done[b].t-S.done[a].t);let gs=[...new Set(ks.map(k=>item(k).g))];
  if(!gs.length){const l=Object.entries(S.done).filter(([k])=>item(k)&&item(k).part===p).sort((a,b)=>b[1].t-a[1].t)[0];if(!l){toast('먼저 새 질문에 답해 보세요.');return startPool(p,'new',p===3?2:1)}gs=[item(l[0]).g]}
  const A=[...groups(p),...groups(p,'test')];startPart(p,gs.slice(0,p===3?2:1).reverse().flatMap(g=>{const x=A.find(y=>y.g===g);return x?x.keys:ks.filter(k=>item(k).g===g)}))}
function weak(){const A=[1,2,3,4,5].flatMap(p=>V.pool(p,'low').map(g=>({g,r:V.gScore(g)}))).filter(x=>x.r<.85).sort((a,b)=>a.r-b.r).slice(0,5).map(x=>x.g);if(!A.length)return toast('아직 낮은 점수를 받은 문제가 없어요.');const k=A.flatMap(g=>g.keys.filter(k=>g.keys.length===1||item(k).part===4||!S.done[k]||S.done[k].l==null||S.done[k].l<.85)).sort((a,b)=>item(a).n-item(b).n);go({kind:'part',title:'점수 낮은 문제',mode:S.set.pmode,keys:k})}
function quick(){const L=[...groups(3),...groups(3,'test')].flatMap(g=>g.keys).filter(k=>item(k).n<7||Math.random()<.4);const k=L.map(x=>[Math.random()+(S.done[x]?0.35:0),x]).sort((a,b)=>a[0]-b[0]).slice(0,10).map(x=>x[1]);go({kind:'quick',part:3,title:'첫 문장 빨리 꺼내기',mode:'real',keys:k,prep:3,resp:8})}
function mix(){const t=T.map((_,i)=>i).sort(()=>Math.random()-.5),age=p=>t.slice().sort((a,b)=>{const f=i=>QS[p].reduce((m,n)=>m+((S.done[`t${i}.${n}`]||{}).c||0),0);return f(a)-f(b)});const keys=[1,2,3,4,5].flatMap((p,j)=>{const i=age(p)[j%3];return QS[p].map(n=>`t${i}.${n}`)});go({kind:'test',title:'무작위 모의고사',mode:S.set.mode,dir:S.set.dir,keys})}
/* ---------- sheets ---------- */
// a photo over the whole screen: fills the height, slide sideways to look around
const zoom=n=>{const it=item('d2.'+n);return sheet(`<img src="${photo(n)}" width="1320" height="880" alt="${esc(it?it.ko:'사진')}"><button type="button" class="ic" data-r="x" aria-label="닫기">${ic('no')}</button><p><span>옆으로 밀어서 구석까지 보세요</span></p>`,{cls:'zm',label:'사진 크게 보기',init(b,end){const c=()=>{b.scrollLeft=(b.scrollWidth-b.clientWidth)/2;if(b.scrollWidth<=b.clientWidth+4)$('p',b).hidden=true};const i=$('img',b);i.complete?c():i.onload=c;requestAnimationFrame(c);b.addEventListener('click',e=>{if(e.target===b||e.target===i)end(null)});setTimeout(()=>b.addEventListener('scroll',()=>{$('p',b).hidden=true},{passive:true}),450)}})};
const noteForm=(n={})=>sheet(`<h2>${n.id?'표현 고치기':'막힌 표현 적기'}</h2><div class="fld"><b><label for="nk">하고 싶었던 말</label></b><input type="text" id="nk" maxlength="200" value="${esc(n.ko||'')}" placeholder="예: 그 덕분에 시간을 아낄 수 있었어요"></div><div class="fld"><b><label for="ne">영어로</label></b><input type="text" id="ne" maxlength="300" lang="en" autocapitalize="sentences" value="${esc(n.en||'')}" placeholder="Thanks to that, I could save time."></div><p class="sm" style="margin:8px 0 14px">영어가 떠오르지 않으면 비워 두고 나중에 적어도 돼요.</p><div class="bts"><button class="btn p w" data-r="ok">저장</button>${n.id?'<button class="btn w q" data-r="del">이 표현 지우기</button>':''}<button class="btn w q" data-r="x">취소</button></div>`,{focus:n.ko?'#ne':'#nk',read:(r,b)=>{if(r==='del')return{del:1};if(r!=='ok')return null;const ko=$('#nk',b).value.trim(),en=$('#ne',b).value.trim();if(!ko&&!en){$('#nk',b).focus();return undefined}return{ko,en}}});
async function note(k){const v=await noteForm();if(!v)return;S.notes.unshift({id:Date.now(),ko:v.ko,en:v.en,t:Date.now(),...(k&&item(k)?{src:`${item(k).src}, ${item(k).ko}`}:{})});today().nt++;save();toast('적어 두었어요. 암기 탭에서 카드로 나와요.');if(!running())soft()}
async function miccheck(){unlock();stop();let au=null,off=null;
  await sheet(`<h2>마이크 확인</h2><p class="sm">단추를 누르고 4초 동안 아무 말이나 해 보세요. 바로 들려 드릴게요.</p><canvas id="sl"></canvas><p id="mr" role="status" style="min-height:48px"></p><div class="bts"><button class="btn p w" id="mg">${ic('mic')}<span>녹음 시작</span></button><button class="btn w q" data-r="x">닫기</button></div>`,{onclose(){off&&off();mic.close();au&&au.pause();soft()},init(b){const g=$('#mg',b),m=$('#mr',b);g.onclick=async()=>{g.disabled=true;au&&au.pause();try{await mic.open()}catch(e){const x=micErr(e);m.innerHTML=`<b>${esc(x[0])}</b><br>${esc(x[1])}`;g.disabled=false;return}
    beep(980,150);await wait(180);mic.start();off=meter($('#sl',b));for(let n=4;n;n--){m.textContent=`녹음 중 ${n}`;await wait(1000);if(!b.isConnected)return}off();off=null;const bl=await mic.stop();mic.close();g.disabled=false;g.lastChild.textContent='다시 녹음';
    if(!bl){m.innerHTML='<b>녹음 파일이 만들어지지 않았어요.</b> 크롬을 껐다 켜고 다시 해 주세요.';return}
    try{const v=vad(await decode(bl));if(v.peak<-58||!v.seg.length){m.innerHTML='<b>소리가 거의 들어오지 않았어요.</b> 이어폰을 빼거나 마이크 구멍을 막지 않았는지 보고 다시 해 주세요.'}else{m.innerHTML=`<b>잘 녹음됐어요.</b> 지금 나오는 소리가 내 목소리면 준비가 끝난 거예요.`;S.set.mick=Date.now();save()}}catch(e){m.textContent='녹음은 됐는데 확인하지 못했어요. 소리를 들어 보세요.'}
    au=new Audio(URL.createObjectURL(bl));au.play().catch(()=>{})}}})}
async function edit(v){const[id,i]=v.split('.').map(Number),s=getS(id),x=s&&s.items[i];if(!x)return;const r=await sheet(`<h2>내 답변 글자 고치기</h2><p class="sm">잘못 받아쓴 단어만 고쳐 주세요. 점수도 다시 계산해요.</p><textarea id="ed" lang="en" style="min-height:190px">${esc(x.text)}</textarea><div class="bts" style="margin-top:12px"><button class="btn p w" data-r="ok">저장하고 다시 채점</button><button class="btn w q" data-r="x">취소</button></div>`,{focus:'#ed',read:(r,b)=>r==='ok'?$('#ed',b).value:null});if(r!=null&&r.trim()!==x.text){retext(s,i,r);toast('다시 채점했어요.')}}
function getAsr(){if(asr.state==='ready'||asr.state==='saved'){toast('이미 받아 두었어요.');return}if(asr.state==='load')return;first=true;asrLoad().then(()=>{const r=location.hash.match(/^#\/r\/(\d+)/),s=r?getS(r[1]):SESS[0];if(s)catchUp(s);soft()}).catch(()=>soft())}
/* ---------- storage ---------- */
const MED='media-1';
async function stats(){let off=null,us=null;try{const c=await caches.open(MED),k=new Set((await c.keys()).map(r=>r.url));const n=FILES.list.filter(f=>k.has(new URL(f[0],document.baseURI).href));off=n.reduce((a,f)=>a+f[1],0)/FILES.all}catch(e){}try{us=(await navigator.storage.estimate()).usage}catch(e){}use={off,use:us};if(location.hash==='#/s')soft()}
let dl=false;async function offline(){if(dl)return;if(!window.caches)return toast('이 브라우저에서는 쓸 수 없어요.');const c=await caches.open(MED),h=new Set((await c.keys()).map(r=>r.url)),L=FILES.list.filter(f=>!h.has(new URL(f[0],document.baseURI).href)),left=L.reduce((a,f)=>a+f[1],0);
  if(!L.length)return toast('이미 모두 받아 두었어요.');if(!await ask('모두 받아 둘까요?',`앞으로 ${mb(left)}를 받아요. 와이파이에서 하는 게 좋아요.`,`받기 (${mb(left)})`))return;dl=true;let got=0,bad=0;
  const w=async()=>{while(L.length){const f=L.shift();try{const r=await fetch(f[0]);if(!r.ok)throw 0;await c.put(new URL(f[0],document.baseURI).href,r)}catch(e){bad++}got+=f[1];const o=$('#off');if(o)o.textContent=`받는 중 ${mb(got)} / ${mb(left)}`}};await Promise.all([w(),w(),w()]);dl=false;toast(bad?`${bad}개를 받지 못했어요. 다시 눌러 주세요.`:'모두 받아 두었어요. 인터넷 없이도 쓸 수 있어요.',3600);stats()}
function backup(){const d={app:'toss',v:2,at:Date.now(),S:{...S},sess:SESS.map(s=>({...s,_seen:undefined,items:s.items.map(x=>({...x,pk:x.pk?[...x.pk]:undefined,rec:undefined,...(x.rec?{gone:1}:{})}))}))};const u=URL.createObjectURL(new Blob([JSON.stringify(d)],{type:'application/json'}));save1(u,`toss_backup_${dayKey()}.json`);toast('백업 파일을 저장했어요.')}
const save1=(u,n)=>{const a=document.createElement('a');a.href=u;a.download=n;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2e4)};
async function restore(f){try{const d=JSON.parse(await f.text());if(d.app!=='toss'||!d.S)throw new Error('format');let n=0;if(d.S.cv!==2){(d.sess||[]).forEach(oldPhotos);dropOld(d.S.done||{})}
    for(const s of d.sess||[]){if(SESS.some(x=>x.id===s.id))continue;s.items.forEach(x=>{if(x.pk)x.pk=Uint8Array.from(x.pk)});SESS.push(s);await kv.set('s_'+s.id,s);n++}SESS.sort((a,b)=>b.id-a.id);
    for(const k in d.S.done||{}){const a=S.done[k],b=d.S.done[k];if(!a||(b.t||0)>(a.t||0))S.done[k]=b}for(const k in d.S.days||{})if(!S.days[k])S.days[k]=d.S.days[k];for(const k in d.S.week||{})if(!S.week[k])S.week[k]=d.S.week[k];for(const k in d.S.card||{})if(!S.card[k])S.card[k]=d.S.card[k];for(const x of d.S.notes||[])if(!S.notes.some(y=>y.id===x.id))S.notes.push(x);save();toast(`답변 기록 ${n}개를 불러왔어요.`);draw()}catch(e){toast('이 앱에서 만든 백업 파일이 아니에요.',3600)}}
async function wipe(){if(!await ask('모두 지울까요?','녹음, 점수, 적은 표현이 모두 사라지고 되돌릴 수 없어요. 먼저 백업 파일을 만들어 두는 게 좋아요.','모두 지우기','취소',{d:1}))return;for(const k of(await kv.keys())||[])await kv.del(k);SESS.length=0;const t=S.set;replaceState({set:t,mig:1,cv:2});toast('모두 지웠어요.');draw();stats()}
const theme=()=>{const r=document.documentElement;if(S.set.theme==='auto')delete r.dataset.theme;else r.dataset.theme=S.set.theme;tint()};
/* ---------- actions ---------- */
const PL=v=>{const r=v.match(/^(.*?)(?:#(\d+))?(?:@([\d.]+))?$/);return[r[1],{part:r[2]!=null?+r[2]:null,rate:r[3]?+r[3]:1,tag:v}]};
const A={
  async say(v){unlock();if(playing()===v)return stop();const r=await play(...PL(v));if(r==='fail')toast(navigator.onLine===false?'인터넷이 끊겨 소리를 받지 못했어요.':'소리를 불러오지 못했어요. 다시 눌러 주세요.')},
  async sayall(v){unlock();if(playing()&&playing().startsWith(v.split('|')[0]))return stop();const[a,n]=v.split('|');for(let i=0;i<+n;i++){const r=await play(`${a}.${i}`);if(r!=='end')return;await wait(260)}},
  async wave(v){unlock();if(wavePlaying()===v)return waveStop();const r=await wavePlay(v);if(r==='fail')toast('이 녹음을 재생하지 못했어요.')},
  sayit(v,b){speak(b.dataset.t,{au:v||null})},
  edit,note(v){note(v)},async noteedit(v){const n=S.notes.find(x=>x.id===+v);if(!n)return;const r=await noteForm(n);if(!r)return;if(r.del){S.notes.splice(S.notes.indexOf(n),1);delete S.card['n.'+n.id]}else Object.assign(n,r);save();draw()},
  async saverec(v){const[id,i]=v.split('.').map(Number),s=getS(id),x=s.items[i],b=await kv.get(x.rec);if(!b)return toast('녹음 파일이 없어요.');save1(URL.createObjectURL(b),`toss_${s.kind==='test'?(s.set!=null?'test'+(s.set+1):'mix'):'part'+item(x.k).part}_Q${item(x.k).n}_${when1(s.id).replace('/','-')}.${/mp4/.test(b.type)?'m4a':'webm'}`)},
  again1(v){const it=item(v);startPart(it.part,[v],{mode:'prac'})},reproc(v){const[id,i]=v.split('.').map(Number),s=getS(id);delete s.items[i].err;add(s,i,true);soft()},
  q(v){const[id,i]=v.split('.').map(Number),s=getS(id);V.toggleQ(id,i);const c=document.querySelector(`.qc[data-q="${i}"]`);c.outerHTML=V.qcard(s,i);const n=document.querySelector(`.qc[data-q="${i}"]`);bindWaves(s,n);n.querySelector('.qh').focus({preventScroll:true});mark()},
  pick(v){V.setPick(+v);draw()},mode(v){S.set.mode=v;save();draw()},dir(v){S.set.dir=v==='1';save();draw()},
  test(v){go({kind:'test',set:+v,title:`모의고사 ${+v+1}회`,mode:S.set.mode,dir:S.set.dir,keys:[1,2,3,4,5,6,7,8,9,10,11].map(n=>`t${v}.${n}`)})},mix,
  resume(v){const s=getS(v);if(s)go(s)},zoom(v){zoom(+v)},async endit(v){const s=getS(v);s.end=1;await saveS(s,true);draw()},
  src(v){S.set.src[cur.slice(-1)]=v;save();draw()},cnt(v){S.set.cnt[cur.slice(-1)]=+v;save();draw()},pmode(v){S.set.pmode=v;save();draw()},
  part(v){startPool(v,S.set.src[v]||'new',S.set.cnt[v]||1)},open(v){location.hash='#/q/'+v},
  grp(v){const[g,m]=v.split('|'),p=+((g.match(/^d(\d)/)||g.match(/\.p(\d)/)||[])[1]),x=[...groups(p),...groups(p,'test')].find(y=>y.g===g);startPart(p,x.keys,{mode:m})},
  quick,weak,redo(v){const s=getS(v),L=s.items.filter(x=>x.p!=null).sort((a,b)=>a.p/a.max-b.p/b.max),low=L.filter(x=>x.p/x.max<.8),k=(low.length?low:L.slice(0,3)).slice(0,6).map(x=>x.k).sort((a,b)=>item(a).n-item(b).n);go({kind:'part',title:'점수 낮은 문제',mode:S.set.pmode,keys:k})},
  task(v){const[a,b,c,d]=v.split('|');if(a==='go')startPool(b,c,d);else if(a==='same')same(b);else if(a==='note')note();else if(a==='deck')A.deck(b);else if(a==='hash')location.hash=b;else if(a==='last'){const p=+b,s=SESS.find(s=>s.kind!=='quick'&&(p?s.items.some(x=>x.rec&&item(x.k)&&item(x.k).part===p):s.kind==='test'));if(s)location.hash='#/r/'+s.id;else toast('아직 녹음한 답변이 없어요.')}},
  tick(v){const t=V.tasks()[+v];today().ok[v]=!t.done;buzz(12);save();draw()},hi(){S.set.hi=1;save();draw()},
  async install(){const e=env.bip;if(!e)return;env.bip=null;e.prompt();const r=await e.userChoice.catch(()=>null);if(r&&r.outcome==='accepted')toast('홈 화면에 설치하고 있어요.');draw()},
  asr:getAsr,async asrdrop(){if(await ask('글자 변환 파일을 지울까요?','다시 쓰려면 또 받아야 해요. 녹음과 점수는 그대로 남아요.','지우기','취소',{d:1}))asrDrop()},miccheck,offline,backup,wipe,
  theme(v){S.set.theme=v;save();theme();draw()},
  async fb(v){const s=getS(v);toast(await copy(prompt(s))?'복사했어요. Claude 채팅에 붙여넣어 주세요.':'복사하지 못했어요. 공유 단추를 써 주세요.',3200)},async fbs(v){const s=getS(v);try{await navigator.share({text:prompt(s)})}catch(e){}},
  week(v){const s=getS(v),o=sum(s),f=$('#wf').value.trim();if(!f){$('#wf').focus();return toast('다음 주에 고칠 것을 한 가지 적어 주세요.')}S.week[V.weekKey(s.id)]={t:s.id,sil:o.sil,t5:Math.round(o.talk5),weak:o.weak?o.weak.k:0,fix:f};save();toast('기록표에 저장했어요. 기록 탭에서 볼 수 있어요.')},
  async weekcopy(){const t=['날짜\t3초 넘는 침묵(회)\tPart 5 말한 시간(초)\t가장 약한 파트\t다음 주에 고칠 것',...Object.keys(S.week).sort().map(k=>{const w=S.week[k];return[when1(w.t),w.sil,w.t5,w.weak?'Part '+w.weak:'',w.fix].join('\t')})].join('\n');toast(await copy(t)?'표를 복사했어요.':'복사하지 못했어요.')},
  async del(v){if(!await ask('이 기록을 지울까요?','녹음과 글자, 점수가 함께 지워져요.','지우기','취소',{d:1}))return;stop();await delS(+v);toast('지웠어요.');history.length>1?history.back():location.replace('#/h')},
  more(v){logN=+v;draw()},
  deck(v){if(!C.startDeck(v))return toast('아직 카드가 없어요.');if(location.hash==='#/c/go/'+v)draw();else location.hash='#/c/go/'+v},async flip(){unlock();await C.turn(draw)},async rate(v){buzz(10);await C.toss(+v,draw)},
  listen(v){unlock();location.hash='#/c/listen/'+v;setTimeout(()=>C.listenGo(draw),60)},lplay(){unlock();C.listenGo(draw)},lprev(){C.listenGo(draw,-1)},lnext(){C.listenGo(draw,1)},gap(v){C.setGap(v==='1');draw()},
  hl(v){C.setHL(v);draw()},peek(v,b){$$('.hid',b).forEach(x=>x.classList.toggle('hid'))},
  ideago(){I.ideaGo()},ideanext(){I.ideaNext();draw()}};
document.addEventListener('click',e=>{const c=e.target.closest('canvas[data-w]');if(c&&c._s){const x=c._s.items[+c.dataset.w],r=c.getBoundingClientRect();if(x&&x.rec){unlock();wavePlay(x.rec,Math.max(0,(e.clientX-r.left)/r.width)*x.st.dur)}return}
  const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const f=A[b.dataset.a];if(f){e.preventDefault();Promise.resolve(f(b.dataset.v,b)).catch(er=>{console.error(er);toast('문제가 생겼어요: '+(er&&er.message||er),4000)})}});
document.addEventListener('change',e=>{const c=e.target.dataset&&e.target.dataset.c;if(c==='goal')S.set.goal=+e.target.value;else if(c==='exam')S.set.exam=e.target.value;else if(c==='restore'){const f=e.target.files[0];if(f)restore(f);return}else return;save()});
// chart tooltip
document.addEventListener('pointerover',e=>{const a=e.target.closest&&e.target.closest('#chart a'),t=$('.tip');if(!a){t&&t.remove();return}const b=$('#chart'),r=b.getBoundingClientRect(),c=a.previousElementSibling.tagName==='circle'?a.previousElementSibling:a.previousElementSibling.previousElementSibling,q=c.getBoundingClientRect();const d=t||document.createElement('div');d.className='tip';d.innerHTML=a.dataset.tip;d.style.left=Math.max(60,Math.min(r.width-60,q.left-r.left+q.width/2))+'px';d.style.top=q.top-r.top+'px';b.append(d)});
let rz=0;addEventListener('resize',()=>{if(location.hash==='#/h'){clearTimeout(rz);rz=setTimeout(soft,200)}else if(/^#\/r\//.test(location.hash)){clearTimeout(rz);rz=setTimeout(()=>{const s=getS(location.hash.slice(4));if(s)bindWaves(s,M())},200)}});
addEventListener('beforeinstallprompt',e=>{e.preventDefault();env.bip=e;if(/^#\/(s)?$/.test(location.hash||'#/'))soft()});addEventListener('appinstalled',()=>{env.bip=null;soft()});
/* ---------- boot ---------- */
(async()=>{theme();if(FILES.art)document.documentElement.classList.add('art');try{matchMedia('(prefers-color-scheme:dark)').addEventListener('change',theme)}catch(e){}
  await Promise.all([loadSessions().catch(e=>console.warn(e)),asrCheck(),/^#my=/.test(location.hash)?0:unlockMy().catch(e=>console.warn('my',e))]);as=asr.state;up=true;
  route();document.documentElement.classList.add('up');
  if('serviceWorker'in navigator&&location.protocol==='https:'&&!FILES.art||location.hostname==='localhost'&&'serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(e=>console.warn('sw',e));
})();
window.__toss={S,SESS,VER,item,groups,asr,info,pack};
