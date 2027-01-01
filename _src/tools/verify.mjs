// listens to every generated voice with the app's own recogniser and compares with the script
import fs from 'fs';import crypto from 'crypto';import {load,pcm} from '/home/claude/asr/web/node.mjs';
import {canon} from '/home/claude/app/web/src/grade.js';
const B='/home/claude/app/',packs=JSON.parse(fs.readFileSync(B+'build/clips.json')),VF=B+'build/'+(process.env.VF||'verify.json');const V=fs.existsSync(VF)?JSON.parse(fs.readFileSync(VF)):{};
// same key as python: json.dumps([...]) with its default separators and ascii escapes
const pj=v=>v===null||v===undefined?'null':Array.isArray(v)?'['+v.map(pj).join(', ')+']':typeof v==='string'?JSON.stringify(v).replace(/[\u007f-\uffff]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0')):String(v);
const key=c=>crypto.createHash('sha1').update(pj([c.voice,c.text,c.speed??1,c.parts??null])).digest('hex').slice(0,20);
const only=process.argv[2];const W=await load('base.en',+(process.env.TH||1));
const ed=(a,b)=>{let p=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const q=[i];for(let j=1;j<=b.length;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=q}return p[b.length]};
let n=0,miss=0,t0=Date.now();
for(const p in packs){if(only&&!new RegExp(only).test(p))continue;for(const c of packs[p]){const k=key(c),f=B+'cache/'+k+'.mp3';if(!fs.existsSync(f)||!fs.existsSync(f.replace('.mp3','.json'))){miss++;continue}if(V[k])continue;
  const x=pcm(f),r=await W.transcribe(x),t=r.map(y=>y.t).join(' ').trim();const a=canon(c.text).map(y=>y.t),b=canon(t).map(y=>y.t);V[k]={id:c.id,v:c.voice,w:+(ed(a,b)/Math.max(1,a.length)).toFixed(3),ref:c.text,hyp:t};n++;
  if(n%25===0){fs.writeFileSync(VF,JSON.stringify(V));console.log(n,((Date.now()-t0)/1e3).toFixed(0)+'s')}}}
fs.writeFileSync(VF,JSON.stringify(V));console.log('checked',n,'not made yet',miss,'total',Object.keys(V).length);
