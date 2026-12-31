(function(){
"use strict";
var d=document,root=d.documentElement,body=d.body,$=function(s,p){return(p||d).querySelector(s)},$$=function(s,p){return[].slice.call((p||d).querySelectorAll(s))};
var calm=matchMedia("(prefers-reduced-motion: reduce)");
function keep(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}

/* the title shrinks into the bar while the artwork scrolls away */
var h1=$("h1"),stage=$(".stage"),bar=$(".bar"),timeline=window.CSS&&CSS.supports("animation-timeline: scroll()"),far=1,k=1;
function measure(){
  if(calm.matches){body.classList.remove("dock");return}
  body.classList.remove("dock");
  var cs=getComputedStyle(root),r=h1.getBoundingClientRect(),size=parseFloat(getComputedStyle(h1).fontSize),docked=parseFloat(getComputedStyle($(".home")).fontSize);
  far=Math.max(1,r.bottom+scrollY-(bar.offsetHeight+docked*.726)/2);k=docked/size;
  h1.style.setProperty("--far",far+"px");h1.style.setProperty("--k",k);
  body.classList.add("dock");follow();
}
function follow(){
  if(!timeline&&body.classList.contains("dock")){var p=Math.min(1,Math.max(0,scrollY/far));h1.style.transform="scale("+(1+(k-1)*p)+")"}
  else h1.style.transform="";
  body.classList.toggle("past",scrollY>=far-1);
}
addEventListener("scroll",follow,{passive:true});
var wasW=innerWidth,wasH=innerHeight;
addEventListener("resize",function(){if(innerWidth===wasW&&Math.abs(innerHeight-wasH)<150)return;wasW=innerWidth;wasH=innerHeight;measure()}); /* a phone hiding its toolbar is not a resize */
if(d.fonts&&d.fonts.ready)d.fonts.ready.then(measure);
measure();
if(calm.addEventListener)calm.addEventListener("change",measure);

/* where am I */
var links=$$(".bar nav a");
if("IntersectionObserver" in window){
  var spy=new IntersectionObserver(function(es){es.forEach(function(e){var a=links.filter(function(l){return l.hash==="#"+e.target.id})[0];if(a){if(e.isIntersecting)a.setAttribute("aria-current","true");else a.removeAttribute("aria-current")}})},{rootMargin:"-45% 0px -54% 0px"});
  $$("section[id]").forEach(function(s){spy.observe(s)});
}

/* top 10: the row nearest the middle of the screen lends its colour, and on wide screens its cover */
var top=$(".top"),rows=$$(".top li"),big=$(".big"),now=-1,held=false,under=false,edge=null;
function paint(){bar.style.backgroundColor=under&&!calm.matches?getComputedStyle(top).getPropertyValue("--tint"):""}
function watch(){
  if(!("IntersectionObserver" in window))return;if(edge)edge.disconnect();var b=bar.offsetHeight;
  edge=new IntersectionObserver(function(es){under=es[es.length-1].isIntersecting;paint()},{rootMargin:"-"+(b-1)+"px 0px -"+Math.max(0,innerHeight-b-1)+"px 0px"});edge.observe(top);
}
watch();addEventListener("resize",watch);
function show(i){
  if(i===now||!rows[i])return;now=i;
  top.style.setProperty("--tint",rows[i].style.getPropertyValue("--c"));paint();
  if(big&&getComputedStyle(big).display!=="none"){
    [i,i+1].forEach(function(n){var im=big.children[n];if(im&&im.dataset.src){im.src=im.dataset.src;im.removeAttribute("data-src")}});
    var im=big.children[i],go=function(){if(now===i)$$("img",big).forEach(function(x,n){x.classList.toggle("on",n===i)})};
    if(im)im.complete&&im.naturalWidth?go():(im.onload=go);
  }
}
if(rows.length&&"IntersectionObserver" in window){
  var mid=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting&&!held&&!calm.matches)show(rows.indexOf(e.target))})},{rootMargin:"-46% 0px -53% 0px"});
  rows.forEach(function(li,i){
    mid.observe(li);
    li.addEventListener("pointerenter",function(e){if(e.pointerType==="mouse"){held=true;show(i)}});
    li.addEventListener("focusin",function(){show(i)});
  });
  $(".top ol").addEventListener("pointerleave",function(){held=false});
  addEventListener("scroll",function(){held=false},{passive:true});
}

/* demos: nothing is uploaded here, the form writes the email */
var box=$(".send"),form=$(".send form"),said=$(".said"),addr=$("#address").textContent.trim();
function copy(text,btn,done){
  var old=btn.textContent,ok=function(){btn.textContent=done;clearTimeout(btn.t);btn.t=setTimeout(function(){btn.textContent=old},2400)};
  function hand(){var t=d.createElement("textarea");t.value=text;t.setAttribute("readonly","");t.style.cssText="position:fixed;top:0;left:0;opacity:0";body.appendChild(t);t.select();var r=false;try{r=d.execCommand("copy")}catch(e){}t.remove();btn.focus();if(r)ok();else say("Copying is blocked here. The address is "+addr+".")}
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(text).then(ok,hand);else hand();
}
function say(t){said.textContent=t}
$("#copy-address").addEventListener("click",function(){copy(addr,this,"Copied")});
var artist=$("#demo-artist"),track=$("#demo-link"),msg=$("#demo-note"),err=$("#demo-error"),fields=[artist,track,msg];
function letter(){
  var a=artist.value.trim(),l=track.value.trim(),m=msg.value.trim();
  return{subject:"Demo"+(a?" from "+a:""),text:["Artist: "+(a||"-"),l?"Track: "+l:"Track: attached to this email",m?"\n"+m:""].filter(Boolean).join("\n")}
}
function ready(){
  if(artist.value.trim()){artist.removeAttribute("aria-invalid");err.hidden=true;return true}
  artist.setAttribute("aria-invalid","true");err.hidden=false;artist.focus();return false
}
form.addEventListener("submit",function(e){
  e.preventDefault();if(!ready())return;var m=letter();
  location.href="mailto:"+addr+"?subject="+encodeURIComponent(m.subject)+"&body="+encodeURIComponent(m.text);
  say("Your email app should open with this filled in. Attach the file there if you did not add a link, then press send.");
});
$("#copy-letter").addEventListener("click",function(){if(!ready())return;var m=letter();copy("To: "+addr+"\nSubject: "+m.subject+"\n\n"+m.text,this,"Copied");say("Paste it into any email to "+addr+".")});
artist.addEventListener("input",function(){if(artist.value.trim()){artist.removeAttribute("aria-invalid");err.hidden=true}});
try{fields.forEach(function(f){var v=sessionStorage.getItem(f.id);if(v){f.value=v;box.open=true}f.addEventListener("input",function(){try{sessionStorage.setItem(f.id,f.value)}catch(e){}})})}catch(e){}
box.addEventListener("toggle",function(){if(box.open&&d.activeElement&&d.activeElement.tagName==="SUMMARY"&&matchMedia("(hover: hover)").matches)artist.focus({preventScroll:true})});

/* the pond: the artwork itself, moved by a depth map and water, drawn over the still picture */
var btn=$(".still"),img=$(".stage img"),cv=$(".stage canvas"),gl=null,U={},run=false,seen=true,off=keep("still")==="1"||(calm.matches&&keep("still")!=="0"),raf=0,last=0,clock=0,drops=[],P=[0,0],Q=[0,0],push=0,lastY=scrollY,nextDrop=1.2,win=null,slow=0,fine=1;
var W=2576,HH=1404,wide=null;
var FS="#version 300 es\nprecision highp float;uniform sampler2D T,M;uniform vec2 R,P;uniform vec4 V,B;uniform float t,e;uniform vec4 D[8];out vec4 o;"+
"void main(){vec2 a=V.xy+vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/R*V.zw;vec2 m=texture(M,a/vec2(2576.,1404.)).rg;"+
"float d=clamp((a.y-862.)/440.,0.,1.),z=1./(d*1.1+.34);vec2 w=vec2((a.x-1288.)*z*.0040,z*3.2);"+
"vec2 n=vec2(sin(w.y*7.+t*1.15+1.3*sin(w.x*1.4+t*.45))*.62+sin(w.y*15.-t*1.8+w.x*2.2)*.38,cos(w.y*9.-t*1.3+w.x*1.2)*.6+cos(w.y*18.+t*2.1-w.x*1.9)*.4);"+
"vec2 q=n*vec2(10.,4.6)*(.25+d)*e;float c=0.;"+
"for(int i=0;i<8;i++){if(D[i].w<=0.)continue;vec2 g=(a-D[i].xy)*vec2(1.,2.7)/(.45+.75*d);float r=length(g),f=(r-D[i].z*150.)/30.;f=exp(-f*f)*sin(f*3.1)*exp(-D[i].z*1.15)*D[i].w;q+=g/max(r,1.)*vec2(1.,.45)*f*20.;c+=max(f,0.);}"+
"vec2 s=a+(m.r-.42)*P*vec2(52.,30.)+q*m.g;vec4 k=texture(T,(s-B.xy)/B.zw,-.6);k.rgb+=vec3(.30,.85,.66)*(c*.34+max(n.y-.72,0.)*.22*d)*m.g*k.a;o=k;}";
function sh(t,s){var x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);return gl.getShaderParameter(x,gl.COMPILE_STATUS)?x:null}
function tex(u,src,pre,mip){var t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,pre);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);if(mip)gl.generateMipmap(gl.TEXTURE_2D)}
function box4(){return wide?[0,0,2576,1172]:[690,50,1196,1120]}
function size(){
  var r=cv.getBoundingClientRect(),q=Math.min(devicePixelRatio||1,r.width<700?2.5:1.6)*fine,w=Math.round(r.width*q),h=Math.round(r.height*q);
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
  var b=box4(),s=Math.max(r.width/b[2],r.height/b[3]);win=[b[0]+(b[2]-r.width/s)/2,b[1]+b[3]-r.height/s,r.width/s,r.height/s];
  gl.viewport(0,0,w,h);gl.uniform2f(U.R,w,h);gl.uniform4fv(U.V,win);gl.uniform4fv(U.B,b);
}
function begin(map){
  wide=/hero-wide/.test(img.currentSrc||img.src);
  gl=cv.getContext("webgl2",{alpha:true,premultipliedAlpha:true,antialias:false,powerPreference:"low-power"});if(!gl)return false;
  var v=sh(gl.VERTEX_SHADER,"#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}"),f=sh(gl.FRAGMENT_SHADER,FS);if(!v||!f)return false;
  var p=gl.createProgram();gl.attachShader(p,v);gl.attachShader(p,f);gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))return false;gl.useProgram(p);
  ["T","M","R","P","V","B","t","e","D"].forEach(function(n){U[n]=gl.getUniformLocation(p,n)});
  try{tex(0,img,true,true);tex(1,map,false,false)}catch(e){return false}
  gl.uniform1i(U.T,0);gl.uniform1i(U.M,1);size();return true
}
function drop(x,y,s){drops.push({x:x,y:y,a:0,s:s});if(drops.length>8)drops.shift()}
function frame(t){
  raf=run?requestAnimationFrame(frame):0;if(t-last<14)return;var dt=Math.min(.05,(t-last)/1000||.016);last=t;clock+=dt;
  slow=dt>.03?slow+1:Math.max(0,slow-1);                    /* struggling: draw fewer pixels, then rest on the still picture */
  if(slow>30){slow=0;if(fine>.5){fine*=.7;size()}else if(dt>.045){run=false;cancelAnimationFrame(raf);gl=null;cv.classList.remove("on");btn.hidden=true;return}}
  var sway=Math.sin(clock*.32)*.42,y=scrollY/Math.max(1,stage.offsetHeight);
  push+=(Math.min(1.6,Math.abs(scrollY-lastY)*.05)-push)*.08;lastY=scrollY;
  P[0]+=((Q[0]+sway)-P[0])*.05;P[1]+=((Q[1]+Math.cos(clock*.27)*.3-y*1.5)-P[1])*.12;
  nextDrop-=dt;if(nextDrop<0){nextDrop=2.2+Math.random()*3;drop(win[0]+win[2]*(.12+Math.random()*.76),900+Math.random()*150,.8)}
  var a=new Float32Array(32);drops=drops.filter(function(q){return(q.a+=dt)<4});drops.forEach(function(q,i){a.set([q.x,q.y,q.a,q.s],i*4)});
  gl.uniform4fv(U.D,a);gl.uniform2f(U.P,P[0],P[1]);gl.uniform1f(U.t,clock);gl.uniform1f(U.e,1+push);
  gl.drawArrays(gl.TRIANGLES,0,3);cv.classList.add("on");
}
function state(){
  var want=!!gl&&!off&&seen&&!d.hidden;if(want&&!run){run=true;last=performance.now();raf=requestAnimationFrame(frame)}else if(!want&&run){run=false;cancelAnimationFrame(raf)}
  btn.setAttribute("aria-pressed",off?"true":"false");
}
function water(e){var r=cv.getBoundingClientRect();return[win[0]+(e.clientX-r.left)/r.width*win[2],win[1]+(e.clientY-r.top)/r.height*win[3]]}
function boot(){
  var map=new Image();map.onload=function(){
    if(!begin(map)){gl=null;btn.hidden=true;return}
    btn.hidden=false;state();
    addEventListener("resize",function(){var w=/hero-wide/.test(img.currentSrc);if(w!==wide){img.decode().then(function(){wide=w;tex(0,img,true,true);size()},function(){})}else size()});
    new IntersectionObserver(function(es){seen=es[0].isIntersecting;state()}).observe(stage);
    d.addEventListener("visibilitychange",state);
    cv.addEventListener("webglcontextlost",function(e){e.preventDefault();run=false;gl=null;cv.classList.remove("on");btn.hidden=true});
    var lm=0;stage.addEventListener("pointermove",function(e){if(e.pointerType!=="mouse"||off)return;Q=[(e.clientX/innerWidth-.5)*-2,(e.clientY/innerHeight-.5)*-1.2];var p=water(e);if(p[1]>880&&e.timeStamp-lm>130){lm=e.timeStamp;drop(p[0],p[1],.45)}});
    stage.addEventListener("pointerdown",function(e){if(off||e.target.closest("button"))return;var p=water(e);drop(p[0],Math.max(p[1],900),1.3)});
  };map.src="assets/hero-map.png";
}
btn.addEventListener("click",function(){off=!off;keep("still",off?"1":"0");state()});
if("IntersectionObserver" in window&&window.WebGL2RenderingContext){if(img.complete&&img.naturalWidth)boot();else img.addEventListener("load",boot,{once:true})}
})();
