// the exam screen. One runner for a full test, one part only, and the quick first-sentence drill
import {$,$$,esc,ic,btn,pl,passage,toast,sheet,mmss,wait,buzz} from './ui.js';
import {item,PREP,RESP,SYS,PART} from './content.js';
import {S,save,kv,addS,saveS,mark} from './store.js';
import {mic,micErr,micCan,play,stop,beep,unlock,meter,awake,el} from './media.js';
import {add} from './proc.js';
import {asr,asrLoad} from './asr.js';
import {table,pic,body,bindWaves,stateOf,pts} from './review.js';
import {GS} from './views.js';
class Stop extends Error{}
let R=null;export const running=()=>!!R;
const TXT={1:'문장 읽기',2:'사진 묘사',3:'질문에 답하기',4:'표 보고 답하기',5:'의견 말하기'};
const B=()=>$('#exb'),C=()=>$('#exc');
function shell(s){let o=$('#ex');if(!o){o=document.createElement('div');o.id='ex';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label',s.title);document.body.append(o)}
  o.className='';o.innerHTML=`<header><div class="exr"><b id="exh" tabindex="-1">${esc(s.title)}<small id="exn"></small></b><button type="button" data-x="quit">그만하기</button></div>${s.items.length>1?`<div id="exg" aria-hidden="true">${s.items.map(x=>`<i class="p${item(x.k).part}"></i>`).join('')}</div>`:''}</header><div id="exb"></div><footer id="exf"><div><div id="tb"><span id="tl"></span><span id="tt"></span></div><div id="tg" hidden><i></i></div><ol id="gd" hidden aria-label="말하는 순서"></ol><canvas id="lv" hidden></canvas><div id="em" role="status"></div><div id="exc"></div></div></footer>`;
  document.documentElement.style.overflow='hidden';
  o.onclick=e=>{const b=e.target.closest('[data-x]');if(!b||!R)return;const v=b.dataset.x;if(v==='quit')return quit();if(v==='hold')return hold();if(R.act)R.act(v)};
  return o}
const head=(t,n)=>{$('#exh').firstChild.textContent=t;$('#exn').textContent=n||''};
const time=(l,t,resp)=>{const b=$('#tb'),g=$('#tg');if(l==null){b.hidden=true;g.hidden=true;return}b.hidden=false;b.className=resp?'resp':'';$('#tl').textContent=l;$('#tt').textContent=t;$('#tt').hidden=!t;if(!t)g.hidden=true};
// the bar under the clock runs out with the time. With a guide strip, the strip itself fills instead
const drain=(l,tot)=>{const g=$('#tg'),d=$('#gd');if(!g)return;g.hidden=!d.hidden;if(!g.hidden)g.firstChild.style.transform=`scaleX(${Math.max(0,Math.min(1,l/tot)).toFixed(4)})`;$('#tt').classList.toggle('low',l<=5)};
const steps=i=>{$$('#exg i').forEach((e,k)=>{e.classList.toggle('d',k<i);e.classList.toggle('c',k===i)})};
const msg=(t='',bad)=>{const m=$('#em');if(!m)return;if(m.textContent!==t)m.textContent=t;m.classList.toggle('bad',!!bad)};
const ctl=(...b)=>{C().innerHTML=b.filter(Boolean).join('')};
const xb=(x,l,c='',i)=>`<button type="button" class="btn ${c}" data-x="${x}">${i?ic(i):''}${l}</button>`;
// practice mode shows what to say when: one strip, filling up as the time goes
const guide=(n)=>{const g=$('#gd'),G=n&&GS[n];if(!g)return;g.hidden=!G;if(G)g.innerHTML=G.map(x=>`<li style="flex:${x[1]} 1 0;--f:0">${x[0]}</li>`).join('')};
const gstep=(n,t)=>{const G=GS[n],g=$('#gd');if(!G||!g||g.hidden)return;let c=0;[...g.children].forEach((e,j)=>{const d=G[j][1],f=Math.max(0,Math.min(1,(t-c)/d)),last=j===G.length-1,k=t>=c&&(t<c+d||last)?'on':t>=c+d?'past':'';e.style.setProperty('--f',f.toFixed(3));if(e.className!==k)e.className=k;c+=d})};
// every wait can be ended by a button, by leaving, or by its own promise
const on=p=>new Promise((res,rej)=>{if(!R||R.dead)return rej(new Stop());R.act=v=>{stop();res(v)};R.rej=e=>{stop();rej(e)};p&&p.then(v=>{if(!R||R.dead)rej(new Stop());else res(v)},rej)});
const say=async(id,o)=>{const v=await on(play(id,o));if(v==='fail'||v==='blocked')R.mute=(R.mute||0)+1;while(R&&R.paused&&!R.dead)await wait(120);if(!R||R.dead)throw new Stop();return v};
function count(sec,tick){return new Promise((res,rej)=>{if(R.dead)return rej(new Stop());let left=sec*1e3,last=performance.now();const end=(f,v)=>{clearInterval(iv);f(v)};
  const iv=setInterval(()=>{const n=performance.now();if(!R||R.dead)return end(rej,new Stop());if(!R.paused&&!R.held)left-=n-last;last=n;tick(Math.max(0,left/1e3),sec-left/1e3);if(left<=0)end(res,'end')},80);tick(sec,0);
  R.act=v=>end(res,v);R.rej=e=>end(rej,e)})}
function hold(){if(!R)return;R.held=!R.held;const b=$('[data-x=hold]');if(b)b.textContent=R.held?'시간 다시 가기':'시간 멈춤';if(R.held)msg('시간을 멈췄어요. 준비되면 다시 눌러 주세요.');else msg()}
export async function quit(){if(!R||R.ask)return;R.ask=true;R.paused=true;mic.hold(true);const was=!el.paused&&!el.ended;if(was)el.pause();const s=R.s,n=s.items.filter(x=>x.rec).length,t=s.kind==='test';
  const v=await sheet(`<h2>여기서 그만할까요?</h2><p class="sm">${n?`지금까지 답한 ${n}문항은 저장돼요.`:'아직 저장된 답변이 없어요.'}${t&&n?' 모의고사 화면에서 이어서 볼 수 있어요.':''}</p><div class="bts"><button class="btn p w" data-r="go">계속하기</button><button class="btn w" data-r="q">${n?'저장하고 나가기':'나가기'}</button></div>`);
  if(!R)return;R.ask=false;if(v==='q'){R.dead=true;R.rej&&R.rej(new Stop())}else{R.paused=false;mic.hold(false);if(was)el.play().catch(()=>{})}}
document.addEventListener('visibilitychange',async()=>{if(!R||R.ask)return;if(document.visibilityState==='hidden'){R.paused=true;if(R.rec){R.cut=true}return}
  if(R.cut){R.cut=false;const v=await sheet(`<h2>화면을 벗어났어요</h2><p class="sm">그동안 녹음이 끊겼을 수 있어요. 이 문제를 다시 답할까요?</p><div class="bts"><button class="btn p w" data-r="a">이 문제 다시 답하기</button><button class="btn w" data-r="n">그대로 계속하기</button></div>`,{must:true});if(!R)return;R.paused=false;if(v==='a'&&R.act)R.act('again')}else R.paused=false});
/* ---- before we start: sound and microphone ---- */
async function check(s){
  const ok=S.set.mick&&Date.now()-S.set.mick<432e5;
  if(!micCan()){s.nomic=1;if(!S.set.nom){await noMic(s)}return}
  if(ok){let g=false;try{g=(await navigator.permissions.query({name:'microphone'})).state==='granted'}catch(e){g=true}if(g)return}
  head(s.title,'시작하기 전에');time(null);
  $('#ex').classList.remove('intro');B().innerHTML=`<h2>소리와 마이크를 확인할게요</h2><div class="box"><div class="ex">${pl('check','확인용 소리 듣기')}<div><b>소리</b><span class="sm">눌러서 영어 안내가 또렷하게 들리는지 확인하세요.</span></div></div><div class="ex"><span class="pl" id="mk" aria-hidden="true">${ic('mic')}</span><div><b>마이크</b><span class="sm" id="mt" role="status">권한을 물으면 허용을 눌러 주세요.</span></div></div></div><p class="sm">조용한 곳에서, 휴대폰을 입에서 한 뼘쯤 떨어뜨리고 시험장처럼 또렷하게 말하세요.</p>`;
  for(;;){const mt=$('#mt');msg();ctl(xb('go','시작하기','p w'));$('[data-x=go]').disabled=true;
    try{await on(mic.open())}catch(e){if(e instanceof Stop)throw e;const[a,b]=micErr(e);mt.innerHTML=`<b>${esc(a)}</b><br>${esc(b)}`;$('#mk').style.color='var(--pen)';ctl(xb('re','다시 시도','p'),xb('no','녹음 없이 하기'));const v=await on();if(v==='no'){s.nomic=1;return}continue}
    const lv=$('#lv');lv.hidden=false;let n=0;mt.textContent='아무 말이나 해 보세요. 아래 막대가 움직이면 돼요.';const off=meter(lv,(d,v)=>{if(v&&++n===6){mt.innerHTML='<b>잘 들려요.</b> 시작해도 됩니다.';$('#mk').classList.add('on');S.set.mick=Date.now();save()}});
    $('[data-x=go]').disabled=false;const v=await on().finally(()=>{off();lv.hidden=true});if(v==='go'){if(n<6&&!$('#mk').classList.contains('warned')){$('#mk').classList.add('warned');mt.innerHTML='<b>아직 목소리가 안 들렸어요.</b> 한마디 해 보세요. 그래도 시작하려면 한 번 더 누르세요.';const off2=(lv.hidden=false,meter(lv,(d,v)=>{if(v&&++n===6){mt.innerHTML='<b>잘 들려요.</b> 시작해도 됩니다.';$('#mk').classList.add('on');S.set.mick=Date.now();save()}}));await on().finally(()=>{off2();lv.hidden=true})}mic.close();return}}}
async function noMic(s){head(s.title,'시작하기 전에');time(null);const[a,b]=micErr();B().innerHTML=`<div class="note"><b>${esc(a)}</b><br>${esc(b)}</div><p>지금은 녹음 없이 시간만 재면서 연습할 수 있어요. 모범 답안은 그대로 볼 수 있습니다.</p>`;ctl(xb('go','녹음 없이 시작','p w'));await on();S.set.nom=1;save()}
/* ---- pieces of one question ---- */
async function direction(p,s){guide(0);time(null);msg();head(s.title,`Part ${p}`);$('#lv').hidden=true;$('#ex').classList.add('intro');B().innerHTML=`<div class="dirx p${p}"><b aria-hidden="true">${p}</b><h2>${TXT[p]}</h2><p class="en" lang="en">${esc(SYS['p'+p])}</p></div>`;ctl(xb('skip','안내 건너뛰기'));await say('p'+p)}
function screen(it,s,o={}){const p=it.part,prac=s.mode==='prac';let h='';$('#ex').classList.remove('intro');
  if(p===1)h=`<div class="dir"><h2>Read the text below aloud.</h2></div><p class="read en" lang="en" id="rd">${esc(it.read)}</p>`;
  else if(p===2)h=pic(it.ph);
  else if(p===3)h=`<div class="dir en" lang="en">${esc(it.intro)}</div><p class="qq en" lang="en" id="qt">${esc(it.q)}</p>`;
  else if(p===4)h=table(it.tb)+(o.read?'':prac?`<details class="box dt" id="qd"><summary>질문 글자로 보기</summary><p class="pad en" lang="en">${esc(it.q)}</p></details>`:'');
  else h=`<p class="qq en" lang="en">${esc(it.q)}</p>`;
  B().innerHTML=h+'<div id="hn"></div>';B().scrollTop=0;fit()}
// long texts shrink a little so that nothing has to be scrolled while speaking
const fit=()=>{const b=B(),t=b&&b.querySelector('#rd,.qq,.info');if(!t)return;const lo=t.matches('.info')?13:17;t.style.fontSize='';let f=parseFloat(getComputedStyle(t).fontSize);while(b.scrollHeight>b.clientHeight+2&&f>lo){f-=.5;t.style.fontSize=f+'px'}};
const hintOf=it=>it.part===1?`<p class="read en" lang="en">${passage(it.r)}</p>`:it.part===2?`<div class="hw">${it.w.map(w=>`<div><b class="en">${esc(w[0])}</b><span>${esc(w[1])}</span></div>`).join('')}</div>`:it.part===5&&it.memo?`<p class="pad">${esc(it.memo)}</p>`:`<p class="pad en" lang="en">${esc(it.a.split(/\s+/).slice(0,it.part===5?14:7).join(' '))} …</p>`;
function hint(it){const h=$('#hn');if(!h)return;h.innerHTML=h.innerHTML?'':it.part===2?hintOf(it):`<div class="box${it.part===1?' pad':''}">${hintOf(it)}</div>`;if(h.innerHTML&&it.part!==2)h.scrollIntoView({block:'nearest'})}
async function prep(it,s){const n=it.n,sec=s.prep||PREP[n],prac=s.mode==='prac';msg();guide(prac&&s.kind!=='quick'?n:0);
  if(!s.nomic)R.mp=mic.open().then(()=>null,e=>e);
  if(sec>3&&s.kind!=='quick'){time('PREPARATION TIME',mmss(sec));ctl();if(s.dir)await say('prep');beep(660,160)}
  ctl(prac&&xb('hint','힌트'),prac&&xb('hold','시간 멈춤'),prac&&xb('go','바로 말하기'));
  let left=sec;for(;;){const v=await count(left,(l)=>{left=l;time('PREPARATION TIME',mmss(l));drain(l,sec)});if(v==='hint'){hint(it);continue}if(R.held){R.held=false;msg()}return}}
async function ready(s){if(s.nomic)return;let e=await on(R.mp||mic.open().then(()=>null,e=>e));R.mp=null;
  while(e||!mic.live()){if(!e){e=await on(mic.open().then(()=>null,x=>x));if(!e)break}const[a,b]=micErr(e);time(null);const keep=B().innerHTML;B().innerHTML=`<div class="note r"><b>${esc(a)}</b><br>${esc(b)}</div>`;ctl(xb('re','다시 시도','p'),xb('no','녹음 없이 계속'));const v=await on();B().innerHTML=keep;if(v==='no'){s.nomic=1;return}e=await on(mic.open().then(()=>null,x=>x))}}
async function respond(it,s,i){const n=it.n,sec=s.resp||RESP[n],prac=s.mode==='prac',x=s.items[i],lv=$('#lv');
  time('RESPONSE TIME',mmss(sec),true);ctl();msg();await ready(s);time('RESPONSE TIME',mmss(sec),true);
  if(s.dir&&PREP[n]>3)await say(n<3?'read':'speak');beep(980,220);if(!s.nomic)await wait(230);while(R.paused&&!R.dead)await wait(100);if(R.dead)throw new Stop();
  let off=()=>{},sil=0,heard=0,t1=performance.now(),spoke=false;
  if(!s.nomic){mic.start();R.rec=true;buzz(18);lv.hidden=false;const st=performance.now();let lt=st;off=meter(lv,(d,v,t)=>{const now=performance.now(),dt=now-lt;lt=now;if(R&&R.paused)return;if(d>-75)heard+=dt;if(v){sil=0;spoke=true}else sil+=dt;
      if(now-st>2600&&heard<300)msg('마이크에 소리가 들어오지 않아요. 이어폰 연결이나 권한을 확인하세요.',true);
      else if(prac&&sil>=3000)msg(spoke?`${(sil/1e3).toFixed(0)}초째 멈췄어요. 이유나 예시로 이어 가세요.`:'첫 문장을 시작하세요.',true);else msg('녹음 중')})}
  else msg('녹음 없이 시간만 재고 있어요');
  ctl(prac&&xb('again','처음부터 다시'),xb('done',prac?'답변 끝내기':'다음으로',prac?'p':''));if(!prac&&sec>20)$('[data-x=done]').hidden=true;if(n!==3&&n!==4)fit();
  let v='end';try{v=await count(sec,(l,g)=>{time('RESPONSE TIME',mmss(l),true);drain(l,sec);if(prac)gstep(n,g);if(!prac&&g>sec*.6){const b=$('[data-x=done]');if(b)b.hidden=false}})}
  catch(e){const used=(performance.now()-t1)/1e3;const b=s.nomic?null:await mic.stop();R&&(R.rec=false);off();mic.close();if(b&&used>3)await keep(s,i,b,used);throw e}
  const used=(performance.now()-t1)/1e3;const b=s.nomic?null:await mic.stop();if(R)R.rec=false;off();lv.hidden=true;mic.close();
  if(v==='again')return'again';beep(520,200);ctl();
  if(s.nomic){mark(x.k,0);return}
  if(!b||b.size<400){R.bad=(R.bad||0)+1;if(R.bad>2){s.nomic=1;toast('녹음이 계속 되지 않아 녹음 없이 이어 갈게요. 끝난 뒤 설정에서 마이크를 확인해 주세요.',5000);return}toast('녹음이 저장되지 않았어요. 이 문제를 다시 답해 주세요.');return'again'}
  await keep(s,i,b,used);msg('답변을 저장했어요')}
async function keep(s,i,b,used){const x=s.items[i],id=`a_${s.id}_${i}_${Date.now()%1e6}`;try{await kv.set(id,b)}catch(e){toast('저장 공간이 부족해요. 설정에서 오래된 녹음을 지워 주세요.',5000);return}
  if(x.rec){if(x.text!=null||x.st)(x.pv=x.pv||[]).push({w:x.text?x.text.split(/\s+/).length:0,t:x.st?x.st.talk:0,p:x.p});kv.del(x.rec).catch(()=>{})}
  const k=x.k;for(const q of Object.keys(x))if(q!=='k'&&q!=='pv')delete x[q];x.rec=id;mark(k,used);if(!s.saved){s.saved=1;await addS(s)}else await saveS(s,true);add(s,i,s.mode==='prac')}
/* practice mode: look at the answer right away */
async function review(it,s,i,last){$('#ex').classList.remove('intro');time(null);guide(0);$('#lv').hidden=true;msg();const x=s.items[i];let open=false;
  const draw=()=>{const b=B(),d=b.querySelector('details[data-d=m]');if(d)open=d.open;b.innerHTML=`<div id="rv">${s.nomic?`<p class="sm">녹음 없이 답했어요. 모범 답안과 비교해 보세요.</p>`:`<div><h2>${stateOf(s,i)==='done'?`내 답변 ${pts(s,i)}`:'내 답변'}</h2>${x.p!=null?`<div class="sline p${it.part}"><i><span style="width:${Math.round(x.p/x.max*100)}%"></span></i></div>`:''}</div>`}${body(s,i,{prac:true,open:open||s.nomic})}</div>`;bindWaves(s,b)};
  draw();B().scrollTop=0;const h=e=>{if(e.detail.id===s.id&&e.detail.i===i&&$('#rv'))draw()};document.addEventListener('item',h);
  ctl(xb('again','다시 답하기','', 'redo'),xb('next',last?'결과 보기':'다음 문제','p'));
  try{return await on()}finally{document.removeEventListener('item',h);stop()}}
async function table45(it,s){guide(0);screen(it,s,{read:true});head(...hd(s,it,'표 읽기'));time('PREPARATION TIME',mmss(45));ctl();if(s.dir)await say('prep');beep(660,160);const prac=s.mode==='prac';ctl(prac&&xb('hold','시간 멈춤'),prac&&xb('go','바로 질문 듣기'));
  await count(45,l=>{time('PREPARATION TIME',mmss(l));drain(l,45)});if(R.held){R.held=false;msg()}ctl(prac&&xb('skip','건너뛰기'));time('LISTEN','');msg('전화한 사람의 말을 들어 보세요');await say(it.ac)}
const hd=(s,it,w)=>s.kind==='test'?[`Part ${it.part} ${TXT[it.part]}`,`Question ${it.n} of 11${w?', '+w:''}`]:[s.title,`${s.items.length>1?`${s.items.length}문항 중 ${s.items.findIndex(y=>y===R.x)+1}번째, `:''}${it.part===3||it.part===4?`Q${it.n} `:''}${it.ko}`];
async function listen(it,s){const prac=s.mode==='prac';guide(0);time('LISTEN','');$('#lv').hidden=true;ctl(prac&&xb('skip','건너뛰기'));msg(it.part===4?'질문을 잘 들으세요':'');
  const t=await say(it.aq);if((t==='fail'||t==='blocked')&&it.part===4){const d=$('#qd');if(d)d.open=true;else B().insertAdjacentHTML('beforeend',`<div class="note"><b>소리가 나오지 않아 글자로 보여 드려요.</b><br><span class="en">${esc(it.q)}</span></div>`);await on(wait(4000))}
  if(it.n===10&&t!=='skip'){await on(wait(500));msg('한 번 더 들려줍니다');await say('again');await say(it.aq)}}
async function one(s,i){const x=R.x=s.items[i],it=item(x.k),pv=i?item(s.items[i-1].k):null,first=!pv||pv.g!==it.g||R.fresh;R.fresh=false;steps(i);
  if(s.dir&&(!pv||pv.part!==it.part))await direction(it.part,s);
  if(it.part===4&&first&&s.kind!=='quick')await table45(it,s);
  head(...hd(s,it));screen(it,s);$('#exh').focus({preventScroll:true});
  if(it.part===3&&first&&it.ai&&s.kind!=='quick'){time('LISTEN','');msg();$('#qt').hidden=true;ctl(xb('skip','건너뛰기'));await say(it.ai);$('#qt').hidden=false}
  for(let k=0;;k++){if(k){screen(it,s);head(...hd(s,it))}
    if(it.aq&&it.part!==5)await listen(it,s);else if(it.part===5&&!k){time('LISTEN','');ctl(xb('skip','건너뛰기'));await say(it.aq)}
    await prep(it,s);const a=await respond(it,s,i);if(a==='again')continue;
    if(s.mode!=='prac'){await on(wait(700));return}
    const v=await review(it,s,i,i===s.items.length-1);if(v!=='again')return}}
// cfg: {kind,title,mode,dir,keys,set,part,prep,resp} or a saved session to continue
export async function begin(c){if(R)return;unlock();stop();
  const s=c.items?c:{id:Date.now(),kind:c.kind,title:c.title,mode:c.mode||'real',dir:!!c.dir,...(c.set!=null?{set:c.set}:{}),...(c.part?{part:c.part}:{}),...(c.prep?{prep:c.prep}:{}),...(c.resp?{resp:c.resp}:{}),items:c.keys.map(k=>({k})),pos:0};
  delete s.nomic;R={s,paused:false,fresh:true};const from=location.hash;if(location.hash!=='#/run')location.hash='#/run';shell(s);awake(true);let done=false;if(asr.state==='saved')asrLoad().catch(()=>{});
  try{await check(s);if(!c.items)for(let n=3;n;n--){head(s.title,`${s.items.length}문항`);time(null);$('#ex').classList.add('intro');B().innerHTML=`<div class="cnt"><b>${n}</b><p>곧 시작해요</p></div>`;ctl();await on(wait(620))}
    for(let i=s.pos||0;i<s.items.length;i++){s.pos=i;await one(s,i);s.pos=i+1;if(s.saved)saveS(s)}done=true;s.end=1;if(s.saved)await saveS(s,true)}
  catch(e){if(!(e instanceof Stop)){console.error(e);toast('문제가 생겨 멈췄어요. 저장된 답변은 그대로 있어요.',4000)}else if(s.kind!=='test'){s.end=1;const a=s.items.filter(x=>x.rec);if(a.length)s.items=a}if(s.saved)await saveS(s,true)}
  finally{R=null;stop();mic.close();awake(false);$('#ex')?.remove();document.documentElement.style.overflow=''}
  const ans=s.items.some(x=>x.rec);if(s.nomic&&done&&!ans)location.replace(from&&from!=='#/run'?from:'#/');else location.replace(ans?'#/r/'+s.id:(from&&from!=='#/run'?from:'#/'));return s}
