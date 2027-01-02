/* One clock for the whole page. It reads the measured bass of the song (30-150 Hz, never the claps or the melody)
   and hands out: low (bass level), hit (a spring thrown by every kick), kicks (their echoes) and the drop.
   Without sound the same bass runs softly, so the page is alive before anyone presses play. */
var d=document,root=d.documentElement,body=d.body;
function $(s,p){return(p||d).querySelector(s)}
function $$(s,p){return[].slice.call((p||d).querySelectorAll(s))}
function clamp(x,a,b){return x<a?a:x>b?b:x}
function pref(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
function rgb(h){return[1,3,5].map(function(i){return parseInt(h.slice(i,i+2),16)/255})}
function toLin(c){return c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4)}
function toSrgb(c){c=clamp(c,0,1);return c<=.0031308?12.92*c:1.055*Math.pow(c,1/2.4)-.055}
function lch(h){
  var c=rgb(h).map(toLin),l=Math.cbrt(.4122214708*c[0]+.5363325363*c[1]+.0514459929*c[2]),m=Math.cbrt(.2119034982*c[0]+.6806995451*c[1]+.1073969566*c[2]),s=Math.cbrt(.0883024619*c[0]+.2817188376*c[1]+.6299787005*c[2]);
  var a=1.9779984951*l-2.428592205*m+.4505937099*s,b=.0259040371*l+.7827717662*m-.808675766*s;
  return[.2104542553*l+.793617785*m-.0040720468*s,Math.hypot(a,b),Math.atan2(b,a)];
}
function unlch(q){
  var a=q[1]*Math.cos(q[2]),b=q[1]*Math.sin(q[2]),l=q[0]+.3963377774*a+.2158037573*b,m=q[0]-.1055613458*a-.0638541728*b,s=q[0]-.0894841775*a-1.291485548*b;l=l*l*l;m=m*m*m;s=s*s*s;
  return[4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s].map(toSrgb);
}
function blend(p,q,t){return p.map(function(a,i){var b=q[i],h=b[2]-a[2];while(h>Math.PI)h-=6.28318;while(h<-Math.PI)h+=6.28318;if(h<-1.75)h+=6.28318;return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+h*t]})}
var calm=matchMedia("(prefers-reduced-motion: reduce)"),mouse=matchMedia("(hover: hover) and (pointer: fine)");
var DATA=JSON.parse($("#songs").textContent),SONG={};DATA.list.forEach(function(s){SONG[s.id]=s});
var fx=pref("fx")==="on"||(pref("fx")!=="off"&&!calm.matches);
var S={id:null,sound:false,t:0,low:0,x:0,v:0,hit:0,flow:0,drop:99,sx:0,sy:0,beat:null,kicks:[]};
var HOME=DATA.home.map(lch),onKick=[],store={};DATA.list.forEach(function(s){s.lch=s.pal.map(lch)});

function unpack(s){var b=atob(s),a=new Uint8Array(b.length);for(var i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a}
function beatOf(id){
  if(!SONG[id]||!SONG[id].beat)return Promise.resolve(null);
  return store[id]||(store[id]=fetch("beats/"+id+".json").then(function(r){return r.ok?r.json():null}).then(function(b){return b&&{b:unpack(b.b),s:unpack(b.s),n:b.n,k:b.k,d:b.d/30}}).catch(function(){return null}));
}
function level(t){if(!S.beat)return 0;var f=t*30,i=Math.floor(f),b=S.beat.b;if(i<0||i>=b.length-1)return 0;return(b[i]+(b[i+1]-b[i])*(f-i))/255}
function kick(g,late){
  var p=(.45+.55*g/9)*(S.sound?1:.7);S.v+=11*p;S.kicks.unshift({a:0,p:p});if(S.kicks.length>4)S.kicks.pop();
  if(S.sound){var r=Math.random()*6.283,m=(3+5*g/9)*(late?1:.7);S.sx+=Math.cos(r)*m;S.sy+=Math.sin(r)*m}
  onKick.forEach(function(f){f(p)});
}
function tick(dt){
  var was=S.t;
  if(S.sound){var c=audio.currentTime;S.t=Math.abs(c-S.t)>.15?c:S.t+dt+(c-S.t-dt)*.12}
  else{S.t+=dt;if(S.t>29.4)S.t=was=0}
  if(S.beat){
    var b=S.beat;if(S.t>was)b.k.forEach(function(k){var at=k[0]/30;if(at>was&&at<=S.t)kick(k[1],at>=b.d)});
    if(was<b.d&&S.t>=b.d&&S.t-was<.5)S.drop=0;
  }
  var raw=level(S.t)*(S.sound?1:.9);S.low=Math.max(raw,S.low*Math.exp(-dt*5.5));
  S.v+=(-230*S.x-15*S.v)*dt;S.x+=S.v*dt;S.hit=clamp(S.x*2.6,-.35,1.25);
  S.flow+=dt*(.22+1.25*S.low);S.drop+=dt;
  var k=Math.exp(-dt*13);S.sx*=k;S.sy*=k;
  S.kicks.forEach(function(q){q.a+=dt});
}
function css(c,a){return"rgba("+Math.round(c[0]*255)+","+Math.round(c[1]*255)+","+Math.round(c[2]*255)+","+(a===undefined?1:a)+")"}

/* drawing surface: shaders over the whole canvas, one of them may paint into a small picture first */
var NOISE="float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}"+
"float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h12(i),h12(i+vec2(1,0)),f.x),mix(h12(i+vec2(0,1)),h12(i+vec2(1,1)),f.x),f.y)*2.-1.;}"+
"const mat2 tw=mat2(1.6,1.2,-1.2,1.6);float f2(vec2 p){return vn(p)*.5+vn(tw*p+vec2(17.1,9.7))*.25;}"+
"float f3(vec2 p){float s=vn(p)*.5;p=tw*p+vec2(17.1,9.7);s+=vn(p)*.25;p=tw*p+vec2(17.1,9.7);return s+vn(p)*.125;}"+
"float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=tw*p+vec2(17.1,9.7);a*=.5;}return s;}"+
"vec3 at3(vec3 a,vec3 b,vec3 c,float y){return y<.5?mix(a,b,y*2.):mix(b,c,y*2.-1.);}";
function surface(cv,alpha){
  var gl=cv.getContext("webgl2",{alpha:!!alpha,premultipliedAlpha:true,antialias:false,depth:false,stencil:false,powerPreference:"high-performance"});if(!gl)return null;
  function sh(t,s){var x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(gl.getShaderParameter(x,gl.COMPILE_STATUS))return x;if(window.console)console.warn(gl.getShaderInfoLog(x));return null}
  var vs=sh(gl.VERTEX_SHADER,"#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}");
  function set(t,unit,mip){gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_NEAREST:gl.LINEAR]].forEach(function(q){gl.texParameteri(gl.TEXTURE_2D,q[0],q[1])})}
  return{gl:gl,lost:false,
    program:function(frag,names){var f=sh(gl.FRAGMENT_SHADER,"#version 300 es\nprecision highp float;out vec4 o;"+frag);if(!vs||!f)return null;var p=gl.createProgram();gl.attachShader(p,vs);gl.attachShader(p,f);gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))return null;
      var u={};names.forEach(function(n){u[n]=gl.getUniformLocation(p,n)});return{u:u,use:function(){gl.useProgram(p)}}},
    size:function(w,h){if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}},
    tex:function(unit,src,mip){var t=gl.createTexture();set(t,unit,mip);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);if(mip)gl.generateMipmap(gl.TEXTURE_2D)},
    small:function(unit,w,h){var t=gl.createTexture();set(t,unit,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);var f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);return{w:w,h:h,f:f}},
    draw:function(to){gl.bindFramebuffer(gl.FRAMEBUFFER,to?to.f:null);gl.viewport(0,0,to?to.w:cv.width,to?to.h:cv.height);gl.drawArrays(gl.TRIANGLES,0,3)}};
}
