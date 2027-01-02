/* ---- sound: one 30-second preview at a time, straight from the store ---- */
var audio=new Audio(),loaded=null,queue=[],dock=$(".dock"),state=$(".state");audio.preload="none";
function play(id,list){
  var s=SONG[id];if(!s||!s.audio)return;
  if(loaded===id&&!audio.paused){audio.pause();return}
  if(list)queue=list;if(loaded!==id){loaded=id;audio.src=s.audio}
  if(S.id!==id||!S.beat){S.beat=null;beatOf(id).then(function(b){if(S.id===id)S.beat=b})}
  S.id=id;S.sound=true;S.t=audio.currentTime||0;S.kicks=[];S.drop=99;paint(id);state.textContent="";
  var p=audio.play();if(p&&p.catch)p.catch(function(e){if(e&&e.name==="AbortError")return;quiet();loaded=null;state.textContent="This preview will not play here. Open "+s.title+" on Spotify instead."});
  if("mediaSession" in navigator&&window.MediaMetadata)try{navigator.mediaSession.metadata=new MediaMetadata({title:s.title,artist:s.by,artwork:[{src:new URL("covers/"+s.cover+".webp",d.baseURI).href,sizes:"1000x1000",type:"image/webp"}]})}catch(e){}
  sync();
}
function quiet(){S.sound=false;sync()}
function next(step){
  var i=queue.indexOf(S.id);do{i+=step||1}while(queue[i]&&!SONG[queue[i]].audio);
  if(queue[i]){var n=order.indexOf(queue[i]);if(queue===byDate&&n>=0)go(n);play(queue[i])}else quiet();
}
audio.addEventListener("pause",function(){if(!audio.ended)quiet()});
audio.addEventListener("playing",function(){S.sound=true;sync()});
audio.addEventListener("ended",function(){loaded=null;next()});
if("mediaSession" in navigator)try{navigator.mediaSession.setActionHandler("nexttrack",function(){next()});navigator.mediaSession.setActionHandler("previoustrack",function(){next(-1)})}catch(e){}
function sync(){
  var s=SONG[loaded||S.id];
  $$("[data-play]").forEach(function(b){var on=S.sound&&S.id===b.dataset.play;b.classList.toggle("on",on);var q=$(".sr",b);if(q)q.textContent=on?"Pause ":"Play ";else b.setAttribute("aria-label",b.dataset.name.replace(/^Play/,on?"Pause":"Play"));var l=$(".lbl",b);if(l)l.textContent=b.dataset.name.replace(/^Play/,on?"Pause":"Play")});
  $$(".row").forEach(function(r){r.classList.toggle("now",S.sound&&S.id===r.dataset.song)});
  body.classList.toggle("loud",S.sound);
  if(loaded&&s){dock.classList.add("has");$(".dock .cover").src="covers/"+s.cover+"-s.webp";$(".dock b").textContent=s.title;$(".dock small").textContent=s.by;var b=$(".dock .chip");b.dataset.play=s.id;b.dataset.name="Play "+s.title;b.classList.toggle("on",S.sound);b.setAttribute("aria-label",(S.sound?"Pause ":"Play ")+s.title)}
}
d.addEventListener("click",function(e){
  var b=e.target.closest("[data-play]");if(!b)return;var id=b.dataset.play,inTop=b.closest(".top");
  play(id,b.closest(".dock")?null:inTop?chart:byDate);
});

/* ---- places on the page ---- */
var byDate=DATA.releases;
var vw=innerWidth,vh=innerHeight,Y=scrollY;
function pageTop(el){var y=0;while(el){y+=el.offsetTop;el=el.offsetParent}return y}
function near(a,b,dt,r){return a+(b-a)*(1-Math.exp(-dt*r))}

/* ---- front ---- */
var hero=$(".hero"),hc=$("#scene"),pic=$(".scene img"),H=null,wide=false,heroH=1,hs=1,hy=0,P=[0,0],Q=[0,0],rings=[],h1=$("h1"),fine=1;
function sizeHero(){
  heroH=hero.offsetHeight;if(!H)return;var w=hc.clientWidth,h=hc.clientHeight,q=Math.min(devicePixelRatio||1,w<700?2:1.5)*fine;
  H.size(Math.round(w*q),Math.round(h*q));hs=w<700?w/975:Math.max(w/2576,Math.min(w/1500,h*.62/1104));hy=h*(w<700?.335:.40);
  H.gl.uniform2f(H.u.R,hc.width,hc.height);H.gl.uniform4f(H.u.G,w,h,hs,hy);
  if(wide)H.gl.uniform4f(H.u.B,0,0,2576,1104);else H.gl.uniform4f(H.u.B,640,0,1296,1104);
}
function startHero(){
  var map=new Image();map.onload=function(){
    wide=/scene-wide/.test(pic.currentSrc||pic.src);H=surface(hc,SCENE,["T","M","R","P","G","B","t","fl","low","hit","sc","dr","c1","c2","D"],true);if(!H)return;
    try{H.tex(0,pic,true);H.tex(1,map,false)}catch(e){H=null;return}
    H.gl.uniform1i(H.u.T,0);H.gl.uniform1i(H.u.M,1);sizeHero();hero.classList.add("live");if(!fx)still();
  };map.src="assets/scene-map.png";
}
function drawHero(now,dt){
  if(!H||H.lost)return;var g=H.gl,u=H.u,sc=clamp(Y/heroH,0,1);
  P[0]=near(P[0],Q[0]+Math.sin(now*.34)*.55+S.sx*.04,dt,4);P[1]=near(P[1],Q[1]+Math.cos(now*.27)*.35-sc*1.9+S.sy*.04,dt,6);
  rings=rings.filter(function(r){return(r.a+=dt)<3});var D=new Float32Array(24);rings.slice(-6).forEach(function(r,i){D.set([r.x,r.y,r.a,r.p],i*4)});
  g.uniform2f(u.P,P[0],P[1]);g.uniform1f(u.t,now);g.uniform1f(u.fl,S.flow);g.uniform1f(u.low,S.low);g.uniform1f(u.hit,S.hit);g.uniform1f(u.sc,sc);g.uniform1f(u.dr,S.sound?S.drop:S.drop+.45);g.uniform3fv(u.c1,HOME[1]);g.uniform3fv(u.c2,HOME[2]);g.uniform4fv(u.D,D);H.draw();
  h1.style.transform="translate3d("+(S.sx*.6).toFixed(2)+"px,"+(Y*.16-5*S.hit+S.sy*.6).toFixed(2)+"px,0) scale("+(1+.035*S.hit).toFixed(4)+")";
}
var HOME=DATA.home.map(rgb);
onKick.push(function(p){if(Y<heroH)rings.push({x:1290+(Math.random()-.5)*240,y:1000+Math.random()*26,a:0,p:p})});
hero.addEventListener("pointermove",function(e){if(e.pointerType==="mouse")Q=[(e.clientX/vw-.5)*-2.2,(e.clientY/vh-.5)*-1.4]});
hero.addEventListener("pointerdown",function(e){if(!H||e.target.closest("a,button"))return;var r=hc.getBoundingClientRect(),x=1290+(e.clientX-r.left-r.width/2)/hs,y=565+(e.clientY-r.top-hy)/hs;rings.push({x:x,y:Math.max(y,1000),a:0,p:1.5})});

/* ---- air, and the fire round whatever is playing ---- */
var ac=$("#air"),A=surface(ac,AIR,["R","sh","t","fl","low","hit","dr","fire","off","C","K","KP","c0","c1","c2","c3"],false),box=[0,0,0,0],jump=[0,0,0,0],from=null,fire=0;
function sizeAir(){if(!A)return;var h=ac.clientHeight||vh,q=Math.min(.62,Math.sqrt(230000/(vw*h)))*fine;A.size(Math.round(vw*q),Math.round(h*q));A.gl.uniform2f(A.u.R,ac.width,ac.height)}
function drawAir(now,dt,el){
  if(!A||A.lost)return;var g=A.gl,u=A.u,h=ac.clientHeight||vh;
  if(el){var r=el.getBoundingClientRect(),b=[(r.left+r.width/2)/vw,1-(r.top+r.height/2)/h,r.width/2/vw,r.height/2/h];
    if(el!==from){if(from)for(var i=0;i<4;i++)jump[i]+=box[i]-b[i];from=el}for(i=0;i<4;i++)box[i]=b[i]}
  var k=Math.exp(-dt*7);for(var j=0;j<4;j++)jump[j]*=k;
  fire=near(fire,el?1:0,dt,5);
  var K=[9,9,9,9],KP=[0,0,0,0];S.kicks.forEach(function(q,i){K[i]=q.a;KP[i]=q.p});
  g.uniform2f(u.sh,S.sx/h,-S.sy/h);g.uniform1f(u.t,now);g.uniform1f(u.fl,S.flow);g.uniform1f(u.low,S.low);g.uniform1f(u.hit,S.hit);g.uniform1f(u.dr,S.sound?S.drop:S.drop<1.5?S.drop+.55:9);g.uniform1f(u.fire,fire);g.uniform1f(u.off,-Y/h*.22);
  g.uniform4f(u.C,box[0]+jump[0],box[1]+jump[1],box[2]+jump[2],box[3]+jump[3]);g.uniform4fv(u.K,K);g.uniform4fv(u.KP,KP);
  g.uniform3fv(u.c0,pal[0]);g.uniform3fv(u.c1,pal[1]);g.uniform3fv(u.c2,pal[2]);g.uniform3fv(u.c3,pal[3]);A.draw();
}

/* ---- deck: glass cards on a rail you can swipe ---- */
var rail=$(".rail"),slots=$$(".slot"),cards=slots.map(function(s){return $(".card",s)}),order=cards.map(function(c){return c.dataset.song}),ticks=$$(".ticks i"),latest=$(".latest"),NEW=Math.max(0,slots.findIndex(function(x){return x.hasAttribute('data-new')})),active=-1,place=[],tilt=[0,0],want=[0,0],railTop=0,latTop=0,latEnd=1;
function measureDeck(){place=slots.map(function(s){return[s.offsetLeft+s.offsetWidth/2,s.offsetWidth]});railTop=pageTop(rail)+rail.offsetHeight/2;latTop=pageTop(latest);latEnd=latTop+latest.offsetHeight}
function go(i){i=clamp(i,0,slots.length-1);rail.scrollTo({left:place[i][0]-rail.clientWidth/2,behavior:calm.matches?"auto":"smooth"})}
$(".prev").addEventListener("click",function(){go(active-1)});$(".next").addEventListener("click",function(){go(active+1)});
function choose(i){
  if(i===active)return;active=i;cards.forEach(function(c,n){c.classList.toggle("front",n===i)});ticks.forEach(function(t,n){t.className=n===i?"on":""});
  $(".prev").disabled=i===0;$(".next").disabled=i===slots.length-1;if(here==="latest")tune(order[i]);if(!fx)still();
}
function drawDeck(now,dt){
  var c=rail.scrollLeft+rail.clientWidth/2,best=0,bd=9;
  tilt[0]=near(tilt[0],want[0],dt,7);tilt[1]=near(tilt[1],want[1],dt,7);
  place.forEach(function(p,i){var q=(p[0]-c)/p[1],a=Math.abs(q);if(a<bd){bd=a;best=i}});choose(best);
  if(!fx)return;
  var sy=clamp((railTop-Y-vh/2)/vh,-1,1);
  place.forEach(function(p,i){
    var q=clamp((p[0]-c)/p[1],-3.4,3.4),a=Math.abs(q),f=clamp(1-a,0,1),h=S.hit*f,el=cards[i];
    var rx=sy*16+tilt[1]*9*f,ry=-Math.sign(q)*Math.min(a,1.12)*40+tilt[0]*12*f+Math.sin(now*.7)*2.6*f,rz=Math.sin(now*.9)*1.1*f+S.sx*.10*f;
    el.style.transform="perspective(1150px) translate3d("+(-Math.sign(q)*(Math.min(a,1)*30+Math.max(0,a-1)*52)+S.sx*f/p[1]*100).toFixed(2)+"%,"+(-9*h+S.sy*f).toFixed(2)+"px,"+(-a*170).toFixed(1)+"px) rotateX("+rx.toFixed(2)+"deg) rotateY("+ry.toFixed(2)+"deg) rotateZ("+rz.toFixed(2)+"deg) scale("+(1+.05*h).toFixed(4)+")";
    el.style.setProperty("--dim",Math.min(.62,a*.55).toFixed(3));slots[i].style.zIndex=10-Math.round(a*3);
    if(f>.3){el.style.setProperty("--lx",(50-ry*3.4+Math.sin(now*.5)*30).toFixed(1)+"%");el.style.setProperty("--ly",(18+rx*2.5).toFixed(1)+"%")}
  });
  bars($(".bars",cards[active]),cards[active].dataset.song);
}
latest.addEventListener("pointermove",function(e){if(e.pointerType!=="mouse")return;want=[(e.clientX/vw-.5)*2,-((e.clientY/vh)-.5)*2]});
latest.addEventListener("pointerleave",function(){want=[0,0]});

/* the row of bars under a cover: low on the left, high on the right, lit as far as the song has played */
function bars(cv,id){
  if(!cv)return;var w=cv.clientWidth,h=cv.clientHeight;if(!w)return;var q=Math.min(2,devicePixelRatio||1);if(cv.width!==Math.round(w*q)){cv.width=Math.round(w*q);cv.height=Math.round(h*q)}
  var c=cv.getContext("2d"),n=cv.dataset.n|0||48,W=cv.width,Hh=cv.height,step=W/n,b=S.id===id?S.beat:null,f=S.t*15,i=Math.floor(f),m=f-i,part=S.sound?S.t/30:0,g=S.sound?1:.7;
  c.clearRect(0,0,W,Hh);
  for(var x=0;x<n;x++){
    var v=0;if(b){var k=x/n*b.n,a=Math.min(b.n-1,Math.floor(k)),e=Math.min(b.n-1,a+1),r=k-a,at=function(fr){var o=clamp(fr,0,b.s.length/b.n-1)*b.n;return b.s[o+a]*(1-r)+b.s[o+e]*r};v=(at(i)*(1-m)+at(i+1)*m)/255*g}
    var t=Math.max(step*.55,v*Hh);c.fillStyle=x/n<part?css(pal[2],1):"rgba(255,255,255,"+(.34+.3*v)+")";
    c.beginPath();if(c.roundRect)c.roundRect(x*step+step*.2,(Hh-t)/2,step*.6,t,step*.3);else c.rect(x*step+step*.2,(Hh-t)/2,step*.6,t);c.fill();
  }
}

/* ---- top 10 ---- */
var topS=$(".top"),rows=$$(".row"),chart=rows.map(function(r){return r.dataset.song}),rowAt=[],big=$(".big"),shown=null,topTop=0,topEnd=1;
function measureTop(){rowAt=rows.map(function(r){return[pageTop(r)+r.offsetHeight/2,r.offsetHeight]});topTop=pageTop(topS);topEnd=topTop+topS.offsetHeight}
function drawTop(now){
  var best=0,bd=1e9;rowAt.forEach(function(p,i){var q=(p[0]-Y-vh/2)/(vh/2),a=Math.abs(q);if(a<bd){bd=a;best=i}
    if(fx&&a<1.5){var e=Math.max(0,a-.42);rows[i].style.transform="perspective(900px) rotateX("+(-q*Math.min(1,e*2)*26).toFixed(2)+"deg) scale("+(1-e*.14+(rows[i].classList.contains("now")?.018*S.hit:0)).toFixed(4)+")";rows[i].style.opacity=(1-e*.75).toFixed(3)}});
  var id=S.sound&&chart.indexOf(S.id)>=0?S.id:held||chart[best];if(here==="top10")tune(id);
  if(big.offsetParent&&shown!==id){shown=id;var s=SONG[id];$("img",big).src="covers/"+s.cover+".webp";$("h3",big).textContent=s.title;$(".by",big).textContent=s.by;big.dataset.song=id}
  if(fx&&big.offsetParent){big.style.transform="perspective(1150px) translate3d("+S.sx.toFixed(2)+"px,"+(S.sy-8*S.hit).toFixed(2)+"px,0) rotateX("+(tilt[1]*7).toFixed(2)+"deg) rotateY("+(Math.sin(now*.7)*4+tilt[0]*9).toFixed(2)+"deg) rotateZ("+(Math.sin(now*.9)*1).toFixed(2)+"deg) scale("+(1+.04*S.hit).toFixed(4)+")";big.style.setProperty("--lx",(50+Math.sin(now*.5)*45).toFixed(1)+"%");bars($(".bars",big),id)}
}
var held=null;rows.forEach(function(r){r.addEventListener("pointerenter",function(e){if(e.pointerType==="mouse")held=r.dataset.song});r.addEventListener("pointerleave",function(){held=null})});
topS.addEventListener("pointermove",function(e){if(e.pointerType==="mouse")tilt=[near(tilt[0],(e.clientX/vw-.5)*2,.016,6),near(tilt[1],(.5-e.clientY/vh)*2,.016,6)]});

/* ---- which song colours the page right now ---- */
var here="start",tuned=null;
function tune(id){if(tuned===id)return;tuned=id;if(!S.sound){paint(id);listen(id)}else if(S.id===id)paint(id)}
function whereAmI(){
  var m=Y+vh*.5,h=m<latTop?"start":m<latEnd?"latest":m>=topTop?"top10":"between";if(h===here)return;here=h;tuned=null;
  if(h==="latest")tune(order[Math.max(0,active)]);else if(h!=="top10"&&!S.sound){paint(null);tuned="home";if(h==="start")listen(order[NEW])}
}

/* ---- things that move with the scroll ---- */
var scrub=$$("[data-in]").map(function(el){return{el:el,c:-1,y:0}});
function measureScrub(){scrub.forEach(function(o){o.y=pageTop(o.el)})}
function drawScrub(dt){scrub.forEach(function(o){var p=clamp((Y+vh-o.y)/(vh*.56),0,1),c=o.c<0?p:near(o.c,p,dt,8);if(Math.abs(c-o.c)>.0006){o.c=c;o.el.style.setProperty("--p",c.toFixed(4))}})}
$$(".tile").forEach(function(t){t.addEventListener("pointermove",function(e){var r=t.getBoundingClientRect();t.style.setProperty("--mx",(e.clientX-r.left)+"px");t.style.setProperty("--my",(e.clientY-r.top)+"px")})});

/* ---- menu ---- */
var links=$$(".dock nav a"),mark=$(".mark");
function point(a){links.forEach(function(l){if(l===a)l.setAttribute("aria-current","true");else l.removeAttribute("aria-current")});if(a){mark.style.opacity=1;mark.style.width=a.offsetWidth+"px";mark.style.transform="translateX("+a.offsetLeft+"px)"}else mark.style.opacity=0}
if("IntersectionObserver" in window){var spy=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)point(links.filter(function(l){return l.hash==="#"+e.target.id})[0])})},{rootMargin:"-45% 0px -54% 0px"});$$("main>section").forEach(function(s){spy.observe(s)})}

/* ---- frame ---- */
var raf=0,last=0,slow=0,odd=0,mb=$(".dock .mini"),tone="";
function frame(ms){
  raf=requestAnimationFrame(frame);if(ms-last<11)return;var dt=Math.min(.05,(ms-last)/1000);last=ms;var now=ms/1000;Y=scrollY;
  if(!window.__hq){slow=dt>.042?slow+1:Math.max(0,slow-1);if(slow>40&&fine>.45){slow=0;fine*=.75;sizeHero();sizeAir()}}
  tick(dt);whereAmI();drawScrub(dt);
  var onDeck=Y+vh>latTop&&Y<latEnd,onTop=Y+vh>topTop&&Y<topEnd;
  if(Y<heroH)drawHero(now,dt);if(onDeck)drawDeck(now,dt);if(onTop)drawTop(now);
  var lit=onDeck&&here==="latest"?cards[Math.max(0,active)]:here==="top10"?(!big.offsetParent?$(".row.now"):!S.sound||S.id===shown?big:null):null;odd^=1;
  if(S.sound||lit||odd||fire>.02)drawAir(now,lit||S.sound?dt:dt*2,lit);        /* plain fog needs only every other frame */
  if(dock.classList.contains("has"))bars(mb,S.id);
  var c=css(pal[2]);if(c!==tone){tone=c;root.style.setProperty("--hi",c);root.style.setProperty("--mid",css(pal[1]));root.style.setProperty("--base",css(pal[0]))}
}
/* effects off: the same page, standing still in the right colours */
function still(){pal=aim.map(function(c){return c.slice()});S.low=.3;S.x=S.v=S.hit=S.sx=S.sy=0;S.kicks=[];Y=scrollY;if(H){P=[0,0];drawHero(3,0)}drawAir(3,0,null);h1.style.transform="";root.style.setProperty("--hi",css(pal[2]))}
function effects(on){
  fx=on;body.classList.toggle("quiet",!on);var b=$(".fx");b.setAttribute("aria-pressed",on?"false":"true");cancelAnimationFrame(raf);
  if(on){last=performance.now();raf=requestAnimationFrame(frame)}
  else{scrub.forEach(function(o){o.c=1;o.el.style.removeProperty("--p")});cards.concat(rows,[big]).forEach(function(c){c.style.transform="";c.style.opacity=""});still()}
}
$(".fx").addEventListener("click",function(){pref("fx",fx?"off":"on");effects(!fx)});
function measure(){vw=innerWidth;vh=innerHeight;Y=scrollY;measureDeck();measureTop();measureScrub();sizeHero();sizeAir();var a=$(".dock nav a[aria-current]");if(a)point(a)}
addEventListener("resize",measure);addEventListener("load",measure);if(d.fonts&&d.fonts.ready)d.fonts.ready.then(measure);
if("ResizeObserver" in window)new ResizeObserver(function(){measureDeck();measureTop();measureScrub()}).observe($("main"));
addEventListener("scroll",function(){if(!fx){Y=scrollY;whereAmI();drawDeck(0,0);if(Y+vh>topTop)drawTop(0)}},{passive:true});
rail.addEventListener("scroll",function(){if(!fx)drawDeck(0,0)},{passive:true});
[hc,ac].forEach(function(c){c.addEventListener("webglcontextlost",function(e){e.preventDefault();if(c===hc){if(H)H.lost=true;hero.classList.remove("live")}else if(A)A.lost=true;c.style.visibility="hidden"})});
measure();rail.style.scrollSnapType='none';rail.scrollLeft=place[NEW][0]-rail.clientWidth/2;rail.style.scrollSnapType='';choose(NEW);listen(order[NEW]);if(pic.complete&&pic.naturalWidth)startHero();else pic.addEventListener("load",startHero,{once:true});
if(calm.addEventListener)calm.addEventListener("change",function(){if(!pref("fx"))effects(!calm.matches)});
$(".fx").hidden=false;effects(fx);
