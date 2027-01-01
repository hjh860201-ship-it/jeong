// marked passage helpers + text normaliser for the voice engine
const plain=s=>s.replace(/\{([^|}]*)\|[^}]*\}/g,'$1').replace(/\/\/?/g,' ').replace(/[*^_]/g,'').replace(/\s+/g,' ').trim();
const sayText=s=>s.replace(/\{[^|}]*\|([^}]*)\}/g,'$1').replace(/\/\/?/g,' ').replace(/[*^_]/g,'').replace(/\s+/g,' ').trim();
const sents=s=>s.split('//').map(x=>x.trim()).filter(Boolean);
const ONES='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
const TENS='  twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
function num(n){n=+n;if(n<20)return ONES[n];if(n<100)return TENS[Math.floor(n/10)]+(n%10?'-'+ONES[n%10]:'');if(n<1000)return ONES[Math.floor(n/100)]+' hundred'+(n%100?' '+num(n%100):'');return num(Math.floor(n/1000))+' thousand'+(n%1000?' '+num(n%1000):'')}
const ORD={1:'first',2:'second',3:'third',5:'fifth',8:'eighth',9:'ninth',12:'twelfth'};
function ord(n){n=+n;if(ORD[n])return ORD[n];if(n<20)return num(n)+'th';const t=Math.floor(n/10),o=n%10;return o?TENS[t]+'-'+ord(o):TENS[t].replace(/y$/,'ieth')}
function room(n){n=String(n);if(n.length===3)return ONES[+n[0]]+' '+(n[1]==='0'?'oh '+ONES[+n[2]]:num(n.slice(1)));return num(n)}
function clock(h,m){return num(h)+(m&&m!=='00'?' '+(m[0]==='0'?'oh '+ONES[+m[1]]:num(m)):'')}
const MON='January|February|March|April|May|June|July|August|September|October|November|December';
function speakable(t){
  let s=' '+t+' ';
  s=s.replace(/[“”]/g,'"').replace(/[’]/g,"'").replace(/—/g,', ').replace(/–/g,' to ');
  s=s.replace(/\b(\d{1,2}):(\d{2})\s*(a\.m\.|p\.m\.|A\.M\.|P\.M\.)?/g,(m,h,mm,ap)=>clock(h,mm)+(ap?' '+ap[0].toUpperCase()+'.M.':' ')).replace(/\s+([,.?!])/g,'$1');
  s=s.replace(/\b(\d{1,2})\s*(a\.m\.|p\.m\.|A\.M\.|P\.M\.)/g,(m,h,ap)=>num(h)+' '+ap[0].toUpperCase()+'.M.');
  s=s.replace(/\$([\d,]+)\.(\d{2})/g,(m,a,c)=>num(a.replace(/,/g,''))+' dollars and '+num(c)+' cents').replace(/\$([\d,]+)/g,(m,a)=>num(a.replace(/,/g,''))+' dollars');
  s=s.replace(new RegExp('\\b('+MON+') (\\d{1,2})(st|nd|rd|th)?\\b','g'),(m,a,d)=>a+' '+ord(d));
  s=s.replace(/\b(\d{1,2})(st|nd|rd|th)\b/g,(m,d)=>ord(d));
  s=s.replace(/\bRoom (\d{3})\b/g,(m,n)=>'Room '+room(n)).replace(/\bFlight ([A-Z])([A-Z]) (\d{3})\b/g,(m,a,b,n)=>'Flight '+a+' '+b+' '+room(n));
  s=s.replace(/\b(19|20)(\d{2})\b/g,(m,a,b)=>a==='20'&&+b<10?'two thousand '+(+b?num(b):''):num(a)+' '+num(b));
  s=s.replace(/Q&A/g,'Q and A').replace(/&/g,'and').replace(/\b8D\b/g,'eight D').replace(/%/g,' percent');
  s=s.replace(/\b(\d{1,3}),(\d{3})\b/g,(m,a,b)=>num(a+b)).replace(/\b\d{1,4}\b/g,m=>num(m));
  return s.replace(/\s+/g,' ').replace(/ ,/g,',').trim();
}
module.exports={plain,sayText,sents,speakable,num,ord};
