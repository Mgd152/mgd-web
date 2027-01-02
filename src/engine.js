/* One clock for the whole page. It reads the measured bass of the song (30-150 Hz, never the claps or the melody)
   and hands out: low (bass level), hit (a spring thrown by every kick), kicks (their echoes) and the drop.
   Without sound the same bass runs softly, so the page is alive before anyone presses play. */
var d=document,root=d.documentElement,body=d.body;
function $(s,p){return(p||d).querySelector(s)}
function $$(s,p){return[].slice.call((p||d).querySelectorAll(s))}
function clamp(x,a,b){return x<a?a:x>b?b:x}
function pref(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
function rgb(h){return[1,3,5].map(function(i){return parseInt(h.slice(i,i+2),16)/255})}
var calm=matchMedia("(prefers-reduced-motion: reduce)"),mouse=matchMedia("(hover: hover) and (pointer: fine)");
var DATA=JSON.parse($("#songs").textContent),SONG={};DATA.list.forEach(function(s){SONG[s.id]=s});
var fx=pref("fx")==="on"||(pref("fx")!=="off"&&!calm.matches);
var S={id:null,sound:false,t:0,low:0,x:0,v:0,hit:0,flow:0,drop:99,sx:0,sy:0,beat:null,kicks:[]};
var pal=DATA.home.map(rgb),aim=pal.map(function(c){return c.slice()}),onKick=[],store={};

function unpack(s){var b=atob(s),a=new Uint8Array(b.length);for(var i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a}
function beatOf(id){
  if(!SONG[id]||!SONG[id].beat)return Promise.resolve(null);
  return store[id]||(store[id]=fetch("beats/"+id+".json").then(function(r){return r.ok?r.json():null}).then(function(b){return b&&{b:unpack(b.b),s:unpack(b.s),n:b.n,k:b.k,d:b.d/30}}).catch(function(){return null}));
}
function paint(id){aim=(SONG[id]?SONG[id].pal:DATA.home).map(rgb)}
/* follow a song silently: start a moment before its drop, so the card comes alive as you reach it */
function listen(id){
  if(S.sound||S.id===id)return;S.id=id;S.beat=null;
  beatOf(id).then(function(b){if(S.id!==id||S.sound)return;S.beat=b;S.t=b?Math.max(0,b.d-1.3):0;S.kicks=[]});
}
function level(t){if(!S.beat)return 0;var f=t*30,i=Math.floor(f),b=S.beat.b;if(i<0||i>=b.length-1)return 0;return(b[i]+(b[i+1]-b[i])*(f-i))/255}
function kick(g,late){
  var p=(.45+.55*g/9)*(S.sound?1:.5);S.v+=11*p;S.kicks.unshift({a:0,p:p});if(S.kicks.length>4)S.kicks.pop();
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
  var raw=level(S.t)*(S.sound?1:.78);S.low=Math.max(raw,S.low*Math.exp(-dt*5.5));
  S.v+=(-230*S.x-15*S.v)*dt;S.x+=S.v*dt;S.hit=clamp(S.x*2.6,-.35,1.25);
  S.flow+=dt*(.22+1.25*S.low);S.drop+=dt;
  var k=Math.exp(-dt*13);S.sx*=k;S.sy*=k;
  S.kicks.forEach(function(q){q.a+=dt});
  var m=1-Math.exp(-dt*3.2);for(var i=0;i<4;i++)for(var j=0;j<3;j++)pal[i][j]+=(aim[i][j]-pal[i][j])*m;
}
function css(c,a){return"rgba("+Math.round(c[0]*255)+","+Math.round(c[1]*255)+","+Math.round(c[2]*255)+","+(a===undefined?1:a)+")"}

/* drawing surface: one shader over the whole canvas */
var NOISE="float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}"+
"float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h12(i),h12(i+vec2(1,0)),f.x),mix(h12(i+vec2(0,1)),h12(i+vec2(1,1)),f.x),f.y)*2.-1.;}"+
"float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+vec2(17.1,9.7);a*=.5;}return s;}float f2(vec2 p){return vn(p)*.5+vn(mat2(1.6,1.2,-1.2,1.6)*p+vec2(17.1,9.7))*.25;}";
function surface(cv,frag,names,alpha){
  var gl=cv.getContext("webgl2",{alpha:!!alpha,premultipliedAlpha:true,antialias:false,powerPreference:"low-power"});if(!gl)return null;
  function sh(t,s){var x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(gl.getShaderParameter(x,gl.COMPILE_STATUS))return x;if(window.console)console.warn(gl.getShaderInfoLog(x));return null}
  var v=sh(gl.VERTEX_SHADER,"#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}"),f=sh(gl.FRAGMENT_SHADER,"#version 300 es\nprecision highp float;out vec4 o;"+frag);if(!v||!f)return null;
  var p=gl.createProgram();gl.attachShader(p,v);gl.attachShader(p,f);gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))return null;gl.useProgram(p);
  var u={};names.forEach(function(n){u[n]=gl.getUniformLocation(p,n)});
  return{gl:gl,u:u,lost:false,
    size:function(w,h){if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}gl.viewport(0,0,w,h)},
    tex:function(unit,src,mip){var t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);
      [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR]].forEach(function(q){gl.texParameteri(gl.TEXTURE_2D,q[0],q[1])});if(mip)gl.generateMipmap(gl.TEXTURE_2D)},
    draw:function(){gl.drawArrays(gl.TRIANGLES,0,3)}};
}
