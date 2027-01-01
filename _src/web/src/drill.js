// Part 5 without the microphone: 45 seconds to find a position, two reasons and one story
import {$,esc,ic,btn,top,pl,mmss} from './ui.js';
import {item,groups,ST} from './content.js';
import {S} from './store.js';
import {beep,unlock,stop} from './media.js';
import {model} from './review.js';
const PH=[[5,'입장 정하기','말하기 쉬운 쪽을 바로 고르세요.'],[15,'이유 2개','단어로만 떠올리세요. 시간, 돈, 편리함, 건강, 사람 중에서 고르면 빨라요.'],[20,'내 경험 1개','언제, 무슨 일, 그래서 어떻게 됐는지.'],[5,'첫 문장 말해 보기','질문의 표현을 그대로 가져와 소리 내어 말하세요.']];
let Q=[],k=0,iv=0,on=false,left=45,end=false;
export const ideaStop=()=>{clearInterval(iv);on=false};
const next=()=>{const L=groups(5).filter(g=>!(S.done[g.keys[0]]&&S.done[g.keys[0]].c)),A=L.length>4?L:groups(5);Q=A.map(g=>g.keys[0]).sort(()=>Math.random()-.5);k=0};
export function idea(){if(!Q.length)next();const it=item(Q[k]);return top('45초 아이디어 정리',{s:`${ST.types[it.ty]}, 종이에 단어만 적어도 좋아요`,back:'#/p/5'})
  +`<div class="box"><div class="ex">${pl(it.aq,'질문 듣기')}<div class="en say" lang="en">${esc(it.q)}</div></div></div><div id="idt" style="display:flex;justify-content:center;margin:18px 0 12px"><span id="idn" style="font-size:44px;font-weight:600;line-height:1;font-variant-numeric:tabular-nums">0:45</span></div><div class="bts" style="margin-bottom:16px;justify-content:center" id="idb">${btn('ideago','45초 시작',{c:'p'})}${btn('ideanext','다른 질문')}</div><div class="box" id="idp">${PH.map((p,i)=>`<div class="rule" data-i="${i}"><b>${p[1]} <span class="sm">${p[0]}초</span></b><p>${p[2]}</p></div>`).join('')}</div><div id="idr"></div>`}
export function ideaGo(){unlock();stop();if(on)return ideaEnd();on=true;end=false;left=45;const t0=performance.now();let ph=-1;$('#idb').innerHTML=btn('ideago','바로 끝내기');beep(660,160);clearInterval(iv);iv=setInterval(()=>{const n=$('#idn');if(!n)return ideaStop();left=45-(performance.now()-t0)/1e3;n.textContent=mmss(Math.max(0,left));let g=45-left,i=0;while(i<3&&g>=PH[i][0]){g-=PH[i][0];i++}if(i!==ph){ph=i;document.querySelectorAll('#idp .rule').forEach((r,j)=>{r.classList.toggle('now',j===i);r.classList.toggle('past',j<i)})}if(left<=0)ideaEnd()},100)}
function ideaEnd(){ideaStop();beep(520,200);const it=item(Q[k]);$('#idn').textContent='0:00';document.querySelectorAll('#idp .rule').forEach(r=>r.classList.remove('now','past'));$('#idr').innerHTML=`<section class="sec"><h2>이렇게 떠올릴 수도 있어요</h2><div class="box pad stack">${it.memo?`<p>${esc(it.memo)}</p>`:''}<details class="dt"><summary>모범 답안 보기</summary><div class="stack" style="padding-top:10px">${model({...it,memo:''})}</div></details></div></section>`;$('#idb').innerHTML=btn('grp','이 질문 바로 답하기',{v:`${it.g}|prac`,c:'p'})+btn('ideanext','다음 질문');$('#idr').scrollIntoView({block:'nearest'})}
export function ideaNext(){ideaStop();if(++k>=Q.length)next()}
