/* the air behind everything: fog, light from above, and fire round the card in the colours of its cover */
var AIR=NOISE+"uniform vec2 R,sh;uniform float t,fl,low,hit,dr,fire,off;uniform vec4 C,K,KP;uniform vec3 c0,c1,c2,c3;"+
"void main(){vec2 uv=gl_FragCoord.xy/R;float asp=R.x/R.y;vec2 p=vec2((uv.x-.5)*asp,uv.y-.5)+sh;"+
"vec2 f=p*1.45+vec2(0.,off);vec2 q=vec2(fb(f+vec2(0.,fl*.28)),fb(f+vec2(5.2-fl*.22,1.3)));"+
"float v=fb(f*1.15+1.6*q+vec2(fl*.12,-fl*.2)),fa=smoothstep(-.45,.55,fb(f*.5+vec2(3.+fl*.05,-fl*.06))),fog=smoothstep(-.42,.62,v);"+
"vec3 col=mix(c0*.5,c0*1.35,uv.y);col+=mix(c1,c3,smoothstep(-.1,.4,q.x))*fa*.17;"+
"col+=mix(c1,c3,smoothstep(.0,.5,q.y)*.75)*pow(fog,2.4)*.42*(.60+.85*low);col+=c2*smoothstep(.80,1.,fog)*.07*(.4+low);"+
"vec2 d=(uv-vec2(.74,1.22))*vec2(asp,1.);float an=atan(d.x,-d.y),L=length(d);float ry=(.5+.5*sin(an*23.+t*.35))*(.5+.5*sin(an*9.-t*.22+1.7));"+
"ry=pow(ry,2.2)*smoothstep(1.9,.2,L)*(.65+.35*fog);col+=mix(c1,c2,.35)*ry*(.15+.34*low);"+
"if(fire>.01){vec2 e=vec2((uv.x-C.x)*asp,uv.y-C.y)+sh,h=vec2(C.z*asp,C.w);float rr=.028;vec2 w=abs(e)-h+rr;float sd=length(max(w,0.))+min(max(w.x,w.y),0.)-rr;"+
"col+=mix(c1,c2,.15)*exp(-max(sd,0.)*9.)*(.10+.46*low)*fire;"+
"float up=smoothstep(-h.y*1.05,h.y*1.15,e.y);vec2 g=vec2(e.x*11.,e.y*4.2-fl*4.4);vec2 b=vec2(f2(g*.55+vec2(0.,-fl*1.6)),f2(g*.55+vec2(4.3,-fl*.7)))*1.2;float n=fb(g+vec2(1.5,2.2)*b),n2=fb(g*2.3+b*2.6+9.);"+
"float reach=(.020+.105*up*up)*(.40+1.25*low)+.006;float fla=clamp(.72-sd/reach+n*1.25+n2*.35,0.,1.)*smoothstep(-.02,.004,sd)*smoothstep(reach*2.6,reach*.9,sd);"+
"float core=clamp(1.-abs(n*2.4+n2*.8)*1.5,0.,1.);col+=(c1*1.35*fla+mix(c2,vec3(1.),.25)*fla*fla*core*.9)*(.30+1.15*low)*fire;"+
"for(int i=0;i<4;i++){float a=K[i];if(a<1.1){float r=sd-a*.34-.01;col+=c2*exp(-r*r*9000.)*exp(-a*3.6)*KP[i]*.62*fire;}}"+
"if(dr<1.5){float ln=vn(vec2(atan(e.y,e.x)*24.,floor(t*20.)*7.3))*.5+.5;ln=smoothstep(.64,.96,ln)*smoothstep(.20,.72,length(e));col+=mix(c2,vec3(1.),.6)*ln*exp(-dr*2.4)*.75*fire;}}"+
"vec2 vg=(uv-.5)*vec2(1.,.72);col*=1.-.95*dot(vg,vg);col+=(h12(gl_FragCoord.xy+fract(t)*97.)-.5)*.03;o=vec4(col,1.);}";

/* the front: the artwork with depth, its lettering thrown by the kick, and a pond that mirrors it */
var SCENE=NOISE+"uniform sampler2D T,M;uniform vec2 R,P;uniform vec4 G,B;uniform float t,fl,low,hit,sc,dr;uniform vec3 c1,c2;uniform vec4 D[6];"+
"const float HZ=985.;const vec2 LC=vec2(1290.,565.);"+
"vec3 art(vec2 a,float lod){float up=min(a.y,0.);a.y=abs(a.y);vec3 m=texture(M,a/vec2(2576.,1104.)).rgb;a+=(m.r-.42)*P*vec2(58.,34.);"+
"float L=texture(M,a/vec2(2576.,1104.)).b,inn=smoothstep(.80,1.,L);vec2 q=LC+(a-LC)/(1.+.085*hit*smoothstep(.45,1.,L));"+
"vec3 k=texture(T,(q-B.xy)/B.zw,lod).rgb;k*=k*.35+.72;"+                                             // deeper shadows than the flat picture
"k*=mix(.30,1.,smoothstep(-60.,330.,a.y));float away=1.-smoothstep(.9,.99,L);vec2 f=vec2(a.x*.0105,a.y*.0050+fl*2.9);vec2 b=vec2(f2(f*.6+vec2(0.,fl)),f2(f*.6+5.))*1.2;float n=fb(f+1.7*b);"+
"float fla=clamp(L*1.5+n*1.5-.95,0.,1.)*away,co=clamp(1.-abs(n*2.6)*1.5,0.,1.);k+=(c1*1.5*fla+mix(c2,vec3(1.),.2)*fla*fla*co)*(.22+1.9*low);"+
"k+=c1*L*L*away*(.10+.55*low);k*=1.+inn*(.12+.45*max(hit,0.));"+
"vec2 r=a-vec2(1310.,-300.);float an=atan(r.x,r.y);float ry=pow(.5+.5*sin(an*25.+t*.33),2.)*(.5+.5*sin(an*11.-t*.21));k+=c2*ry*smoothstep(1350.,150.,length(r))*(.10+.16*low)*(1.-inn*.75);"+
"return k*max(0.,1.+up/190.);}"+
"void main(){vec2 css=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/R*G.xy;vec2 mid=vec2(G.x*.5,G.w);float ex=exp(-dr*3.4);css=mid+(css-mid)/(1.+.34*sc+.085*ex);vec2 a=LC+(css-mid)/G.z;"+
"float d=max(a.y-HZ,0.);vec3 col;if(d<=0.){col=art(a,-.5);}else{"+
"float fall=(G.y-G.w)/G.z-(HZ-LC.y);float z=d/max(fall,1.);vec2 w=vec2((a.x-1288.)/(120.+d*.6),1400./(140.+d));"+
"vec2 n=vec2(vn(w*vec2(2.6,2.2)+vec2(t*.35,-t*.9)),vn(w*vec2(1.9,3.6)+vec2(-t*.28,t*1.2)));vec2 of=n*vec2(10.+d*.11,16.+d*.16)*(1.+1.4*low);float cr=0.;"+
"for(int i=0;i<6;i++){if(D[i].w<=0.)continue;vec2 g=(a-D[i].xy)*vec2(1.,2.9);float r=length(g),x=(r-D[i].z*520.)/(34.+D[i].z*30.);float q=exp(-x*x)*exp(-D[i].z*1.5)*D[i].w;of+=g/max(r,1.)*q*vec2(26.,40.);cr+=q;}"+
"vec3 re=art(vec2(a.x+of.x,HZ-d*1.08+of.y),1.2);float keep=mix(.58,.10,smoothstep(0.,.50,z))*(1.-.35*low);col=re*keep+c1*.05;"+
"col+=c2*(smoothstep(.42,.9,n.x*n.y*1.8+.25)*.10+cr*.30)*(1.-z*.75);col=mix(art(a,-.5),col,smoothstep(0.,46.,d));}"+
"float dry=1.-smoothstep(0.,70.,d);col*=1.+.85*ex*dry;vec2 v=(css-mid)/G.y;float ln=vn(vec2(atan(v.y,v.x)*26.,floor(t*20.)*7.3))*.5+.5;col+=mix(c2,vec3(1.),.5)*smoothstep(.66,.97,ln)*smoothstep(.16,.60,length(v))*ex*(.2+.7*dry);float du=0.;for(int i=0;i<3;i++){float fi=float(i),s=74.+46.*fi;vec2 g=css/s+vec2(sin(t*.06+fi*2.)*.7,t*(.045+.03*fi)+fl*.05);vec2 id=floor(g),fr=fract(g)-.5;float h=h12(id+fi*19.);vec2 j=(vec2(h12(id+3.1),h12(id+7.7))-.5)*.7;du+=smoothstep(1.5+fi*.5,.2,length(fr-j)*s)*step(.66,h)*(.30+.35*h);}"+
"col+=c2*du*(.55+.6*low);col+=(h12(gl_FragCoord.xy+fract(t)*91.)-.5)*.022;"+
"float y=1.-gl_FragCoord.y/R.y;float al=(1.-smoothstep(.80,.995,y))*(1.-.85*smoothstep(.45,1.,sc));o=vec4(clamp(col,0.,1.)*al,al);}";
