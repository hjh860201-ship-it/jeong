# voice generator: content-addressed cache, keeps watching build/clips.json until told to stop
import json,os,sys,time,hashlib,subprocess,numpy as np,soundfile as sf,re
import onnxruntime as ort
from kokoro_onnx import Kokoro
B='/home/claude/app/';CA=B+'cache/';os.makedirs(CA,exist_ok=True)
so=ort.SessionOptions();so.intra_op_num_threads=int(os.environ.get('TH','2'))
k=Kokoro.from_session(ort.InferenceSession('/home/claude/tts/kokoro-fp32.onnx',so,providers=['CPUExecutionProvider']),'/home/claude/tts/voices.bin')
def key(c):return hashlib.sha1(json.dumps([c['voice'],c['text'],c.get('speed',1),c.get('parts')]).encode()).hexdigest()[:20]
def synth(text,v,sp):
    a,sr=k.create(text,voice=v,speed=sp,lang='en-gb' if v[0]=='b' else 'en-us');return a.astype(np.float32),sr
def norm(a):
    p=np.max(np.abs(a))+1e-9;r=np.sqrt(np.mean(a[np.abs(a)>.01]**2)) if np.any(np.abs(a)>.01) else .05
    g=min(.95/p,.1/r);return a*g
def make(c):
    sr=24000;off=None
    if c.get('parts'):
        out=[];off=[];pos=0
        for i,t in enumerate(c['parts']):
            a,sr=synth(t,c['voice'],c.get('speed',1));off.append([round(pos/sr,2),round((pos+len(a))/sr,2)]);out.append(a);pos+=len(a)
            if i<len(c['parts'])-1:g=np.zeros(int(sr*.38),np.float32);out.append(g);pos+=len(g)
        a=np.concatenate(out)
    else:a,sr=synth(c['text'],c['voice'],c.get('speed',1))
    return norm(a),sr,off
t0=time.time();n=0;dur=0
while True:
    packs=json.load(open(B+'build/clips.json'));todo=[c for p in packs.values() for c in p if not os.path.exists(CA+key(c)+'.json')]
    if not todo:
        if os.path.exists(B+'build/stop'):print('done',n,round(dur/60,1),'min audio',round((time.time()-t0)/60,1),'min',flush=True);break
        time.sleep(3);continue
    for c in todo[:12]:
        h=key(c);a,sr,off=make(c);w='/tmp/tts_%d.wav'%os.getpid();sf.write(w,a,sr)
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i',w,'-ac','1','-ar','24000','-c:a','libmp3lame','-b:a','32k','-write_xing','0','-id3v2_version','0',CA+h+'.mp3'],check=True)
        json.dump({'id':c['id'],'dur':round(len(a)/sr,2),'off':off},open(CA+h+'.json','w'));n+=1;dur+=len(a)/sr
    print(time.strftime('%H:%M:%S'),'made',n,'left',len(todo)-12,round(dur/(time.time()-t0),2),'x',flush=True)
