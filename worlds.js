// Collection art direction and navigation.
const worlds = [
 {key:'essentials',name:'essentials.',nav:'Collections',mark:'01',edition:'Collection 01',cursor:'<path d="M16 1v11m0 8v11M1 16h11m8 0h11"/><circle cx="16" cy="16" r="2"/>'},
 {key:'cosm',name:'COSM.',nav:'Star map',mark:'02',edition:'02  /  Wonder and infinity',cursor:'<ellipse cx="16" cy="16" rx="15" ry="7" transform="rotate(-38 16 16)"/><circle fill="#ffe6ac" cx="16" cy="16" r="3"/>'},
 {key:'patagonia',name:'patagonia.',nav:'Route map',mark:'03',edition:'03  /  Southern Andes',cursor:'<circle cx="16" cy="16" r="13"/><path fill="#d55b26" d="M22 5l-3 13-9 9 3-13Z"/>'},
 {key:'phantasm',name:'phantasm.',nav:'Chapters',mark:'04',edition:'Collection 04',cursor:'<path fill="#ffebc4" d="M16 0Q17 15 31 16Q17 17 16 32Q15 17 1 16Q15 15 16 0Z"/>'}
];
const film=document.querySelector('video');
const weather=document.querySelector('#weather');
let userPaused=false;
function playFilm(){
 if(group===2 && !userPaused && !reduce.matches && !document.hidden)film.play().catch(()=>{});
 else film.pause();
}
weather.onclick=()=>{
 if(film.paused){userPaused=false;film.play().catch(()=>{weather.textContent='Film unavailable'})}
 else{userPaused=true;film.pause()}
};
film.onplay=film.onpause=()=>weather.textContent=film.paused?'Play film':'Pause film';
document.addEventListener('visibilitychange',playFilm);
function atmosphere(){
 const w=worlds[group];
 const body=document.body;
 body.dataset.world=w.key;
 $('h1').textContent=w.name;
 $('#edition').textContent=w.edition;
 $('#menu span').textContent=w.nav;
 $('#menu').setAttribute('aria-label',w.nav+' — browse collections');
 $('#home').setAttribute('aria-label','Maadeus home');
 document.title='maadeūs. — '+w.name;
 const cursor='<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" fill="none" stroke="'+(group===0?'#762b21':'#ffebc4')+'" stroke-width="1.35">'+w.cursor+'</svg>';
 body.style.setProperty('--pointer','url("data:image/svg+xml,'+encodeURIComponent(cursor)+'") 16 16, auto');
 $('#worlds').innerHTML=worlds.map((entry,k)=>`<button aria-label="${entry.name}" aria-current="${k===group}" title="${entry.name}" data-issue="${k+1}" data-world-index="${k}"><i></i><span>${group===3?['I','II','III','IV'][k]:entry.name}</span></button>`).join('');
 const sky=$('#sky');
 sky.innerHTML='';
 if(group===1||group===3){
   // A fixed seed keeps each star in its own place between visits.
   let seed=17;
   const rand=()=> (seed=seed*16807%2147483647)/2147483647;
   sky.innerHTML=Array.from({length:group===1?135:20},(_,k)=>`<b style="left:${rand()*100}%;top:${rand()*100}%;animation-delay:-${rand()*8}s;--s:${k%17?1+rand()*1.5:7+rand()*5}px">${k%17?'':'✦'}</b>`).join('');
 }
 weather.hidden=group!==2;
 playFilm();
}
function transition(index){
 const wipe=$('#wipe');
 if(reduce.matches)return;
 const names=['paper','iris','summit','shutter'];
 wipe.className='';
 void wipe.offsetWidth;
 wipe.className=names[index];
}
function orbitLines(w,h,rx,ry,slant){
 const svg=$('#paths');
 svg.setAttribute('viewBox','0 0 '+w+' '+h);
 const line=(x,y,s,cls)=>`<ellipse class="${cls}" rx="${x}" ry="${y}" transform="matrix(1 ${s} 0 1 ${w/2} ${h*.45})"/>`;
 let art=line(rx,ry,slant,'mainpath')+line(rx*1.045,ry*1.09,slant,'ticks');
 if(group===1)art+=line(rx*1.085,ry*.83,-slant*.78,'ghost');
 if(group===2)for(let i=1;i<=3;i++)art+=line(rx*(1-i*.043),ry*(1-i*.041),slant+i*.015,'ghost');
 for(let n=0;n<8;n++){
   const a=(n+.5)*Math.PI/4, dx=rx*Math.sin(a);
   const x=w/2+dx, y=h*.45+ry*Math.cos(a)+dx*slant;
   art+=n%2?`<circle cx="${x}" cy="${y}" r="2.2"/>`:`<path transform="translate(${x} ${y})" d="M0 -8 Q.7 -.7 7 0 Q.7 .7 0 8 Q-.7 .7 -7 0 Q-.7 -.7 0 -8Z"/>`;
 }
 svg.innerHTML=art;
}
