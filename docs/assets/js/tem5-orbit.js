/* Native vertical scroll owns the camera. No wheel capture or playback queue. */
const clamp=(v,min=0,max=1)=>Math.min(max,Math.max(min,v));
const smooth=(a,b,t)=>{const n=clamp((t-a)/(b-a));return n*n*(3-2*n)};
const two=n=>String(n).padStart(2,'0');

export function createOrbit({stage,launch,core,cards,open,preview,stop}){
  const $=s=>stage.querySelector(s);
  const root=$('#t5-orbit'),hud=$('.t5-hud'),ticks=$('.t5-ticks'),track=stage.parentElement;
  const name=$('.t5-intro'),dive=$('#t5-dive'),passage=$('.t5-passage');
  const counter=$('.t5-step b'),live=hud.querySelector('.au-sr');
  const prev=$('[data-slide="-1"]'),next=$('[data-slide="1"]');
  let port=0,span=0,stride=0,end=0,mode='',index=-1;
  let drag=null,cancelClick=false,over=null,visible=new Set(),pose=null;
  const slides=cards.map((source,i)=>{
    const a=document.createElement('a'),title=source.querySelector('strong').textContent;
    a.href=source.href;a.className='t5-slide';a.dataset.id=source.dataset.t4Id;
    a.tabIndex=-1;a.hidden=true;a.draggable=false;
    a.setAttribute('aria-label',title);
    a.innerHTML='<span class="t5-film"></span><span class="t5-label"><small></small><strong></strong></span><span class="t5-arrow" aria-hidden="true">↗</span>';
    const art=a.firstChild;
    a.querySelector('small').textContent=two(i+1)+'   /   '+source.querySelector('small').textContent.toUpperCase();
    a.querySelector('strong').textContent=title;
    if(title.length>14)a.classList.add('long');
    root.append(a);
    const tick=document.createElement('button');
    tick.type='button';tick.setAttribute('aria-label',two(i+1)+' · '+title);tick.title=title;
    tick.addEventListener('click',()=>seek(i));ticks.append(tick);
    a.addEventListener('click',e=>{
      if(cancelClick){e.preventDefault();cancelClick=false;return}
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      if(i!==index){e.preventDefault();seek(i);return}
      open(a,i);
    });
    a.addEventListener('pointerenter',e=>{
      if(i!==index||e.pointerType==='touch'||drag)return;
      over=a;preview(a,source,art);
    });
    a.addEventListener('pointerleave',()=>{if(over===a){over=null;stop()}});
    return {a,art,tick,title,source};
  });
  function mount(i){
    const {art,source}=slides[i];
    if(art.firstChild)return;
    const img=source.querySelector('img');
    const cover=(img.closest('picture')||img).cloneNode(true);
    const base=cover.querySelector('img')||cover;
    base.loading='eager';base.draggable=false;base.decoding='async';
    if(base.srcset)base.sizes='(max-width:760px) 87vw, 61vw';
    cover.querySelectorAll('source').forEach(el=>el.sizes=base.sizes||'61vw');
    art.append(cover);
  }
  function resize(width,height,on){
    port=height;
    span=on?Math.round(height*.95):0;
    stride=on?Math.round(clamp(height*.48,260,545)):0;
    end=span+stride*(slides.length-1);
    track.style.height=on?height+end+'px':'';
    track.toggleAttribute('data-space',on);
    if(!on)paint({p:0,orbit:0,x:0,y:0});
    return end;
  }
  function sample(scrollTop){
    const p=span?clamp(scrollTop/span):0;
    const u=stride?clamp((scrollTop-span)/stride,0,slides.length-1):0;
    const f=u-Math.floor(u);
    return {p,orbit:Math.floor(u)+.2*f+.8*smooth(.12,.88,f)};
  }
  function seek(i,instant=false){
    if(!span)return;
    const aim=clamp(i,0,slides.length-1);
    launch.scrollTo({top:span+stride*aim,behavior:instant?'instant':'smooth'});
  }
  prev.onclick=()=>seek(index-1);next.onclick=()=>seek(index+1);
  function key(e){
    if(!span||mode!=='orbit'||e.altKey||e.ctrlKey||e.metaKey||launch.scrollTop>end+port*.22||launch.hidden||stage.closest('[hidden]')||document.querySelector('dialog[open],.au-nav[data-open],.t4-config[open]'))return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();seek(index+(e.key==='ArrowLeft'?-1:1));
    }
  }
  document.addEventListener('keydown',key);
  root.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    cancelClick=false;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,top:launch.scrollTop};
  });
  root.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x;
    if(!cancelClick&&Math.abs(dx)>8&&Math.abs(dx)>Math.abs(e.clientY-drag.y)){
      root.setPointerCapture(e.pointerId);cancelClick=true;
    }
    if(cancelClick)launch.scrollTo({top:clamp(drag.top-dx*stride/(root.clientWidth*.42),span,end),behavior:'instant'});
  });
  const drop=e=>{
    if(!drag||drag.id!==e.pointerId)return;
    drag=null;
    if(cancelClick){
      seek(Math.round((launch.scrollTop-span)/stride));
      setTimeout(()=>{cancelClick=false},100);
    }
  };
  addEventListener('pointerup',drop);addEventListener('pointercancel',drop);
  function paint({p,orbit,x,y,width,height}){
    // When only the GPU materials are moving the DOM need not be repainted.
    if(pose&&p===pose.p&&orbit===pose.orbit&&width===pose.width&&height===pose.height&&
       (p<=.4||(Math.abs(x-pose.x)<.0004&&Math.abs(y-pose.y)<.0004)))return;
    pose={p,orbit,width,height,x,y};
    const nextMode=p<.29?'core':p<.79?'passage':'orbit';
    if(nextMode!==mode){
      mode=nextMode;stage.dataset.scene=mode;
      name.inert=core.inert=dive.inert=mode!=='core';
      root.inert=hud.inert=mode!=='orbit';
    }
    name.style.opacity=dive.style.opacity=1-smooth(.025,.27,p);
    // Keep the glass core and its pointer target in lockstep during the approach.
    const offset=(1-smooth(.015,.43,p)).toFixed(4);
    if(stage.style.getPropertyValue('--intro-weight')!==offset)stage.style.setProperty('--intro-weight',offset);
    const wording=smooth(.15,.38,p)*(1-smooth(.55,.77,p));
    passage.style.opacity=wording;
    if(wording)passage.style.transform='translate(-50%,-50%) translateY('+((.45-p)*port*.92)+'px) scale('+(1.38-p*.8)+')';
    hud.style.opacity=smooth(.76,.965,p);
    const mark=p<.62?-1:Math.round(orbit);
    if(mark!==index){
      if(over){stop();over=null}
      const last=slides[index],at=slides[mark];
      const focus=last&&last.a===document.activeElement;
      if(last){
        last.tick.removeAttribute('aria-current');
        last.a.removeAttribute('data-front');last.a.tabIndex=-1;
      }
      index=mark;
      if(at){
        at.tick.setAttribute('aria-current','true');
        at.a.setAttribute('data-front','');at.a.tabIndex=0;
        counter.textContent=two(index+1);
        live.textContent=at.title;
        prev.disabled=index===0;next.disabled=index===slides.length-1;
        if(focus){at.a.hidden=false;at.a.focus({preventScroll:true})}
      }
    }
    if(p<.4&&!visible.size)return;
    const active=new Set();
    const narrow=width<760||width/height<1;
    const entry=1-smooth(.56,1,p);
    if(p>.4){
      const radius=narrow?width*.835:Math.min(width*.46,height*.92);
      const depth=width*.4;
      for(let j=-2;j<=2;j++){
        const offset=Math.round(orbit)+j;
        const i=(offset+slides.length)%slides.length;
        const d=offset-orbit,distance=Math.abs(d);
        if(distance>1.68)continue;
        const {a}=slides[i];
        mount(i);
        const angle=d*1.13,center=1-smooth(0,1,distance);
        const xx=radius*Math.sin(angle)+width*(narrow?0:-.04)*(1-entry)+x*width*.018;
        const yy=height*(entry*.7-.15*d+.014*y+(narrow?-.028:.008));
        const zz=depth*(Math.cos(angle)-1)-entry*width*.58;
        const yaw=-d*42+center*(narrow?3:10)+x*3.6+entry*32;
        const roll=-d*3.1+center*(narrow?1:3.6)+entry*11;
        a.hidden=false;
        a.style.transform='translate(-50%,-50%) translate3d('+xx+'px,'+yy+'px,'+zz+'px) rotateY('+yaw+'deg) rotateX('+(-y*5+entry*24)+'deg) rotateZ('+roll+'deg) scale('+(.69+.31*center)+')';
        a.style.opacity=(1-smooth(1,1.67,distance))*smooth(.56,.85,p)*(.72+center*.28);
        a.style.setProperty('--focus',center.toFixed(3));
        active.add(i);
      }
    }
    for(const i of visible)if(!active.has(i))slides[i].a.hidden=true;
    visible=active;
  }
  return {resize,sample,paint,seek,slides};
}
