// memorising: my own notes, sentence frames, the personal sentence bank, stories and scripts
import {$,$$,esc,ic,btn,pl,seg,row,top,wait} from './ui.js';
import {ST,D,MY,FILES,item} from './content.js';
import {S,save,today} from './store.js';
import {play,stop,unlock} from './media.js';
import {asr} from './asr.js';
const dayN=(t=Date.now())=>Math.floor((t-new Date(t).getTimezoneOffset()*6e4)/864e5);
export const DECKS={notes:'내가 적은 표현',f2:'Part 2 문장 틀',f3:'Part 3 질문별 첫 문장',f4:'Part 4 표 읽는 문장',f5:'Part 5 의견 문장',b3:'Part 3 내 암기 문장',b5:'Part 5 내 암기 문장',nums:'숫자와 시간 읽기',all:'오늘 복습'};
const fr=p=>ST.parts[p-1].frames.map((f,i)=>({id:`x${p}.${i}`,ko:f[0],en:f[1],au:`x${p}.${i}`}));
const bk=p=>MY.ok?MY['p'+p].map((x,i)=>({id:`b${p}.${i+1}`,ko:x[0],en:x[1],au:`b${p}.${i+1}`,l:`P${p}-${String(i+1).padStart(2,'0')}`})):[];
const nt=()=>S.notes.filter(n=>n.en).map(n=>({id:'n.'+n.id,ko:n.ko||'(뜻을 적지 않았어요)',en:n.en,note:n.id}));
export function deck(d){if(d==='notes')return nt();if(d==='nums')return D.nums.map((x,i)=>({id:'n'+i,ko:x[0],en:x[1],au:'n.'+i,free:1}));if(d[0]==='f')return fr(+d[1]);if(d[0]==='b')return bk(+d[1]);return[...nt(),...bk(3),...bk(5),...fr(3),...fr(5),...fr(2),...fr(4)]}
const C=id=>S.card[id];
export const due=(L=deck('all'))=>{const t=dayN();return L.filter(x=>C(x.id)&&C(x.id).d<=t)};
export const fresh=L=>L.filter(x=>!C(x.id));
const known=L=>L.filter(x=>C(x.id)&&C(x.id).b>=3).length;
export function rate(id,r){const t=dayN(),c=C(id)||(S.card[id]={b:0,d:t}),G=[1,3,7,14,30,60];if(r===0){c.b=0;c.d=t}else if(r===1){c.b=Math.max(0,Math.min(c.b,2));c.d=t+1}else{c.d=t+G[Math.min(c.b,5)];c.b=Math.min(c.b+1,6)}today().c++;save()}
// today's pile: what is due first, then a few new ones
export function pile(d){const L=deck(d);if(d==='nums')return shuffle([...L]).slice(0,10);if(d==='all'){const a=due(L).slice(0,20);return[...a,...fresh(L).slice(0,Math.max(5,15-a.length))]}const a=due(L);return[...a,...fresh(L)].slice(0,20).concat(a.length+fresh(L).length?[]:shuffle([...L]).slice(0,15))}
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
/* ---------- screens ---------- */
const drow=(d,t,s)=>{const L=deck(d),n=due(L).length;return`<a class="row" href="#/c/list/${d}"><div><b>${t||DECKS[d]}</b><span class="sm">${s||`${L.length}개, 외운 것 ${known(L)}개${n?`, 오늘 복습 ${n}개`:''}`}</span></div>${ic('next')}</a>`};
export function cards(){const L=deck('all'),n=due(L).length,f=Math.min(Math.max(5,15-Math.min(n,20)),fresh(L).length),mine=S.notes.length;
  return top('암기',{s:`오늘 ${today().c}장 봤어요`})+`<div class="box pad"><p>${n?`복습할 카드가 ${n}장 있어요.${f?` 새 카드 ${f}장도 함께 나와요.`:''}`:f?`새 카드 ${f}장이 준비돼 있어요.`:'오늘 볼 카드는 다 봤어요.'}</p><div class="bts" style="margin-top:12px">${btn('deck',n||f?'오늘 카드 시작':'한 번 더 보기',{v:'all',c:'p'})}${btn('listen','이어서 듣기',{v:'all',i:'ear'})}</div></div>
  <section class="sec"><h2>내가 적은 표현</h2><div class="box">${mine?drow('notes',`막힌 표현 ${mine}개`):`<div class="pad"><p>답하다가 막힌 말을 적어 두면 카드로 바뀌어요.</p></div>`}<button type="button" class="row" data-a="note" data-v=""><div><b>새 표현 적기</b><span class="sm">한국어와 영어 한 줄씩</span></div>${ic('plus')}</button></div></section>
  <section class="sec"><h2>파트별 문장 틀</h2><div class="box">${['f2','f3','f4','f5'].map(d=>drow(d)).join('')}</div></section>
  ${MY.ok?`<section class="sec"><h2>내 답안</h2><div class="box">${drow('b3','Part 3 암기 문장')}${drow('b5','Part 5 암기 문장')}<a class="row" href="#/c/story"><div><b>경험 이야기 ${MY.story.length}개</b><span class="sm">Part 5에 붙일 내 이야기</span></div>${ic('next')}</a><a class="row" href="#/c/script"><div><b>유형별 스크립트 ${MY.script.length}개</b><span class="sm">60초 답안을 한 문장씩</span></div>${ic('next')}</a></div></section>`:FILES.my?`<section class="sec"><h2>내 답안</h2><div class="box"><div class="row">${ic('lock')}<div><b>내 암기 문장 89개, 이야기 5개, 스크립트 10개</b><span class="sm">Claude가 드린 개인 링크로 한 번 들어오면 열려요</span></div></div></div></section>`:''}`}
export function list(d){const L=deck(d),own=d==='notes';if(!DECKS[d])return null;
  return top(DECKS[d],{s:`${L.length}개`,back:'#/c'})+`<div class="bts" style="margin-bottom:12px">${btn('deck','카드로 외우기',{v:d,c:'p s',disabled:!L.length})}${own?btn('note','새로 적기',{c:'s',i:'plus',v:''}):btn('listen','이어서 듣기',{v:d,c:'s',i:'ear'})}</div>${(own?S.notes:L).length?`<div class="box">${(own?S.notes.map(n=>({id:'n.'+n.id,ko:n.ko,en:n.en,note:n.id,src:n.src})):L).map(x=>`<div class="ex">${x.au?pl(x.au):''}<div><span class="sm">${x.l?x.l+' ':''}${esc(x.ko)}</span><span class="en" lang="en">${esc(x.en||'영어를 아직 안 적었어요')}</span>${x.src?`<span class="sm">${esc(x.src)}</span>`:''}</div>${own?`<button type="button" class="ic" data-a="noteedit" data-v="${x.note}" aria-label="고치기">${ic('pen')}</button>`:`<button type="button" class="pl" data-a="sayit" data-v="${esc(x.au||'')}" data-t="${esc(x.en)}" aria-label="말하기">${ic('mic')}</button>`}</div>`).join('')}</div>`:'<p>아직 적은 표현이 없어요.</p>'}`}
/* ---------- card session ---------- */
let R=null;
export function startDeck(d){unlock();const q=pile(d);R=q.length?{d,q,i:0,n:q.length,show:false,ok:0}:null;return!!R}
export function go(d){if(!R||R.d!==d)if(!startDeck(d))return top(DECKS[d]||'카드',{back:'#/c'})+'<p>카드가 없어요.</p>';
  if(R.i>=R.q.length){const r=R;R=null;return top('다 봤어요',{back:'#/c'})+`<div class="box fc"><p class="k">${r.n}장 중 ${r.ok}장을 한 번에 맞혔어요.</p><div class="bts" style="justify-content:center">${btn('deck','더 하기',{v:d,c:'p'})}<a class="btn" href="#/">홈으로</a></div></div>`}
  const c=R.q[R.i],num=d==='nums';return top(DECKS[d],{s:`${Math.min(R.i+1,R.q.length)} / ${R.q.length}`,back:d==='nums'?'#/p/4':'#/c'})+`<div class="box fc" id="fc"><p class="${num?'e en':'k'}">${esc(c.ko)}</p>${R.show?`<p class="e en" lang="en">${esc(c.en)}</p><div class="bts" style="justify-content:center">${c.au?btn('say','다시 듣기',{v:c.au,c:'s',i:'play'}):''}${num?'':btn('sayit','말해서 확인',{v:c.au||'',c:'s',i:'mic','data-t':c.en})}</div>`:`<p class="sm">${num?'소리 내어 읽어 보세요':'영어로 먼저 말해 보세요'}</p>`}</div>${R.show?`<div class="three">${btn('rate','다시',{v:0,c:'d'})}${btn('rate','헷갈림',{v:1})}${btn('rate','외웠음',{v:2,c:'p'})}</div>`:`<div class="bts" style="margin-top:12px">${btn('flip',num?'읽는 법 듣기':'정답 보기',{c:'p w'})}</div>`}`}
export const flip=()=>{if(!R)return;R.show=true;const c=R.q[R.i];if(c&&c.au)play(c.au)};
export function answer(r){if(!R)return;stop();const c=R.q[R.i];if(!c)return;if(!c.free)rate(c.id,r);else{today().c++;save()}if(r===0&&R.q.filter(x=>x===c).length<4)R.q.splice(Math.min(R.q.length,R.i+4),0,c);else if(r===2&&!R.q.slice(0,R.i).includes(c))R.ok++;R.i++;R.show=false}
/* ---------- listen on and on, twice each with a gap to repeat ---------- */
let LS=null;
export function listenStop(){if(LS){LS.on=false;LS=null;stop();try{navigator.mediaSession.playbackState='none'}catch(e){}}}
export function listen(d){const L=(d==='all'?[...due(deck('all')),...bk(3),...bk(5),...fr(3),...fr(5)]:deck(d)).filter((x,i,a)=>x.au&&a.findIndex(y=>y.id===x.id)===i);if(!L.length)return top('이어서 듣기',{back:'#/c'})+'<p>들을 문장이 없어요.</p>';
  if(!LS||LS.d!==d){listenStop();LS={d,L,i:0,on:false,gap:S.set.gap!==false}}const c=LS.L[LS.i];
  return top('이어서 듣기',{s:`${DECKS[d]||''} ${LS.i+1} / ${L.length}`,back:'#/c'})+`<div class="box fc"><p class="sm" id="lk">${esc(c.ko)}</p><p class="e en" lang="en" id="le">${esc(c.en)}</p></div><div class="three">${btn('lprev','이전')}${btn('lplay',LS.on?'멈춤':'재생',{c:'p',i:LS.on?'pause':'play'})}${btn('lnext','다음')}</div><div class="fld"><b>따라 말할 시간</b>${seg('gap',[['1','문장마다 두고 두 번 듣기'],['0','없이 한 번씩']],LS.gap?'1':'0')}</div><p class="sm" style="margin-top:12px">화면을 끄면 휴대폰 설정에 따라 멈출 수 있어요.</p>`}
export async function listenGo(draw,step){const s=LS;if(!s)return;if(step){s.i=(s.i+step+s.L.length)%s.L.length;s.tok={};stop();draw();if(!s.on)return}else{s.on=!s.on;s.tok={};if(!s.on){stop();draw();return}draw()}
  const t=s.tok;try{const m=navigator.mediaSession;m.playbackState='playing';m.setActionHandler('pause',()=>listenGo(draw));m.setActionHandler('play',()=>listenGo(draw));m.setActionHandler('nexttrack',()=>listenGo(draw,1));m.setActionHandler('previoustrack',()=>listenGo(draw,-1))}catch(e){}
  let bad=0;while(s.on&&LS===s&&s.tok===t){const c=s.L[s.i];try{navigator.mediaSession.metadata=new MediaMetadata({title:c.en,artist:c.ko,album:'토스 암기 문장'})}catch(e){}
    for(let k=0;k<(s.gap?2:1);k++){const a=performance.now(),v=await play(c.au);if(s.tok!==t||!s.on)return;if(v==='fail'||v==='blocked'){if(++bad>2){s.on=false;draw();return}}else bad=0;await wait(s.gap?Math.min(7000,(performance.now()-a)*1.05+300):700);if(s.tok!==t||!s.on)return}
    s.i=(s.i+1)%s.L.length;draw()}}
export const setGap=v=>{S.set.gap=v;if(LS)LS.gap=v;save()};
/* ---------- stories and scripts ---------- */
let HL=0;export const setHL=v=>{HL=+v};
const cover=(t)=>HL===0?esc(t):HL===1?(w=>`${esc(w.slice(0,2).join(' '))} <span class="hid">${esc(w.slice(2).join(' '))}</span>`)(t.split(' ')):`<span class="hid">${esc(t)}</span>`;
const lines=(s,a)=>`<div class="fld" style="margin:0 0 12px">${seg('hl',[[0,'모두 보기'],[1,'앞 두 단어만'],[2,'한국어만']],HL)}</div><div class="box">${s.map((y,k)=>`<div class="ex">${pl(`${a}.${k}`)}<div><span class="sm">${esc(y[1])}</span><span class="en" lang="en" data-a="peek">${cover(y[0])}</span></div><button type="button" class="pl" data-a="sayit" data-v="${a}.${k}" data-t="${esc(y[0])}" aria-label="말하기">${ic('mic')}</button></div>`).join('')}</div>`;
export function story(i){if(!MY.ok)return null;if(i==null)return top('경험 이야기',{s:'Part 5에 붙일 내 이야기',back:'#/c'})+`<div class="box">${MY.story.map((x,k)=>`<a class="row" href="#/c/story/${k}"><div><b>${esc(x.t)}</b><span class="sm">${esc(x.use)}</span></div>${ic('next')}</a>`).join('')}</div>`;
  const x=MY.story[i];return x?top(esc(x.t),{s:`이야기 ${+i+1}`,back:'#/c/story'})+`<p class="sm" style="margin-bottom:12px"><b>쓸 수 있는 주제</b> ${esc(x.use)}</p>${lines(x.s,'s.'+i)}<div class="bts" style="margin-top:14px">${btn('sayall','처음부터 듣기',{v:`s.${i}|${x.s.length}`,i:'play'})}</div>`:null}
export function script(i){if(!MY.ok)return null;if(i==null)return top('유형별 스크립트',{s:'60초 답안',back:'#/c'})+`<div class="box">${MY.script.map((x,k)=>`<a class="row" href="#/c/script/${k}"><div><b>${esc(x.t)}</b><span class="sm en" lang="en">${esc(x.q.replace(/^.*following statement\? /,'').slice(0,90))}</span></div>${ic('next')}</a>`).join('')}</div>`;
  const x=MY.script[i];if(!x)return null;return top(esc(x.t),{s:`스크립트 ${+i+1}, ${ST.types[x.ty]||''}`,back:'#/c/script'})+`<div class="box"><div class="ex">${pl(`c.${i}.q`,'질문 듣기')}<div><span class="en" lang="en">${esc(x.q)}</span><span class="sm">${esc(x.k)}</span></div></div><div class="ex"><div><span class="sm">준비 메모</span>${esc(x.memo)}</div></div></div><section class="sec"><h2>한 문장씩 외우기</h2>${lines(x.s,'c.'+i)}<div class="bts" style="margin-top:14px">${btn('sayall','처음부터 듣기',{v:`c.${i}|${x.s.length}`,i:'play'})}<a class="btn" href="#/c/story/${x.st}">이 답안의 경험 이야기</a></div></section>${x.ap&&x.ap.length?`<section class="sec"><h2>비슷한 주제에 바꿔 쓰기</h2><div class="box">${x.ap.map(a=>`<div class="rule en">${esc(a)}</div>`).join('')}</div></section>`:''}`}
