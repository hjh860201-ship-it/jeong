// "say this sentence": record a few seconds, compare with the target, listen back
import {$,esc,ic,btn,pl,sheet,wait} from './ui.js';
import {mic,micErr,micCan,meter,decode,stop,beep,unlock} from './media.js';
import {asr,asrRun,asrCheck} from './asr.js';
import {readCheck} from './grade.js';
import {vad} from '../asr/vad.js';
export async function speak(ref,o={}){unlock();stop();let url=null,alive=true,off=null,best=0,stopper=null;const au=new Audio();await asrCheck();
  const done=()=>{alive=false;off&&off();mic.close();au.pause();if(url)URL.revokeObjectURL(url)};
  await sheet(`${o.ko?`<p class="sm">${esc(o.ko)}</p>`:''}<p class="say en" lang="en" id="sr"${o.hide?' hidden':''}>${esc(ref)}</p><div class="bts">${o.au?btn('say','듣기',{v:o.au,c:'s',i:'play'}):''}${o.hide?'<button class="btn s" id="ss">문장 보기</button>':''}</div><canvas id="sl" style="width:100%;height:44px;margin-top:12px"></canvas><p class="sm" id="sm" role="status" style="margin:4px 0 12px;text-align:center">마이크 단추를 누르고 말해 보세요.</p><div class="bts"><button class="btn p w" id="sb">${ic('mic')}<span>말하기</span></button><button class="btn w q" data-r="x">닫기</button></div>`,{onclose:done,init(box){
    const m=$('#sm',box),b=$('#sb',box),ss=$('#ss',box);if(ss)ss.onclick=()=>{$('#sr',box).hidden=false;ss.remove()};
    const go=async()=>{stop();au.pause();if(stopper){stopper();return}
      b.disabled=true;try{await mic.open()}catch(e){const x=micErr(e);m.innerHTML=`<b>${esc(x[0])}</b><br>${esc(x[1])}`;b.disabled=false;return}
      if(!alive)return mic.close();b.disabled=false;b.lastChild.textContent='말하기 끝';beep(980,150);await wait(160);mic.start();m.textContent='녹음 중이에요. 다 말하면 눌러 주세요.';
      const t0=performance.now();let heard=0,sil=0,lt=t0;const fin=new Promise(r=>{stopper=r;off=meter($('#sl',box),(d,v)=>{const n=performance.now(),dt=n-lt;lt=n;if(v){heard+=dt;sil=0}else sil+=dt;if((heard>350&&sil>1700)||n-t0>20000)r()})});
      await fin;stopper=null;off();off=null;const bl=await mic.stop();mic.close();if(!alive)return;b.lastChild.textContent='다시 말하기';
      if(!bl){m.textContent='녹음이 되지 않았어요. 다시 눌러 주세요.';return}
      if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(bl);const play=`<button class="btn s" id="sp">${ic('play')}내 소리</button>`;
      const hook=()=>{const p=$('#sp',box);if(p)p.onclick=()=>{stop();au.src=url;au.play().catch(()=>{})}};
      if(asr.state==='none'||asr.state==='no'||asr.state==='fail'){m.innerHTML=`녹음했어요. 원래 문장과 비교해 들어 보세요.<br>${play}`;hook();return}
      m.innerHTML=`글자로 바꾸는 중…<br>${play}`;hook();b.disabled=true;
      try{const pcm=await decode(bl),v=vad(pcm);if(!v.seg.length){m.innerHTML=`목소리가 들리지 않았어요. 조금 더 크게 말해 주세요.`;b.disabled=false;return}
        const r=await asrRun(pcm),t=r.r.map(x=>x.t).join(' '),c=readCheck(ref,t),p=Math.round(c.acc*100);best=Math.max(best,p);if(!alive)return;
        $('#sr',box).hidden=false;ss&&ss.remove();$('#sr',box).innerHTML=c.ws.map(w=>w.s===0?esc(w.w):`<span class="w${w.s}">${esc(w.w)}</span>`).join(' ');m.innerHTML=`<b>${p}% 일치</b>${p>=92?' 잘했어요.':' 표시된 단어를 다시 말해 보세요.'}<br>들린 말: <span class="en" lang="en">${esc(t)}</span><br>${play}`;hook();o.on&&o.on(p)}
      catch(e){if(alive){m.innerHTML=`글자로 바꾸지 못했어요. 소리로 비교해 보세요.<br>${play}`;hook()}}
      b.disabled=false};b.onclick=go}});return best}
