// every spoken line -> {id,voice,text,speed}; grouped into packs
const fs=require('fs');const C=require('./content.js');const {plain,sayText,sents,speakable}=require('./text.js');
const F='af_heart',M='am_michael';
const Q=['am_michael','bf_emma','am_fenrir','af_bella','bm_george','af_kore','am_puck','af_aoede','bm_fable','af_sarah'];
const packs={};const add=(p,id,voice,text,o={})=>{(packs[p]=packs[p]||[]).push({id,voice,text:o.raw?text:speakable(text),speed:o.speed||1,...(o.parts?{parts:o.parts.map(speakable)}:{})})};
const passage=(p,id,voice,src)=>add(p,id,voice,sayText(src),{parts:sents(src).map(sayText)});
const SYS=C.load('sys');
if(SYS)for(const k in SYS)add('sys',k,F,SYS[k]);
const T=C.tests();
T.forEach((t,i)=>{const p='t'+i,a=Q[i%10],b=Q[(i+3)%10];
  add(p,p+'.i3',F,t.p3.intro);t.p3.q.forEach((q,k)=>add(p,p+'.'+(5+k),a,q));
  add(p,p+'.c',b,t.p4.call);t.p4.q.forEach((q,k)=>add(p,p+'.'+(8+k),b,q));
  add(p,p+'.11',F,t.p5.q);
  t.r.forEach((r,k)=>passage(p,p+'.'+(k+1)+'m',k?M:F,r));
  t.p3.a.forEach((x,k)=>add(p,p+'.'+(5+k)+'m',k%2?F:M,x));
  t.p4.a.forEach((x,k)=>add(p,p+'.'+(8+k)+'m',k%2?M:F,x));
  add(p,p+'.11m',i%2?F:M,t.p5.a);
});
const PH=C.load('photos');if(PH)PH.forEach((x,i)=>{const s=x.s.map(y=>y[1]);add('ph'+Math.floor(i/5),'ph'+(i+1)+'m',i%2?F:M,s.join(' '),{parts:s})});
const D=C.load('drills');
if(D){
  D.p1.forEach((x,i)=>passage('d1','d1.'+i+'m',i%2?M:F,x.r));
  D.words.forEach((w,i)=>add('dw','w.'+i,F,w[3]||w[0],{raw:true,speed:.92}));
  D.p3.forEach((x,i)=>{const p='d3_'+Math.floor(i/4),v=Q[(i+1)%10];x.q.forEach((q,k)=>add(p,'d3.'+i+'.'+(5+k),v,q));x.a.forEach((q,k)=>add(p,'d3.'+i+'.'+(5+k)+'m',(i+k)%2?F:M,q))});
  D.p4.forEach((x,i)=>{const p='d4_'+Math.floor(i/2),v=Q[(i+6)%10];add(p,'d4.'+i+'.c',v,x.call);x.q.forEach((q,k)=>add(p,'d4.'+i+'.'+(8+k),v,q));x.a.forEach((q,k)=>add(p,'d4.'+i+'.'+(8+k)+'m',k%2?M:F,q))});
  D.nums.forEach((w,i)=>add('dn','n.'+i,i%2?M:F,w[1],{raw:true}));
  D.p5.forEach((x,i)=>{const p='d5_'+Math.floor(i/5);add(p,'d5.'+i,F,x.q);add(p,'d5.'+i+'m',i%2?F:M,x.a)});
}
const ST=C.load('study');if(ST)ST.parts.forEach(q=>q.frames.forEach((f,i)=>add('ex','x'+q.id+'.'+i,i%2?M:F,f[1])));
const MY=C.load('my');
if(MY){MY.p3.forEach((x,i)=>add('my','b3.'+(i+1),i%2?F:M,x[1]));MY.p5.forEach((x,i)=>add('my','b5.'+(i+1),i%2?F:M,x[1]));
  MY.story.forEach((x,i)=>x.s.forEach((y,k)=>add('my','s.'+i+'.'+k,M,y[0])));
  MY.script.forEach((x,i)=>{add('my','c.'+i+'.q',F,x.q);x.s.forEach((y,k)=>add('my','c.'+i+'.'+k,M,y[0]))})}
fs.writeFileSync(__dirname+'/../build/clips.json',JSON.stringify(packs));
let n=0,ch=0;for(const k in packs)for(const c of packs[k]){n++;ch+=c.text.length}
console.log(Object.keys(packs).length,'packs',n,'clips',ch,'chars ~',Math.round(ch/15/60),'min');
