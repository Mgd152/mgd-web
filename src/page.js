/* ---- sound: one 30-second preview at a time, straight from the store ---- */
var audio=new Audio(),loaded=null,queue=[],dock=$(".dock"),state=$(".state"),byDate=DATA.releases,began=false,away=false;audio.preload="auto";
function cue(id){var s=SONG[id];loaded=id;audio.src=s.audio;dock.classList.add("has");$(".cover",dock).src="covers/"+s.cover+"-s.webp";$("b",dock).textContent=s.title;$("small",dock).textContent=s.by;var b=$(".chip",dock);b.dataset.play=id;b.dataset.name="Play "+s.title}
function follow(id){if(S.id!==id||!S.beat){S.beat=null;S.id=id;S.kicks=[];beatOf(id).then(function(b){if(S.id===id)S.beat=b})}}
function play(id,list,loop){
  var s=SONG[id];if(!s||!s.audio)return;
  if(loaded===id&&!audio.paused&&!loop){audio.pause();return}
  if(list)queue=list;if(loaded!==id)cue(id);audio.loop=!!loop;follow(id);S.sound=true;S.t=audio.currentTime||0;S.drop=99;state.textContent="";began=true;body.classList.remove("wait");
  var p=audio.play();if(p&&p.catch)p.catch(function(e){if(e&&e.name==="AbortError")return;quiet();state.textContent="This preview will not play here. Open "+s.title+" on Spotify instead."});
  if("mediaSession" in navigator&&window.MediaMetadata)try{navigator.mediaSession.metadata=new MediaMetadata({title:s.title,artist:s.by,artwork:[{src:new URL("covers/"+s.cover+".webp",d.baseURI).href,sizes:"1000x1000",type:"image/webp"}]})}catch(e){}
  sync();
}
function quiet(){S.sound=false;sync()}
function next(step){
  var i=queue.indexOf(S.id);do{i+=step||1}while(queue[i]&&!SONG[queue[i]].audio);
  if(!queue[i])return quiet();if(queue===byDate)go(order.indexOf(queue[i]));play(queue[i]);
}
audio.addEventListener("pause",function(){if(!audio.ended)quiet()});
audio.addEventListener("playing",function(){S.sound=true;sync()});
audio.addEventListener("ended",function(){next()});
if("mediaSession" in navigator)try{navigator.mediaSession.setActionHandler("nexttrack",function(){next()});navigator.mediaSession.setActionHandler("previoustrack",function(){next(-1)})}catch(e){}
d.addEventListener("visibilitychange",function(){if(d.hidden){if(!audio.paused){away=true;audio.pause()}}else if(away){away=false;audio.play().catch(quiet)}});
function sync(){
  $$("[data-play]").forEach(function(b){var on=S.sound&&S.id===b.dataset.play,q=$(".sr",b);b.classList.toggle("on",on);if(q)q.textContent=on?"Pause ":"Play ";else b.setAttribute("aria-label",b.dataset.name.replace(/^Play/,on?"Pause":"Play"))});
  rows.forEach(function(r){r.classList.toggle("now",S.sound&&S.id===r.dataset.song)});body.classList.toggle("loud",S.sound);
}
d.addEventListener("click",function(e){var b=e.target.closest("[data-play]");if(b)play(b.dataset.play,b.closest(".dock")?null:b.closest(".top")?chart:byDate)});

/* the newest song starts by itself. Browsers keep a page silent until the first touch, so if this one does, any touch will do */
function start(){
  if(began||!SONG[DATA.opening]||loaded!==DATA.opening)return;
  audio.loop=true;queue=byDate;var p=audio.play();
  if(p&&p.then)p.then(function(){began=true;body.classList.remove("wait");follow(DATA.opening);S.sound=true;sync()},function(){if(!began)body.classList.add("wait")});
}
function touch(e){if(began){["pointerup","touchend","click"].forEach(function(n){d.removeEventListener(n,touch,true)});return}if(!(e.target.closest&&e.target.closest("[data-play],a[target],.fx,input,textarea")))start()}
["pointerup","touchend","click"].forEach(function(n){d.addEventListener(n,touch,true)});

/* ---- sizes, read once and not in every frame ---- */
var vw=innerWidth,vh=innerHeight,Y=scrollY,SL=0;
function pageTop(el){var y=0;while(el){y+=el.offsetTop;el=el.offsetParent}return y}
function near(a,b,dt,r){return a+(b-a)*(1-Math.exp(-dt*r))}
function fit(cv){if(!cv)return;var q=Math.min(2,devicePixelRatio||1);cv.w=cv.clientWidth;cv.width=Math.round(cv.w*q);cv.height=Math.round(cv.clientHeight*q)}

/* ---- deck and top 10: what is where ---- */
var rail=$(".rail"),slots=$$(".slot"),cards=slots.map(function(s){return $(".card",s)}),order=cards.map(function(c){return c.dataset.song}),ticks=$$(".ticks i"),latest=$(".latest"),NEW=Math.max(0,slots.findIndex(function(x){return x.hasAttribute("data-new")})),active=-1,place=[],tilt=[0,0],want=[0,0],railTop=0,railW=1,latTop=0,latEnd=1,settle=0;
var topS=$(".top"),rows=$$(".row"),chart=rows.map(function(r){return r.dataset.song}),rowAt=[],rowX=[0,1],big=$(".big"),roomy=matchMedia("(min-width:1080px)"),shown=null,topTop=0,topEnd=1,tiles=$(".tiles"),tileY=0,hero=$(".hero"),heroH=1;
function measureParts(){
  railW=rail.clientWidth;var t=pageTop(rail);place=slots.map(function(s,i){return[s.offsetLeft+s.offsetWidth/2,s.offsetWidth,t+s.offsetTop,cards[i].offsetHeight]});railTop=t+rail.offsetHeight/2;latTop=pageTop(latest);latEnd=latTop+latest.offsetHeight;
  rowAt=rows.map(function(r){return[pageTop(r)+r.offsetHeight/2,r.offsetHeight]});topTop=pageTop(topS);topEnd=topTop+topS.offsetHeight;if(rows[0])rowX=[rows[0].offsetWidth/2+(roomy.matches?0:rows[0].offsetLeft),rows[0].offsetWidth];
  tileY=pageTop(tiles)+tiles.offsetHeight/2;heroH=hero.offsetHeight;$$(".bars,.mini").forEach(fit);scrub.forEach(function(o){o.y=pageTop(o.el)});
}

/* ---- colour: the page is one long run of colours and you scroll along it ---- */
var tone=[HOME,HOME,HOME],flat=[0,1,2,3].map(function(){return new Float32Array(9)}),turn=new Float32Array(9),mid=[],low3=[],homeHue=0,inked=0,tint="";
function hueOf(c){var M=Math.max(c[0],c[1],c[2]),m=Math.min(c[0],c[1],c[2]),e=M-m||1e-6,h=M===c[0]?(c[1]-c[2])/e:M===c[1]?2+(c[2]-c[0])/e:4+(c[0]-c[1])/e;return h*Math.PI/3}
homeHue=hueOf(unlch(HOME[1]));
function stops(){
  var c=SL+railW/2,i=0;while(i<place.length-2&&place[i+1][0]<c)i++;var a=place[i],b=place[i+1]||a,t=b===a?0:clamp((c-a[0])/(b[0]-a[0]),0,1),deck=blend(SONG[order[i]].lch,SONG[order[Math.min(i+1,order.length-1)]].lch,t*t*(3-2*t));
  var f=[[heroH*.9-Y*1.9,HOME],[railTop-vh*.12,deck],[railTop+vh*.32,deck]],lead=S.sound&&chart.indexOf(S.id)>=0?SONG[S.id].lch:null;rowAt.forEach(function(p,i){f.push([p[0],lead||SONG[chart[i]].lch])});return f;
}
function colourAt(f,y){var n=f.length-1,i=0;if(y<=f[0][0])return f[0][1];if(y>=f[n][0])return f[n][1];while(f[i+1][0]<y)i++;var t=(y-f[i][0])/Math.max(1,f[i+1][0]-f[i][0]);return blend(f[i][1],f[i+1][1],t*t*(3-2*t))}
function colours(dt,ms){
  var f=stops();
  [.04,.5,.96].forEach(function(at,n){
    var c=tone[n]=blend(tone[n],colourAt(f,Y+vh*at),1-Math.exp(-dt*11)),out=c.map(unlch);for(var i=0;i<4;i++)flat[i].set(out[i],n*3);
    var h=hueOf(out[1])-homeHue;turn.set([Math.cos(h),Math.sin(h),clamp(.25+c[1][1]/HOME[1][1]*.75,.3,1.15)],n*3);if(n===1)mid=out;if(n===2)low3=out;
  });
  if(ms-inked<120)return;inked=ms;var k=css(mid[2]);if(k===tint)return;tint=k;                                        /* the stylesheet follows a little slower: that is the expensive part */
  root.style.setProperty("--hi",k);root.style.setProperty("--mid",css(mid[1]));root.style.setProperty("--base",css(mid[0]));dock.style.setProperty("--base",css(low3[0]));dock.style.setProperty("--mid",css(low3[1]));
  var q=colourAt(f,tileY),h=(hueOf(unlch(q[1]))-homeHue)*57.2958;tiles.style.setProperty("--hue",Math.round(h)+"deg");tiles.style.setProperty("--sat",clamp(.25+q[1][1]/HOME[1][1]*.75,.3,1.15).toFixed(2));
}

/* ---- front ---- */
var hc=$("#scene"),pic=$(".scene img"),H=null,HP=null,wide=false,hs=1,hy=0,hw=1,hh=1,P=[0,0],Q=[0,0],rings=[],h1=$("h1"),face=$(".face"),fine=1,C1=unlch(HOME[1]),C2=unlch(HOME[2]);
function sizeHero(){
  if(!H)return;hw=hc.clientWidth;hh=hc.clientHeight;var q=Math.min(devicePixelRatio||1,hw<700?1.75:1.4)*fine;H.size(Math.round(hw*q),Math.round(hh*q));hs=hw<700?hw/975:Math.max(hw/2576,Math.min(hw/1500,hh*.62/1104));hy=hh*(hw<700?.345:.40);
  HP.use();H.gl.uniform2f(HP.u.R,hc.width,hc.height);H.gl.uniform4f(HP.u.G,hw,hh,hs,hy);if(wide)H.gl.uniform4f(HP.u.B,0,0,2576,1104);else H.gl.uniform4f(HP.u.B,640,0,1296,1104);
}
function startHero(){
  var map=new Image();map.onload=function(){
    wide=/scene-wide/.test(pic.currentSrc||pic.src);H=surface(hc,true);HP=H&&H.program(SCENE,["T","M","R","P","G","B","t","low","hit","sc","dr","c1","c2","hu","D"]);if(!HP){H=null;return}
    try{H.tex(0,pic,true);H.tex(1,map,false)}catch(e){H=null;return}
    HP.use();H.gl.uniform1i(HP.u.T,0);H.gl.uniform1i(HP.u.M,1);H.gl.uniform3fv(HP.u.c1,C1);H.gl.uniform3fv(HP.u.c2,C2);sizeHero();hero.classList.add("live");if(!fx)still();
  };map.src="assets/scene-map.png";
}
function drawHero(now,dt){
  if(!H||H.lost)return;var g=H.gl,u=HP.u,sc=clamp(Y/heroH,0,1);
  P[0]=near(P[0],Q[0]+Math.sin(now*.34)*.55+S.sx*.04,dt,4);P[1]=near(P[1],Q[1]+Math.cos(now*.27)*.35-sc*1.9+S.sy*.04,dt,6);
  rings=rings.filter(function(r){return(r.a+=dt)<3}).slice(-6);var D=new Float32Array(24);rings.forEach(function(r,i){D.set([r.x,r.y,r.a,r.p],i*4)});
  g.uniform2f(u.P,P[0],P[1]);g.uniform1f(u.t,now);g.uniform1f(u.low,S.low);g.uniform1f(u.hit,S.hit);g.uniform1f(u.sc,sc);g.uniform1f(u.dr,S.drop);g.uniform3fv(u.hu,turn);g.uniform4fv(u.D,D);H.draw();
  face.style.transform="translate3d(0,"+(Y*.12).toFixed(1)+"px,0)";h1.style.transform="translate3d("+(S.sx*.6).toFixed(2)+"px,"+(-5*S.hit+S.sy*.6).toFixed(2)+"px,0) scale("+(1+.035*S.hit).toFixed(4)+")";
}
onKick.push(function(p){if(Y<heroH)rings.push({x:1290+(Math.random()-.5)*240,y:1000+Math.random()*26,a:0,p:p})});
hero.addEventListener("pointermove",function(e){if(e.pointerType==="mouse")Q=[(e.clientX/vw-.5)*-2.2,(e.clientY/vh-.5)*-1.4]});
hero.addEventListener("pointerdown",function(e){if(!H||e.target.closest("a,button"))return;var x=1290+(e.clientX-hw/2)/hs,y=565+(e.clientY+Y-hy)/hs;rings.push({x:x,y:Math.max(y,1000),a:0,p:1.5})});

/* ---- air, and the fire round the card in front ---- */
var ac=$("#air"),A=surface(ac,false),AF=A&&A.program(FOG,["R","fl","off"]),AP=AF&&A.program(AIR,["F","R","sh","t","fl","low","dr","fire","C","K","KP","c0","c1","c2","c3"]),mist=null,airH=1,box=[0,0,0,0],jump=[0,0,0,0],from=null,fire=0,beatNo=0;if(!AP)A=null;
function sizeAir(){
  if(!A)return;airH=ac.clientHeight||vh;var q=Math.min(.62,Math.sqrt(210000/(vw*airH)))*fine;A.size(Math.round(vw*q),Math.round(airH*q));
  var w=vw<airH?100:Math.round(100*vw/airH),h=vw<airH?Math.round(100*airH/vw):100;if(!mist||mist.w!==w||mist.h!==h)mist=A.small(0,w,h);
  AF.use();A.gl.uniform2f(AF.u.R,w,h);AP.use();A.gl.uniform2f(AP.u.R,ac.width,ac.height);A.gl.uniform1i(AP.u.F,0);
}
function drawAir(now,dt,at,key){
  if(!A||A.lost)return;var g=A.gl,u=AP.u,i;
  if((beatNo++&1)===0||!fx){AF.use();g.uniform1f(AF.u.fl,S.flow);g.uniform1f(AF.u.off,-Y/airH*.22);A.draw(mist)}                  /* fog moves slowly: every other frame is plenty */
  if(at){var b=[at[0]/vw,1-at[1]/airH,at[2]/2/vw,at[3]/2/airH];if(key!==from){if(from!==null)for(i=0;i<4;i++)jump[i]+=box[i]-b[i];from=key}box=b}
  var k=Math.exp(-dt*7);for(i=0;i<4;i++)jump[i]*=k;fire=near(fire,at?1:0,dt,5);
  var K=[9,9,9,9],KP=[0,0,0,0];S.kicks.forEach(function(q,n){K[n]=q.a;KP[n]=q.p});AP.use();
  g.uniform2f(u.sh,S.sx/airH,-S.sy/airH);g.uniform1f(u.t,now);g.uniform1f(u.fl,S.flow);g.uniform1f(u.low,S.low);g.uniform1f(u.dr,S.drop);g.uniform1f(u.fire,fire);
  g.uniform4f(u.C,box[0]+jump[0],box[1]+jump[1],box[2]+jump[2],box[3]+jump[3]);g.uniform4fv(u.K,K);g.uniform4fv(u.KP,KP);g.uniform3fv(u.c0,flat[0]);g.uniform3fv(u.c1,flat[1]);g.uniform3fv(u.c2,flat[2]);g.uniform3fv(u.c3,flat[3]);A.draw();
}

/* ---- deck: glass cards on a rail you can swipe; with the sound on, the card you stop at is the one that plays ---- */
function go(i){i=clamp(i,0,slots.length-1);rail.scrollTo({left:place[i][0]-railW/2,behavior:calm.matches?"auto":"smooth"})}
$(".prev").addEventListener("click",function(){go(active-1)});$(".next").addEventListener("click",function(){go(active+1)});
function choose(i){
  if(i===active)return;active=i;cards.forEach(function(c,n){c.classList.toggle("front",n===i)});ticks.forEach(function(t,n){t.className=n===i?"on":""});$(".prev").disabled=i===0;$(".next").disabled=i===slots.length-1;
  clearTimeout(settle);settle=setTimeout(function(){
    if(active!==i||Y+vh<latTop||Y>latEnd)return;var id=order[i];
    if(S.sound){if(byDate.indexOf(S.id)>=0&&S.id!==id&&SONG[id].audio)play(id,byDate)}else if(S.id!==id&&SONG[id].beat){follow(id);S.t=0;beatOf(id).then(function(b){if(b&&S.id===id&&!S.sound)S.t=Math.max(0,b.d-1.3)})}
  },380);
  if(!fx)still();
}
function drawDeck(now,dt){
  var c=SL+railW/2,best=0,bd=9;tilt[0]=near(tilt[0],want[0],dt,7);tilt[1]=near(tilt[1],want[1],dt,7);
  place.forEach(function(p,i){var a=Math.abs((p[0]-c)/p[1]);if(a<bd){bd=a;best=i}});choose(best);if(!fx)return;
  var sy=clamp((railTop-Y-vh/2)/vh,-1,1);
  place.forEach(function(p,i){
    var q=clamp((p[0]-c)/p[1],-3.4,3.4),a=Math.abs(q),f=clamp(1-a,0,1),h=S.hit*f,el=cards[i],rx=sy*16+tilt[1]*9*f,ry=-Math.sign(q)*Math.min(a,1.12)*40+tilt[0]*12*f+Math.sin(now*.7)*2.6*f,rz=Math.sin(now*.9)*1.1*f+S.sx*.10*f;
    el.style.transform="perspective(1150px) translate3d("+(-Math.sign(q)*(Math.min(a,1)*30+Math.max(0,a-1)*52)+S.sx*f/p[1]*100).toFixed(2)+"%,"+(-9*h+S.sy*f).toFixed(2)+"px,"+(-a*170).toFixed(1)+"px) rotateX("+rx.toFixed(2)+"deg) rotateY("+ry.toFixed(2)+"deg) rotateZ("+rz.toFixed(2)+"deg) scale("+(1+.05*h).toFixed(4)+")";
    var z=10-Math.round(a*3),m=Math.min(.62,a*.55).toFixed(2);if(el.z!==z){el.z=z;slots[i].style.zIndex=z}if(el.m!==m){el.m=m;el.lastElementChild.style.opacity=m}
    if(i===best)$(".lamp",el).style.transform="translate3d("+((-ry*1.7+Math.sin(now*.5)*26)).toFixed(1)+"%,"+(rx*1.3).toFixed(1)+"%,0)";
  });
  bars($(".bars",cards[active]),order[active]);
}
latest.addEventListener("pointermove",function(e){if(e.pointerType==="mouse")want=[(e.clientX/vw-.5)*2,-((e.clientY/vh)-.5)*2]});
latest.addEventListener("pointerleave",function(){want=[0,0]});

/* the row of bars under a cover: low on the left, high on the right, lit as far as the song has played */
function bars(cv,id){
  if(!cv||!cv.w)return;var c=cv.getContext("2d"),n=cv.dataset.n|0||48,W=cv.width,Hh=cv.height,step=W/n,b=S.id===id?S.beat:null,f=S.t*15,i=Math.floor(f),m=f-i,part=S.sound?S.t/30:0,g=S.sound?1:.85,end=b?b.s.length/b.n-1:0,o1=clamp(i,0,end)*(b?b.n:0),o2=clamp(i+1,0,end)*(b?b.n:0),hot=css(mid[2]);
  c.clearRect(0,0,W,Hh);
  for(var pass=0;pass<2;pass++){c.fillStyle=pass?"rgba(255,255,255,.5)":hot;c.beginPath();
    for(var x=0;x<n;x++){if((x/n<part)===!!pass)continue;var v=0;if(b){var k=x/n*b.n,a=Math.min(b.n-1,Math.floor(k)),e=Math.min(b.n-1,a+1),r=k-a;v=((b.s[o1+a]*(1-r)+b.s[o1+e]*r)*(1-m)+(b.s[o2+a]*(1-r)+b.s[o2+e]*r)*m)/255*g}
      var t=Math.max(step*.55,v*Hh);if(c.roundRect)c.roundRect(x*step+step*.2,(Hh-t)/2,step*.6,t,step*.3);else c.rect(x*step+step*.2,(Hh-t)/2,step*.6,t)}
    c.fill()}
}

/* ---- top 10 ---- */
var topY=-1,held=null;
function drawTop(now){
  var best=0,bd=1e9,moved=Y!==topY;topY=Y;
  rowAt.forEach(function(p,i){var q=(p[0]-Y-vh/2)/(vh/2),a=Math.abs(q),on=rows[i].classList.contains("now");if(a<bd){bd=a;best=i}
    if(fx&&a<1.5&&(moved||on)){var e=Math.max(0,a-.42);rows[i].style.transform="perspective(900px) rotateX("+(-q*Math.min(1,e*2)*26).toFixed(2)+"deg) scale("+(1-e*.14+(on?.018*S.hit:0)).toFixed(4)+")";rows[i].style.opacity=(1-e*.75).toFixed(3)}});
  if(!roomy.matches)return;
  var id=S.sound&&chart.indexOf(S.id)>=0?S.id:held||chart[best];
  if(shown!==id){shown=id;var s=SONG[id];$("img",big).src="covers/"+s.cover+".webp";$("h3",big).textContent=s.title;$(".by",big).textContent=s.by}
  if(fx){big.style.transform="perspective(1150px) translate3d("+S.sx.toFixed(2)+"px,"+(S.sy-8*S.hit).toFixed(2)+"px,0) rotateX("+(tilt[1]*7).toFixed(2)+"deg) rotateY("+(Math.sin(now*.7)*4+tilt[0]*9).toFixed(2)+"deg) rotateZ("+(Math.sin(now*.9)*1).toFixed(2)+"deg) scale("+(1+.04*S.hit).toFixed(4)+")";bars($(".bars",big),id)}
}
rows.forEach(function(r){r.addEventListener("pointerenter",function(e){if(e.pointerType==="mouse")held=r.dataset.song});r.addEventListener("pointerleave",function(){held=null})});
topS.addEventListener("pointermove",function(e){if(e.pointerType==="mouse")tilt=[near(tilt[0],(e.clientX/vw-.5)*2,.016,6),near(tilt[1],(.5-e.clientY/vh)*2,.016,6)]});

/* ---- things that move with the scroll ---- */
var scrub=$$("[data-in]").map(function(el){return{el:el,c:-1,y:0}});
function drawScrub(dt){scrub.forEach(function(o){var p=clamp((Y+vh-o.y)/(vh*.56),0,1),c=o.c<0?p:near(o.c,p,dt,8);if(Math.abs(c-o.c)>.002||(c!==p&&Math.abs(c-p)<.002)){if(Math.abs(c-p)<.002)c=p;o.c=c;o.el.style.setProperty("--p",c.toFixed(3))}})}
$$(".tile").forEach(function(t){t.addEventListener("pointermove",function(e){if(e.pointerType!=="mouse")return;var r=t.getBoundingClientRect();t.style.setProperty("--mx",(e.clientX-r.left)+"px");t.style.setProperty("--my",(e.clientY-r.top)+"px")})});

/* ---- menu ---- */
var links=$$(".dock nav a"),mark=$(".mark");
function point(a){links.forEach(function(l){if(l===a)l.setAttribute("aria-current","true");else l.removeAttribute("aria-current")});if(a){mark.style.opacity=1;mark.style.width=a.offsetWidth+"px";mark.style.transform="translateX("+a.offsetLeft+"px)"}else mark.style.opacity=0}
if("IntersectionObserver" in window){var spy=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)point(links.filter(function(l){return l.hash==="#"+e.target.id})[0])})},{rootMargin:"-45% 0px -54% 0px"});$$("main>section").forEach(function(s){spy.observe(s)})}

/* ---- frame ---- */
var raf=0,last=0,odd=0,sum=0,count=0,before=0,was=1,locked=false,mini=$(".mini");
function frame(ms){
  raf=requestAnimationFrame(frame);if(ms-last<11)return;var dt=Math.min(.05,(ms-last)/1000);last=ms;var now=ms/1000;
  Y=scrollY;SL=rail.scrollLeft;var onDeck=Y+vh>latTop&&Y<latEnd,onTop=Y+vh>topTop&&Y<topEnd,at=null,key=null,b;                                   /* read first, write after */
  if(roomy.matches&&onTop)b=big.getBoundingClientRect();
  if(!window.__hq&&!locked){sum+=dt;if(++count===45){var avg=sum/45;sum=count=0;
    if(before&&avg>before*.94){fine=was;before=0;locked=true;sizeHero();sizeAir()}
    else if(avg>.0205&&fine>.5){before=avg;was=fine;fine*=.76;sizeHero();sizeAir()}else before=0}}
  tick(dt);colours(dt,ms);drawScrub(dt);if(Y<heroH)drawHero(now,dt);if(onDeck)drawDeck(now,dt);if(onTop)drawTop(now);
  if(onDeck&&active>=0&&Y>heroH*.3){var p=place[active];at=[p[0]-SL,p[2]-Y+p[3]/2,p[1],p[3]];key="c"+active}
  else if(onTop&&b&&(!S.sound||S.id===shown)){at=[b.left+b.width/2,b.top+b.height/2,b.width,b.height];key="big"}
  else if(onTop&&!b&&S.sound){var n=chart.indexOf(S.id);if(n>=0){at=[rowX[0],rowAt[n][0]-Y,rowX[1],rowAt[n][1]];key="r"+n}}
  if(at||fire>.02||Y>heroH*.2||(odd^=1))drawAir(now,dt,at,key);bars(mini,S.id);          /* behind the artwork it hardly shows */
}
/* effects off: the same page, standing still, in the right colours */
function still(){S.low=.3;S.x=S.v=S.hit=S.sx=S.sy=0;S.kicks=[];S.drop=99;Y=scrollY;SL=rail.scrollLeft;colours(9,1e12);inked=0;P=[0,0];if(Y<heroH)drawHero(3,0);drawAir(3,0,null,null)}
function effects(on){
  fx=on;body.classList.toggle("quiet",!on);$(".fx").setAttribute("aria-pressed",on?"false":"true");cancelAnimationFrame(raf);
  if(on){last=performance.now();topY=-1;raf=requestAnimationFrame(frame)}
  else{scrub.forEach(function(o){o.c=1;o.el.style.removeProperty("--p")});cards.concat(rows,[big,h1,face]).forEach(function(c){c.style.transform="";c.style.opacity=""});still()}
}
$(".fx").addEventListener("click",function(){pref("fx",fx?"off":"on");effects(!fx)});
function measure(){vw=innerWidth;vh=innerHeight;Y=scrollY;measureParts();sizeHero();sizeAir();topY=-1;var a=$(".dock nav a[aria-current]");if(a)point(a)}
addEventListener("resize",measure);addEventListener("load",measure);if(d.fonts&&d.fonts.ready)d.fonts.ready.then(measure);
if("ResizeObserver" in window)new ResizeObserver(measureParts).observe($("main"));
addEventListener("scroll",function(){if(!fx){still();drawDeck(0,0);if(Y+vh>topTop)drawTop(0)}},{passive:true});
rail.addEventListener("scroll",function(){if(!fx){SL=rail.scrollLeft;drawDeck(0,0)}},{passive:true});
[hc,ac].forEach(function(c){c.addEventListener("webglcontextlost",function(e){e.preventDefault();if(c===hc){if(H)H.lost=true;hero.classList.remove("live")}else if(A)A.lost=true;c.style.visibility="hidden"})});
measure();rail.style.scrollSnapType="none";rail.scrollLeft=place[NEW][0]-railW/2;rail.style.scrollSnapType="";SL=rail.scrollLeft;choose(NEW);clearTimeout(settle);
if(SONG[DATA.opening]&&SONG[DATA.opening].audio){cue(DATA.opening);follow(DATA.opening)}sync();
if(pic.complete&&pic.naturalWidth)startHero();else pic.addEventListener("load",startHero,{once:true});
if(calm.addEventListener)calm.addEventListener("change",function(){if(!pref("fx"))effects(!calm.matches)});
$(".fx").hidden=false;effects(fx);start();
