"""Sharper cover for figures that are shown large: 4x line-art enlargement (Real-ESRGAN anime 6B, CPU, about 5 minutes), colours of the original.

    python tools/upscale_cover.py assets/<slug>            reads cover.jpg, writes up.png (3200 px)
Needs torch (CPU build, best in its own venv) and the model file work/models/RealESRGAN_x4plus_anime_6B.pth from
https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.2.4/RealESRGAN_x4plus_anime_6B.pth
"""
import os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
import torch,torch.nn as nn,torch.nn.functional as F,cv2,numpy as np,time
torch.set_num_threads(2)
class RDB(nn.Module):
    def __init__(s,n=64,g=32):
        super().__init__()
        for i in range(5): setattr(s,f'conv{i+1}',nn.Conv2d(n+i*g,g if i<4 else n,3,1,1))
    def forward(s,x):
        f=[x]
        for i in range(4): f.append(F.leaky_relu(getattr(s,f'conv{i+1}')(torch.cat(f,1)),.2))
        return s.conv5(torch.cat(f,1))*.2+x
class RR(nn.Module):
    def __init__(s): super().__init__(); s.rdb1,s.rdb2,s.rdb3=RDB(),RDB(),RDB()
    def forward(s,x): return s.rdb3(s.rdb2(s.rdb1(x)))*.2+x
class Net(nn.Module):
    def __init__(s):
        super().__init__(); s.conv_first=nn.Conv2d(3,64,3,1,1); s.body=nn.Sequential(*[RR() for _ in range(6)])
        for k in ('conv_body','conv_up1','conv_up2','conv_hr'): setattr(s,k,nn.Conv2d(64,64,3,1,1))
        s.conv_last=nn.Conv2d(64,3,3,1,1)
    def forward(s,x):
        l=lambda y:F.leaky_relu(y,.2); f=s.conv_first(x); f=f+s.conv_body(s.body(f)); f=l(s.conv_up1(F.interpolate(f,scale_factor=2))); f=l(s.conv_up2(F.interpolate(f,scale_factor=2))); return s.conv_last(l(s.conv_hr(f)))
m=Net(); sd=torch.load(os.path.join(ROOT, 'work/models/RealESRGAN_x4plus_anime_6B.pth'),map_location='cpu',weights_only=True); m.load_state_dict(sd.get('params_ema',sd)); m.eval()
im=cv2.imread(os.path.join(sys.argv[1], 'cover.jpg'))[...,::-1].astype(np.float32)/255; H,W=im.shape[:2]; o=np.zeros((H*4,W*4,3),np.float32); T,P=200,12; t0=time.time()
with torch.inference_mode():
    for y in range(0,H,T):
        for x in range(0,W,T):
            a,b=max(0,y-P),max(0,x-P); c,d=min(H,y+T+P),min(W,x+T+P); r=m(torch.from_numpy(im[a:c,b:d].transpose(2,0,1).copy())[None])[0].numpy().transpose(1,2,0); h,w=min(T,H-y),min(T,W-x)
            o[y*4:(y+h)*4,x*4:(x+w)*4]=r[(y-a)*4:(y-a+h)*4,(x-b)*4:(x-b+w)*4]
        print(y,round(time.time()-t0),flush=True)
u = (o.clip(0, 1) * 255 + .5).astype(np.uint8)[..., ::-1]; src = cv2.imread(os.path.join(sys.argv[1], 'cover.jpg')); S = 3200
a = cv2.resize(u, (S, S), interpolation=cv2.INTER_AREA).astype(np.float32); b = cv2.resize(src, (S, S), interpolation=cv2.INTER_CUBIC).astype(np.float32)
lo = lambda im: cv2.resize(cv2.GaussianBlur(cv2.resize(im, (800, 800), interpolation=cv2.INTER_AREA), (0, 0), 2.7), (S, S), interpolation=cv2.INTER_CUBIC)
cv2.imwrite(os.path.join(sys.argv[1], 'up.png'), (a + lo(b) - lo(a)).clip(0, 255).astype(np.uint8))
