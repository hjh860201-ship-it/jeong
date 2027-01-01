// one answer, explained: my recording, my words, what was missing, a model answer
import {$,$$,esc,ic,btn,pl,passage,plain,when} from './ui.js';
import {item,gq,PN,MAX,bank,MY,photo,QS} from './content.js';
import {drawWave,wavePlaying} from './media.js';
import {score,estimate,gradeOf,canon,readCheck} from './grade.js';
import {asr} from './asr.js';
import {S} from './store.js';
import {working,textOn} from './proc.js';
const TX={1:'Read a text aloud',2:'Describe a picture',3:'Respond to questions',4:'Respond to questions using information provided',5:'Express an opinion'};
export const res=(s,i)=>{const x=s.items[i],it=item(x.k);return x.text!=null&&x.st&&it&&!x.o?score(gq(it),x.text,x.st):null};
export const label=(s,i)=>{const it=item(s.items[i].k);return s.kind==='test'?`Q${it.n}`:it.part===3||it.part===4?`Q${it.n}`:''};
export const ttl=(s,i)=>{const it=item(s.items[i].k),l=label(s,i);return (l?l+' ':'')+(s.items[i].o?'예전 사진':it.ko)};
export const pts=(s,i)=>{const x=s.items[i];if(s.kind==='quick')return x.qk==null?'':['다시','보통','좋아요'][x.qk];return x.p==null?'':`${x.p.toFixed(1)} / ${x.max}`};
export const stateOf=(s,i)=>{const x=s.items[i];if(x.p!=null||x.qk!=null)return'done';if(x.err)return'err';if(!x.rec)return x.gone?'gone':'none';if(working(s,i))return'now';if(!x.st)return'wait';return textOn()?'wait':'time'};
const fact=st=>[`말한 시간 ${Math.round(st.talk)}초`,`첫 말까지 ${st.first>=st.dur?'-':st.first.toFixed(1)+'초'}`,`3초 넘는 침묵 ${st.sil3}번`];
export function table(t,hl){const c=t.cols,w=t.rows[0].length;return `<figure class="info${w===3?' c3':''}"><figcaption><b class="en">${esc(t.t)}</b><span class="sm en">${t.m.split(' · ').map(esc).join('<br>')}</span></figcaption><table class="en">${c?`<tr>${c.map(x=>`<th scope="col">${esc(x)}</th>`).join('')}</tr>`:''}${t.rows.map(r=>`<tr>${r.map((x,j)=>`<td>${j===0?esc(x).replace(/ – /g,'–'):esc(x)}</td>`).join('')}</tr>`).join('')}</table>${t.note?`<div class="nt en">${esc(t.note)}</div>`:''}</figure>`}
// the photo of a Part 2 question; outside the exam it can be opened full screen
export const pic=(n,a='',z)=>(h=>z?`<button type="button" class="pz" data-a="zoom" data-v="${n}" aria-label="사진 크게 보기">${h}</button>`:h)(`<img class="pic" src="${photo(n)}" width="1320" height="880" alt="${esc(a||'문제 사진')}" decoding="async">`);
// my words with the pauses in place
function spoken(x){if(x.text==='')return'<p class="sm">말소리가 들리지 않았어요.</p>';const p=(d,b)=>` <span class="ps${b?' b':''}">멈춤 ${d.toFixed(1)}초</span> `;let h='';
  if(x.ch&&x.ch.length){if(x.st&&x.st.first>=2)h+=p(x.st.first,x.st.first>=3);x.ch.forEach((c,i)=>{if(i){const d=c[0]-x.ch[i-1][1];h+=d>=1.5?p(d,d>=3):' '}h+=esc(c[2])})}else h=esc(x.text);return`<p class="say en" lang="en">${h}</p>`}
const readback=r=>`<p class="say en" lang="en">${r.ws.map(w=>w.s===0?esc(w.w):`<span class="w${w.s}"${w.h?` title="들린 말: ${esc(w.h)}"`:''}>${esc(w.w)}</span>`).join(' ')}</p>`;
export const parts=(it)=>it.part===2?it.s.map((l,k)=>`<div class="ex">${pl(it.au+'#'+k)}<div><span class="sm">${l[0]}</span><span class="en" lang="en">${esc(l[1])}</span></div></div>`).join(''):'';
export function model(it,o={}){let h='';
  if(it.part===1)h=`<p class="read en" lang="en">${passage(it.r)}</p><p class="sm"><b>//</b> 길게 쉬기, <b>/</b> 짧게 쉬기, 노란 칠은 힘주어 읽기, ↗ 올리기, ↘ 내리기</p>`;
  else if(it.part===2)h=`<div style="margin-inline:-14px">${parts(it)}</div>`;
  else h=`<p class="say en" lang="en">${esc(it.a)}</p>`;
  const a=`<div class="bts">${btn('say','모범 답안 듣기',{v:it.au,c:'s',i:'play'})}${btn('say','느리게',{v:it.au+'@.8',c:'s'})}</div>`;
  const u=(it.u||[]).map(bank).filter(Boolean);
  return a+h+(u.length?`<div><h3>여기에 쓸 수 있는 내 암기 문장</h3><div style="margin-inline:-14px">${u.map(b=>`<div class="ex">${pl(b.au)}<div><span class="sm">${b.l} ${esc(b.ko)}</span><span class="en" lang="en">${esc(b.en)}</span></div></div>`).join('')}</div></div>`:'')+(MY.ok&&it.part===5&&it.st&&MY.story[it.st-1]?`<div><h3>내 경험으로 바꾸기: ${esc(MY.story[it.st-1].t)}</h3><div style="margin-inline:-14px">${MY.story[it.st-1].s.map((y,k)=>`<div class="ex">${pl(`s.${it.st-1}.${k}`)}<div><span class="en" lang="en">${esc(y[0])}</span><span class="sm">${esc(y[1])}</span></div></div>`).join('')}</div></div>`:'')+(it.memo?`<p class="sm"><b>준비 메모 예시</b> ${esc(it.memo)}</p>`:'')}
export function qtext(it,o={}){
  if(it.part===1)return'';if(it.part===2)return pic(it.ph,it.ko,1);
  return `${it.part===4?`<details class="box dt"><summary>표 보기</summary><div style="padding:0 12px 12px">${table(it.tb)}</div></details>`:''}<div class="ask">${pl(it.aq,'질문 듣기')}<div class="en" lang="en">${esc(it.q)}</div></div>`}
// question on the left, my answer on the right like a voice message, then what to fix first and what went well
export function body(s,i,o={}){const x=s.items[i],it=item(x.k),g=res(s,i);let h='';
  if(x.o)h+=`<div class="note g">바꾸기 전 사진에 답한 기록이에요. 답변과 점수는 그대로 두었고, 새 사진은 여기에 보여 드리지 않아요.</div>`;
  else if(!o.noq)h+=qtext(it);
  const wave=x.rec&&x.pk?`<div class="wv"><button type="button" class="pl" data-a="wave" data-v="${esc(x.rec)}" aria-label="내 녹음 듣기">${ic('play')}</button><canvas data-w="${i}" role="img" aria-label="내 녹음 파형"></canvas><span class="tm">${Math.round(x.st.dur)}초</span></div>`:x.rec?`<p class="sm">녹음을 확인하고 있어요…</p>`:`<p class="sm">${x.gone?'오래된 녹음이라 소리는 지워졌어요.':'이 문제는 녹음이 없어요.'}</p>`;
  const words=x.text!=null?(g&&g.read?readback(g.read):spoken(x)):x.rec&&x.st&&!x.err&&textOn()?`<p class="sm" role="status">글자로 바꾸고 있어요…</p>`:'';
  h+=`<div><div class="me">${wave}${words}</div>${x.pk&&x.st||x.text!=null?`<div class="met"><span class="sm">${x.st?fact(x.st).join(', '):''}</span>${x.text!=null?btn('edit','글자 고치기',{v:`${s.id}.${i}`,c:'s q',i:'pen',style:'flex:none'}):''}</div>`:''}${g&&g.read?'<p class="sm">빨간 밑줄은 안 들린 단어, 노란 점선은 다르게 들린 단어예요. 발음이 조금 틀려도 맞게 받아쓸 때가 있으니 모범 답안과 소리를 비교해 보세요.</p>':''}</div>`;
  if(x.lv!=null&&x.lv<-58)h+=`<div class="note r">마이크에 소리가 거의 들어오지 않았어요. 설정의 마이크 확인을 먼저 해 주세요.</div>`;
  if(x.err)h+=`<div class="note r">이 답변을 처리하지 못했어요 (${esc(x.err)}).<br>${btn('reproc','다시 처리하기',{v:`${s.id}.${i}`,c:'s'})}</div>`;
  if(g&&g.ck.length){const bad=g.ck.filter(c=>!c.ok),ok=g.ck.filter(c=>c.ok);
    if(bad.length)h+=`<div><h3>고칠 점</h3><ul class="ck">${bad.map(c=>`<li class="n">${ic('no')}<div>${esc(c.k)}${c.tip?`<span class="sm en">${esc(c.tip)}</span>`:''}</div></li>`).join('')}</ul></div>`;
    if(ok.length)h+=`<div><h3>잘한 점</h3><ul class="good">${ok.map(c=>`<li>${ic('ok')}${esc(c.k)}</li>`).join('')}</ul></div>`}
  if(g&&g.gr&&g.gr.length)h+=`<div><h3>고칠 문법</h3><div class="box">${g.gr.map(r=>`<div class="fix en" style="padding:10px 14px"><s>${esc(r[0])}</s> ${ic('next').replace('class="i"','class="i" style="width:14px;height:14px;vertical-align:-2px"')} <b>${esc(r[1])}</b></div>`).join('')}</div></div>`;
  if(x.pv&&x.pv.length)h+=`<p class="sm">${x.pv.map((p,k)=>`${k+1}번째 ${p.w}단어 ${Math.round(p.t)}초`).join(', ')}, 이번 ${x.text?x.text.split(/\s+/).length:0}단어 ${x.st?Math.round(x.st.talk):0}초</p>`;
  if(!x.o)h+=`<details class="box dt" data-d="m"${o.open?' open':''}><summary>모범 답안 보기</summary><div class="pad stack" style="padding-top:0">${model(it)}</div></details>`;
  h+=`<div class="bts">${!o.prac?btn('again1',x.o?'새 사진으로 답하기':'이 문제 다시 답하기',{v:x.k,c:'s',i:'redo'}):''}${btn('note','막힌 표현 적기',{v:x.k,c:'s',i:'plus'})}${!o.prac&&x.rec?btn('saverec','녹음 저장',{v:`${s.id}.${i}`,c:'s q',i:'down'}):''}</div>`;
  return h}
// draw every waveform inside a container
export function waves(s,root=document){$$('canvas[data-w]',root).forEach(c=>{const x=s.items[+c.dataset.w];if(x&&x.pk)drawWave(c,x.pk,x.seg,x.st.dur,0)})}
document.addEventListener('wv',e=>{const{rec,on,t}=e.detail;$$('[data-a=wave]').forEach(b=>{if(b.dataset.v!==rec)return;b.classList.toggle('on',on);b.innerHTML=ic(on?'pause':'play');const c=b.parentNode.querySelector('canvas'),s=c&&c._s;const x=s&&s.items[+c.dataset.w];if(x)drawWave(c,x.pk,x.seg,x.st.dur,on?t:0)})});
export const bindWaves=(s,root)=>{$$('canvas[data-w]',root).forEach(c=>c._s=s);waves(s,root)};
/* ---- whole session ---- */
export function sum(s){const o={n:0,rec:0,p:0,m:0,parts:{},sil:0,first:[],talk5:0,done:0,fix:[]};const F={};
  s.items.forEach((x,i)=>{const it=item(x.k);if(!it)return;o.n++;if(x.rec||x.st)o.rec++;const q=o.parts[it.part]=o.parts[it.part]||{p:0,m:0,n:0};if(x.st){o.sil+=x.st.sil3;if(it.n>4)o.first.push(x.st.first);if(it.n===11)o.talk5=Math.max(o.talk5,x.st.talk)}
    if(x.p!=null){o.done++;o.p+=x.p;o.m+=x.max;q.p+=x.p;q.m+=x.max;q.n++;const g=res(s,i);g&&g.ck.forEach(c=>{if(c.ok||!c.tip)return;const k=c.g;(F[k]=F[k]||{t:k,tip:c.tip.replace(/^.*빠짐$/,'장소, 시간, 이름처럼 물은 것을 표에서 그대로 찾아 말하세요'),w:0,q:[],part:it.part}).w+=(it.n===11?1.5:1)*({'3초 넘는 침묵':1.7,'질문 주제와 먼 답변':1.7,'말한 양':1.3,'말한 시간':1.3}[k]||1);F[k].q.push(i)})}});
  o.est=s.kind==='test'&&o.done===11?estimate(s.items):null;o.fix=Object.values(F).sort((a,b)=>b.w-a.w);
  let w=null;for(const k in o.parts){const q=o.parts[k];if(q.m&&(!w||q.p/q.m<w.r))w={k:+k,r:q.p/q.m}}o.weak=w;return o}
const pauseText=x=>{if(!x.ch||!x.ch.length)return x.text||'';let t=x.st&&x.st.first>=2?`(멈춤 ${x.st.first.toFixed(1)}초) `:'';x.ch.forEach((c,i)=>{if(i){const d=c[0]-x.ch[i-1][1];t+=d>=1.5?` (멈춤 ${d.toFixed(1)}초) `:' '}t+=c[2]});return t};
export function prompt(s){const o=sum(s),L=[];
  L.push(`토익스피킹 ${s.title} 답변을 채점해 주세요. 목표는 ${S.set.goal}점(${gradeOf(S.set.goal)})입니다.`,'',"아래 형식으로 한국어로 답해 주세요.",s.kind==='test'?"1. 첫 줄에 '예상 점수: 150점 (IH)'처럼 점수와 등급":'1. 첫 줄에 이 파트의 예상 점수(문항당 3점, 11번은 5점)','2. 문항마다 잘한 점 1개, 고칠 점, 고친 문장','3. 가장 먼저 고칠 것 1개와 연습 방법','4. 다음에 외울 문장 3개'+(MY.ok?' (맨 아래 내 암기 문장에 있으면 번호로)':''),'','(멈춤 2.1초)는 말이 끊긴 시간입니다. 답변은 휴대폰이 받아쓴 글자라 조금 틀릴 수 있고, 발음과 억양은 들어 있지 않습니다.');
  s.items.forEach((x,i)=>{const it=item(x.k);if(!it||!(x.text||x.st))return;if(!x.text)return;L.push('',`[Q${it.n}] ${TX[it.part]}`);
    if(it.part===1)L.push('원문: '+it.read);else if(it.part===2)L.push(x.o?'사진: 지금은 없는 예전 사진이라 내용은 답변만 보고 판단해 주세요':'사진: '+it.ko+' — '+it.a);else{if(it.part===4)L.push('표: '+[it.tb.t,it.tb.m,...it.tb.rows.map(r=>r.join(' | ')),it.tb.note||''].filter(Boolean).join(' / '));L.push('질문: '+it.q)}
    L.push('내 답변: '+pauseText(x));if(x.st)L.push(`기록: ${fact(x.st).join(', ')}`)});
  const ps=new Set(s.items.map(x=>item(x.k)?.part));
  if(MY.ok&&(ps.has(3)||ps.has(5)))L.push('','[내 암기 문장]',...(ps.has(3)?MY.p3.map((b,i)=>`P3-${String(i+1).padStart(2,'0')} ${b[1]}`):[]),...(ps.has(5)?MY.p5.map((b,i)=>`P5-${String(i+1).padStart(2,'0')} ${b[1]}`):[]));
  return L.join('\n')}
export const hasText=s=>s.items.some(x=>x.text);
