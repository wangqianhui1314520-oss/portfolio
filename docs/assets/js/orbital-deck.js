// The portfolio remains a working document without audio, WebGL or a journey session.
const launch = document.getElementById('openingLaunch');
const $ = (sel, el=launch) => el.querySelector(sel);
const $$ = (sel, el=launch) => [...el.querySelectorAll(sel)];
const english = document.documentElement.lang === 'en';
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const pointer = matchMedia('(hover:hover) and (pointer:fine)');
const still = () => motion.matches || document.body.dataset.motion === 'reduce';
const text = (zh,en) => english ? en : zh;
const active = new WeakMap();
function move(node, keyframes, duration=330) {
  active.get(node)?.cancel();
  if (still() || !node.animate) return;
  const effect = node.animate(keyframes, {duration, easing:'cubic-bezier(.2,.78,.18,1)'});
  active.set(node,effect);
}
function onFrame(fn) {
  let frame, value;
  return event => {
    value=event;
    if (!frame) frame=requestAnimationFrame(() => { frame=0; fn(value); });
  };
}

if (launch) {
  const deck=$('[data-orbit-deck]'), nav=$('.au-nav'), menu=$('.au-menu');
  const hero=$('.au-hero'), art=$('.au-world'), scenery=$('.au-scenery');
  const modes=$$('[data-orbit-mode]'), projects=$$('[data-orbit-project]');
  const cards=$$('.au-project'), chart=$('.orbital-stage'), grid=$('.au-cards');
  const announce=$('[data-orbit-status]'), link=$('[data-orbit-link]');
  const name=$('[data-orbit-title]'), preview=$('[data-orbit-cover]');
  const scrollTo = top => launch.scrollTo({top,behavior:still()?'instant':'smooth'});
  const views=[
    ['gate','星门初曙','First Light'],
    ['tide','极光潮汐','Aurora Tide'],
    ['ember','余烬之城','City of Embers']
  ];
  let view=0,desired=0,request=0,touch,copyTimer;
  const layers = new Map([[0,$('.au-landscape')]]);
  function showMenu(open) {
    nav.toggleAttribute('data-open',open);
    menu.setAttribute('aria-expanded',String(open));
  }
  menu.addEventListener('click',event => {
    const open=!nav.hasAttribute('data-open');
    showMenu(open);
    if(open && event.detail===0) $('.au-main-nav a').focus({preventScroll:true});
  });
  launch.addEventListener('click',event => {
    if (!event.target.closest('.au-menu')) showMenu(false);
  });
  launch.addEventListener('focusout',event => {
    if (event.relatedTarget && !nav.contains(event.relatedTarget)) showMenu(false);
  });
  addEventListener('keydown',event => {
    if (launch.hidden || event.key!=='Escape') return;
    const settings=$('.t4-config');
    if(settings?.open){settings.open=false;settings.querySelector('summary')?.focus({preventScroll:true});}
    // A keyboard dismissal on the portfolio must never launch the flight.
    if(nav.hasAttribute('data-open')) {showMenu(false);menu.focus({preventScroll:true});}
    event.stopImmediatePropagation();
  },{capture:true});
  const layout=onFrame(()=>{
    nav.classList.toggle('has-depth',launch.scrollTop>24);
    launch.classList.toggle('au-quiet',launch.scrollTop>hero.offsetHeight || document.hidden || launch.hidden);
  });
  launch.addEventListener('scroll',layout,{passive:true});
  addEventListener('resize',()=>{showMenu(false);layout();},{passive:true});
  layout();
  $('[data-to-works]').addEventListener('click',()=>{
    const y=deck.getBoundingClientRect().top + launch.scrollTop - nav.offsetHeight;
    scrollTo(y);
    modes[0].focus({preventScroll:true});
  });
  $('[data-top]').addEventListener('click',()=>{
    scrollTo(0);$('.au-brand').focus({preventScroll:true});
  });
  for (const el of $$('[data-orbit-controls],[data-scene-rail],[data-top]')) el.hidden=false;
  const copy=$('[data-copy]'),feedback=$('[data-copy-status]');
  if (navigator.clipboard?.writeText) {
    copy.hidden=false;
    copy.addEventListener('click',async()=>{
      try {
        await navigator.clipboard.writeText($('.au-mail').href.slice(7));
        feedback.textContent=text('邮箱已复制','Email copied');
      } catch {feedback.textContent=text('请手动复制邮箱','Select and copy the email');}
      clearTimeout(copyTimer);copyTimer=setTimeout(()=>{feedback.textContent='';},2300);
    });
  }

  // Two remote scenes are created only after explicit navigation. A slow response
  // never substitutes a blank image or wins over a more recent selection.
  async function step(delta) {
    const ticket=++request;
    desired=(desired+delta+views.length)%views.length;
    const index=desired, [id,zh,en]=views[index];
    if (index===view) {hero.removeAttribute('data-loading');return;}
    hero.setAttribute('data-loading','');
    let layer=layers.get(index);
    if(!layer) {
      layer=new Image();layer.className='au-landscape';layer.alt='';
      layer.decoding='async';layer.src=new URL('assets/images/aurora-'+id+'.webp',document.baseURI).href;
      layers.set(index,layer);
    }
    try {
      await layer.decode();
    } catch {
      layers.delete(index);
      if (ticket===request) {
        desired=view;hero.removeAttribute('data-loading');
        announce.textContent=text('场景暂时未载入，请重试。','Scene unavailable. Try again.');
      }
      return;
    }
    if (ticket!==request) return;
    if (!layer.isConnected) {art.prepend(layer);layer.getBoundingClientRect();}
    for (const candidate of layers.values()) candidate.classList.toggle('is-live',candidate===layer);
    view=index;hero.dataset.scene=id;hero.removeAttribute('data-loading');
    $('[data-place]').textContent=text(zh,en);$('[data-frame]').textContent='0'+(index+1);
    move($('.au-place'),[{opacity:.1,transform:'translateX(10px)'},{opacity:1,transform:'none'}]);
  }
  const autoplay=$('[data-panorama-play]');
  let playing=false, rotation;
  function pause() {
    playing=false;clearTimeout(rotation);autoplay.setAttribute('aria-pressed','false');
    scenery.removeAttribute('data-playing');
  }
  function schedule() {
    clearTimeout(rotation);
    if(!playing || launch.hidden || document.hidden)return pause();
    scenery.setAttribute('data-playing','');
    rotation=setTimeout(async()=>{
      scenery.removeAttribute('data-playing');await step(1);
      if(playing)schedule();
    },7000);
  }
  autoplay.addEventListener('click',()=>{
    if(playing)return pause();
    playing=true;autoplay.setAttribute('aria-pressed','true');schedule();
  });
  for(const button of $$('[data-scene-step]')) button.addEventListener('click',()=>{pause();step(Number(button.dataset.sceneStep));});
  scenery.addEventListener('keydown',event=>{
    if (['ArrowLeft','ArrowRight'].includes(event.key)) {
      event.preventDefault();pause();step(event.key==='ArrowRight'?1:-1);
    }
  });
  hero.addEventListener('touchstart',event=>{
    touch=event.touches.length===1&&!event.target.closest('button,a')?event.touches[0]:null;
  },{passive:true});
  hero.addEventListener('touchend',event=>{
    if(!touch)return;
    const dx=event.changedTouches[0].clientX-touch.clientX;
    const dy=event.changedTouches[0].clientY-touch.clientY;
    if(Math.abs(dx)>44&&Math.abs(dx)>Math.abs(dy)*1.55){pause();step(dx<0?1:-1);}
    touch=null;
  },{passive:true});
  hero.addEventListener('touchcancel',()=>{touch=null;},{passive:true});
  const dust=$('.au-stardust');
  const stars=document.createDocumentFragment();
  for(let i=0;i<48;i++){
    const star=document.createElement('i');
    star.className='au-star';
    star.style.cssText='left:'+((i*1789)%9700)/100+'%;top:'+((i*3017)%6100)/100+'%;--bright:'+(.2+(i%7)*.075)+';animation-delay:-'+(i%9)*.61+'s';
    stars.append(star);
  }
  dust.append(stars);
  function follow(surface,render) {
    let inside=false;
    const update=onFrame(e=>{
      if(!inside || !e || !pointer.matches || still() || launch.hidden) return render(0,0);
      const box=surface.getBoundingClientRect();
      if(box.width&&box.height)render((e.clientX-box.left)/box.width-.5,(e.clientY-box.top)/box.height-.5);
    });
    surface.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){inside=true;update(e);}},{passive:true});
    const clear=()=>{inside=false;update();};
    surface.addEventListener('pointerleave',clear);
    motion.addEventListener('change',clear);
  }
  follow(hero,(x,y)=>{
    art.style.setProperty('--ax',(-x*14).toFixed(1)+'px');art.style.setProperty('--ay',(-y*9).toFixed(1)+'px');
    dust.style.transform='translate('+x*18+'px,'+y*16+'px)';
  });
  follow($('.orbital-map'),(x,y)=>{
    const mark=$('.orbital-mark');mark.style.setProperty('--mx',x*19+'px');mark.style.setProperty('--my',y*16+'px');
  });
  cards.forEach(card=>follow(card,(x,y)=>{
    card.style.setProperty('--angle-x',(-y*5).toFixed(1)+'deg');card.style.setProperty('--angle-y',(x*6).toFixed(1)+'deg');
    card.style.setProperty('--lx',(x+.5)*100+'%');card.style.setProperty('--ly',(y+.5)*100+'%');
  }));

  // One selection model for the native links, orbital map and animated preview.
  function select(id, animate=true) {
    const card=cards.find(c=>c.dataset.featureId===id);
    if (!card) return;
    const image=$('img',card);
    deck.dataset.project=id;
    projects.forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.orbitProject===id)));
    cards.forEach(c=>c.toggleAttribute('data-current',c===card));
    name.textContent=$('h3',card).textContent;
    $('[data-orbit-category]').textContent=$('.au-card-name span',card).textContent;
    link.href=card.href;
    if(preview.getAttribute('src')!==image.getAttribute('src')) preview.src=image.src;
    if(animate){
      announce.textContent=name.textContent;
      move(preview,[{opacity:.6,transform:'scale(1.04)'},{opacity:1,transform:'scale(1)'}]);
      move(name,[{transform:'translateY(6px)'},{transform:'none'}]);
    }
  }
  function mode(to) {
    if(to===deck.dataset.mode)return;
    const orbit=to==='orbit', card=cards.find(c=>c.dataset.featureId===deck.dataset.project)||cards[0];
    const source=orbit?$('.au-image',card):$('.orbital-cover');
    const before=source.getBoundingClientRect();
    const previous=deck.getBoundingClientRect().top;
    deck.dataset.mode=to;grid.hidden=orbit;chart.hidden=!orbit;
    if(orbit)releasePreview();
    modes.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.orbitMode===to)));
    if(orbit) select(card.dataset.featureId,false);
    const target=orbit?$('.orbital-cover'):$('.au-image',card);
    const after=target.getBoundingClientRect();
    if(before.width && after.width && after.height && innerWidth>700 && !still()) {
      const dx=before.left-after.left, dy=before.top-after.top;
      const scale=Math.min(1.28,Math.max(.76,before.width/after.width));
      move(target,[
        {transformOrigin:'top left',transform:'translate('+dx+'px,'+dy+'px) scale('+scale+')',opacity:.28},
        {transformOrigin:'top left',transform:'none',opacity:1}
      ],420);
    } else move(orbit?chart:grid,[{transform:'translateY(7px)',opacity:.75},{transform:'none',opacity:1}],240);
    if (previous < 0) scrollTo(launch.scrollTop + deck.getBoundingClientRect().top-nav.offsetHeight);
    announce.textContent=(orbit?text('星轨','Orbit'):text('展厅','Gallery'))+' · '+name.textContent;
  }
  modes.forEach(btn=>btn.addEventListener('click',()=>mode(btn.dataset.orbitMode)));
  projects.forEach(btn=>btn.addEventListener('click',()=>select(btn.dataset.orbitProject)));
  // Preserve which gallery entry led to a case even on a history restoration.
  cards.forEach(card=>card.addEventListener('click',()=>select(card.dataset.featureId,false)));
  motion.addEventListener('change',()=>{if(still()) launch.getAnimations({subtree:true}).forEach(a=>a.cancel());});

  // Reuse the archive's muted 5-second preview contract, on deliberate interest only.
  const game=cards[0];
  let interested=false,previewSession,hoverTimer;
  const canPreview=()=>!still()&&pointer.matches&&!navigator.connection?.saveData&&!document.hidden&&!launch.hidden&&!grid.hidden;
  const releasePreview=()=>{
    interested=false;clearTimeout(hoverTimer);previewSession?.stop(true);
  };
  function requestPreview(){
    if(!canPreview())return;
    interested=true;clearTimeout(hoverTimer);
    hoverTimer=setTimeout(async()=>{
      if(!interested||!canPreview())return;
      try{
        const {createExhibitionPreview}=await import('./exhibition-motion.js');
        if(!interested||!canPreview())return;
        previewSession??=createExhibitionPreview({
          media:$('.au-image',game),ownerDocument:document,allowed:canPreview,
          source:new URL('assets/videos/previews/yuanmo.mp4',document.baseURI).href
        });
        previewSession.enter('hover');
      }catch{/* The native case link and poster stay available. */}
    },250);
  }
  game.addEventListener('pointerenter',requestPreview);
  game.addEventListener('pointerleave',releasePreview);
  game.addEventListener('focus',()=>{if(game.matches(':focus-visible'))requestPreview();});
  game.addEventListener('blur',releasePreview);
  motion.addEventListener('change',()=>{releasePreview();pause();});
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries) if(!entry.isIntersecting) {
        if(entry.target===hero)pause();
        if(entry.target===game)releasePreview();
      }
    },{root:launch});
    observer.observe(hero);observer.observe(game);
  }
  // A quiet, generated three-note chord, explicitly toggled, with no audio files.
  const button=$('[data-ambient]');
  const AC=window.AudioContext || window.webkitAudioContext;
  let context,master;
  function stop() {
    if (!context) return;
    const old=context; context=null;
    const now=old.currentTime;
    master.gain.cancelScheduledValues(now);master.gain.setTargetAtTime(0,now,.045);
    setTimeout(()=>old.close().catch(()=>{}),280);
    button.setAttribute('aria-pressed','false');
  }
  if(AC){
    button.hidden=false;
    button.addEventListener('click',async()=>{
      if(context){stop();return;}
      try{
        context=new AC();const ctx=context;
        master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);
        for(const [n,freq] of [110,164.81,220.1,277.18,329.63].entries()){
          const tone=ctx.createOscillator(),gain=ctx.createGain();
          const tide=ctx.createOscillator(),depth=ctx.createGain();
          tone.frequency.value=freq;gain.gain.value=.38/(n+1);tide.frequency.value=.075+n*.019;
          depth.gain.value=.17/(n+1);tide.connect(depth).connect(gain.gain);
          tone.connect(gain).connect(master);tone.start();tide.start();
        }
        await ctx.resume();if(context!==ctx)return;
        master.gain.setTargetAtTime(.14,ctx.currentTime,.22);
        button.setAttribute('aria-pressed','true');
      }catch{stop();announce.textContent=text('当前设备无法播放环境音。','Ambient sound unavailable.');}
    });
  }
  function quiet(){stop();releasePreview();pause();}
  document.addEventListener('visibilitychange',()=>{if(document.hidden)quiet();layout();});
  addEventListener('pagehide',quiet);
  addEventListener('tem:opening-start',stop);
  addEventListener('tem:opening-skip',stop);
  new MutationObserver(()=>{if(launch.hidden)quiet();layout();}).observe(launch,{attributes:true,attributeFilter:['hidden']});
}
