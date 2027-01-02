/* demos: nothing is uploaded here, the form writes the email */
var sendBox=$(".send"),form=$(".send form"),said=$(".said"),addr=$("#address").textContent.trim();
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
try{fields.forEach(function(f){var v=sessionStorage.getItem(f.id);if(v){f.value=v;sendBox.open=true}f.addEventListener("input",function(){try{sessionStorage.setItem(f.id,f.value)}catch(e){}})})}catch(e){}
sendBox.addEventListener("toggle",function(){if(sendBox.open&&d.activeElement&&d.activeElement.tagName==="SUMMARY"&&matchMedia("(hover: hover)").matches)artist.focus({preventScroll:true})});

