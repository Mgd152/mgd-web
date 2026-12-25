"""Check a finished video: size, frame rate, duplicates, the white impact frame against the drop, shake before and after it, and a contact sheet.

    python3 tools/check_video.py out/<slug>/<file>.mp4 <slug> sheet.jpg
"""
import os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
import subprocess,numpy as np,sys,cv2,json
from PIL import Image
f,n,o=sys.argv[1:4];W,H=270,480
r=subprocess.run(['ffmpeg','-v','error','-i',f,'-vf',f'scale={W}:{H},format=gray','-f','rawvideo','-'],stdout=subprocess.PIPE).stdout
v=np.frombuffer(r,np.uint8).reshape(-1,H,W).astype(np.float32);d=np.abs(np.diff(v,axis=0)).mean((1,2));j=int(np.argmax(np.diff(v.mean((1,2)))))+1
s=open(os.path.join(ROOT, 'work', n, 'build', 'features.js')).read();F=json.loads(s[s.index('{'):s.rindex('}')+1]);D=int(round(F['drop']*60))
print(subprocess.run(['ffprobe','-v','error','-show_entries','stream=width,height,avg_frame_rate:format=duration,size','-of','compact',f],capture_output=True,text=True).stdout.strip());print('frames',len(v),'dup',int((d<.02).sum()),'impact frame',j,'expected',D)
h=cv2.createHanningWindow((270,70),cv2.CV_32F);st=lambda a,b:max(np.hypot(*cv2.phaseCorrelate(v[i][350:420],v[i+1][350:420],h)[0])*4 for i in range(max(0,a),min(b,len(v)-1)))
pre=[(round(t,2),round(st(int(t*60)-1,int(t*60)+9),1)) for t,q in F['kicks'] if .5<t<F['drop']-.12 and q>=.15];post=[(round(t,2),round(st(int(t*60)-1,int(t*60)+9),1)) for t,q in F['kicks'] if F["drop"]+1<t<F["scanEnd"]+2]
print('shake px/frame before the drop',pre[:14]);print('after',post[:10])
p=[0,45,85,160,230,300,400,D-20,D,D+3,D+8,D+40,D+150,D+300,D+420,int(F['scanEnd']*60)+1,int(F['scanEnd']*60)+30,len(v)-60]
c=subprocess.run(['ffmpeg','-v','error','-i',f,'-vf','select='+'+'.join(f'eq(n\\,{k})' for k in sorted(set(p)))+',scale=290:516','-fps_mode','passthrough','-pix_fmt','rgb24','-f','rawvideo','-'],stdout=subprocess.PIPE).stdout
c=np.frombuffer(c,np.uint8).reshape(-1,516,290,3);m=(len(c)+1)//2;S=np.zeros((2*516,m*290,3),np.uint8)
for i,q in enumerate(c): S[i//m*516:(i//m+1)*516,i%m*290:(i%m+1)*290]=q
Image.fromarray(S).save(o,quality=88)
