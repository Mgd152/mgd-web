"""Cromatico: the red scratches and the chain from the cover, the light behind the visor, and a smoke tile -> assets/cromatico/B_x1, B_x2, B_chain, B_visor, B_fog .png.
Needs assets/cromatico/up.png. The smoke tile fits any song (cam.fx.fog)."""
import os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
import cv2,numpy as np
A=os.path.join(ROOT, 'assets/cromatico') + '/';im=cv2.imread(A+'up.png').astype(np.float32);k=3200/1200
def red(x0,y0,x1,y1,poly,n):
    c=im[int(y0*k):int(y1*k),int(x0*k):int(x1*k)];B,G,R=cv2.split(c);a=np.clip((R-np.maximum(G,B)*1.08-22)/105,0,1);m=np.zeros(a.shape,np.uint8);cv2.fillPoly(m,[np.round((np.array(poly)-[x0,y0])*k).astype(np.int32)],255);a*=cv2.GaussianBlur(m,(0,0),9)/255.
    g=cv2.GaussianBlur(a,(0,0),16)*.55;al=np.clip(a+g*(1-a),0,1);o=np.dstack([np.full_like(a,82),np.full_like(a,34)+a*40,np.full_like(a,255),al*255]).clip(0,255).astype(np.uint8);cv2.imwrite(A+n,o);return o
x1=red(215,10,430,250,[[222,30],[260,48],[318,100],[368,28],[392,34],[350,110],[338,128],[412,190],[428,225],[380,225],[322,160],[268,215],[238,210],[290,138]],'B_x1.png')
x2=red(925,770,1160,955,[[1000,778],[1022,782],[1062,850],[1140,790],[1158,800],[1080,870],[1100,935],[1070,935],[1050,890],[945,950],[928,935],[1030,865]],'B_x2.png')
# chain at the foot of the cover: light on black
c=im[int(1005*k):int(1190*k),int(600*k):int(1160*k)];m=np.zeros(c.shape[:2],np.uint8);p=np.array([[606,1150],[640,1128],[690,1112],[700,1108],[760,1098],[850,1082],[866,1064],[930,1060],[950,1050],[960,1036],[1020,1030],[1040,1050],[1075,1068],[1110,1046],[1158,1040],[1158,1075],[1110,1088],[1060,1100],[1000,1106],[960,1112],[900,1128],[850,1142],[780,1150],[720,1168],[660,1172],[610,1175]])
cv2.fillPoly(m,[np.round((p-[600,1005])*k).astype(np.int32)],255);w=cv2.GaussianBlur(m,(0,0),14)/255.;l=c.max(2);a=np.clip((l-26)/120,0,1)*w;x=np.arange(a.shape[1])/a.shape[1];a*=np.clip(x/.06,0,1)*np.clip((1-x)/.05,0,1)
sat=np.clip(c*1.35,0,255);g=cv2.GaussianBlur(a,(0,0),14)*.4;al=np.clip(a+g*(1-a),0,1);ch=np.dstack([sat*np.clip(a*2,0,1)[...,None]+np.array([120,20,235])*(1-np.clip(a*2,0,1))[...,None],al*255]).clip(0,255).astype(np.uint8);cv2.imwrite(A+'B_chain.png',ch)
# light behind the visor: a thin slit that glows, following the glass (soft light only)
S=1600;v=np.zeros((S,S),np.float32);q=S/1200;gm=np.zeros((S,S),np.uint8);glass=[[668,250],[720,226],[790,204],[822,250],[812,318],[760,350],[680,384],[668,330]];cv2.fillPoly(gm,[np.round(np.array(glass)*q).astype(np.int32)],255);gm=cv2.GaussianBlur(gm,(0,0),5)/255.
ln=np.zeros((S,S),np.uint8);cv2.polylines(ln,[np.round(np.array([[676,300],[740,283],[806,268]])*q).astype(np.int32)],False,255,5,cv2.LINE_AA);core=cv2.GaussianBlur(ln,(0,0),2.2)/255.;mid=cv2.GaussianBlur(ln,(0,0),14)/255.*3.2;wide=cv2.GaussianBlur(ln,(0,0),44)/255.*6.5
yy,xx=np.mgrid[0:S,0:S]/q;t=np.clip((xx-668)/150,0,1)[...,None];col=np.array([255,90,120])*(1-t)+np.array([190,60,255])*t;L=(np.clip(core*1.4,0,1)[...,None]*np.array([255,235,255])+(np.clip(mid,0,1)*.75+np.clip(wide,0,1)*.42)[...,None]*col)*gm[...,None]
al=L.max(2)/255;cv2.imwrite(A+'B_visor.png',np.dstack([L/np.maximum(al,1e-3)[...,None],al*255]).clip(0,255).astype(np.uint8))
# smoke for the floor: tiles sideways
rng=np.random.default_rng(4);T=512;f=np.zeros((T,T),np.float32)
for o in range(6):
    n=2**(o+2);r=rng.random((n,n)).astype(np.float32);r=np.pad(r,((2,2),(2,2)),'wrap');z=cv2.resize(r,None,fx=T/n,fy=T/n,interpolation=cv2.INTER_CUBIC);e=int(2*T/n);f+=z[e:e+T,e:e+T]*.56**o
f=(f-f.min())/(f.max()-f.min());f=np.clip((f-.40)/.5,0,1)**1.5;cv2.imwrite(A+'B_fog.png',np.dstack([np.full((T,T,3),255,np.uint8),(f*255).astype(np.uint8)]))
