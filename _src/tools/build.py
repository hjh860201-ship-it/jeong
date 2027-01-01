# builds the whole site into dist/ (and dist-art/ for the Claude version)
import json,os,sys,hashlib,subprocess,shutil,glob,re,base64,secrets
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
B='/home/claude/app/';CA=B+'cache/';W=B+'web/';OUT=B+'dist/'
part='--partial' in sys.argv
h8=lambda b:hashlib.sha1(b).hexdigest()[:8]
def key(c):return hashlib.sha1(json.dumps([c['voice'],c['text'],c.get('speed',1),c.get('parts')]).encode()).hexdigest()[:20]
def sh(*a,**k):return subprocess.run(a,check=True,cwd=B,capture_output=True,**k).stdout
shutil.rmtree(OUT,ignore_errors=True);os.makedirs(OUT+'audio');os.makedirs(OUT+'photos');os.makedirs(OUT+'fonts');os.makedirs(OUT+'icons');os.makedirs(OUT+'my')
sh('node','tools/mkclips.js')
clips=json.load(open(B+'build/clips.json'));AU={'p':{},'c':{}};MYAU={};lst=[];miss=0
def put(d,name,ext,b):
    f=f'{d}/{name}.{h8(b)}.{ext}';open(OUT+f,'wb').write(b);return f
blob=None;VX={};MH={}
for p,cs in clips.items():
    buf=b'';ix={}
    for c in cs:
        k=key(c)
        if not os.path.exists(CA+k+'.json'):miss+=1;continue
        m=json.load(open(CA+k+'.json'));b=open(CA+k+'.mp3','rb').read();e=[p,len(buf),len(b),m['dur']]
        if m.get('off'):e.append(m['off'])
        ix[c['id']]=e;buf+=b
        if p=='my':MH[k]=c['id']
        else:VX.setdefault(p,{})[k]=[c['id'],*e[1:]]
    if p=='my':MYAU=ix;blob=buf;continue
    if not buf:continue
    f=put('audio',p,'mp3',buf);AU['p'][p]=[f,len(buf)];AU['c'].update(ix);lst.append([f,len(buf)]);VX[f]=VX.pop(p)
if miss and not part:sys.exit(f'{miss} clips are missing')
ph=[];th=[]
for i in range(1,21):
    for n,L in ((f'{i}',ph),(f't{i}',th)):
        b=open(W+f'photos/{n}.webp','rb').read();f=put('photos',n,'webp',b);L.append(f);lst.append([f,len(b)])
# personal content: encrypted, because the site is public
kf=B+'build/key.txt'
if not os.path.exists(kf):open(kf,'w').write(base64.urlsafe_b64encode(secrets.token_bytes(32)).decode().rstrip('='))
ks=open(kf).read().strip();kb=base64.urlsafe_b64decode(ks+'=');gcm=AESGCM(kb)
enc=lambda b:(lambda iv:iv+gcm.encrypt(iv,b,None))(hashlib.sha256(kb+b).digest()[:12])
my=json.loads(sh('node','-e',"process.stdout.write(JSON.stringify(require('./src/my.js')))"));my['au']=MYAU;my['hash']=MH
mj=json.dumps(my,ensure_ascii=False,separators=(',',':')).encode()
fm=[put('my','a','bin',enc(mj)),put('my','b','bin',enc(blob or b''))];lst+=[[f,os.path.getsize(OUT+f)] for f in fm]
data=json.loads(sh('node','tools/appdata.js'))
# fonts: every letter used by the app, plus the 2,350 common Korean syllables for typed notes
src=''.join(open(f).read() for f in glob.glob(W+'src/*.js'))+json.dumps(data,ensure_ascii=False)+mj.decode()
used=set(c for c in src if ord(c)>31)|set(map(chr,range(32,127)))
ks_=set()
for a in range(0xB0,0xC9):
    for b in range(0xA1,0xFF):
        try:ks_.add(bytes([a,b]).decode('euc-kr'))
        except Exception:pass
FD='/tmp/font/node_modules/@ibm/plex-sans-kr/fonts/complete/woff2/hinted/';fonts={}
for n,w,cs in (('r','Regular',used|ks_),('b','SemiBold',used)):
    t=B+f'build/{n}.txt';o=B+f'build/{n}.woff2';txt=''.join(sorted(cs))
    if not(os.path.exists(t) and open(t).read()==txt and os.path.exists(o)):
        open(t,'w').write(txt);subprocess.run(['pyftsubset',FD+f'IBMPlexSansKR-{w}.woff2','--text-file='+t,'--flavor=woff2','--layout-features=kern,liga,tnum,ccmp,locl','--no-hinting','--desubroutinize','--output-file='+o],check=True)
    b=open(o,'rb').read();fonts[n]=put('fonts',n,'woff2',b)
shutil.copy(W+'licenses.txt',OUT)
# icons
for f in glob.glob(B+'icons/*.png'):shutil.copy(f,OUT+'icons/')
asr=json.load(open(W+'asr/manifest.json'));asz=sum(p['s'] for f in asr['files'] for p in f['parts'])
os.makedirs(OUT+'asr')
for f in os.listdir(W+'asr'):shutil.copy(W+'asr/'+f,OUT+'asr/'+f)
URL='https://hjh860201-ship-it.github.io/jeong/'
css=open(W+'src/style.css').read().replace('fonts/r.woff2',fonts['r']).replace('fonts/b.woff2',fonts['b'])
ver=open(B+'VERSION').read().strip()
ESB=B+'nm/node_modules/.bin/esbuild'
def app(extra):
    d={**data,'AU':AU,'VER':ver,'FILES':{'ph':ph,'th':th,'my':fm,'list':lst,'all':sum(x[1] for x in lst),'url':URL,**extra}}
    open(B+'build/appdata.mjs','w').write('export default '+json.dumps(d,ensure_ascii=False,separators=(',',':')))
    return subprocess.run([ESB,W+'src/main.js','--bundle','--minify','--format=iife','--target=chrome90,safari15','--charset=utf8','--alias:app-data='+B+'build/appdata.mjs'],check=True,capture_output=True).stdout
mcss=subprocess.run([ESB,'--loader=css','--minify','--charset=utf8'],input=css.encode(),check=True,capture_output=True).stdout.decode()
html=open(W+'src/index.html').read()
def page(js,o,art=False):
    f=f'app.{h8(js)}.js';open(o+f,'wb').write(js)
    t=html.replace('/*CSS*/',mcss).replace('{{JS}}',f).replace('{{FONT}}',fonts['r'])
    if art:t=re.sub(r'<!--pwa-->.*?<!--/pwa-->','',t,flags=re.S).replace('</title>','</title>\n<meta name="claude:search" content="토익스피킹 모의고사 20회와 파트별 연습 앱. Part 1부터 Part 5까지 한 파트만 골라 시간에 맞춰 연습하고, 모범 답안을 듣고, 문장을 카드로 외운다. 흰 종이에 초록색 OMR 답안지처럼 생겼다. TOEIC Speaking mock test, 토스 연습, 영어 말하기 시험.">',1)
    open(o+'index.html','w').write(t);return f
js=page(app({'asr':asz}),OUT)
# manifest with a shortcut for each part
P=[(3,'질문에 답하기'),(5,'의견 말하기'),(2,'사진 묘사'),(4,'표 보고 답하기'),(1,'문장 읽기')]
man={'id':'./','name':'토익스피킹 모의고사','short_name':'토스 연습','description':'모의고사 20회와 파트별 연습, 녹음과 예상 점수','lang':'ko','start_url':'./','scope':'./','display':'standalone','background_color':'#ecf1ee','theme_color':'#ecf1ee','icons':[{'src':'icons/192.png','sizes':'192x192','type':'image/png'},{'src':'icons/512.png','sizes':'512x512','type':'image/png'},{'src':'icons/m512.png','sizes':'512x512','type':'image/png','purpose':'maskable'}],
 'shortcuts':[{'name':f'Part {n}만 ({t})','short_name':f'Part {n}만','url':f'./#/p/{n}','icons':[{'src':f'icons/p{n}.png','sizes':'96x96','type':'image/png'}]} for n,t in P[:4]]}
open(OUT+'manifest.webmanifest','w').write(json.dumps(man,ensure_ascii=False,indent=1))
pre=['./',js,fonts['r'],fonts['b'],'manifest.webmanifest','icons/192.png']+['asr/'+f for f in ('worker.js','core.js','vad.js','ort.js','ort-glue.js','manifest.json')]
sw=open(W+'src/sw.js').read().replace('{{V}}',h8(open(OUT+'index.html','rb').read()+b''.join(open(OUT+f,'rb').read() for f in pre[1:]))).replace("'{{PRE}}'",json.dumps(pre)).replace("'{{LIST}}'",json.dumps([x[0] for x in lst]))
open(OUT+'sw.js','w').write(sw);open(OUT+'.nojekyll','w').write('')
# Claude version: same content, no recogniser (the microphone is blocked there), personal part opens by itself because only the owner can see it
AO=B+'dist-art/';shutil.rmtree(AO,ignore_errors=True);os.makedirs(AO)
for d in ('audio','photos','fonts','my'):shutil.copytree(OUT+d,AO+d)
page(app({'asr':0,'art':1,'key':ks}),AO,True);shutil.copy(W+'licenses.txt',AO)
# editable sources go next to the site (without anything personal), so the app can be rebuilt later
SR=OUT+'_src/';os.makedirs(SR+'src');shutil.copytree(W+'src',SR+'web/src');shutil.copytree(B+'tools',SR+'tools',ignore=shutil.ignore_patterns('old.js','__pycache__'));shutil.copytree(B+'icons',SR+'icons');shutil.copy(B+'VERSION',SR)
for f in ('photos','drills','study','sys'):shutil.copy(B+f'src/{f}.js',SR+'src/')
json.dump(data['T'],open(SR+'src/tests.json','w'),ensure_ascii=False,indent=1);json.dump({'packs':VX,'my':fm},open(SR+'voices.json','w'))
open(SR+'README.md','w').write(open(B+'web/SRC_README.md').read())
sz=lambda d:sum(os.path.getsize(os.path.join(r,f)) for r,_,fs in os.walk(d) for f in fs)
print('missing clips',miss,'| js',len(open(OUT+js,'rb').read())//1000,'KB | fonts',[os.path.getsize(OUT+f)//1000 for f in fonts.values()],'KB | media',round(sum(x[1] for x in lst)/1e6,1),'MB | site',round(sz(OUT)/1e6,1),'MB | claude',round(sz(AO)/1e6,1),'MB, files',sum(len(f) for _,_,f in os.walk(AO)))
