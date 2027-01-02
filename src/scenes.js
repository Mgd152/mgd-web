/* fog, painted very small because it is soft anyway: r near fog, g far haze, b and a how much of the second colour */
var FOG=NOISE+"uniform vec2 R;uniform float fl,off;void main(){vec2 uv=gl_FragCoord.xy/R;vec2 f=vec2((uv.x-.5)*R.x/R.y,uv.y-.5)*1.45+vec2(0.,off);"+
"vec2 q=vec2(fb(f+vec2(0.,fl*.28)),fb(f+vec2(5.2-fl*.22,1.3)));float v=fb(f*1.15+1.6*q+vec2(fl*.12,-fl*.2));"+
"o=vec4(smoothstep(-.42,.62,v),smoothstep(-.45,.55,fb(f*.5+vec2(3.+fl*.05,-fl*.06))),smoothstep(-.1,.4,q.x),smoothstep(0.,.5,q.y)*.75);}";

/* the air: fog in the colours of this part of the page, light from above, and fire round the card in front */
var AIR=NOISE+"uniform sampler2D F;uniform vec2 R,sh;uniform float t,fl,low,dr,fire;uniform vec4 C,K,KP;uniform vec3 c0[3],c1[3],c2[3],c3[3];"+
"void main(){vec2 uv=gl_FragCoord.xy/R;float asp=R.x/R.y,y=1.-uv.y;vec3 a0=at3(c0[0],c0[1],c0[2],y),a1=at3(c1[0],c1[1],c1[2],y),a2=at3(c2[0],c2[1],c2[2],y),a3=at3(c3[0],c3[1],c3[2],y);"+
"vec4 f=texture(F,uv+vec2(sh.x/asp,sh.y));vec3 col=a0*mix(.5,1.35,uv.y)+mix(a1,a3,f.b)*f.g*.17+mix(a1,a3,f.a)*pow(f.r,2.4)*.42*(.60+.85*low)+a2*smoothstep(.80,1.,f.r)*.07*(.4+low);"+
"vec2 d=(uv-vec2(.74,1.22))*vec2(asp,1.);float an=atan(d.x,-d.y),L=length(d);float ry=(.5+.5*sin(an*23.+t*.35))*(.5+.5*sin(an*9.-t*.22+1.7));"+
"col+=mix(a1,a2,.35)*ry*ry*smoothstep(1.9,.2,L)*(.65+.35*f.r)*(.15+.34*low);"+
"if(fire>.01){vec2 e=vec2((uv.x-C.x)*asp,uv.y-C.y)+sh,h=vec2(C.z*asp,C.w);float rr=.028;vec2 w=abs(e)-h+rr;float sd=length(max(w,0.))+min(max(w.x,w.y),0.)-rr;"+
"col+=mix(a1,a2,.15)*exp(-max(sd,0.)*9.)*(.10+.46*low)*fire;"+
"float up=smoothstep(-h.y*1.05,h.y*1.15,e.y),reach=(.020+.105*up*up)*(.40+1.25*low)+.006;"+
"if(sd>-.02&&sd<reach*2.6){vec2 g=vec2(e.x*11.,e.y*4.2-fl*4.4),b=vec2(vn(g*.55+vec2(0.,-fl*1.6)),vn(g*.55+vec2(4.3,-fl*.7)))*.7;float n=f3(g+vec2(1.5,2.2)*b),n2=vn(g*2.3+b*2.6+9.)*.5;"+
"float fla=clamp(.72-sd/reach+n*1.3+n2*.35,0.,1.)*smoothstep(-.02,.004,sd)*smoothstep(reach*2.6,reach*.9,sd),core=clamp(1.-abs(n*2.4+n2*.8)*1.5,0.,1.);"+
"col+=(a1*1.35*fla+mix(a2,vec3(1.),.25)*fla*fla*core*.9)*(.30+1.15*low)*fire;}"+
"for(int i=0;i<4;i++){float a=K[i];if(a<1.1){float r=sd-a*.34-.01;col+=a2*exp(-r*r*9000.)*exp(-a*3.6)*KP[i]*.62*fire;}}"+
"if(dr<1.5){float ln=vn(vec2(atan(e.y,e.x)*24.,floor(t*20.)*7.3))*.5+.5;col+=mix(a2,vec3(1.),.6)*smoothstep(.64,.96,ln)*smoothstep(.20,.72,length(e))*exp(-dr*2.4)*.75*fire;}}"+
"vec2 vg=(uv-.5)*vec2(1.,.72);col*=1.-.95*dot(vg,vg);col+=(h12(gl_FragCoord.xy+fract(t)*97.)-.5)*.03;o=vec4(col,1.);}";

/* the front: the artwork with depth, its lettering thrown by the kick, a pond that mirrors it, and its colours turning
   with the page. The light is painted in the artwork's own green first; the turn of hue then takes all of it along. */
var SCENE=NOISE+"uniform sampler2D T,M;uniform vec2 R,P;uniform vec4 G,B;uniform float t,low,hit,sc,dr;uniform vec3 c1,c2,hu[3];uniform vec4 D[6];"+
"const float HZ=985.;const vec2 LC=vec2(1290.,565.);const vec3 Y=vec3(.213,.715,.072);"+
"vec3 art(vec2 a,float lod){float up=min(a.y,0.);a.y=abs(a.y);vec3 m=texture(M,a/vec2(2576.,1104.)).rgb;a+=(m.r-.42)*P*vec2(58.,34.);"+
"float L=m.b,inn=smoothstep(.80,1.,L);vec2 q=LC+(a-LC)/(1.+.085*hit*smoothstep(.45,1.,L));vec3 k=texture(T,(q-B.xy)/B.zw,lod).rgb;k*=k*.35+.72;"+
"k*=mix(.30,1.,smoothstep(-60.,330.,a.y));k+=c1*L*L*(1.-smoothstep(.9,.99,L))*(.12+.75*low);k*=1.+inn*(.10+.45*max(hit,0.));return k*max(0.,1.+up/190.);}"+
"void main(){vec2 css=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/R*G.xy,mid=vec2(G.x*.5,G.w);float ex=exp(-dr*3.4);css=mid+(css-mid)/(1.+.34*sc+.085*ex);vec2 a=LC+(css-mid)/G.z;"+
"float d=max(a.y-HZ,0.);vec3 col;if(d<=0.)col=art(a,-.5);else{"+
"float z=d/max((G.y-G.w)/G.z-(HZ-LC.y),1.);vec2 w=vec2((a.x-1288.)/(120.+d*.6),1400./(140.+d));"+
"vec2 n=vec2(vn(w*vec2(2.6,2.2)+vec2(t*.35,-t*.9)),vn(w*vec2(1.9,3.6)+vec2(-t*.28,t*1.2))),of=n*vec2(10.+d*.11,16.+d*.16)*(1.+1.4*low);float cr=0.;"+
"for(int i=0;i<6;i++){if(D[i].w<=0.)break;vec2 g=(a-D[i].xy)*vec2(1.,2.9);float r=length(g),x=(r-D[i].z*520.)/(34.+D[i].z*30.),q=exp(-x*x-D[i].z*1.5)*D[i].w;of+=g/max(r,1.)*q*vec2(26.,40.);cr+=q;}"+
"col=art(vec2(a.x+of.x,HZ-d*1.08+of.y),1.2)*mix(.58,.10,smoothstep(0.,.50,z))*(1.-.35*low)+c1*.05+c2*(smoothstep(.42,.9,n.x*n.y*1.8+.25)*.10+cr*.30)*(1.-z*.75);if(d<46.)col=mix(art(a,-.5),col,smoothstep(0.,46.,d));}"+
"vec2 r=a-vec2(1310.,-300.);float an=atan(r.x,r.y),ry=.5+.5*sin(an*25.+t*.33);col+=c2*ry*ry*(.5+.5*sin(an*11.-t*.21))*smoothstep(1350.,150.,length(r))*(.09+.16*low)*step(d,0.);"+
"float dry=1.-smoothstep(0.,70.,d);col*=1.+.85*ex*dry;if(ex>.02){vec2 v=(css-mid)/G.y;float ln=vn(vec2(atan(v.y,v.x)*26.,floor(t*20.)*7.3))*.5+.5;col+=mix(c2,vec3(1.),.5)*smoothstep(.66,.97,ln)*smoothstep(.16,.60,length(v))*ex*(.2+.7*dry);}"+
"vec2 g=css/96.+vec2(sin(t*.06)*.7,t*.06),id=floor(g);float h=h12(id);if(h>.45)col+=c2*smoothstep(1.9,.2,length(fract(g)-.5-(vec2(fract(h*57.),fract(h*131.))*.7-.35))*96.)*h*(.45+.4*low);"+
"float y=1.-gl_FragCoord.y/R.y;vec3 u=at3(hu[0],hu[1],hu[2],y);float l=max(length(u.xy),.001),co=u.x/l,si=u.y/l;"+                       // turn the hue, keep the brightness
"col=mat3(.213+co*.787-si*.213,.213-co*.213+si*.143,.213-co*.213-si*.787,.715-co*.715-si*.715,.715+co*.285+si*.140,.715-co*.715+si*.715,.072-co*.072+si*.928,.072-co*.072-si*.283,.072+co*.928+si*.072)*col;"+
"col=mix(vec3(dot(col,Y)),col,u.z);col+=(h12(gl_FragCoord.xy+fract(t)*91.)-.5)*.022;"+
"float al=1.-smoothstep(.78,.995,y);o=vec4(clamp(col,0.,1.)*al,al);}";
