const motion=matchMedia('(prefers-reduced-motion: reduce)');
if(!motion.matches&&'IntersectionObserver' in window){
  const observer=new IntersectionObserver(list=>{
    for(const {target,isIntersecting} of list){
      if(!isIntersecting)continue;
      observer.unobserve(target);
      if(!motion.matches)target.animate([{transform:'translateY(13px)',opacity:.55},{transform:'none',opacity:1}],{duration:450,easing:'cubic-bezier(.2,.75,.2,1)'});
    }
  },{rootMargin:'0px 0px 30px 0px'});
  document.querySelectorAll('.timeline-item,main>section:not(:first-child)>h2,.browse-card-copy,.about-copy h2').forEach(node=>observer.observe(node));
}

// Cases are real, shareable documents. Paging replaces one history slot,
// leaving the original wall (including filters and scroll position) behind it.
function enableProjectPaging(bar) {
  const back = bar.querySelector('[data-case-close]');
  const prev = bar.querySelector('[data-case-step="prev"]');
  const next = bar.querySelector('[data-case-step="next"]');
  // Derive the locale from /<locale>/work/<slug>/, not the canonical
  // close destination: /#works must still return to a filtered /zh/work/.
  const home = new URL('../../',location.href).pathname;
  const archive = home + 'work/';
  const base = home.replace(/(?:zh|en)\/$/, '');
  const allowed = new Set([base, base+'immersive.html', home, archive]);
  const fromKey = 'tem4:case-source';

  function sourcePage(){
    const nav = window.navigation;
    // Same-origin entries only. Never use an unvalidated referrer as a back URL.
    if (nav?.currentEntry) {
      const prior = nav.entries()[nav.currentEntry.index - 1];
      return prior?.url ? new URL(prior.url) : null;
    }
    if (history.length <= 1) return null;
    const referrer = document.referrer && new URL(document.referrer);
    if (!referrer || referrer.origin !== location.origin) return null;
    if (allowed.has(referrer.pathname)) return referrer;
    try {
      const saved = JSON.parse(sessionStorage.getItem(fromKey));
      if (saved?.from === referrer.pathname && saved.to === location.pathname && Date.now()-saved.at<60000)
        return new URL(saved.entry);
    } catch {}
    return null;
  }
  const previous = sourcePage();
  const canReturn = previous?.origin === location.origin && allowed.has(previous.pathname);
  if (canReturn) {
    back.href = previous.href;
    if (previous.pathname===archive) back.setAttribute('data-archive-return','');
  }

  function changeProject(target) {
    if (canReturn && !window.navigation) {
      try { sessionStorage.setItem(fromKey, JSON.stringify({
        from: location.pathname, to: target.pathname, entry: previous.href, at: Date.now()
      })); } catch {}
    }
    location.replace(target.href);
  }
  const mod = e => e.metaKey || e.ctrlKey || e.altKey || e.shiftKey;
  document.addEventListener('click', event => {
    if (mod(event) || event.defaultPrevented || event.button !== 0) return;
    const link = event.target.closest('a[href]');
    if (!link || link.origin !== location.origin || link.target || link.hasAttribute('download')) return;
    if (link === back) {
      event.preventDefault();
      if (canReturn) history.back(); else location.replace(back.href);
    } else if (link.matches('[data-case-step],.case-next-link')) {
      event.preventDefault();
      changeProject(link);
    } else if (link.hash && link.pathname === location.pathname && link.search === location.search) {
      // Chapter links stay native, but they should not consume a Back step.
      event.preventDefault();
      location.replace(link.href);
    }
  });
  const occupied = () => !!document.querySelector('dialog[open],[data-menu-open="true"]') || document.fullscreenElement;
  const interactive = 'video,audio,canvas,input,textarea,select,[contenteditable=true],[role=slider]';
  addEventListener('keydown', event=>{
    if (event.defaultPrevented || mod(event) || event.repeat || event.isComposing ||
        occupied() || event.target.closest(interactive)) return;
    const control = {Escape:back, ArrowLeft:prev, ArrowRight:next}[event.key];
    if (!control?.click) return;
    event.preventDefault();
    control.click();
  });

  // A deliberate horizontal swipe on non-interactive reading space. Keep both
  // screen edges free for system gestures; never cancel vertical scrolling.
  let start;
  const main = document.querySelector('main');
  main.addEventListener('touchstart', event=>{
    const p = event.touches[0];
    start = event.touches.length === 1 && p.clientX>26 && p.clientX<innerWidth-26 &&
      !occupied() && !event.target.closest(interactive+',a,button,summary,.case-index,pre,table') ?
      {x:p.clientX, y:p.clientY, time:event.timeStamp} : null;
  },{passive:true});
  main.addEventListener('touchcancel', ()=>{ start=null; },{passive:true});
  main.addEventListener('touchend', event=>{
    const point = start;
    start = null;
    if (!point || event.touches.length || occupied() || event.timeStamp-point.time>620 || !getSelection()?.isCollapsed) return;
    const p=event.changedTouches[0], dx=p.clientX-point.x, dy=p.clientY-point.y;
    if (Math.abs(dx) > Math.max(85, innerWidth*.19, Math.abs(dy)*3)) (dx<0?next:prev).click();
  },{passive:true});
}
const bar=document.querySelector('body.case-page .t4-track');
if (bar) enableProjectPaging(bar);
