import {createOrbit} from './tem5-orbit.js?v=5.0';
/* TEM 5 – Progressive enhancement only. Every project is a native deep link. */
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const launch=$('#openingLaunch'), stage=$('#t3-stage'),core=$('#t3-core'),home=$('#t3-home');
const nav=$('.au-nav'),classic=$('#t3-classic'),flight=$('#startOpening'),dock=flight.parentNode;
const grid=$('#t4-gallery'),cards=all('[data-t4-id]'),filters=all('.t4-filters button'),layouts=all('[data-grid]');
const config=$('.t4-config'),quality=$('#t3-quality'),motion=$('#t4-reduce');
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(hover:hover) and (pointer:fine)');
const still=()=>reduced.matches||document.body.dataset.motion==='reduce';
const clamp=(x,min=0,max=1)=>Math.max(min,Math.min(max,x));
const normal=e=>e.button===0&&!e.altKey&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.defaultPrevented;
let filter='all',layout='grid',selected=null,hovered=null,preview=null,reading=false;
let section='top',measure=[],scrollJob=0,returnY=0;
const reducedRead=()=>{motion.checked=still();motion.disabled=reduced.matches};
reducedRead();
motion.addEventListener('change',()=>{
  const selector=$('#motionSetting');selector.value=motion.checked?'reduce':'system';
  document.body.dataset.motion=motion.checked?'reduce':'full';
  selector.dispatchEvent(new Event('change',{bubbles:true}));
});
document.addEventListener('click',e=>{if(!config.contains(e.target))config.open=false});
config.addEventListener('keydown',e=>{
  if(e.key==='Escape'){config.open=false;config.querySelector('summary').focus({preventScroll:true})}
});
function rebuild(){
  measure=['works','lab','about','contact'].map(id=>[id,$('#'+id).getBoundingClientRect().top+launch.scrollTop]);
  scroll();
}
function reveal(id,instant=false){
  const target=id==='top'?stage:$('#'+id);
  if(!target)return;
  const y=id==='top'?0:launch.scrollTop+target.getBoundingClientRect().top-nav.offsetHeight;
  launch.scrollTo({top:Math.max(0,y),behavior:instant||still()?'instant':'smooth'});
}
function setSection(){
  const y=launch.scrollTop;
  const total=launch.scrollHeight-launch.clientHeight;
  nav.style.setProperty('--progress',clamp(y/Math.max(1,total)).toFixed(5));
  const atEnd=total-y<6;
  const next=atEnd?(location.hash==='#about'?'about':'contact'):measure.filter(([,top])=>y+launch.clientHeight*.36>=top).at(-1)?.[0]||'top';
  if(section===next)return;
  section=next;
  for(const a of all('.au-nav [data-jump]')){
    if(a.dataset.jump===section)a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
}
function swap(on){
  if(on)returnY=launch.scrollTop;
  home.hidden=on;classic.hidden=!on;
  launch.setAttribute('aria-labelledby',on?'classicTitle':'launchTitle');
  (on?dock:$('#t3-flight')).append(flight,$('#launchReadiness'));
  if(!on&&$('[data-panorama-play]').getAttribute('aria-pressed')==='true')$('[data-panorama-play]').click();
  if(on)retire();
  rebuild();launch.scrollTop=on?0:returnY;
  $(on?'#t4-back':'#t3-mode').focus({preventScroll:true});
  resize();
}
$('#t3-flight').append(flight,$('#launchReadiness'));
$('#t3-mode').onclick=()=>swap(true);
$('#t4-back').onclick=()=>swap(false);
for(const a of all('[data-jump]'))a.addEventListener('click',e=>{
  if(!normal(e))return;
  e.preventDefault();
  if(!classic.hidden)swap(false);
  if(a.hasAttribute('data-all')||a.dataset.jump==='works')arrange('all','grid');
  const id=a.dataset.jump;
  history.replaceState({...history.state,tem4:null},'',location.pathname+(id==='top'?'':'#'+id));
  // Do not play fourteen intermediate camera poses on a direct jump.
  const cut=Math.abs(id==='top'?launch.scrollTop:$('#'+id).getBoundingClientRect().top)>stage.clientHeight*1.5;
  reveal(id,cut);scroll();
  if(e.detail===0)requestAnimationFrame(()=>$(id==='top'?'.au-brand':'#'+id).focus({preventScroll:true}));
});
function stop(){
  preview?.stop(true);preview=null;hovered=null;
}
function arrange(value,mode,animate=false){
  stop();
  filter=filters.some(b=>b.dataset.filter===value)?value:'all';
  layout=mode==='index'?'index':'grid';
  grid.dataset.layout=layout;
  const visible=[];
  for(const a of cards){
    a.hidden=filter!=='all'&&a.dataset.sector!==filter;
    if(!a.hidden)visible.push(a);
  }
  // The first three form a triptych. Alternate cinematic pairs and smaller prints below.
  const n=visible.length;
  visible.forEach((a,i)=>{
    const left=n-i;
    let span='';
    if(n===2)span='half';
    else if(n===14)span=({3:'wide',4:'narrow',8:'narrow',9:'wide',10:'half',11:'half',12:'half',13:'half'})[i]||'';
    else if(n%3===2&&left<=2)span='half';
    else if(n>1&&n%3===1&&left<=4)span='half';
    a.dataset.width=span;
    if(animate&&!still())a.animate([{opacity:.5,translate:'0 9px'},{opacity:1,translate:'0 0'}],{duration:250,delay:Math.min(i,4)*24,easing:'ease-out'});
  });
  $('#t4-title sup').textContent=visible.length;
  filters.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===filter)));
  layouts.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.grid===layout)));
  rebuild();
}
function updateWall(category,mode){
  arrange(category,mode,true);
  history.replaceState({...history.state,tem4:{filter,layout}},'',location.pathname+'#works');
  reveal('works',true);
}
filters.forEach(b=>b.onclick=()=>updateWall(b.dataset.filter,layout));
layouts.forEach(b=>b.onclick=()=>updateWall(filter,b.dataset.grid));
// Fetch the observatory's horizon just before the section scrolls into view.
const labObserver=new IntersectionObserver(([entry])=>{
  if(!entry.isIntersecting)return;
  $('.t4-lens').style.setProperty('--backdrop','url("'+new URL('assets/images/aurora-tide.webp',document.baseURI).href+'")');
  labObserver.disconnect();
},{root:launch,rootMargin:'600px'});
labObserver.observe($('#lab'));
const langStore='tem4:translation';
$('.au-tools [data-language-switch]').addEventListener('click',e=>{
  if(!normal(e))return;
  const url=new URL(e.currentTarget.href);
  url.hash=section==='top'?'':section;
  e.currentTarget.href=url.href;
  const center=cards.find(a=>!a.hidden&&a.getBoundingClientRect().bottom>nav.offsetHeight+80);
  try{sessionStorage.setItem(langStore,JSON.stringify({until:Date.now()+15000,target:url.pathname,filter,layout,orbit:section==='top'&&state.p>.86?Math.round(state.orbit):null,id:section==='works'?center?.dataset.t4Id:null}))}catch{}
});
function restore(){
  if(location.search.match(/[?&](view|work|sector)=/))return;
  let saved=history.state?.tem4;
  try{
    const tr=JSON.parse(sessionStorage.getItem(langStore));
    if(tr&&tr.target===location.pathname&&tr.until>Date.now()){
      saved=tr;sessionStorage.removeItem(langStore);history.replaceState({...history.state,tem4:saved},'');
    }
  }catch{}
  arrange(saved?.filter,saved?.layout);
  const anchor=location.hash.slice(1);
  selected=cards.find(a=>a.dataset.t4Id===saved?.id&&!a.hidden);
  if(Number.isInteger(saved?.orbit)&&orbit.slides[saved.orbit]){
    if(distance){
      orbit.seek(saved.orbit,true);
      selected=orbit.slides[saved.orbit].a;
      syncPose();orbit.paint(state);
      selected.focus({preventScroll:true});
    }else{
      selected=cards[saved.orbit];
      selected.scrollIntoView({block:'center',behavior:'instant'});
    }
    return;
  }
  if(selected){
    if(saved.width===innerWidth&&Number.isFinite(saved.y))launch.scrollTop=saved.y;
    else selected.scrollIntoView({block:'center',behavior:'instant'});
    selected.focus({preventScroll:true});
  }else if(['works','about','contact','lab'].includes(anchor))reveal(anchor,true);
}
function share(event){
  const t=event.viewTransition;
  if(!t||!selected||still()||selected.hidden)return;
  if(!event.activation?.entry?.url && event.type==='pageswap')return;
  t.ready.catch(()=>{});
  const img=selected.querySelector('img');
  if(!img)return;
  img.style.viewTransitionName='tem-project-media';
  const end=()=>{img.style.viewTransitionName=''};
  t.finished.then(end,end);
}
addEventListener('pageswap',share);
addEventListener('pagereveal',event=>{restore();share(event)});
grid.addEventListener('click',e=>{
  const a=e.target.closest('[data-t4-id]');
  if(!a||!normal(e))return;
  selected=a;stop();
  history.replaceState({...history.state,tem4:{filter,layout,id:a.dataset.t4Id,y:launch.scrollTop,width:innerWidth}},'');
});
for(const a of cards){
  a.addEventListener('pointerenter',async e=>{
    if(!fine.matches||e.pointerType==='touch'||still()||layout==='index')return;
    stop();hovered=a;
    const study=a.querySelector('[data-study]');
    if(study&&!study.hasAttribute('src')){
      study.onload=()=>study.dataset.loaded='true';
      study.src=study.dataset.study;
    }
    if(!a.dataset.preview||navigator.connection?.saveData)return;
    const allowed=()=>hovered===a&&exhibitionVisible()&&!still()&&desired!=='lite';
    try{
      const {createExhibitionPreview}=await import('./exhibition-motion.js');
      if(!allowed())return;
      preview=createExhibitionPreview({media:a.querySelector('.t4-art'),source:a.dataset.preview,ownerDocument:document,allowed});
      preview.enter('hover');
    }catch{/* Static covers remain available. */}
  });
  a.addEventListener('pointermove',e=>{
    if(hovered!==a||still())return;
    const b=a.getBoundingClientRect(),x=(e.clientX-b.x)/b.width,y=(e.clientY-b.y)/b.height;
    a.style.setProperty('--px',x*100+'%');a.style.setProperty('--py',y*100+'%');
    a.style.setProperty('--ry',(x-.5)*6+'deg');a.style.setProperty('--rx',(.5-y)*6+'deg');
  });
  a.addEventListener('pointerleave',()=>{
    if(hovered===a)stop();
    for(const name of ['--rx','--ry'])a.style.removeProperty(name);
  });
}
for(const button of all('.t4-cta')){
  button.addEventListener('pointermove',e=>{
    if(!fine.matches||still())return;
    const b=button.getBoundingClientRect();
    button.style.setProperty('--ox',(e.clientX-b.x-b.width/2)*.05+'px');
    button.style.setProperty('--oy',(e.clientY-b.y-b.height/2)*.15+'px');
  });
  button.addEventListener('pointerleave',()=>{button.style.removeProperty('--ox');button.style.removeProperty('--oy')});
}

// A single renderer follows the fold. Stop all work after it leaves the viewport.
let distance=0,target={p:0,orbit:0},pulseAt=-Infinity;
const orbit=createOrbit({stage,launch,core,cards,stop,
  open(a,i){
    selected=a;stop();
    history.replaceState({...history.state,tem4:{filter,layout,orbit:i}},'',location.pathname);
  },
  async preview(a,source,art){
    if(!source.dataset.preview||navigator.connection?.saveData||still())return;
    stop();hovered=a;
    const allowed=()=>hovered===a&&exposed()&&state.p>.8&&!still()&&a.hasAttribute('data-front');
    const module=await import('./exhibition-motion.js').catch(()=>null);
    if(!module||!allowed())return;
    const {createExhibitionPreview}=module;
    preview=createExhibitionPreview({media:art,source:source.dataset.preview,ownerDocument:document,allowed});
    preview.enter('hover');
  }
});
const state={orbit:0,active:false,width:0,height:0,mobile:false,p:0,time:0,x:0,y:0,turn:0,hover:0};
let engine,desired='auto',job=0,pending=false,version=0,lost=false,last=0,due=0,pressure=0,ceiling=3;
let turn=0,spin=0,tx=0,ty=0,near=0,drag=null,rotated=false,closed=false,leaving=false;
const exhibitionVisible=()=>!closed&&!reading&&!leaving&&!document.hidden&&!launch.hidden&&!home.hidden&&!nav.hasAttribute('data-open');
const exposed=()=>exhibitionVisible()&&launch.scrollTop<distance+state.height-nav.offsetHeight;
function syncPose(){
  target=orbit.sample(launch.scrollTop);
  state.p=target.p;state.orbit=target.orbit;
}
function lane(on){
  const y=launch.scrollTop,old=distance;
  distance=orbit.resize(state.width,state.height,on);
  // Keep the index stationary when changing quality or rotating a phone.
  if(old!==distance&&y){
    if(y>=old+state.height-nav.offsetHeight)launch.scrollTop=y+distance-old;
    else if(old)launch.scrollTop=y*distance/old;
  }
  syncPose();orbit.paint(state);rebuild();
}
function wake(){
  if(engine&&exposed()&&!job)job=requestAnimationFrame(frame);
}
function frame(now){
  job=0;
  if(!exposed()||!engine)return;
  const delta=last?now-last:17;
  // A cold renderer must draw its first frame even at the 30 Hz tier.
  // Accumulate deadlines instead of rounding every frame to a display tick.
  const period=1000/(state.mobile?30:60);
  if(last&&now+.7<due){wake();return}
  due=last&&Math.abs(now-due)<period?due+period:now+period;
  pressure=delta>45&&delta<250?pressure+1:Math.max(0,pressure-1);
  if(pressure>35&&desired==='auto'){
    pressure=0;ceiling=Math.max(0,ceiling-1);prefer();if(!engine)return;
  }
  last=now;
  const k=1-Math.exp(-Math.min(delta,60)*.009);
  // Release with a short inertial glide and return to the recognisable silhouette.
  if(!drag){
    const dt=Math.min(delta,36)/1000;
    spin+=(-32*turn-8.8*spin)*dt;turn+=spin*dt;
    if(Math.abs(turn)+Math.abs(spin)<.001)spin=turn=0;
  }
  state.x+=(tx-state.x)*k;state.y+=(ty-state.y)*k;state.turn+=(turn-state.turn)*k*1.7;
  state.hover+=(near-state.hover)*k;state.time+=Math.min(delta,52)/1000;
  const chase=1-Math.exp(-Math.min(delta,60)*.024);
  const follow=(current,goal)=>Math.abs(goal-current)<.00025||Math.abs(goal-current)>1.75?goal:current+(goal-current)*chase;
  state.p=follow(state.p,target.p);state.orbit=follow(state.orbit,target.orbit);
  state.px=tx;state.py=ty;state.dt=Math.min(delta,70)/1000;
  state.pulse=Math.min(2,(now-pulseAt)/840);
  orbit.paint(state);
  engine.render(state);stage.__t3Frames=(stage.__t3Frames||0)+1;
  wake();
}
function retire(){
  cancelAnimationFrame(job);job=0;version++;pending=false;last=0;
  engine?.dispose();engine=null;stage.removeAttribute('data-ready');
}
function prefer(){
  if(!state.width||!state.height)return;
  const basic=navigator.connection?.saveData?0:(state.mobile||navigator.hardwareConcurrency<6?1:2);
  const tier=lost||still()?'lite':desired==='auto'?['lite','medium','high'][Math.min(ceiling,basic)]:desired;
  const previous=stage.dataset.quality;stage.dataset.quality=tier;
  if(tier==='lite'){
    if(engine||pending)retire();
    if(distance)lane(false);
    return;
  }
  if(!distance)lane(true);
  if(engine&&previous!==tier){engine.setTier(tier);engine.resize(state)}
  if(!exposed())return;
  if(engine){wake();return}
  if(pending)return;
  pending=true;
  const id=++version,fail=err=>{
    if(id!==version)return;
    if(err)console.warn('TEM: static presentation',err);
    lost=true;retire();stage.dataset.quality='lite';lane(false);
  };
  import('./tem5-space.js?v=5.0').then(({createSpace})=>{
    if(id!==version)return;
    pending=false;
    if(!exposed())return;
    engine=createSpace(stage,stage.dataset.quality,cards.map(a=>a.dataset.t4Id),fail);
    engine.resize(state);syncPose();wake();
  }).catch(fail);
}
function scroll(){
  if(scrollJob)return;
  scrollJob=requestAnimationFrame(()=>{
    scrollJob=0;
    if(home.hidden||launch.hidden)return;
    setSection();
    target=orbit.sample(launch.scrollTop);
    stage.parentElement.toggleAttribute('data-below',launch.scrollTop>distance+state.height*.58);
    if(!last)syncPose();
    if(!exposed()){
      if(hovered?.classList.contains('t5-slide'))stop();
      if(job)cancelAnimationFrame(job);job=0;last=0;
    }else if(engine)wake();
    else if(!pending&&stage.dataset.quality!=='lite')prefer();
  });
}
function resize(){
  if(launch.hidden||home.hidden)return;
  state.width=stage.clientWidth;state.height=stage.clientHeight;state.mobile=state.width<=760;
  if(distance)lane(true);
  engine?.resize(state);rebuild();
  if(engine)prefer();
}
function resume(){
  if(!exhibitionVisible()){stop();cancelAnimationFrame(job);job=0;last=0;state.active=false;return}
  resize();prefer();
}
core.addEventListener('pointerenter',()=>near=1);
core.addEventListener('pointerleave',()=>{if(!drag)near=0});
core.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;
  rotated=false;spin=0;drag={x:e.clientX,turn,id:e.pointerId,at:e.timeStamp};core.setPointerCapture(e.pointerId);
});
stage.addEventListener('pointermove',e=>{
  if(drag&&drag.id===e.pointerId){
    const dx=e.clientX-drag.x;
    if(Math.abs(dx)>5)rotated=true;
    if(rotated){
      const next=drag.turn+dx*.013;
      spin=clamp(1000*(next-turn)/Math.max(8,e.timeStamp-drag.at),-4,4);
      turn=next;drag.at=e.timeStamp;
    }
  }
  state.active=true;
  tx=clamp(e.clientX/state.width*2-1,-1,1);ty=clamp(e.clientY/state.height*2-1,-1,1);
  const slide=e.target.closest('.t5-slide[data-front]');
  if(slide){
    slide.style.setProperty('--px',clamp(50+tx*82,0,100)+'%');
    slide.style.setProperty('--py',clamp(50+ty*85,0,100)+'%');
  }
},{passive:true});
core.addEventListener('lostpointercapture',()=>{drag=null;near=0});
function enter(){
  if(!distance){$('[data-all]').click();return}
  pulseAt=performance.now();spin=turn=0;
  orbit.seek(0);
}
$('#t5-resume').onclick=()=>{
  history.replaceState({...history.state,tem4:{filter,layout}},'',location.pathname);
  orbit.seek(cards.findIndex(a=>!a.hidden),true);
  syncPose();orbit.paint(state);wake();
  orbit.slides[Math.round(state.orbit)].a.focus({preventScroll:true});
};
core.addEventListener('click',e=>{if(!rotated||!e.detail)enter(e);rotated=false});
$('#t5-dive').addEventListener('click',enter);
stage.addEventListener('pointerleave',()=>{tx=ty=0;state.active=false});
stage.addEventListener('pointerdown',e=>{
  if(e.isPrimary&&e.button===0&&!e.target.closest('a,button:not(#t3-core)'))pulseAt=performance.now();
});
for(const type of ['pointerup','pointercancel'])stage.addEventListener(type,e=>{if(e.pointerType==='touch')state.active=false});
quality.onchange=()=>{
  lost=false;pressure=0;ceiling=3;desired=quality.value;
  try{localStorage.setItem('tem4:quality',desired)}catch{}
  prefer();
};
try{quality.value=localStorage.getItem('tem4:quality')||'auto';desired=quality.value||'auto';quality.value=desired}catch{}
launch.addEventListener('scroll',scroll,{passive:true});
const dimensions=new ResizeObserver(resize);
dimensions.observe(stage);dimensions.observe(home);
const resetMotion=()=>{reducedRead();stop();scroll();prefer()};
reduced.addEventListener('change',resetMotion);
new MutationObserver(resetMotion).observe(document.body,{attributes:true,attributeFilter:['data-motion']});
new MutationObserver(resume).observe(launch,{attributes:true,attributeFilter:['hidden']});
new MutationObserver(()=>{
  const open=nav.hasAttribute('data-open');
  home.inert=classic.inert=$('.au-end').inert=open;resume();
}).observe(nav,{attributes:true,attributeFilter:['data-open']});
document.addEventListener('visibilitychange',resume);
addEventListener('tem3:exhibit',e=>{reading=e.detail.open;resume()});
for(const event of ['tem:opening-start','tem:opening-skip','tem:direct-entry'])addEventListener(event,()=>{leaving=true;retire();stop()});
addEventListener('pagehide',()=>{closed=true;stop();retire()});
addEventListener('pageshow',e=>{if(e.persisted){closed=false;resume();restore()}});
addEventListener('hashchange',restore);
resize();
if(!/[?&](view|work|sector)=/.test(location.search)){
  if(!still()&&desired!=='lite'&&!(desired==='auto'&&navigator.connection?.saveData))lane(true);
  restore();
  requestAnimationFrame(prefer);
}
