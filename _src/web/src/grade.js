/* ===== text -> comparable tokens (numbers, times and contractions all land in one form) ===== */
const CON={"i'm":'i am',"it's":'it is',"that's":'that is',"there's":'there is',"he's":'he is',"she's":'she is',"what's":'what is',"who's":'who is',"here's":'here is',"where's":'where is',"let's":'let us',"they're":'they are',"we're":'we are',"you're":'you are',"i've":'i have',"we've":'we have',"they've":'they have',"you've":'you have',"i'd":'i would',"you'd":'you would',"he'd":'he would',"she'd":'she would',"we'd":'we would',"they'd":'they would',"i'll":'i will',"we'll":'we will',"you'll":'you will',"they'll":'they will',"he'll":'he will',"she'll":'she will',"it'll":'it will',"don't":'do not',"doesn't":'does not',"didn't":'did not',"can't":'can not',cannot:'can not',"won't":'will not',"isn't":'is not',"aren't":'are not',"wasn't":'was not',"weren't":'were not',"haven't":'have not',"hasn't":'has not',"hadn't":'had not',"couldn't":'could not',"wouldn't":'would not',"shouldn't":'should not'};
const UN={zero:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19},TN={twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90};
const OR={first:1,second:2,third:3,fourth:4,fifth:5,sixth:6,seventh:7,eighth:8,ninth:9,tenth:10,eleventh:11,twelfth:12,thirteenth:13,fourteenth:14,fifteenth:15,sixteenth:16,seventeenth:17,eighteenth:18,nineteenth:19,twentieth:20,thirtieth:30};
const HOMO={their:'there',too:'to',buy:'by',bye:'by',write:'right',sail:'sale',week:'weak',cancelled:'canceled',traveling:'travelling',meter:'metre',grey:'gray',theatre:'theater',centre:'center',programme:'program',ok:'okay',cafes:'cafe',everyday:'every day',anytime:'any time',anymore:'any more',lineup:'line up',checkup:'check up',barbeque:'barbecue',bbq:'barbecue',doctor:'dr',mister:'mr',saint:'st',street:'st'};
function splitWord(w){
  let s=w.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[\u2019\u2018`]/g,"'");
  s=s.replace(/&/g,' and ').replace(/\$\s?([\d,]+)(?:\.(\d\d))?/g,(m,a,c)=>a.replace(/,/g,'')+' dollars'+(c&&c!=='00'?' and '+c+' cents':'')).replace(/(\d),(?=\d{3})/g,'$1').replace(/%/g,' percent');
  s=s.replace(/(\d{1,2}):00/g,'$1').replace(/(\d{1,2}):(\d\d)/g,'$1 $2').replace(/\ba\.m\b\.?/g,' am ').replace(/\bp\.m\b\.?/g,' pm ').replace(/(\d)(st|nd|rd|th)\b/g,'$1').replace(/o'clock/g,'oclock').replace(/(\d)([a-z])/g,'$1 $2').replace(/([a-z])(\d)/g,'$1 $2');
  const o=[];for(let x of s.match(/[a-z]+(?:'[a-z]+)*|\d+/g)||[]){if(CON[x])x=CON[x];else x=x.replace(/'/g,'');for(let y of x.split(' ')){y=HOMO[y]||y;o.push(...y.split(' '))}}return o;
}
// words: array of display words -> tokens {t, a, b} where a..b are the display words the token came from
function toks(words){
  const L=[];words.forEach((w,i)=>splitWord(w).forEach(t=>L.push({t,a:i,b:i})));
  for(let i=0;i<L.length-1;i++)if((L[i].t==='a'||L[i].t==='p')&&L[i+1].t==='m'){L[i].t+='m';L[i].b=L[i+1].b;L.splice(i+1,1)}
  const M=[];for(let i=0;i<L.length;){let c=null,v=0,j=i,mult=false,end=false;
    while(j<L.length&&!end){const w=L[j].t;
      if(w in UN){const n=UN[w];if(c==null)c=n;else if(c%100>=20&&c%10===0&&n>0&&n<10)c+=n;else if(mult&&c%100===0)c+=n;else break;mult=false}
      else if(w in TN){if(c==null)c=TN[w];else if(mult&&c%100===0)c+=TN[w];else break;mult=false}
      else if(w==='hundred'&&c!=null&&c<100){c*=100;mult=true}
      else if(w==='thousand'&&c!=null){v+=c*1000;c=0;mult=true}
      else if(w==='and'&&mult&&L[j+1]&&(L[j+1].t in UN||L[j+1].t in TN)){}
      else if(w in OR){const n=OR[w];if(c==null){c=n}else if(c%100>=20&&c%10===0&&n<10)c+=n;else break;end=true}
      else break;j++}
    if(j>i&&c!=null){String(v+c).split('').forEach(d=>M.push({t:d,a:L[i].a,b:L[j-1].b,d:1}));i=j}
    else{if(/^\d+$/.test(L[i].t))L[i].t.split('').forEach(d=>M.push({t:d,a:L[i].a,b:L[i].b,d:1}));else M.push(L[i]);i++}}
  for(let i=1;i<M.length-1;i++)if((M[i].t==='oh'||M[i].t==='o')&&M[i-1].d&&M[i+1].d){M[i].t='0';M[i].d=1}
  return M;
}
const words=s=>String(s||'').replace(/\b(co|e|re|non|pre)-(?=[a-z])/gi,'$1').replace(/[\u2013\u2014\/]/g,' ').replace(/(\w)-(?=\w)/g,'$1- ').split(/\s+/).filter(w=>/[A-Za-z0-9]/.test(w));
const canon=s=>toks(words(s));
function lev(a,b){const n=a.length,m=b.length;let p=Array.from({length:m+1},(_,i)=>i);for(let i=1;i<=n;i++){const q=[i];for(let j=1;j<=m;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=q}return p[m]}
const sim=(a,b)=>1-lev(a,b)/Math.max(a.length,b.length);
// "topmart" = "top mart", "check in" = "checkin": line the heard words up with the way the script writes them
function fit(H,R){const one=new Set(R.map(x=>x.t)),two=new Map();for(let i=0;i<R.length-1;i++)if(!R[i].d&&!R[i+1].d)two.set(R[i].t+R[i+1].t,[R[i].t,R[i+1].t]);
  const o=[];for(let i=0;i<H.length;i++){const h=H[i],n=H[i+1];if(h.d||one.has(h.t)){if(!h.d&&n&&!n.d&&!one.has(n.t)&&one.has(h.t+n.t)&&h.t.length>1){o.push({t:h.t+n.t,a:h.a,b:n.b});i++}else o.push(h)}
    else if(two.has(h.t)){const[a,b]=two.get(h.t);o.push({t:a,a:h.a,b:h.b},{t:b,a:h.a,b:h.b})}else if(n&&!n.d&&one.has(h.t+n.t)){o.push({t:h.t+n.t,a:h.a,b:n.b});i++}else o.push(h)}return o}
/* ===== read aloud: which words were heard ===== */
function readCheck(refText,hypText){
  const W=words(refText),R=toks(W),H=fit(canon(hypText),R),n=R.length,m=H.length,name=R.map(r=>/^[("']?[A-Z]/.test(W[r.a])&&r.a>0&&!/[.?!]["')]?$/.test(W[r.a-1]));
  const cost=(i,j)=>{const a=R[i].t,b=H[j].t;if(a===b)return 0;if(R[i].d||H[j].d)return 1;const s=sim(a,b);if(name[i]&&s>=.5)return .05;if(a.length>=7&&s>=.8&&!/^(s|es|d|ed|ing|ly)$/.test(a.length>b.length?a.slice(b.length):b.slice(a.length)))return .1;if(a.length>=3&&b.length>=2&&(s>=.6||a.startsWith(b)||b.startsWith(a)))return .55;return 1.05};
  const D=[new Float32Array(m+1).map((_,j)=>j*.9)],K=[new Uint8Array(m+1).fill(2)];
  for(let i=1;i<=n;i++){const d=new Float32Array(m+1),k=new Uint8Array(m+1);d[0]=i;k[0]=1;for(let j=1;j<=m;j++){const s=D[i-1][j-1]+cost(i-1,j-1),e=D[i-1][j]+1,f=d[j-1]+.9;if(s<=e&&s<=f){d[j]=s;k[j]=0}else if(e<=f){d[j]=e;k[j]=1}else{d[j]=f;k[j]=2}}D.push(d);K.push(k)}
  const st=new Array(n).fill(2),got=new Array(n).fill('');let i=n,j=m,extra=0;while(i>0||j>0){const k=i===0?2:j===0?1:K[i][j];if(k===0){const c=cost(i-1,j-1);st[i-1]=c<=.1?0:c<1?1:2;got[i-1]=H[j-1].t;i--;j--}else if(k===1)i--;else{extra++;j--}}
  const ws=W.map(w=>({w,s:0}));R.forEach((r,x)=>{for(let q=r.a;q<=r.b;q++){if(st[x]>ws[q].s){ws[q].s=st[x];ws[q].h=got[x]}}});
  const ok=ws.filter(x=>x.s===0).length,near=ws.filter(x=>x.s===1).length;
  return{ws,acc:W.length?(ok+.6*near)/W.length:0,ok,near,miss:W.length-ok-near,extra};
}
/* ===== facts in Part 4 answers ===== */
const NEG=/\b(no|not|actually|sorry|afraid|wrong|incorrect|unfortunately)\b/;
function hasFact(f,H){
  const str=H.map(x=>x.t).join(' ');
  return f.split('|').some(a=>{
    if(a==='#neg')return NEG.test(str);
    let tm=a.match(/^@(\d+):(\d\d)$/),P=tm?canon(a.slice(1)):canon(a);if(!P.length)return false;const J=P.some(p=>p.d)?'':P.map(p=>p.t).join('');if(J.length>5&&(P.length>1?H.some(h=>h.t===J):H.some((h,i)=>H[i+1]&&h.t+H[i+1].t===J)))return true;
    for(let i=0;i+P.length<=H.length;i++){let ok=true;for(let j=0;j<P.length&&ok;j++){const p=P[j],h=H[i+j];if(p.d||h.d){if(p.t!==h.t)ok=false;else{if(j===0&&i>0&&H[i-1].d&&!(tm&&H[i-1].a!==h.a))ok=false;const nx=H[i+j+1];if(j===P.length-1&&nx&&nx.d&&(tm||nx.a===h.a))ok=false}}
        else if(!(p.t===h.t||(p.t.length>=5&&(h.t.startsWith(p.t)||sim(p.t,h.t)>=.72))||(p.t.length===4&&h.t.startsWith(p.t))))ok=false}if(ok)return true}
    return false});
}
/* ===== what a question asks for ===== */
const ASK=[
 [/how often/,'횟수',/\b(every|each|once|twice|times?|always|often|sometimes|rarely|never|daily|weekly|almost|week|weeks|month|year|weekends?)\b/],
 [/when was the last time|when did/,'언제',/\b(yesterday|last|ago|this morning|today|recently|weekend|week|month|year|january|february|march|april|may|june|july|august|september|october|november|december|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/],
 [/how long|how many hours|how much time/,'시간·기간',/\b(\d|hours?|minutes?|years?|months?|weeks?|days?|since|long)\b/],
 [/how much do you|how many pairs|how many (?!hours)/,'숫자',/\b(\d|few|several|many|some|dollars?|won)\b/],
 [/what time/,'시각',/\b(\d|morning|evening|night|noon|midnight|afternoon)\b/],
 [/(^|, |\band |\? )who (?!(has|have|had|want)\b)\w+|with whom/,'누구',/\b(with (my|a|the|some|other)|alone|myself|by my self|friends?|family|wife|husband|coworkers?|colleagues?|parents?|mother|mom|father|dad|brothers?|sisters?|cousins?|children|kids?|son|daughter|boss|manager|teacher|classmates?|it was for)\b/],
 [/(^|, |\band |\? )where\b/,'장소',/\b(at|in|near|from|to|on) (a|an|the|my|our|some|downtown|online|home|work|school|seoul|korea|jeju)\b|\b(online|at home|at work|nearby|downtown|there is|next to|(go|goes|going|went|came|got|drove) (home|there|to \w+))\b/],
 [/\bwhy\b/,'이유',/\b(because|since|so|as|reasons?|therefore|due|thanks|first|second|when i|if i)\b/]];
function asks(q){
  const l=q.toLowerCase(),o=ASK.filter(a=>a[0].test(l)).map(a=>({k:a[1],re:a[2]}));
  const m=q.match(/\?\s*([^?]+),\s*or\s+([^?]+)\?/)||q.match(/(?:prefer|rather have|rather)\s+(?:to\s+)?(.+?)\s+or\s+(.+?)\?/i);
  if(m){const ph=[m[1],m[2]].map(x=>x.toLowerCase().replace(/^(to|a|an|the|by|with|on|at|in) /,'').split(/\s+/).slice(0,2).join(' ').replace(/[^a-z ]/g,'')).filter(x=>x.includes(' ')),w=(m[1]+' '+m[2]).toLowerCase().match(/[a-z]{4,}/g)||[],stop=/^(with|your|from|that|which|when|what|want|have|them|this|good|using|more|extra)$/;o.unshift({k:'선택',re:new RegExp('\\b('+[...new Set(w.filter(x=>!stop.test(x)).map(x=>x.replace(/(ing|ies|es|s)$/,'')).filter(x=>x.length>2)),...ph].join('|')+'|cheap|expensive|money)','i')})}
  if(/^(do|does|did|have|has|are|is|would|could|can|will|should)\b/.test(l)&&!m)o.unshift({k:'첫 대답',re:/\b(yes|no|not really|of course|definitely|sure|i (do|would|think|have|am|like|love|always|usually|never|prefer)|it is|they are|there (is|are))\b/});
  return o;
}
// words that show the answer is about this question
const DULL=new Set('about above after again also always another around because been before being best better between both bring buying called came come could different does doing done down during each easily easy else ever every everything example feel felt find first following from gave gets getting give given goes going gone good great have having help helped helps here idea important instead into just keep kind know last later learn like little long look looking made make makes making many maybe more most much myself need needed never next nice often once only other others over people place point prefer probably quite rather really reason reasons recently right said same second should since some someone something sometimes soon spend start started statement still such sure take takes taking than thank that them then there these they thing things think this those though through time times today told took tried true try trying under until used useful using usually very want wanted ways week weekend went were what when where which while will with without work working would year years your agree disagree opinion specific support examples give following imagine marketing firm research country area telephone interview participate agreed agree doing british canadian australian american company'.split(' '));
const stem=w=>w.replace(/(ations?|ings?|ies|ied|ers?|ed|es|ly|s|e|y)$/,'').slice(0,7);
export function topicWords(q,intro,a){const o=new Set(),add=(s,d)=>canon(s).forEach(t=>{if(t.d||t.t.length<4||DULL.has(t.t)&&!d)return;o.add(stem(t.t))});add(q.replace(/Give specific.*$/,''));const m=(intro||'').match(/interview about (.+?)\.?$/);if(m)add(m[1],true);add(a);return o}
const GEN=new Set(['employe','compan','peopl','student','manag','business','school','univers','childre','cowork','job','day','skill','advanta','disadva','qualit','strong','several']);
const onQ=(q,H)=>{const W=[...topicWords(q,'','')],h=new Set(H.filter(t=>!t.d&&t.t.length>3).map(t=>stem(t.t))),sp=W.filter(x=>!GEN.has(x)),a=sp.filter(x=>h.has(x)).length,g=W.filter(x=>GEN.has(x)&&h.has(x)).length;return sp.length?(a>=2?1:a===1?(sp.length>3?.92:1):g?.66:.45):g?1:.5};
const onTopic=(rw,H)=>{const s=new Set();for(const t of H){if(t.d||t.t.length<4)continue;const k=stem(t.t);if(rw.has(k))s.add(k)}return s.size};
const EX=/\b(for example|for instance|from my experience|in my experience|last (year|month|week|summer|winter|spring|fall|weekend|night)|when i (was|started|worked|went|lived|bought|studied|first|had|joined|moved|got|tried|gave)|(years?|months?|weeks?|days?) ago|one of my|my (friend|coworker|cousin|company|team|manager)|once i|i once)\b/;
const CO=/\b(that is why|for (these|this) reasons?|so i (think|prefer|believe|agree|would)|therefore|in conclusion|this is why|as a result|overall)\b/;
const OP=/\b(i (agree|disagree|think|prefer|believe|would)|in my opinion|yes|no|there are (some|several|many|two))\b/;
const GR=[[/\bi am agree\b/,"I'm agree","I agree"],[/\bthere is (many|several|two|three|four|five|a lot of [a-z]+s)\b/,'There is + 여러 개','There are'],[/(?<!\b(?:of|with|for|by|from|to|than|about|among|between) (?:\w+ )?)\b(people|they|we) (is|was|has|does)\b/,'people is','people are'],[/(^|[.,] |because |and |so |but )(he|she|it) (have|go|like|want|need|take|help|cost|relieve|make)\b/,'it help, he like','it helps, he likes'],[/\bmore (better|easier|cheaper|faster|bigger|healthier|safer|happier)\b/,'more better','better 또는 much better'],[/\bgo(es)? to (shopping|hiking|swimming|camping|fishing|running)\b/,'go to shopping','go shopping'],[/\b(can|should|will|could|must) to\b/,'can to ~','can ~'],[/\bin the (left|right) side\b/,'in the left side','on the left'],[/(^|[.] |, |right |left |picture )a (man|woman|girl|boy) (wearing|standing|sitting|holding|looking|walking)\b/,'a man sitting ~','a man is sitting ~'],[/\bmuch (people|friends|cars|books|things|places)\b/,'much people','many people'],[/\b(every|each) (days|weeks|months|years)\b/,'every days','every day'],[/\b(two|three|four|five|six|ten|[2-9]|10) (time|hour|minute|year|day|week|month) (a|ago|per|every|in|for)\b/,'two time a week','two times a week'],[/\bi am (very |so |really )?(interesting|exciting|boring|tiring)\b/,'I am boring','I am bored'],[/\b(is|are|was|were) (wear|stand|sit|hold|walk|talk|smile|have)\b/,'is wear','is wearing'],[/\bbecause of (i|it|he|she|they|we) (am|is|are|was|were|can|do|have)\b/,'because of it is','because it is'],[/\b(didn't|did not|doesn't|does not) (went|goes|bought|has|had|was|is|liked|took)\b/,"didn't went","didn't go"],[/\bdiscuss about\b/,'discuss about','discuss']];
const gram=t=>{const s=t.toLowerCase().replace(/\u2019/g,"'").replace(/i'm/g,'i am').replace(/there's/g,'there is');return GR.filter(g=>g[0].test(s)).map(g=>[g[1],g[2]])};
/* ===== scoring: explainable, rule based, text + timing only ===== */
// st: {dur, first, talk, span, sil3, pauses:[[t,len]]}
const flowOf=(st,hard)=>{if(!st)return 1;let f=1-.1*Math.min(4,st.sil3)-.035*Math.min(5,st.pauses.filter(p=>p[1]<3).length);if(st.first>3)f-=.05;return Math.max(hard?.55:.6,f)};
function score(q,text,st){
  const H=canon(text),str=H.map(x=>x.t).join(' '),raw=text.toLowerCase(),W=words(text).length,ck=[],add=(ok,k,tip,g)=>ck.push({ok,k,tip,g:g||k}),F=flowOf(st);let p=0;const max=q.n===11?5:3;
  if(!W)return{p:0,max,W:0,ck:[],empty:true};
  if(q.n<=2){const r=readCheck(q.read,text),wpm=st&&st.span>3?W/st.span*60:0;p=3*clamp((r.acc-.5)/.46,0,1)*(wpm&&wpm<95?.9:wpm>200?.93:1)*(1-.06*Math.min(4,st?st.pauses.length:0));
    add(r.acc>=.92,`정확히 들린 단어 ${Math.round(r.acc*100)}%`,r.acc>=.92?'':'빨간 단어를 한 번씩 따로 읽어 보세요','정확하게 읽기');if(wpm)add(wpm>=105&&wpm<=185,`빠르기 분당 ${Math.round(wpm)}단어`,wpm<105?'조금 더 이어서 읽어 보세요':wpm>185?'조금 천천히, 끊어서 읽어 보세요':'','읽는 빠르기');if(st)add(!st.pauses.length,st.pauses.length?`멈춤 ${st.pauses.length}번`:'멈춤 없이 완독','막혀도 그 단어만 다시 읽고 이어 가세요','멈추지 않고 읽기');
    return{p,max,W,ck,read:r}}
  if(q.n<=4){const sent=Math.max((text.match(/[.?!](\s|$)/g)||[]).length,1),hit=q.k.filter(k=>hasFact(k,H)).length,pl=/\b(taken (in|at|on|near)|picture (of|was|shows)|photo (of|was|shows)|(this is|it is) (a|an|the))\b/.test(str),ing=(str.match(/\b(is|are|am) (\w+ )?\w+ing\b/g)||[]).length,lo=(str.match(/\b(in the (middle|front|background|foreground|center|back)|on the (left|right|other|table|wall|floor|ground)|next to|behind|in front of|between|around|above|below|on (both|top))\b/g)||[]).length,th=(str.match(/\bthere (is|are)\b|\b(is|are) \w+ed\b|\bi can see\b/g)||[]).length,act=q.np?Math.max(ing,th):ing,im=/\b(looks? (like|very|happy|so)|seems?|i think|probably|maybe|must be)\b/.test(str);
    p=3*(.38*Math.min(1,W/58)+.27*Math.min(1,hit/Math.max(3,q.k.length*.7))+.35*((pl?.2:0)+.3*Math.min(1,act/2)+.3*Math.min(1,lo/2)+(im?.2:0)))*F*(.58+.42*Math.min(1,hit/Math.max(3,q.k.length*.6)));
    add(sent>=5||W>=55,`${sent}문장, ${W}단어`,'5문장 이상, 55단어가 목표예요','문장 수');add(pl,'장소로 시작','This picture was taken in ~ 또는 at ~');q.np?add(act>=2,`사물 표현 ${act}번`,'There is ~, There are ~, I can see ~를 2번 이상','사물 표현'):add(ing>=2,`동작 표현 ${ing}번`,'사람마다 is + -ing로 동작을 하나씩 말하기','동작 표현');add(lo>=2,`위치 표현 ${lo}번`,'in the middle, on the left, next to ~ 중 2개 이상','위치 표현');add(im,'느낌으로 마무리','It looks like ~ / It seems like ~');add(hit>=Math.ceil(q.k.length*.6),`사진 속 내용 ${hit}/${q.k.length}`,'눈에 띄는 사람과 물건을 더 말해 보세요','사진 속 내용')}
  else if(q.n<=7){const ot=q.rw?onTopic(q.rw,H):9,A=asks(q.q),got=A.map(a=>a.k==='이유'?a.re.test(str)||(q.n===7&&W>=36):a.re.test(str)),cov=A.length?got.filter(Boolean).length/A.length:1,why=/\b(because|since|so|that is why|as)\b/.test(str)||(q.n===7&&W>=36&&/\b(first|if|can|help|helps)\b/.test(str)),long=q.n===7,ex=EX.test(str),T=long?52:22;
    p=long?3*(.36*Math.min(1,W/T)+.24*cov+.16*(why?1:0)+.17*(ex?1:W>=58?.7:0)+.07*(CO.test(str)?1:W>=58?.6:0))*F:3*(.42*Math.min(1,W/T)+.46*cov+.12*(why||W>=17?1:0))*F;const rl=ot>=(long?2:1);if(!rl)p*=ot?.75:.5;
    add(W>=T*.85,`${W}단어`,long?'30초면 50단어 이상이 목표예요':'15초면 20단어 이상이 목표예요','말한 양');if(!rl)add(false,'질문 주제와 먼 답변','질문에 나온 단어를 첫 문장에 그대로 쓰세요');A.forEach((a,i)=>add(got[i],a.k==='첫 대답'?(got[i]?'바로 대답함':'첫 대답이 없음'):a.k==='선택'?(got[i]?'하나를 골라 말함':'무엇을 골랐는지 안 들림'):got[i]?`물은 것에 대답함 (${a.k})`:`빠진 대답: ${a.k}`,a.k==='이유'?'because ~로 이유를 붙이세요':a.k==='첫 대답'?'Yes, I do. / No, I have not.처럼 먼저 답하세요':a.k==='선택'?'I prefer ~ / I think ~ is the most important로 시작하세요':'질문이 두 가지를 물으면 두 가지 모두 답하세요',a.k==='이유'?'이유 말하기':'묻는 것에 모두 답하기'));if(!A.some(a=>a.k==='이유')&&!why&&W<(long?40:17))add(false,'이유나 설명','because, so로 한 문장 더');if(long){add(ex,'구체적인 예시','For example, last ~ 로 겪은 일 하나');add(CO.test(str),'마무리 문장',"That's why I think ~")}}
  else if(q.n<=10){const g=q.f.map(f=>hasFact(f,H)),c=g.filter(Boolean).length/g.length,neg=q.n===9&&!g[0],T=q.n===10?40:15;
    p=3*(.78*c+.22*Math.min(1,W/T))*F;if(neg)p=Math.min(p,1.6);
    if(q.n===9)add(g[0],'틀렸다고 먼저 말함',"Actually, I'm afraid that's not correct.");const fs=q.f.map((f,i)=>[f,g[i]]).filter(x=>x[0]!=='#neg'&&!x[0].startsWith('#neg|'));add(fs.every(x=>x[1]),`정보 ${fs.filter(x=>x[1]).length}/${fs.length}`,fs.filter(x=>!x[1]).map(x=>factName(x[0])).join(', ')+' 빠짐','표에서 묻는 정보');if(q.n===10)add(/\b(first|1|there are|one is|after that|then|second|2|finally|lastly|last)\b/.test(str)&&W>=30,'차례대로 나열','There are ~. First, ~. After that, ~.')}
  else{const head=str.split(' ').slice(0,28).join(' '),op=OP.test(head),r1=/\b(first|1|firstly|because|main reason|one reason)\b/.test(str),r2=/\b(second|secondly|2|also|another|in addition|moreover|besides|plus|furthermore|next)\b/.test(str),rs=(r1?1:0)+(r2?1:0),ex=EX.test(str),co=CO.test(str.slice(Math.floor(str.length*.6))),rel=q.q?onQ(q.q,H):1,tk=st?st.talk:W/2.2;
    p=5*(.4*Math.min(1,W/105)+.1*(op?1:0)+.17*rs/2+.17*(ex?1:0)+.08*(co?1:0)+.08*rel)*F;p*=rel;
    add(W>=95,`${W}단어`,'60초면 100단어 안팎이 목표예요','말한 양');if(st)add(st.talk>=50,`말한 시간 ${Math.round(st.talk)}초`,'50초 이상 말하는 것이 기준이에요','말한 시간');if(rel<.9)add(false,'질문 주제와 먼 답변','질문의 표현을 첫 문장에 그대로 가져오세요');add(op,'의견부터 말함','I agree that ~ / I prefer ~ / I think ~');add(rs>=2,rs>=2?'이유 2개':`이유 ${rs}개`,'First of all, ~. Also, ~.','이유 2개');add(ex,'내 경험·예시','From my experience, when I ~');add(co,'마무리 문장',"That's why I think ~")}
  if(st&&q.n>2){add(!st.sil3,st.sil3?`3초 넘는 침묵 ${st.sil3}번`:'3초 넘는 침묵 없음','막히면 이유 문장이나 예시로 이어 가세요','3초 넘는 침묵');if(q.n>=5&&q.n<=10)add(st.first<=2.5,`첫 말까지 ${st.first.toFixed(1)}초`,'질문을 그대로 뒤집어 바로 시작하세요','바로 말하기')}
  return{p:clamp(p,0,max),max,W,ck,gr:gram(text)};
}
const factName=f=>{const a=f.split('|')[0];return a[0]==='@'?a.slice(1):a};
const GRADES=[[200,'AH'],[180,'AM'],[160,'AL'],[140,'IH'],[130,'IM3'],[120,'IM2'],[110,'IM1'],[90,'IL'],[60,'NH'],[0,'NM 이하']];
const gradeOf=s=>GRADES.find(g=>s>=g[0])[1];
// a full test (or a part) -> 0..200
function estimate(list){const m=list.reduce((a,x)=>a+x.max,0),s=list.reduce((a,x)=>a+x.p,0);if(!m)return 0;const r=Math.min(1,s/m*1.01),v=200*r-(r>.5?250*(r-.5)*(1-r):0);return clamp(Math.round(v/10)*10,0,200)}
/* timing facts from the speech segments */
function timing(seg,dur){
  if(!seg.length)return{dur,first:dur,talk:0,span:0,sil3:0,pauses:[],tail:dur};
  const pauses=[];let talk=0;seg.forEach((s,i)=>{talk+=s[1]-s[0];if(i){const g=s[0]-seg[i-1][1];if(g<1)talk+=g;if(g>=1.5)pauses.push([+seg[i-1][1].toFixed(1),+g.toFixed(1)])}});
  const first=seg[0][0],end=seg[seg.length-1][1];return{dur:+dur.toFixed(1),first:+first.toFixed(1),talk:+talk.toFixed(1),span:+(end-first).toFixed(1),sil3:pauses.filter(p=>p[1]>=3).length+(first>=3?1:0),pauses,tail:+(dur-end).toFixed(1)};
}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export {canon,words,readCheck,hasFact,asks,score,estimate,gradeOf,timing,gram,GRADES,clamp,sim,toks};
