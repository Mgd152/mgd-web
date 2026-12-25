/* Fire for the background: sheets of flame at several depths, torn by turbulence that rises and curls; driven by the music.
   gcc -O3 -march=native -ffast-math -fopenmp fire.c -o work/fire -lm
   work/fire <frames> <drive.raw: 2 floats per frame, push 0..1.5 and travelled time in s> <outdir> [,a,b,c,]     writes 810x1440 ppm */
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
typedef float F; enum{W=810,H=1440}; static F gr[4096][3]; static unsigned char pm[8192];
static inline F ff(F t){return t*t*t*(t*(t*6-15)+10);} static inline F cl(F x){return x<0?0:x>1?1:x;} static inline F ss(F a,F b,F x){x=cl((x-a)/(b-a));return x*x*(3-2*x);}
static F gn(F x,F y,F z){int a=floorf(x),b=floorf(y),c=floorf(z);x-=a;y-=b;z-=c;a&=255;b&=255;c&=255;F u=ff(x),v=ff(y),w=ff(z);F r[8];for(int i=0;i<8;i++){int k=pm[pm[pm[(a+(i&1))&255]+((b+(i>>1&1))&255)]+((c+(i>>2))&255)];F*g=gr[k];r[i]=g[0]*(x-(i&1))+g[1]*(y-(i>>1&1))+g[2]*(z-(i>>2));}
 F p=r[0]+u*(r[1]-r[0]),q=r[2]+u*(r[3]-r[2]),s=r[4]+u*(r[5]-r[4]),t=r[6]+u*(r[7]-r[6]);p+=v*(q-p);s+=v*(t-s);return p+w*(s-p);}
int main(int c,char**a){int n=atoi(a[1]);F*d=malloc(8*n);FILE*f=fopen(a[2],"rb");if(!f||fread(d,8,n,f)<(size_t)n)return 1;fclose(f);srand(7);for(int i=0;i<4096;i++){F l;do{l=0;for(int k=0;k<3;k++){gr[i][k]=rand()/(F)RAND_MAX*2-1;l+=gr[i][k]*gr[i][k];}}while(l>1||l<.05f);l=1.4f/sqrtf(l);for(int k=0;k<3;k++)gr[i][k]*=l;}
 for(int i=0;i<256;i++)pm[i]=i;for(int i=255;i>0;i--){int j=rand()%(i+1);unsigned char t=pm[i];pm[i]=pm[j];pm[j]=t;}for(int i=256;i<8192;i++)pm[i]=pm[i&255];
 unsigned char*o=malloc(W*H*3);
 for(int k=0;k<n;k++){if(c>4){char b[16];sprintf(b,",%d,",k);if(!strstr(a[4],b))continue;}F q=d[2*k],t=d[2*k+1];
#pragma omp parallel for schedule(dynamic,8)
  for(int y=0;y<H;y++)for(int x=0;x<W;x++){F R=0,G=0,B=0;F Y=(H-y)/(F)H*1.778f,X=(x/(F)W-.5f);
   for(int L=0;L<4;L++){F sc=1.f+.38f*L,z=L*7.3f+t*.33f,px=X*sc*1.0f+L*3.1f,py=Y*sc;F e=fabsf(X)*2;
    F top=(.50f+.42f*e*e+.36f*gn(px*1.5f,L*5.f,t*.45f)+.16f*L*.6f)*(.72f+.62f*q);F v=Y/top;if(v>1.35f)continue;
    F vy=py*1.0f-t*(1.25f+.12f*L);                                                       /* rises */
    F wx=gn(px*1.7f,vy*.95f,z)*.30f+gn(px*3.9f+5,vy*2.1f,z*1.5f)*.115f,wy=gn(px*1.9f+9,vy*1.0f,z+4)*.34f; F am=.25f+1.15f*v; /* the higher, the wilder it bends */
    F qx=px+wx*am,qy=vy+wy*am;
    F n1=gn(qx*3.6f,qy*.92f,z*1.2f),n2=gn(qx*8.2f+3,qy*2.0f,z*1.9f),n3=gn(qx*16.f+7,qy*5.6f,z*2.7f),n4=gn(qx*34.f,qy*12.f,z*3.5f)+.45f*gn(qx*71.f,qy*25.f,z*4.4f);
    F m=n1*.62f+n2*.33f+n3*.17f+n4*.08f; F body=ss(-.10f,.62f,(1-v)*.80f+m*1.25f-.13f);if(body<=0)continue;
    F r=1-fabsf(n1*.85f+n2*.65f+n3*.30f)*2.1f;r=r<0?0:r;r=r*r;                            /* bright folds inside the sheet */
    F I=body*(.17f+.62f*r+.34f*(m+.3f))*(1.05f-.30f*L)*(1-.45f*ss(.55f,1.25f,v));if(I<0)I=0; F s=(.92f-.14f*L);
    F hot=I*s;R+=1.55f*powf(hot,.95f);G+=.80f*powf(hot,1.75f);B+=.30f*powf(hot,2.9f);}
   F ex=1.05f+.35f*q;int i=((y*W)+x)*3;o[i]=255*powf(1-expf(-R*ex),1/1.25f);o[i+1]=255*powf(1-expf(-G*ex),1/1.25f);o[i+2]=255*powf(1-expf(-B*ex),1/1.25f);}
  char nm[512];sprintf(nm,"%s/%05d.ppm",a[3],k);f=fopen(nm,"wb");fprintf(f,"P6\n%d %d\n255\n",W,H);fwrite(o,1,W*H*3,f);fclose(f);}
 return 0;}
