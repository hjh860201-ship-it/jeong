# rebuilds the working folder from the published site: python3 restore.py <repo folder> <private key>
# gives back cache/ (every voice clip, addressed by its text), src/my.js, web/photos and web/asr
import sys,os,re,json,base64,hashlib,shutil,subprocess
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
repo,key=sys.argv[1].rstrip('/')+'/',sys.argv[2];B='/home/claude/app/';os.makedirs(B+'cache',exist_ok=True);os.makedirs(B+'build',exist_ok=True)
ix=json.load(open(repo+'_src/voices.json'));kb=base64.urlsafe_b64decode(key+'=')
dec=lambda f:(lambda b:AESGCM(kb).decrypt(b[:12],b[12:],None))(open(f,'rb').read())
def put(b,c,h):
    open(B+'cache/'+h+'.mp3','wb').write(b[c[1]:c[1]+c[2]]);json.dump({'id':c[0],'dur':c[3],'off':c[4] if len(c)>4 else None},open(B+'cache/'+h+'.json','w'))
n=0
for f,cs in ix['packs'].items():
    b=open(repo+f,'rb').read()
    for h,c in cs.items():put(b,c,h);n+=1
my=json.loads(dec(repo+ix['my'][0]));b=dec(repo+ix['my'][1])
for h,i in my.pop('hash').items():c=my['au'][i];put(b,[i,*c[1:]],h);n+=1
my.pop('au');open(B+'src/my.js','w').write('module.exports='+json.dumps(my,ensure_ascii=False,indent=1))
open(B+'build/key.txt','w').write(key)
shutil.copytree(repo+'asr',B+'web/asr',dirs_exist_ok=True);os.makedirs(B+'web/photos',exist_ok=True)
# older versions of a photo stay in the repository under other names: take only the ones the site uses now
use=set(re.findall(r'photos/([\w.]+\.webp)',open(repo+'sw.js').read()))
for f in use:
    a=f.split('.');shutil.copy(repo+'photos/'+f,B+'web/photos/'+a[0]+'.webp')
print('clips',n)
