// One quiet thing in black space, behind the card (space.py drives it).
//   space hole|eclipse|planet W H t live hit burst dim [cx cy size inc roll] > rgb8        one still
//   space list planet W H frames.f32 n [m] > rgb8, n pictures one after the other          7 numbers a frame: t, light on the edge, sun, spread of the light, sun above the edge in px, stars, angle of the sun
//                                                                                          m = 44: the effects too (space.py, cam.fx), see fx()
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
static inline float cl(float x,float a,float b){return x<a?a:x>b?b:x;} static inline float sm(float a,float b,float x){x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);}
static inline float h3(int x,int y,int z){unsigned n=(unsigned)x*374761393u+(unsigned)y*668265263u+(unsigned)z*2147483647u;n=(n^(n>>13))*1274126177u;n^=n>>16;return (n&0xffffff)/16777215.f;}
static float no(float a,float b,float c){int X=floorf(a),Y=floorf(b),Z=floorf(c);float x=a-X,y=b-Y,z=c-Z;x=x*x*x*(x*(x*6-15)+10);y=y*y*y*(y*(y*6-15)+10);z=z*z*z*(z*(z*6-15)+10);
#define L(a,b,t) ((a)+((b)-(a))*(t))
 return L(L(L(h3(X,Y,Z),h3(X+1,Y,Z),x),L(h3(X,Y+1,Z),h3(X+1,Y+1,Z),x),y),L(L(h3(X,Y,Z+1),h3(X+1,Y,Z+1),x),L(h3(X,Y+1,Z+1),h3(X+1,Y+1,Z+1),x),y),z);}
static float fb(float x,float y,float z,int o){float a=.5f,s=0,t=0;for(int i=0;i<o;i++){s+=a*no(x,y,z);t+=a;a*=.5f;float X=1.62f*x+1.2f*y+3.1f;y=-1.2f*x+1.62f*y+1.7f;x=X;z=2.02f*z+5.3f;}return s/t;}
typedef struct{float n;float r[3],p[3];float dop[3];float ex,ey,ez;}Hit;
static float S0=1;
// ---- black hole: light really bent around it (Schwarzschild), a thin disc of gas turning around
static float CX=540,CY=800,PX=165,INC=9.5f,ROLL=-13;   // centre, px per Schwarzschild radius, degrees above the disc, tilt
static void trace(float px,float py,Hit*o){float D=34,rl=ROLL*M_PI/180,x0=(px-CX)/PX,y0=-(py-CY)/PX,x=x0*cosf(rl)-y0*sinf(rl),y=x0*sinf(rl)+y0*cosf(rl);
 float i=INC*M_PI/180,ci=cosf(i),si=sinf(i); // camera at distance D, above the plane z=0
 float p[3]={0,-D*ci,D*si},f[3]={0,ci,-si},u[3]={0,si,ci},v[3];for(int k=0;k<3;k++)v[k]=f[k]*D+u[k]*y;v[0]+=x;float l=sqrtf(v[0]*v[0]+v[1]*v[1]+v[2]*v[2]);for(int k=0;k<3;k++)v[k]/=l;
 float h[3]={p[1]*v[2]-p[2]*v[1],p[2]*v[0]-p[0]*v[2],p[0]*v[1]-p[1]*v[0]},h2=h[0]*h[0]+h[1]*h[1]+h[2]*h[2];o->n=0;o->ex=o->ey=o->ez=0;int nh=0;
 for(int s=0;s<900;s++){float r2=p[0]*p[0]+p[1]*p[1]+p[2]*p[2],r=sqrtf(r2);if(r<1.01f){o->n=nh;return;}if(r>40&&s>20)break;float dt=cl(.045f*r*(r<4?.55f:1),.012f,.9f),a=-1.5f*h2/(r2*r2*r);float q[3];
  for(int k=0;k<3;k++){v[k]+=.5f*dt*a*p[k];q[k]=p[k]+dt*v[k];}float R2=q[0]*q[0]+q[1]*q[1]+q[2]*q[2],A=-1.5f*h2/(R2*R2*sqrtf(R2));for(int k=0;k<3;k++)v[k]+=.5f*dt*A*q[k];
  if(p[2]*q[2]<0&&nh<3){float w=p[2]/(p[2]-q[2]),X=L(p[0],q[0],w),Y=L(p[1],q[1],w),r=sqrtf(X*X+Y*Y);if(r>2.6f&&r<15){float V=sqrtf(.5f/(r-1)),vl=sqrtf(v[0]*v[0]+v[1]*v[1]+v[2]*v[2]),c=-( -Y/r*v[0]+X/r*v[1])/vl; // gas moving round, seen by the ray going backwards
     o->r[nh]=r;o->p[nh]=atan2f(Y,X);o->dop[nh]=sqrtf(1-V*V)/(1-V*c)*sqrtf(1-1/r);nh++;}}
  memcpy(p,q,12);}
 o->n=nh;o->ex=v[0];o->ey=v[1];o->ez=v[2];}
static float gas(float r,float ph,float t){float s=0;for(int k=0;k<2;k++){float T=9,c=t/T+.5f*k,fr=c-floorf(c),w=1-fabsf(2*fr-1);int id=(int)floorf(c)*2+k;float a=ph-(fr*T)*2.6f/powf(r,1.5f)*1.6f; // two copies of the texture take turns, so that the faster inner gas never winds it up
   float C=cosf(a),S=sinf(a);float n=fb(r*2.3f+id*17.f,C*1.9f+S*.3f+4,S*1.9f+9,5),m=fb(r*6.5f+id*31.f,C*3.6f+2,S*3.6f+5,4);s+=w*(.62f*n+.38f*m);}return s;}
static float SUN=.05f,WID=26,SH=0,STAR=1,AZ=.10f;
// ---- effects around the planet (cam.fx): everything is light, added to the picture before it is developed
//  7 stars drawn towards the sun   8 9 10 aurora: strength, height, its own time   11 lens streak   12 13 14 stars flying past: way travelled now / at the start of the streak, light
//  15 16 dust: way travelled, light   17 seconds since the drop   18.. four waves along the edge: distance from the sun (rad), strength   26.. three comets: x0 y0 x1 y1 progress strength
static float*FX=0,*AU=0,*Q=0;static float PULL=0;
static inline int land(float X,float Y){float a=X-CX,b=Y-CY;return a*a+b*b<PX*PX;}
static void dab(int W,int H,float X,float Y,float s,float I,float r,float g,float b){int R=ceilf(2.6f*s);int x0=floorf(X)-R,y0=floorf(Y)-R;if(X<-R||Y<-R||X>W+R||Y>H+R)return;float k=1/(2*s*s);
 for(int y=y0<0?0:y0;y<=y0+2*R+1&&y<H;y++)for(int x=x0<0?0:x0;x<=x0+2*R+1&&x<W;x++){float d=(x+.5f-X)*(x+.5f-X)+(y+.5f-Y)*(y+.5f-Y),e=I*expf(-d*k);float*q=FX+3l*(y*(long)W+x);q[0]+=e*r;q[1]+=e*g;q[2]+=e*b;}}
static void aurora(int W,int H){int w=W/4,h=H/4;memset(AU,0,12l*w*h);float lv=Q[8],dr=Q[9],T=Q[10];if(lv<.004f)return;const int S=4200;
 static const float len0[4]={560,820,1080,700},amp[4]={150,210,250,170},foot[4]={8,34,62,20},wt[4]={1.f,.85f,.60f,.70f};
 for(int i=0;i<4;i++)for(int s=0;s<S;s++){float u=-260+1600.f*s/S,p1=u*.0072f+T*(.21f+.05f*i)+i*1.9f,p2=u*.0185f-T*(.33f-.04f*i)+i*4.1f,x=u+amp[i]*sinf(p1)+.42f*amp[i]*sinf(p2),dz=58*cosf(p1)+24*cosf(p2);
   float patch=sm(.36f,.66f,no(u*.0036f+T*.07f+i*9,i*3.3f+T*.05f,2)),ray=fb(u*.040f+i*20,T*.55f,i*5.f,3),fine=no(u*.17f+i*50,T*.9f,7);ray=.30f+.95f*powf(cl(ray*1.7f-.35f,0,1.3f),1.4f)*(.75f+.4f*fine);
   float I=wt[i]*lv*patch*ray*(.22f+.78f*sm(0,380,fabsf(x-540)+70));if(I<.002f)continue;float ly=CY-sqrtf(fmaxf(1,PX*PX-(x-CX)*(x-CX)))-foot[i]+dz*.55f,len=len0[i]*(.42f+.95f*dr)*(.55f+.9f*no(u*.011f+i*7,T*.4f,4));
   int y0=ly/4,y1=(ly-len*1.7f)/4;if(y1<0)y1=0;for(int y=y0<h?y0:h-1;y>=y1;y--){float v=(ly-4*y)/len,e=I*(1-expf(-v*16))*expf(-v*2.2f)*.0215f;if(e<1e-5f)continue;float X=(x+(x-540)*.13f*v*len/1000+(46*sinf(v*2.6f+p1*.8f+T*.35f)-46*sinf(p1*.8f+T*.35f))*fminf(1,v))/4-.5f;int c=floorf(X);if(c<0||c>=w-1)continue;X-=c;
     float a=sm(.02f,.30f,v),b=sm(.30f,1.1f,v),r=L(L(.62f,.36f,a),.46f,b),g=L(L(.50f,.13f,a),.05f,b),bb=L(1.f,.78f,b);float*q=AU+3l*(y*w+c);q[0]+=e*(1-X)*r;q[1]+=e*(1-X)*g;q[2]+=e*(1-X)*bb;q[3]+=e*X*r;q[4]+=e*X*g;q[5]+=e*X*bb;}}
 {static float K[13];float S=0;for(int i=-6;i<=6;i++)S+=K[i+6]=expf(-i*i/9.f);for(int i=0;i<13;i++)K[i]/=S;float*z=malloc(12l*w);      // a veil, not a row of beams
  for(int y=0;y<h;y++){float*q=AU+3l*y*w;for(int x=0;x<w;x++)for(int c=0;c<3;c++){float e=0;for(int i=-6;i<=6;i++){int X=x+i<0?0:x+i>=w?w-1:x+i;e+=K[i+6]*q[3*X+c];}z[3*x+c]=.30f*q[3*x+c]+.70f*e;}memcpy(q,z,12l*w);}free(z);}
 for(int y=0;y<h;y++)for(int x=0;x<w;x++){float X=4*x+2,Y=4*y+2,m=sm(170,270,X)*(1-sm(810,910,X))*sm(330,430,Y)*(1-sm(1340,1440,Y));m=1-.72f*m;float*q=AU+3l*(y*w+x);q[0]*=m;q[1]*=m;q[2]*=m;}}   // quiet behind the card, so that its text stays clean
static void fx(int W,int H){if(!FX){FX=malloc(12l*W*H);AU=malloc(12l*(W/4)*(H/4));}memset(FX,0,12l*W*H);PULL=Q[7];aurora(W,H);float SX=CX+(PX+SH)*sinf(AZ),SY=CY-(PX+SH)*cosf(AZ);
 // stars flying past: each one comes from the direction of the sun, its light smeared over the way it travels while the shutter is open
 if(Q[14]>.002f)for(int i=0;i<520;i++){float a=h3(i,1,0)*2*M_PI,rho=60+520*powf(h3(i,2,0),.8f),ph=h3(i,3,0),A=Q[12]*(.7f+.6f*h3(i,4,0))+ph,B=Q[13]*(.7f+.6f*h3(i,4,0))+ph,z=1-(A-floorf(A)),z0=z+(A-B);if(z0>1)z0=1;z=fmaxf(z,.045f);if(z0<z)z0=z;
   float r1=rho/z,r0=rho/z0,ca=cosf(a),sa=sinf(a),far=sm(1,.72f,z),I=Q[14]*far*(.30f+1.5f*powf(h3(i,5,0),3)),t=h3(i,6,0);if(r0>2300)continue;if(r1>2300)r1=2300;float n=r1-r0,wd=.75f+.55f*cl(.16f/z,0,2.2f),st=.55f*wd;int m=ceilf(n/st);if(m<1)m=1;I*=m>1?1.35f/(1+n/260):1;float cr=L(.62f,1,t),cg=L(.42f,.95f,t);
   for(int j=0;j<m;j++){float e=(j+.5f)/m,r=r0+n*e,X=SX+ca*r,Y=SY+sa*r;if(X<-6||X>W+6||Y<-6||Y>H+6)continue;float f=I*(m>1?(.10f+.90f*e*e)*.42f:1);if(land(X,Y))f*=.16f;float inC=sm(200,260,X)*(1-sm(820,880,X))*sm(360,420,Y)*(1-sm(1340,1400,Y));f*=1-.6f*inC;if(f<.0015f)continue;dab(W,H,X,Y,wd,f,cr,cg,1);}}
 // dust lifted from the edge by the bass, and a burst of it from the sun on the drop
 for(int i=0;i<230&&Q[16]>.002f;i++){float per=.8f+1.3f*h3(i,11,0),A=Q[15]/per+h3(i,12,0),u=A-floorf(A);int c=floorf(A);float x=-60+1200*h3(i,13,c),q=h3(i,14,c),up=u*(420+900*q)*(1.25f-.25f*u),X=x+(x-540)*.10f*u+26*sinf(u*6*(1+q)+i)+11*sinf(u*17+i*2.1f),Y=CY-sqrtf(PX*PX-(x-CX)*(x-CX))-up+4;float near=h3(i,15,c)<.05f;
   float al=cl(u*10,0,1)*powf(1-u,1.1f)*(.55f+.45f*sinf(Q[0]*(6+9*q)+i))*Q[16],cd=sm(200,250,X)*(1-sm(830,880,X))*sm(360,420,Y)*(1-sm(1350,1400,Y)),t=h3(i,16,c);al*=1-.8f*cd;if(near)dab(W,H,X,Y,7+7*q,al*.10f,.55f,.35f,1);else{float sz=.9f+1.25f*q*q;dab(W,H,X,Y,sz,al*(.5f+1.3f*q),L(.60f,.95f,t),L(.42f,.90f,t),1);dab(W,H,X,Y,sz*3.6f,al*.10f,.45f,.22f,1);}}
 float D=Q[17];if(D>=0&&D<2.2f)for(int i=0;i<210;i++){float a=-M_PI/2+(h3(i,21,0)-.5f)*3.3f,v=300+1500*h3(i,22,0)*h3(i,22,1),li=.5f+1.5f*h3(i,23,0),u=D/li;if(u>=1)continue;float d=v*(1-expf(-D*2.2f))/2.2f,d0=v*(1-expf(-fmaxf(0,D-.016f)*2.2f))/2.2f,q=h3(i,24,0);int m=1+(int)((d-d0)/1.2f);for(int j=0;j<m;j++){float e=d0+(d-d0)*(j+1)/m,X=SX+cosf(a)*e,Y=SY+sinf(a)*e+18*sinf(D*3+i)*u;if(land(X,Y))continue;float al=powf(1-u,.8f)*(.7f+.3f*sinf(D*38+i));dab(W,H,X,Y,.9f+1.1f*q,al*(m>1?.75f:1.3f),.88f,.78f,1);}}
 // comets: a small bright head, a tail that narrows and turns from silver to violet, a few crumbs left behind
 for(int k=0;k<3;k++){float*c=Q+26+6*k;if(c[5]<.004f)continue;float ex=c[2]-c[0],ey=c[3]-c[1],l=sqrtf(ex*ex+ey*ey);ex/=l;ey/=l;float hd=l*c[4],T=fminf(hd,620);int m=T/1.1f+1;
   for(int j=0;j<m;j++){float e=(float)j/m,X=c[0]+ex*(hd-T*e),Y=c[1]+ey*(hd-T*e);if(X<-40||X>W+40||Y<-40||Y>H+40||land(X,Y))continue;float f=powf(1-e,2.1f)*c[5];dab(W,H,X,Y,.7f+2.5f*(1-e)*(1-e),f*.34f,L(.42f,.95f,(1-e)*(1-e)),L(.16f,.90f,(1-e)*(1-e)),1);if(j%5==0)dab(W,H,X,Y,4+10*(1-e),f*.030f,.45f,.20f,1);}
   float X=c[0]+ex*hd,Y=c[1]+ey*hd;if(!land(X,Y)){dab(W,H,X,Y,3.4f,c[5]*2.6f,1,.97f,1);dab(W,H,X,Y,13,c[5]*.42f,.66f,.46f,1);}
   for(int j=0;j<26;j++){float s=h3(j,31+k,0)*c[4],ag=(c[4]-s)*l/900;if(ag<0||ag>1)continue;float X=c[0]+ex*l*s+(h3(j,32+k,0)-.5f)*(6+46*ag),Y=c[1]+ey*l*s+(h3(j,33+k,0)-.5f)*(6+46*ag)+20*ag*ag;if(!land(X,Y))dab(W,H,X,Y,1.05f,c[5]*.75f*(1-ag)*(1-ag),.80f,.66f,1);}}}
static void pic(int sc,int W,int H,float t,float E,unsigned char*o){float k=1080.f/W;static float*fb_=0;if(!fb_)fb_=malloc(12l*W*H);
 #pragma omp parallel for schedule(dynamic,4)
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){float q[3]={0,0,0};int N=sc=='h'?2:1;
  for(int j=0;j<N*N;j++){float X=(x+(j%N+.5f)/N)*k,Y=(y+(j/N+.5f)/N)*k,r=0,g=0,b=0,cover=0;
   if(sc=='h'){Hit h;trace(X,Y,&h);float T=1;for(int i=0;i<(int)h.n;i++){float R=h.r[i],G=h.dop[i],n=gas(R,h.p[i],t),ed=sm(2.75f,3.5f,R)*(1-sm(4.2f,9.5f,R));float d=powf(cl((n-.27f)*1.9f,0,1.4f),1.7f)*ed,I=d*powf(3.4f/R,1.9f)*powf(G,3.2f)*2.3f,hot=cl(powf(3.6f/R,1.3f)*G,0,1.5f);
      r+=T*I*L(.26f,.95f,sm(.35f,1.25f,hot));g+=T*I*L(.09f,.80f,sm(.45f,1.35f,hot));b+=T*I*L(.72f,1.f,sm(.2f,1.f,hot));T*=1-cl(d*.75f,0,.9f);}
     cover=(h.ex==0&&h.ey==0&&h.ez==0)?1:cl((r+g+b)*14,0,1);r*=E*.9f;g*=E*.9f;b*=E*.9f;}
   else if(sc=='e'){float R=PX,dx=X-CX,dy=Y-CY,d=sqrtf(dx*dx+dy*dy)/R,a=atan2f(dy,dx),C=cosf(a),S=sinf(a);
     if(d>1){float st=fb(C*2.4f+7,S*2.4f+3,d*.55f-t*.10f,6),f2=fb(C*7+1,S*7+2,d*.8f-t*.16f,5);float ray=powf(cl(st*1.5f+.5f*f2-.45f,0,1.5f),2.2f);float sd=.40f+.60f*powf(cl(.5f-.5f*S,0,1),1.6f);
       float cor=(.60f*expf(-(d-1)*20)+.30f*expf(-(d-1)*6.5f)*ray*2.f)*sd,rim=expf(-(d-1)*110)*1.9f*(.35f+.65f*sd);
       r=(cor*.42f+rim*.92f)*E;g=(cor*.22f+rim*.84f)*E;b=(cor*.95f+rim*1.f)*E;}else{float e=expf(-(1-d)*260)*.25f*E;r+=e*.5f;g+=e*.35f;b+=e;cover=1;}}
   else{float R=PX,dx=X-CX,dy=Y-CY,d=sqrtf(dx*dx+dy*dy)/R,az=atan2f(dx,-dy),sun=az-AZ,w=expf(-sun*sun*WID),wn=expf(-sun*sun*900.f);
     float wv=0;if(Q)for(int i=0;i<4;i++){float a=Q[18+2*i],s=Q[19+2*i];if(s>.003f){float u=(fabsf(sun)-a)/(.010f+.05f*a),bk=u<0?expf(-u*u*.10f):expf(-u*u*1.6f);wv+=s*bk;}}   // a wave of light running along the atmosphere, steep in front, a wake behind   // night side of a planet, the sun just under its edge
     if(d<.86f){cover=1;}else if(d<1){float nx=dx/R,ny=-dy/R,nz=sqrtf(1-d*d),lg=nx*.10f+ny*.985f-nz*.14f-.0f;float ro=t*.012f,qx=nx*cosf(ro)+nz*sinf(ro),qz=-nx*sinf(ro)+nz*cosf(ro);float wx=lg<.87f?0:fb(qx*9,ny*9,qz*9,5)-.5f,le=powf(sm(.86f,1.0f,lg),2.2f)*(.10f+1.0f*w),cld=le*E<.0004f?0:sm(.46f,.72f,fb(qx*15+3*wx,ny*22+3*wx,qz*15,8));
        float edge=expf(-(1-d)*62.f),lit=le*(.16f+.84f*cld);float rim=expf(-(1-d)*420.f)*(.18f+1.5f*w);
        r=(lit*.42f+rim*.55f+edge*.10f*w)*E;g=(lit*.30f+rim*.42f+edge*.05f*w)*E;b=(lit*.85f+rim*1.f+edge*.30f*w)*E;r+=wv*(rim*0+expf(-(1-d)*300.f)*.75f+lit*2.2f);g+=wv*(expf(-(1-d)*300.f)*.60f+lit*1.5f);b+=wv*(expf(-(1-d)*300.f)*1.f+lit*3.2f);cover=1;}
     else{float h=(d-1);float at=expf(-h*300.f)*(.22f+2.6f*w)+expf(-h*70.f)*(.04f+.42f*w)+expf(-h*16.f)*.15f*w;r=at*.44f*E;g=at*.25f*E;b=at*1.f*E;cover=cl(at,0,1);if(wv>.002f){float a=wv*(expf(-h*260.f)*1.7f+expf(-h*42.f)*.62f+expf(-h*11.f)*.085f),c2=wv*expf(-h*260.f)*1.1f;r+=a*.48f+c2*.5f;g+=a*.27f+c2*.5f;b+=a+c2*.2f;}}
     float dd=hypotf(X-(CX+(R+SH)*sinf(AZ)),Y-(CY-(R+SH)*cosf(AZ)))/1080;float gl=SUN*(.0007f/(dd*dd+.0006f)+.085f*expf(-dd*7.f));float wh=cl(gl*.8f,0,1);r+=gl*L(.38f,.95f,wh);g+=gl*L(.20f,.88f,wh);b+=gl*1.f;
     if(Q){if(Q[11]>.003f){float ex=X-(CX+(R+SH)*sinf(AZ)),ey=Y-(CY-(R+SH)*cosf(AZ)),a=fabsf(ex),l=Q[11]*(expf(-ey*ey/9.f)*(1.30f*expf(-a/210)+.62f*expf(-a/700))+expf(-ey*ey/190.f)*.20f*expf(-a/360));r+=l*.72f;g+=l*.60f;b+=l;}   // lens streak
       float*q=FX+3l*(y*(long)W+x);r+=q[0];g+=q[1];b+=q[2];if(d>.999f){int w4=W/4;float u=cl((x+.5f)/4-.5f,0,w4-1.001f),v=cl((y+.5f)/4-.5f,0,H/4-1.001f);int U=u,V=v;u-=U;v-=V;float*p=AU+3l*(V*w4+U),lm=sm(1.f,1.004f,d);for(int i=0;i<3;i++){float z=L(L(p[i],p[3+i],u),L(p[3*w4+i],p[3*w4+3+i],u),v)*lm;if(i==0)r+=z;else if(i==1)g+=z;else b+=z;}}}}
   if(cover<.95f){ // a few small stars
     float X0=X,Y0=Y;if(PULL!=0){float sx=CX+(PX+SH)*sinf(AZ),sy=CY-(PX+SH)*cosf(AZ);X=sx+(X-sx)*(1+PULL);Y=sy+(Y-sy)*(1+PULL);}
     float n=26;int xx=floorf(X/n),yy=floorf(Y/n);for(int i=-1;i<=1;i++)for(int l=-1;l<=1;l++){int a=xx+i,e=yy+l;if(h3(a,e,3)>.055f)continue;float sx=(a+h3(a,e,1))*n,sy=(e+h3(a,e,2))*n,m=powf(h3(a,e,5),4.f),s=.75f+.55f*m,D=((X-sx)*(X-sx)+(Y-sy)*(Y-sy))/(2*s*s);float I=STAR*(.05f+.55f*m)*expf(-D)*(1-cover)*(.8f+.2f*sinf(t*(1+2*h3(a,e,7))+a));r+=I*.85f;g+=I*.8f;b+=I;}X=X0;Y=Y0;}
   r+=.0016f;g+=.0011f;b+=.0036f;q[0]+=r;q[1]+=g;q[2]+=b;}
  for(int i=0;i<3;i++){float z=q[i]/(N*N);z=1-expf(-z*1.5f);fb_[3l*(y*(long)W+x)+i]=powf(z,1/2.2f)*255;}}

 // bloom, at quarter size, then rounding with a little noise so that the dark gradients stay smooth
 int w=W/4,h=H/4;static float*a=0,*b=0,*c=0;if(!a){a=malloc(12l*w*h);b=malloc(12l*w*h);c=malloc(12l*w*h);}
 #pragma omp parallel for
 for(int y=0;y<h;y++)for(int x=0;x<w;x++)for(int i=0;i<3;i++){float z=0;for(int l=0;l<4;l++)for(int m=0;m<4;m++)z+=fmaxf(fb_[3l*((4*y+l)*(long)W+4*x+m)+i]-110,0);a[3l*(y*w+x)+i]=z/16;}
 memset(c,0,12l*w*h);
 for(int g=0;g<2;g++){float s=(g?16.f:5.f)*w/270,ga=g?.6f:1;int R=ceilf(3*s);float K[200],S=0;for(int i=0;i<=R;i++){K[i]=expf(-i*i/(2*s*s));S+=i?2*K[i]:K[i];}for(int i=0;i<=R;i++)K[i]/=S;
  #pragma omp parallel for
  for(int y=0;y<h;y++)for(int x=0;x<w;x++)for(int i=0;i<3;i++){float z=0;for(int q=-R;q<=R;q++){int X=x+q<0?0:x+q>=w?w-1:x+q;z+=K[abs(q)]*a[3l*(y*w+X)+i];}b[3l*(y*w+x)+i]=z;}
  #pragma omp parallel for
  for(int y=0;y<h;y++)for(int q=-R;q<=R;q++){int Y=y+q<0?0:y+q>=h?h-1:y+q;float kk=K[abs(q)]*ga;for(int x=0;x<3*w;x++)c[3l*y*w+x]+=kk*b[3l*Y*w+x];}}
 #pragma omp parallel for
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){float u=cl((x+.5f)/4-.5f,0,w-1.001f),v=cl((y+.5f)/4-.5f,0,h-1.001f);int U=u,V=v;u-=U;v-=V;for(int i=0;i<3;i++){float*q=c+3l*(V*w+U)+i;float g=L(L(q[0],q[3],u),L(q[3*w],q[3*w+3],u),v);
   o[3l*(y*(long)W+x)+i]=cl(fb_[3l*(y*(long)W+x)+i]+.5f*g+h3(x,y,i+(int)(t*60+.5f)*7),0,255);}}}
int main(int c,char**v){
 if(!strcmp(v[1],"list")){int W=atoi(v[3]),H=atoi(v[4]),n=atoi(v[6]),M=c>7?atoi(v[7]):7;float*f=malloc(4l*M*n);FILE*F=fopen(v[5],"rb");if(fread(f,4l*M,n,F)!=n)return 1;fclose(F);CX=540;CY=3700;PX=2200;unsigned char*o=malloc(3l*W*H);
  for(int i=0;i<n;i++){float*q=f+(long)M*i;SUN=q[2];WID=q[3];SH=q[4];STAR=q[5];AZ=q[6];if(M>=44){Q=q;fx(W,H);}pic(v[2][0],W,H,q[0],q[1],o);if(fwrite(o,3,(long)W*H,stdout)!=(size_t)W*H)return 1;}return 0;}
 int sc=v[1][0],W=atoi(v[2]),H=atoi(v[3]);float t=atof(v[4]),live=atof(v[5]),hit=atof(v[6]),bu=atof(v[7]),dim=atof(v[8]);unsigned char*o=malloc(3l*W*H);
 if(c>9)CX=atof(v[9]);if(c>10)CY=atof(v[10]);if(c>11)PX=atof(v[11]);if(c>12)INC=atof(v[12]);if(c>13)ROLL=atof(v[13]);
 float E=(live>.5f?.80f+.30f*hit+.75f*bu:.34f)*(1-.6f*dim);if(sc=='p')SUN=(live>.5f?.35f+.5f*hit+1.3f*bu:.05f)*(1-dim);
 pic(sc,W,H,t,E,o);fwrite(o,3,(long)W*H,stdout);}
