"""Check frame counts, 12 independent moving regions, three loops, and solo-to-pair registration."""
import hashlib,json,os,subprocess,sys,pathlib
import numpy as np
from pathlib import Path
FF=os.environ.get('FFMPEG') or 'ffmpeg'
out=Path(os.environ.get('OUT_DIR') or 'delivery')
def video(path,width,height,frames):
 args=[FF,'-loglevel','error','-nostdin','-xerror','-i',str(path),'-map','0:v:0','-vsync','0','-vf',f'scale={width}:{height}:flags=area,format=gray','-f','rawvideo','pipe:1']
 buf=subprocess.check_output(args)
 actual=len(buf)//(width*height)
 assert actual==frames and len(buf)==frames*width*height,(path,len(buf),actual)
 return np.frombuffer(buf,np.uint8).reshape((frames,height,width))
def digest(path):
 with path.open('rb') as f:
  h=hashlib.sha256()
  while b:=f.read(1024*512):h.update(b)
  return h.hexdigest()
def by_frame(a):
 return np.abs(np.diff(a.astype(np.int16),axis=0)).mean(axis=(1,2))
def summary(x):
 return {'avgAbsDelta':round(float(x.mean()),4),'peakAbsDelta':round(float(x.max()),4),'peakFrame':int(x.argmax()+1),'changedAbove0.05':int((x>.05).sum())}
def register(a,b):
 # Compare a 16x16 block grid across all frames. Ignore the small perimeter outside the nominal mark.
 n=16
 def feat(x):
  H=x.shape[1];q=np.linspace(0,H,n+1).round().astype(int);w=np.diff(q)
  mean=np.add.reduceat(np.add.reduceat(x,q[:-1],axis=1,dtype=np.float32),q[:-1],axis=2,dtype=np.float32)/w[None,:,None]/w[None,None,:]
  return mean[:,1:-1,1:-1].ravel()
 return round(float(np.corrcoef(feat(a),feat(b))[0,1]),5)
main=out/'同一个Logo_12种动效_竖屏对比.mp4'
wide=out/'12种动效_横屏同播.mp4'
meta={'portrait':{'file':main.name,'sha256':digest(main),'frames':1920,'fps':60},'wide':{'file':wide.name,'sha256':digest(wide),'frames':720,'fps':60},'clips':[]}
print('Verifying both output movies',flush=True)
p=video(main,270,480,1920)
w=video(wide,384,216,720)
assert np.array_equal(w[:240],w[240:480]) and np.array_equal(w[240:480],w[480:])
meta['wide']['threeMatchingLumaCycles']=True
for idx in range(12):
 id=idx+1;tag=str(id).zfill(2)
 file=next(Path('solo').glob(f'{tag}_*.mp4'))
 info=json.loads(Path('frames',tag,'receipt.json').read_text(encoding='utf8'))
 assert info['frameCount']==240 and info['size']==1080 and info['fps']==60
 assert len(list(Path('frames',tag).glob('*.png')))==240
 solo=video(file,212,212,240)
 a=240*(idx//2+1);b=24+(idx%2)*240
 pair=p[a:a+240,b:b+212,29:241]
 u=idx%4*96;v=idx//4*72
 cell=w[:240,v+1:v+62,u+18:u+79]
 m1,m2,m3=map(by_frame,[solo,pair,cell]);match=register(solo,pair)
 assert min(m1.max(),m2.max(),m3.max())>.35,(tag,m1.max(),m2.max(),m3.max())
 assert match>.96,(tag,match)
 assert np.max(solo[:,[0,-1],:])<55 and np.max(solo[:,:,[0,-1]])<55,tag
 info.update({'clip':file.name,'sha256Solo':digest(file),'soloMotion':summary(m1),'portraitMotion':summary(m2),'wideMotion':summary(m3),'portraitVsSoloLumaCorrelation':match})
 meta['clips'].append(info)
 print(file.name,'x240 match',match,'peak frame',np.argmax(m1)+1,'animated regions OK',flush=True)
Path('results.json').write_text(json.dumps(meta,ensure_ascii=False,indent=2),encoding='utf8')
print('PASS',flush=True)
