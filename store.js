const $=s=>document.querySelector(s);
const titles=worlds.map(w=>w.name);
const collections=[[0,1,2,5,4,3,6,7],[8,9,10,13,11,12,14,15],[16,17,18,19,20,21,22,23],[]];
const colors=['#bbccd9','#eee9de','#b69973'];
const reduce=matchMedia('(prefers-reduced-motion:reduce)');
const stage=$('#stage'),dialog=$('dialog'),panel=$('#panel');
const drawOrbit=renderer($('#stage canvas'));
let group=0,active=3,grid=false,focused=null,size=null;
let angle=3,goal=3,raf=0,last=0,drag=null,linesKey='',auto=0,swiped=false;
const ids=()=>collections[group];
const wrap=(i,n)=>(i%n+n)%n;
// One phase unit is the angular distance between neighbouring pieces.
function pose(i,phase,w,h){
 const narrow=w<680;
 const a=(i-phase)*Math.PI/4;
 const depth=Math.cos(a),side=Math.sin(a);
 const rx=w*(narrow?.365:.358),ry=h*(narrow?.294:.292);
 const slant=-.048*h/rx;
 const span=Math.min(h*.45,w*(narrow?.43:.251))*(.595+.157*depth+.248*Math.pow(Math.max(depth,0),6));
 const x=w/2+rx*side, cy=h*.45+ry*depth+rx*side*slant;
 return {x,y:cy-span*.543,cy,span,rx,ry,slant,forward:depth*.68,
  yaw:-side*(.65+.16*depth),opacity:.9+.1*depth,lean:side*.034};
}
function frame(t){
 raf=0;
 if(grid||group===3)return;
 const dt=Math.min(48,t-last||16);last=t;
 const delta=goal-angle;
 angle=reduce.matches||Math.abs(delta)<.001?goal:angle+delta*(1-Math.exp(-dt/(drag?47:138)));
 const w=stage.clientWidth,h=stage.clientHeight;
 if(!w||!h)return;
 const poses=ids().map((id,i)=>{
   const p=pose(i,angle,w,h);
   const b=$('#targets').children[i];
   const width=Math.max(38,p.span*Math.cos(p.yaw)*.94);
   b.style.cssText='left:'+p.x+'px;top:'+p.cy+'px;width:'+width+'px;height:'+p.span+'px;z-index:'+Math.round(10+10*p.forward);
   return {...p,id};
 });
 const key=[group,w,h].join('/');
 if(key!==linesKey){
   const {rx,ry,slant}=poses[0];
   orbitLines(w,h,rx,ry,slant);
   linesKey=key;
 }
 drawOrbit(poses);
 if(angle!==goal)animate();
}
function animate(){if(!raf)raf=requestAnimationFrame(frame)}
function caption(){
 $('#caption h2').textContent=products[ids()[active]][1];
 $('#number').textContent='0'+(active+1)+'  /  08';
 [...$('#targets').children].forEach((b,k)=>b.setAttribute('aria-pressed',k===active));
}
function pick(i){
 if(group===3)return;
 active=wrap(i,8);
 goal=Math.round(goal)+wrap(active-Math.round(goal)+4,8)-4;
 caption();animate();
}
function autoplay(on){
 clearInterval(auto);auto=0;
 if(on){
   pick(active+1);
   auto=setInterval(()=>{if(!document.hidden&&!dialog.open)pick(active+1)},3200);
 }
 const b=$('#spin');
 b.setAttribute('aria-pressed',!!auto);
 b.title=(auto?'Pause':'Start')+' automatic rotation';
 b.setAttribute('aria-label',b.title);
}
$('#spin').onclick=()=>autoplay(!auto);
function collection(i,initial=false){
 document.body.classList.remove("campaign","darkCover");
 const next=wrap(i,4);
 if(!initial&&group!==next)transition(next);
 autoplay(false);drag=null;
 group=next;atmosphere();
 $('#teaser').hidden=group!==3;
 $('#targets').innerHTML=ids().map((id,k)=>`<button aria-label="${products[id][1]}" data-index="${k}"></button>`).join('');
 [...$('#targets').children].forEach((b,k)=>{
   b.onclick=e=>{
     if(swiped&&e.detail)return;
     autoplay(false);
     if(k===active)detail(ids()[k]);else pick(k);
   };
 });
 mode(grid&&group!==3);
 if(group!==3){
   angle=reduce.matches||initial?3:2.3;goal=3;
   pick(3);renderGrid();
   Promise.all(ids().map(id=>ready[id])).then(()=>{if(group===next){renderGrid();animate()}});
 }
 window.scrollTo(0,0);
}
function renderGrid(){
 $('#grid').innerHTML=ids().map(id=>`<button class="card" data-id="${id}"><img alt="" src="${garments[id]?.thumb||photos[id]}">${products[id][1]}</button>`).join('');
}
function mode(isGrid){
 autoplay(false);
 grid=isGrid;
 $('#grid').hidden=!grid;$('#showroom').hidden=grid||group===3;
 $('.switch').hidden=group===3;
 $('#orbitBtn').setAttribute('aria-pressed',!grid);$('#gridBtn').setAttribute('aria-pressed',grid);
 $('#hint').textContent=grid?'8 pieces':'Drag to rotate';
 $('#hint').hidden=group>1;
 document.body.classList.toggle('catalog',grid);
 if(!grid)animate();
}
$('#orbitBtn').onclick=()=>mode(false);$('#gridBtn').onclick=()=>mode(true);
$('#home').onclick=$('#return').onclick=()=>{grid=false;collection(0)};
$('#worlds').onclick=e=>{
 const btn=e.target.closest('[data-world-index]');
 if(btn)collection(+btn.dataset.worldIndex);
};
for(const [cls,dir] of [['.prev',-1],['.next',1]]){
 $('#heading '+cls).onclick=()=>collection(group+dir);
 $('#caption '+cls).onclick=()=>{autoplay(false);pick(active+dir)};
}
$('#inspect').onclick=()=>detail(ids()[active]);
stage.onpointerdown=e=>{
 if(e.target.closest('#spin')||e.button!==0)return;
 swiped=false;autoplay(false);
 drag={x:e.clientX,start:angle,id:e.pointerId};
};
stage.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const dx=e.clientX-drag.x;
 if(Math.abs(dx)>7&&!swiped){swiped=true;stage.setPointerCapture(e.pointerId)}
 if(!swiped)return;
 goal=drag.start-dx/Math.min(240,stage.clientWidth*.24);
 const k=wrap(Math.round(goal),8);
 if(active!==k){active=k;caption()}
 animate();
};
function release(e){
 if(!drag||drag.id!==e.pointerId)return;
 drag=null;
 if(swiped)pick(Math.round(goal));
}
window.addEventListener('pointerup',release);
window.addEventListener('pointercancel',release);
document.addEventListener('keydown',e=>{
 if(!dialog.open&&document.body.classList.contains('campaign'))return;
 if(e.target.matches('input')||!['ArrowLeft','ArrowRight'].includes(e.key))return;
 const dir=e.key==='ArrowLeft'?-1:1;
 if(dialog.open){if(focused!==null)step(dir)}
 else if(grid||group===3||e.target.closest('#heading,#worlds'))collection(group+dir);
 else{autoplay(false);pick(active+dir)}
});
function show(title,body,piece=false){
 autoplay(false);
 dialog.classList.toggle('detail',piece);
 if(!piece)focused=null;
 $('.bar').innerHTML=`<span id="dialogTitle">${title}</span>${piece?'<button aria-label="Previous piece" id="back">←</button><button aria-label="Next piece" id="ahead">→</button>':''}<button aria-label="Close" id="close">×</button>`;
 $('#close').onclick=()=>dialog.close();
 panel.innerHTML=body;
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;
 $('#close').focus({preventScroll:true});
}
dialog.onclick=e=>{
 if(e.target!==dialog)return;
 const r=dialog.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
};
dialog.onclose=()=>{focused=null};
$('#menu').onclick=()=>{
 show(worlds[group].nav,titles.map((title,i)=>`<button class="row worldLink" data-dest="${i}"><small>0${i+1}</small><span>${title}</span>${i===3?'<small class="meta">Soon</small>':''} ↗</button>`).join(''));
 [...panel.querySelectorAll('button')].forEach((b,i)=>b.onclick=()=>{collection(i);dialog.close()});
};
$('#search').onclick=()=>{
 show('Search','<input aria-label="Find a piece" type="search" placeholder="Search pieces or collections"><div id="results"></div>');
 const field=$('input');field.focus();
 field.oninput=()=>$('#results').innerHTML=products.map(([,name],id)=>
 (name+' '+titles[id>>3]).toLowerCase().includes(field.value.toLowerCase().trim())?`<button class="row" data-id="${id}"><img alt="" src="${garments[id]?.thumb||photos[id]}"><span>${name}</span>↗</button>`:'').join('')||'<p>No matching pieces.</p>';
 field.oninput();
};
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-id]');
 if(b)detail(Number(b.dataset.id));
});
let bag=[];
try{bag=JSON.parse(localStorage.getItem('maadeusRail')||'[]').filter(([id,s])=>products[id]&&['S','M','L','XL'].includes(s))}catch{}
function persist(){
 $('#count').textContent='('+bag.length+')';
 try{localStorage.setItem('maadeusRail',JSON.stringify(bag))}catch{}
}
persist();
function openBag(){
 show('Shopping bag · '+bag.length,bag.length?bag.map(([id,s],k)=>`<div class="row"><img src="${garments[id]?.thumb||photos[id]}" alt=""><span>${products[id][1]}<br><small class="meta">Size ${s}</small></span><button class="meta" data-remove="${k}">Remove</button></div>`).join('')+'<p>Preview only. Pricing and checkout are unavailable.</p>':'<h3>Your bag is empty.</h3><button class="line" id="browse">Browse the wardrobe ↗</button>');
 if(!bag.length)$('#browse').onclick=()=>{if(document.body.classList.contains('campaign'))collection(1);else if(group===3)collection(0);mode(false);dialog.close()};
 panel.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{bag.splice(+b.dataset.remove,1);persist();openBag()});
}
$('#bag').onclick=openBag;
const model=document.createElement('canvas'),drawModel=renderer(model);
let rotation=0,turnTo=0,turnFrame=0;
function turn(){
 turnFrame=0;
 if(focused===null)return;
 rotation=reduce.matches?turnTo:rotation+(turnTo-rotation)*.22;
 const w=model.clientWidth,h=model.clientHeight;
 drawModel([{id:focused,x:w/2,y:h*.043,span:Math.min(w*.93,h*.78),yaw:rotation,forward:0,opacity:1,lean:0}]);
 if(Math.abs(turnTo-rotation)>.001)turnFrame=requestAnimationFrame(turn);
}
function spin(yaw){
 turnTo=Math.max(-1.29,Math.min(1.29,yaw));
 if(!turnFrame)turnFrame=requestAnimationFrame(turn);
}
function step(dir){
 const list=collections[focused>>3];
 detail(list[wrap(list.indexOf(focused)+dir,8)]);
}
function detail(id){
 focused=id;size=null;
 const variants=[[2,4,7],[16,17,18],[20,21,22],[14,15],[19,23]].find(a=>a.includes(id));
 const swatches=variants?variants.map((v,j)=>`<button data-id="${v}" aria-label="${products[v][1]}" title="${products[v][1]}" aria-pressed="${id===v}" style="--tone:${({2:'#242222',4:'#b59d7d',7:'#671922',14:'#201d1b',15:'#efebe5',19:'#b78960',23:'#999999'})[v]||colors[j]}"></button>`).join(''):'';
 show(titles[id>>3],`<div class="piece"><div><div class="zoom" role="slider" tabindex="0" aria-label="Turn garment" aria-valuemin="-74" aria-valuemax="74" aria-valuenow="0"></div><div class="note">↔　Drag to turn</div></div>
 <div><h3>${products[id][1]}</h3>
 <div class="tags">${swatches}</div>
 <span class="meta">Select size</span>
 <div class="sizes">${['S','M','L','XL'].map(s=>'<button aria-pressed="false">'+s+'</button>').join('')}</div>
 <button class="add">Add to bag　＋</button><p id="status" role="status"></p></div></div>`,true);
 $('#back').onclick=()=>step(-1);$('#ahead').onclick=()=>step(1);
 const zone=$('.zoom');zone.append(model);
 rotation=.76;spin(0);ready[id].then(()=>{if(focused===id)spin(0)});
 let start;
 function rotateTo(a){spin(a);zone.setAttribute('aria-valuenow',Math.round(turnTo*180/Math.PI))}
 zone.onpointerdown=e=>{zone.setPointerCapture(e.pointerId);start=e.clientX-rotation*125};
 zone.onpointermove=e=>{if(zone.hasPointerCapture(e.pointerId))rotateTo((e.clientX-start)/125)};
 zone.ondblclick=()=>rotateTo(0);
 zone.onkeydown=e=>{if(e.key.startsWith('Arrow')){e.preventDefault();e.stopPropagation();rotateTo(turnTo+(e.key==='ArrowRight'?.22:-.22))}};
 const sizes=panel.querySelectorAll('.sizes button');
 sizes.forEach(b=>b.onclick=()=>{
  size=b.textContent;sizes.forEach(x=>x.setAttribute('aria-pressed',x===b));$('#status').textContent='';
 });
 $('.add').onclick=()=>{
  if(!size){$('#status').textContent='Choose a size first.';return}
  bag.push([id,size]);persist();openBag();
 };
}
new ResizeObserver(()=>{animate();if(focused!==null)spin(turnTo)}).observe(document.body);
window.addEventListener('resize',()=>{animate();if(focused!==null)spin(turnTo)});
collection(0,true);
