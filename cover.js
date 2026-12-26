(()=>{
const body=document.body,cover=$('#cover'),issue=$('#issue'),advance=$('#advance'),fig=$('#figure'),ctx=fig.getContext('2d');
const type=$('#type'),reel=$('#reel'),play=$('#replay'),choices=$('#choices'),shop=$('#shop');
const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>(x=clamp(x),x*x*(3-2*x));
const active=()=>body.classList.contains('campaign');
let progress=0,previous=0,running=false,dirty=false,hover=false;
function schedule(){if(!dirty){dirty=true;requestAnimationFrame(paint)}}
function media(){
 const on=hover&&active()&&!document.hidden&&!dialog.open&&!reduce.matches&&progress<.13;
 type.classList.toggle('previewing',on);
 if(on){if(reel.paused)reel.play().catch(()=>{})}
 else reel.pause();
}
// Keep the black outlines in place. Clip one shared video to the active glyph.
const lettering=type.querySelector('svg');
for(const path of lettering.querySelectorAll('path')){
 const single=lettering.cloneNode(false);
 single.append(path.cloneNode(true));
 const mask='url("data:image/svg+xml,'+encodeURIComponent(single.outerHTML)+'")';
 path.onpointerenter=e=>{
  if(e.pointerType!=='mouse'||progress>=.13)return;
  reel.style.setProperty('--glyph',mask);
  hover=true;
  media();
 };
 path.onpointerleave=path.onpointercancel=()=>{hover=false;media()};
}
const shots=posesData.map(src=>{
 const img=new Image();img.onload=schedule;img.src=src;return img;
});
const art=[2,11,20,30];
worlds.forEach((world,i)=>{
 const b=document.createElement('button');
 b.innerHTML='<small>'+world.mark+'</small><img alt="" src="assets/'+art[i]+'.jpeg"><span>'+world.name+'</span>'+(i===3?'<small>Coming soon</small>':'')+'<svg><use href="#arrow"/></svg>';
 b.onclick=()=>{running=false;grid=false;collection(i);$('#home').focus({preventScroll:true})};
 $('#editions').append(b);
});
function size(){
 const r=Math.min(devicePixelRatio,1.5);
 fig.width=cover.clientWidth*r;fig.height=cover.clientHeight*r;
 ctx.setTransform(r,0,0,r,0,0);schedule();
}
function stop(){running=false;schedule()}
function paint(now){
 dirty=false;if(!active())return;
 const w=cover.clientWidth,h=cover.clientHeight,mobile=w/h<.8;
 const distance=Math.max(1,issue.offsetHeight-innerHeight);
 const dt=previous?Math.min(300,now-previous):0;previous=now;
 if(running){
  progress=clamp(progress+dt/16700);scrollTo(0,progress*distance);
  if(progress===1)running=false;else schedule();
 }else{
  const target=clamp(scrollY/distance);
  progress+=(target-progress)*(1-Math.exp(-dt/115));
  if(reduce.matches||Math.abs(target-progress)<.0002)progress=target;else schedule();
 }
 const t=reduce.matches?(progress<.25?0:progress<.69?.74:1):progress;
 const opening=ease((t-.045)/.13),exit=ease((t-.78)/.09),end=ease((t-.84)/.145);
 type.hidden=t>=.175;
 type.style.opacity=1-ease((t-.095)/.08);
 type.style.transform='translateY(-50%) scale('+(1+opening*opening*4)+')';
 if(t>.13&&hover){hover=false;media()}
 $('#label').style.opacity=1-ease((t-.06)/.1);
 $('#ring').style.opacity=(1-.76*opening)*(1-exit);
 fig.hidden=t<.115||t>=.87;
 if(!fig.hidden){
  const walk=21*clamp((t-.115)/.60);
  const photo=shots[Math.round(walk)];
  const sh=Math.min(h*(mobile?.67:.91),w*(mobile?1.35:1.65));
  const offset=mobile?Math.max(0,16-walk)*sh*.041:0;
  ctx.clearRect(0,0,w,h);
  ctx.globalAlpha=(1-exit)*ease((t-.115)/.055);
  ctx.globalCompositeOperation='source-over';
  if(photo.naturalWidth)ctx.drawImage(photo,w/2-offset-sh*8/9,h*.5-sh/2,sh*16/9,sh);
 }
 choices.style.opacity=end;choices.inert=end<.7;
 choices.style.transform='translate(-50%,-50%) translateY('+(1-end)*22+'px)';
 $('#meter').style.width=progress*100+'%';
 play.textContent=running?'Ⅱ Pause':t>.92?'↺ Replay':reduce.matches?'Next scene ↓':'▶ Play campaign';
 advance.textContent=t>.92?'Scroll to Essentials ↓':t>.65?'Choose collection ↓':'Scroll to enter ↓';
 shop.hidden=t>.92;
}
function jump(n){stop();scrollTo({top:n*(issue.offsetHeight-innerHeight),behavior:reduce.matches?'instant':'smooth'})}
advance.onclick=()=>progress>.92?changePage(1):jump(progress<.65?.74:1);
shop.onclick=()=>jump(1);
function home(atIndex=false){
 grid=false;collection(0,true);body.classList.add('campaign');
 document.title='maadeūs. — Collections';progress=atIndex?1:0;stop();size();
 if(atIndex)scrollTo(0,document.documentElement.scrollHeight);
}
$('#home').onclick=()=>home();
play.onclick=()=>{
 if(reduce.matches){jump(progress>.92?0:progress<.65?.74:1);return}
 if(running){stop();return}
 if(progress>.92){scrollTo(0,0);progress=0}
 previous=0;running=true;schedule();
};
for(const event of ['wheel','touchstart','keydown'])window.addEventListener(event,e=>{
 if(running&& !e.target.closest('#replay'))stop()
},{passive:true});
document.addEventListener('visibilitychange',()=>{previous=0;media()});
new MutationObserver(()=>{if(!active()||dialog.open){hover=false;stop()}media()}).observe(body,{attributeFilter:['class']});
new MutationObserver(()=>{if(dialog.open){hover=false;stop()}media()}).observe(dialog,{attributeFilter:['open']});

// Only turn a page at the boundary. Grid browsing and horizontal orbit drags stay native.
const bottom=()=>Math.max(0,document.documentElement.scrollHeight-innerHeight);
function canChange(dir){
 if(dialog.open||running)return false;
 if(active())return dir>0&&progress>.96&&scrollY>=bottom()-3;
 return dir>0?group<worlds.length-1&&scrollY>=bottom()-3:scrollY<=3;
}
let pageTransition;
function changePage(dir){
 if(dialog.open)return;
 const next=(active()?-1:group)+dir;
 if(next>=worlds.length||next< -1)return;
 pageTransition?.skipTransition();
 const update=()=>{
  $('#wipe').className='';
  if(next===-1){
   home(true);
   paint(performance.now());
   advance.focus({preventScroll:true});
  }else{
   if(active())grid=false;
   // Skip the collection-specific wipe and rotation for vertical navigation.
   collection(next,true);
   if(raf)cancelAnimationFrame(raf);
   frame(performance.now());
   $('#home').focus({preventScroll:true});
  }
 };
 if(reduce.matches){update();return}
 const offset=dir*15;
 if(!document.startViewTransition){
  update();
  const content=next===-1?choices:$('main');
  content.animate([{opacity:.3,translate:'0 '+offset+'px'},{opacity:1,translate:'0 0'}],{duration:300,easing:'ease-out'});
  return;
 }
 document.documentElement.style.setProperty('--page-shift',offset+'px');
 pageTransition=document.startViewTransition(update);
}
let lastWheel=-Infinity,amount=0,consumed=false,direction=0;
window.addEventListener('wheel',e=>{
 if(drag||e.ctrlKey||e.metaKey||dialog.open||Math.abs(e.deltaY)<=Math.abs(e.deltaX))return;
 const dir=Math.sign(e.deltaY),now=performance.now();
 if(now-lastWheel>175||direction!==dir){amount=0;consumed=false}
 lastWheel=now;direction=dir;
 if(consumed){e.preventDefault();return}
 if(!canChange(dir)){amount=0;return}
 e.preventDefault();
 amount+=Math.abs(e.deltaY)*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1);
 if(amount>=38){consumed=true;changePage(dir)}
},{passive:false});
let swipe=null;
window.addEventListener('touchstart',e=>{
 swipe=null;
 if(e.touches.length!==1||dialog.open)return;
 const finger=e.touches[0];
 swipe={x:finger.clientX,y:finger.clientY,up:canChange(-1),down:canChange(1)};
},{passive:true});
window.addEventListener('touchcancel',()=>swipe=null);
window.addEventListener('touchend',e=>{
 const start=swipe;swipe=null;
 if(!start||dialog.open||e.touches.length)return;
 const finger=e.changedTouches[0],dy=start.y-finger.clientY;
 if(Math.abs(dy)<48||Math.abs(dy)<1.35*Math.abs(finger.clientX-start.x))return;
 if(dy>0?start.down:start.up)changePage(Math.sign(dy));
},{passive:true});
window.addEventListener('keydown',e=>{
 if(e.defaultPrevented||dialog.open||e.altKey||e.ctrlKey||e.metaKey||e.target.matches('input,textarea,select'))return;
 const dir=({PageDown:1,ArrowDown:1,PageUp:-1,ArrowUp:-1})[e.key];
 if(dir&&canChange(dir)){e.preventDefault();if(!e.repeat)changePage(dir)}
});

window.addEventListener('scroll',schedule,{passive:true});
window.addEventListener('resize',size);
home();
})();
