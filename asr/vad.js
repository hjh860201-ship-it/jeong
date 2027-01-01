/* ---------- speech activity: where the voice is, where it stops ---------- */
export function vad(pcm){
  const H=320,n=Math.floor(pcm.length/H),db=new Float32Array(n);for(let i=0;i<n;i++){let s=0;for(let j=i*H;j<(i+1)*H;j++)s+=pcm[j]*pcm[j];db[i]=10*Math.log10(s/H+1e-10)}
  const so=Float32Array.from(db).sort(),q=p=>so[Math.min(n-1,Math.floor(p*n))]??-100,noise=q(.1),peak=q(.95),th=Math.max(-62,Math.min(noise+Math.max(8,(peak-noise)*.3),peak-10));
  const seg=[];let s=-1,last=-1;const gap=15;for(let i=0;i<n;i++){if(db[i]>th){if(s<0)s=i;last=i}else if(s>=0&&i-last>gap){seg.push([s,last+1]);s=-1}}if(s>=0)seg.push([s,last+1]);
  const v=seg.map(([a,b])=>[a*.02,b*.02]).filter(([a,b])=>b-a>=.12&&!(b<.3&&b-a<.22));
  return{seg:peak<-58?[]:v,db,th,noise,peak};
}
