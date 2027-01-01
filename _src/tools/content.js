// one place that assembles every piece of content the app uses
const fs=require('fs'),path=require('path');const S=path.join(__dirname,'../src/');
const has=f=>fs.existsSync(S+f+'.js');
function tests(){
  if(!has('t01'))return JSON.parse(fs.readFileSync(S+'tests.json','utf8'));
  const old=JSON.parse(fs.readFileSync(S+'old.json','utf8')),ex=require(S+'t01.js');
  const out=old.map((T,i)=>{const x=ex[i];const m=T.model;const fx=(require(S+'fix.js')[i])||{};
    return{r:x.r,ph:[2*i+1,2*i+2],
      p3:{ko:x.ko3,intro:T.p3intro,q:T.p3,a:[4,5,6].map(k=>fx[k+1]||m[k]),u:x.u.slice(0,3)},
      p4:{ko:x.ko4,t:T.info.title,m:T.info.meta,rows:T.info.rows,call:T.caller,q:T.p4,a:[7,8,9].map(k=>fx[k+1]||m[k]),f:x.f},
      p5:{ko:x.ko5,ty:x.ty,q:T.q11,a:fx[11]||m[10],u:x.u[3],st:x.st}}});
  if(has('t11'))out.push(...require(S+'t11.js'));
  out.forEach((t,i)=>{t.ph=[2*i+1,2*i+2]}); // every test has its own two photos
  return out;
}
module.exports={tests,has,S,load:f=>has(f)?require(S+f+'.js'):null};
