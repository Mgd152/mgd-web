"""Montagem Colar: one of the sound-effect letters on the cover, cut out with a glow -> assets/colar/B_go.png (cam.fx.glyphs). Needs assets/colar/up.png."""
import os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
import cv2,numpy as np
from pymatting import estimate_alpha_cf,estimate_foreground_ml
A=os.path.join(ROOT, 'assets/colar') + '/';im=cv2.imread(A+'up.png');im=cv2.resize(im,(2400,2400),interpolation=cv2.INTER_AREA);k=700/275.
P=[[(212,16),(236,26),(252,58),(259,140),(250,152),(112,240),(176,358),(190,360),(284,186),(304,176),(319,200),(317,350),(300,450),(262,380),(188,498),(165,509),(140,497),(122,440),(24,252),(24,214)],
 [(98,519),(154,519),(159,538),(131,655),(110,666),(74,660),(67,640),(90,530)],[(180,505),(232,494),(241,505),(233,630),(150,669),(139,660),(171,530)]]
x0,y0,x1,y1=1000,535,1140,810;c=im[y0*2:y1*2,x0*2:x1*2];m=np.zeros(c.shape[:2],np.uint8)
for p in P: cv2.fillPoly(m,[np.round(np.array(p)/k*2*16).astype(np.int32)],255,cv2.LINE_AA,4)
el=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1));tri=np.full(m.shape,.5);tri[cv2.erode(m,el(5))>128]=1;tri[cv2.dilate(m,el(5))<128]=0
f=c.astype(float)/255;a=np.clip((estimate_alpha_cf(f,tri)-.1)/.8,0,1);g=estimate_foreground_ml(f,a);pad=60
o=cv2.copyMakeBorder(np.dstack([g,a]),pad,pad,pad,pad,cv2.BORDER_CONSTANT);gl=cv2.GaussianBlur(o[...,3],(0,0),17)*.85;al=o[...,3]+(1-o[...,3])*gl
rgb=(o[...,:3]*o[...,3:]+np.array([1.,.25,.62])*(gl*(1-o[...,3]))[...,None])/np.maximum(al,1e-4)[...,None];O=(np.dstack([rgb,al]).clip(0,1)*255).astype(np.uint8);cv2.imwrite(A+'B_go.png',O)
