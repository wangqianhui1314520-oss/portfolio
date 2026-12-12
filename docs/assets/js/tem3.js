/* Native scroll always owns position. The 3D scene is a progressive enhancement. */
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const launch=$('#openingLaunch'),stage=$('#t3-stage'),track=$('#t3-track'),home=$('#t3-home');
const english=document.documentElement.lang==='en',lang=(zh,en)=>english?en:zh;
const intro=$('.t3-intro'),lab=$('.t3-lab'),orbit=$('.t3-orbit'),core=$('#t3-core');
const nav=$('#t3-mode'),classic=$('#t3-classic'),flight=$('#startOpening'),dock=flight.parentNode;
const cards=all('[data-t3-item]'),menu=all('.t3-categories button'),quality=$('#t3-quality');
const seek=$('.t3-seek input'), arrows=all('[data-t3-step]'),posters=all('.t3-poster');
const reduced=matchMedia('(prefers-reduced-motion: reduce)'), portrait=matchMedia('(max-width:740px),(max-aspect-ratio:4/5)');
const still=()=>reduced.matches||document.body.dataset.motion==='reduce';
const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n));
const ease=(n,a,b)=>{const x=clamp((n-a)/(b-a));return x*x*(3-2*x)};
const mix=(a,b,k)=>a+(b-a)*k;
const titles=[lang('星核','Core'),...cards.map(el=>el.querySelector('strong').textContent),lang('实验室','Lab')];
const tones=['#ffcc97','#ffbd81','#85edcb','#9dbbff','#ff98ae'];
const memory='tem3:quality';
const state={p:0,time:0,x:0,y:0,hover:0,width:0,height:0,mobile:false};
let tx=0,ty=0,near=0,pulse=0,position=0,step=1,scene=-1,last=0,raf=0,preview;
let drag=null,suppress=false,seeking=false,pending=null,pause=false,leaving=false,closed=false;
let fx=null,revision=0,loads=0,requesting=false,previous=0,slow=0,samples=0;
let tier='lite',lost=false,desired='auto',unblock=0;
// The sticky header hides the final sliver of the stage at the bottom.
const exposed=()=>!closed&&!document.hidden&&!leaving&&!launch.hidden&&!home.hidden&&!pause&&launch.scrollTop<track.offsetHeight-Math.min(72,state.height*.12);
function wake(){if(!raf&&exposed())raf=requestAnimationFrame(frame)}
function reloadLayout(){
  if(launch.hidden||home.hidden)return;
  state.width=stage.clientWidth;state.height=stage.clientHeight;
  state.mobile=portrait.matches&&!(state.height<=550&&state.width>state.height);
  step=Math.max(1,(track.offsetHeight-state.height)/4);
  position=clamp(launch.scrollTop/step,0,4);
  state.p=position;fx?.resize(state);paint();wake();
}
function goto(index,immediate=false){
  const dest=clamp(index,0,4);
  pending=dest;
  clearTimeout(unblock);unblock=setTimeout(()=>pending=null,950);
  launch.scrollTo({top:dest*step,behavior:immediate||still()?'instant':'smooth'});
}
function advance(dir){
  const n=pending??position;
  const next=dir>0?Math.floor(n+.05)+1:Math.ceil(n-.05)-1;
  if(next>4){launch.scrollTo({top:step*4+state.height*.89,behavior:still()?'instant':'smooth'});return}
  goto(next);
}
function scroll(){
  position=clamp(launch.scrollTop/step,0,4);
  if(pending!==null&&Math.abs(position-pending)<.005)pending=null;
  if(!exposed()){preview?.stop(true);return}
  wake();
}
function select(n){
  scene=n;stage.dataset.scene=n;
  stage.style.setProperty('--key',tones[n]);
  stage.style.setProperty('--iris',['88,141,224','183,106,63','45,172,157','77,106,223','214,36,88'][n]);
  $('.t3-position b').textContent='0'+n;$('.t3-position span').textContent=titles[n];
  seek.setAttribute('aria-valuetext',titles[n]);arrows[0].disabled=n===0;
  arrows[1].setAttribute('aria-label',n===4?lang('创作者','Creator'):lang('下一幕','Next scene'));
  menu.forEach((el,i)=>el.setAttribute('aria-pressed',String(n===i+1)));
  cards.forEach((el,i)=>{el.setAttribute('aria-current',String(n===i+1));el.tabIndex=i===n-1?0:-1});
  if(n!==1)preview?.stop(true);
  if(n!==0)near=0;
}
function panel(node,amount,shift){
  node.style.opacity=amount;node.inert=amount<.48;
  if(node!==orbit)node.style.transform='translate3d('+shift+'px,-50%,0)';
}
function paint(){
  const {p,width:w,height:h,mobile:small,x,y}=state;
  const join=ease(p,.025,.98),end=ease(p,3.14,4),open=join*(1-end);
  const n=Math.round(p);
  if(n!==scene)select(n);
  const current=still()?n:p;
  stage.style.setProperty('--gate',still()?0:Math.sin(Math.PI*join));
  const entrance=1-ease(current,.02,.48),exit=ease(current,3.51,3.98);
  const show=ease(current,.48,.97)*(1-ease(current,3.04,3.63));
  panel(intro,entrance,-w*.12*(1-entrance));panel(lab,exit,w*.10*(1-exit));panel(orbit,show,0);
  core.inert=entrance<.75;
  if(!seeking)seek.value=Math.round(p*100);
  seek.style.setProperty('--pct',p*25+'%');
  for(let i=0;i<3;i++){
    const a=posters[i],op=[1-ease(p,.1,.85),open,end][i];
    const id=a.dataset.poster;
    if(op>0&&a.dataset.src&&!a.hasAttribute('src'))a.src=a.dataset.src;
    a.style.opacity=fx?.has(id)?0:op;
    a.style.transform='translate(-50%,-50%) perspective(1100px) rotateY('+(i===0?x*12+join*178:i===2?x*10:0)+'deg) scale('+(i===0?1+join*.55:1)+')';
    if(i===1)a.style.left=small?'50%':'55%';
  }
  const deckProgress=clamp(current,1,3);
  cards.forEach((el,i)=>{
    const d=i+1-deckProgress,dist=Math.abs(d),angle=clamp(d,-1.85,1.85)*1.18+(1-join)*1.5-end*1.43;
    const strength=(1-ease(dist,1.12,1.88))*(1-.53*clamp(dist));
    const dx=Math.sin(angle)*w*(small?.615:.406);
    const dy=h*(d*.099+(1-show)*.33*(1-2*end));
    const z=w*((Math.cos(angle)-1)*.37-(1-show)*.38);
    const facing=1-ease(dist,.18,.75);
    el.style.opacity=strength;
    el.style.setProperty('--front',facing);
    el.style.zIndex=String(10-Math.round(dist*3));
    el.style.pointerEvents=show>.5&&strength>.14?'auto':'none';
    el.style.transform='translate(-50%,-50%) translate3d('+dx+'px,'+dy+'px,'+z+'px) rotateY('+(-Math.sin(angle)*54+x*5+2)+'deg) rotateX('+(-y*4)+'deg) rotateZ('+(-Math.sin(angle)*5-1)+'deg)';
  });
}
function frame(t){
  raf=0;if(!exposed())return;
  const elapsed=t-last;last=t;
  const dt=clamp(elapsed||16,5,48);
  const smooth=(a,b,r)=>still()||Math.abs(b-a)<.0005?b:mix(a,b,1-Math.exp(-dt/r));
  const before=state.p,dx=state.x,dy=state.y;
  state.p=smooth(state.p,position,drag||seeking?12:42);
  state.x=smooth(dx,tx,115);state.y=smooth(dy,ty,115);
  state.hover=smooth(state.hover,Math.max(pulse,near),130);pulse=Math.max(0,pulse-dt*.002);
  state.time+=dt*.001;
  if(before!==state.p||dx!==state.x||dy!==state.y||revision!==loads){paint();revision=loads}
  const moving=state.p!==position||state.x!==tx||state.y!==ty||pulse>0||state.hover!==near;
  if(fx){
    const period=1000/(tier==='medium'?30:60);
    if(moving||t-previous>=period-.25){
      previous=moving||t-previous>2*period?t:previous+period;
      fx.render(state);stage.__t3Frames=(stage.__t3Frames||0)+1;
    }
    // Count real frame pressure only while scrolling or animating; skip background gaps.
    if(desired==='auto'&&elapsed>0&&elapsed<180&&++samples){
      if(elapsed>41)slow++;
      if(samples===115){
        if(slow>45){setTier(tier==='ultra'?'high':tier==='high'?'medium':'lite');}
        slow=samples=0;
      }
    }
  }
  if(moving||fx)wake();
}
function retire(){
  requesting=false;loads++;fx?.dispose();fx=null;paint();
}
function setTier(value){
  if(lost||still())value='lite';
  if(tier===value&&(fx||requesting))return;
  tier=value;stage.dataset.quality=tier;
  if(value==='lite'){
    retire();stage.dataset.calls='0';stage.dataset.triangles='0';stage.dataset.meshes='0';stage.dataset.textures='0';return;
  }
  if(!exposed())return;
  if(fx){fx.setTier(value);fx.resize(state);wake();return}
  if(requesting)return;
  requesting=true;const id=++loads;
  import('./tem3-space.js?v=3.0.1').then(({createSpace})=>{
    if(id!==loads||!exposed()){requesting=false;return}
    fx=createSpace(stage,tier,()=>{
      if(!fx)return;
      paint();wake();
    },()=>{lost=true;setTier('lite')});
    requesting=false;fx.resize(state);wake();
  }).catch(()=>{lost=true;setTier('lite')});
}
function prefer(){
  const automatic=navigator.connection?.saveData?'lite':state.mobile||navigator.hardwareConcurrency<6?'medium':'high';
  setTier(desired==='auto'?automatic:desired);
}
function suspend(){
  if(!exposed()){cancelAnimationFrame(raf);raf=0;preview?.stop(true);return}
  last=0;reloadLayout();prefer();
}
function swap(isOld){
  home.hidden=isOld;classic.hidden=!isOld;
  nav.textContent=isOld?lang('星核','Core'):lang('全景','Panoramas');
  launch.setAttribute('aria-labelledby',isOld?'classicTitle':'launchTitle');
  (isOld?dock:$('#t3-flight')).append(flight,$('#launchReadiness'));
  if(!isOld&&$('[data-panorama-play]').getAttribute('aria-pressed')==='true')$('[data-panorama-play]').click();
  if(isOld)retire();
  launch.scrollTop=0;suspend();
}
nav.addEventListener('click',()=>swap(classic.hidden));
launch.addEventListener('scroll',scroll,{passive:true});
launch.addEventListener('wheel',()=>pending=null,{passive:true});
launch.addEventListener('touchmove',()=>{if(!suppress)pending=null},{passive:true});
core.addEventListener('pointerenter',()=>{if(scene===0)near=1;wake()});
core.addEventListener('pointerleave',()=>{near=0;wake()});
function activate(){pulse=1;wake();goto(1)}
core.addEventListener('click',activate);$('[data-t3-enter]').addEventListener('click',activate);
arrows.forEach(el=>el.onclick=()=>advance(Number(el.dataset.t3Step)));
all('[data-t3-go]').forEach(el=>el.onclick=()=>goto(+el.dataset.t3Go));
seek.addEventListener('input',()=>{seeking=true;goto(+seek.value/100,true)});
seek.addEventListener('change',()=>{seeking=false;goto(+seek.value/100,true)});
launch.addEventListener('keydown',e=>{
  if(!exposed()||e.metaKey||e.altKey||e.ctrlKey||e.target.closest('select,dialog,.au-nav')||e.defaultPrevented)return;
  const dir=({ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1})[e.key];
  if(!dir||launch.scrollTop>step*4+3)return;
  e.preventDefault();advance(dir);
});
stage.addEventListener('pointerdown',e=>{
  suppress=false;
  if(e.button||e.target.closest('input,select,.t3-rail,.t3-categories'))return;
  drag={x:e.clientX,y:e.clientY,start:pending??position,id:e.pointerId};
});
stage.addEventListener('dragstart',e=>{if(e.target.closest('.t3-stack'))e.preventDefault()});
stage.addEventListener('pointermove',e=>{
  if(drag&&drag.id===e.pointerId){
    const dx=drag.x-e.clientX,dy=drag.y-e.clientY;
    const amount=Math.abs(dx)>Math.abs(dy)?dx:e.pointerType==='mouse'?dy:0;
    if(suppress||Math.abs(amount)>10){
      if(!suppress)stage.setPointerCapture(e.pointerId);
      suppress=true;goto(drag.start+amount/(state.height*.42),true);
    }
  }
  if(still()||e.pointerType!=='mouse')return;
  tx=clamp(e.clientX/state.width*2-1,-1,1);ty=clamp(e.clientY/state.height*2-1,-1,1);wake();
},{passive:true});
stage.addEventListener('click',e=>{if(suppress&&e.detail){e.preventDefault();e.stopImmediatePropagation();suppress=false}},true);
stage.addEventListener('pointerup',()=>{if(drag&&suppress)goto(Math.round(pending??position));drag=null});
stage.addEventListener('pointercancel',()=>{drag=null;suppress=false});
stage.addEventListener('pointerleave',()=>{tx=ty=near=0;wake()});
cards.forEach((el,i)=>el.addEventListener('click',e=>{
  if(e.metaKey||e.shiftKey||e.ctrlKey||e.altKey||e.button)return;
  if(scene!==i+1||Math.abs(position-i-1)>.34){e.preventDefault();goto(i+1);return}
  preview?.stop(true);
  history.replaceState({...history.state,t3:{p:position,i,x:state.x,y:state.y}},'');
}));
const game=cards[0];
let interested=false;
async function hover(event){
  const allow=()=>scene===1&&interested&&!still()&&tier!=='lite'&&exposed()&&!navigator.connection?.saveData;
  if(event.pointerType==='touch'||!matchMedia('(hover:hover)').matches)return;
  interested=true;if(!allow())return;
  const {createExhibitionPreview}=await import('./exhibition-motion.js');
  if(!allow())return;
  preview??=createExhibitionPreview({media:game,ownerDocument:document,source:new URL('assets/videos/previews/yuanmo.mp4',document.baseURI).href,allowed:allow});
  preview.enter('hover');
}
game.addEventListener('pointerenter',hover);
game.addEventListener('pointerleave',()=>{interested=false;preview?.stop(true)});
function restore(){
  const saved=history.state?.t3;
  if(!saved||!cards[saved.i]||!Number.isFinite(saved.p))return;
  tx=state.x=saved.x||0;ty=state.y=saved.y||0;
  goto(saved.p,true);reloadLayout();
  cards[saved.i].focus({preventScroll:true});
}
function share(event){
  const tr=event.viewTransition;
  if(!tr)return;
  tr.ready.catch(()=>{});
  if(still()||home.hidden)return;
  if(event.type==='pagereveal')restore();
  const image=cards[scene-1]?.querySelector('img');
  if(!image)return;
  image.style.viewTransitionName='tem-project-media';
  const done=()=>{image.style.viewTransitionName=''};
  tr.finished.then(done,done);
}
addEventListener('pageswap',share);
addEventListener('pagereveal',share);
quality.onchange=()=>{
  lost=false;desired=quality.value;try{localStorage.setItem(memory,desired)}catch{}
  prefer();
};
try{desired=localStorage.getItem(memory)||'auto';quality.value=desired;if(!quality.value)quality.value=desired='auto'}catch{}
new ResizeObserver(reloadLayout).observe(stage);
reduced.addEventListener('change',()=>{tx=ty=near=0;prefer();reloadLayout()});
new MutationObserver(suspend).observe(launch,{attributes:true,attributeFilter:['hidden']});
new MutationObserver(()=>{
  const open=$('.au-nav').hasAttribute('data-open');
  home.inert=classic.inert=$('.au-end').inert=open;
  pause=open; suspend();
}).observe($('.au-nav'),{attributes:true,attributeFilter:['data-open']});
new MutationObserver(prefer).observe(document.body,{attributes:true,attributeFilter:['data-motion']});
document.addEventListener('visibilitychange',suspend);
addEventListener('tem3:exhibit',e=>{pause=e.detail.open;suspend()});
for(const event of ['tem:opening-start','tem:opening-skip','tem:direct-entry']){
  addEventListener(event,()=>{leaving=true;retire();suspend()});
}
addEventListener('pagehide',()=>{closed=true;retire();suspend()});
addEventListener('pageshow',e=>{if(e.persisted){closed=false;suspend();restore()}});
$('#t3-flight').append(flight,$('#launchReadiness'));
reloadLayout();restore();
// Start heavy shader work only after the DOM and the useful poster can paint.
posters[0].decode().catch(()=>{}).then(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
  if('requestIdleCallback' in window)requestIdleCallback(prefer,{timeout:850});else setTimeout(prefer,80);
})));
