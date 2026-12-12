const root = document.body;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');

function queueFrame(update) {
  let pending = false;
  return () => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      update();
    });
  };
}

function initArchive() {
  const views = root.querySelector('.ribbon-views');
  if (!views) return;
  const updateIndicator = queueFrame(() => {
    const active = views.querySelector('button[aria-pressed=true]');
    if (!active || root.dataset.view === 'ribbon' || !views.offsetWidth) {
      delete views.dataset.orIndicator;
      delete views.dataset.orAnimate;
      return;
    }
    const track = views.getBoundingClientRect();
    const tab = active.getBoundingClientRect();
    views.style.setProperty('--or-x', `${tab.left - track.left}px`);
    views.style.setProperty('--or-y', `${tab.bottom - track.top - 2}px`);
    views.style.setProperty('--or-w', `${tab.width}px`);
    if (!views.hasAttribute('data-or-indicator')) {
      views.dataset.orIndicator = '';
      requestAnimationFrame(() => {
        if (views.hasAttribute('data-or-indicator')) views.dataset.orAnimate = '';
      });
    }
  });

  const options = {attributes:true,attributeFilter:['aria-pressed'],subtree:true};
  const observer = new MutationObserver(updateIndicator);
  observer.observe(views, options);
  observer.observe(root, {attributes:true,attributeFilter:['data-view']});
  if ('ResizeObserver' in window) {
    const size = new ResizeObserver(updateIndicator);
    size.observe(views);
    for (const tab of views.querySelectorAll('button')) size.observe(tab);
  }
  window.addEventListener('resize', updateIndicator, {passive:true});
  document.fonts?.ready.then(updateIndicator);
  updateIndicator();

  const gallery = root.querySelector('.browse-grid');
  if (!gallery) return;
  let pointer;
  const updateLight = queueFrame(() => {
    if (!pointer || reduced.matches || !finePointer.matches) return;
    const {media,x,y} = pointer;
    const rect = media.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const percentage = (value,size) => Math.max(0,Math.min(100,value / size * 100));
    media.style.setProperty('--or-light-x', `${percentage(x - rect.left,rect.width)}%`);
    media.style.setProperty('--or-light-y', `${percentage(y - rect.top,rect.height)}%`);
  });
  gallery.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || reduced.matches || !finePointer.matches) return;
    const media = event.target.closest('.browse-media');
    if (!media) return;
    pointer = {media,x:event.clientX,y:event.clientY};
    updateLight();
  }, {passive:true});
  gallery.addEventListener('pointerleave', () => { pointer = null; }, {passive:true});
}

function initReading() {
  const about = root.classList.contains('about-page');
  const article = root.querySelector(about ? '.about-copy' : '.case-article');
  const header = root.querySelector('.site-header');
  if (!article || !header) return;
  const primaryIndex = about ? root.querySelector('.career-jump') : null;
  const primaryLinks = [...(primaryIndex?.querySelectorAll('a[href^="#"]') || [])];
  const sections = primaryLinks.map(link => document.getElementById(link.hash.slice(1))).filter(Boolean);
  let allLinks = primaryLinks;
  if (primaryIndex && primaryLinks.length && root.querySelector('.about-identity')) {
    const desktopIndex = primaryIndex.cloneNode(true);
    desktopIndex.className = 'or-about-index';
    root.querySelector('.about-identity').append(desktopIndex);
    allLinks = [...primaryLinks,...desktopIndex.querySelectorAll('a[href^="#"]')];
  }
  let activeId;
  root.dataset.orReading = '';
  const update = queueFrame(() => {
    const top = Math.max(0,header.getBoundingClientRect().bottom);
    const bounds = article.getBoundingClientRect();
    const travel = Math.max(1,bounds.height - (window.innerHeight - top));
    const progress = Math.max(0,Math.min(1,(top - bounds.top) / travel));
    root.style.setProperty('--or-read',progress.toFixed(4));
    if (!sections.length) return;
    const at = top + Math.min(150,window.innerHeight * .23);
    // The last chapter may be shorter than the viewport; its anchor cannot always reach the guide.
    const lastSection = sections.at(-1);
    const bottom = document.documentElement.scrollHeight - window.innerHeight - window.scrollY <= 3;
    const linked = sections.find(section => '#' + section.id === location.hash);
    const linkedTop = linked?.getBoundingClientRect().top;
    const linkedIsVisible = linkedTop >= top && linkedTop < window.innerHeight;
    const current = linkedIsVisible ? linked.id
      : bottom && lastSection.getBoundingClientRect().top < window.innerHeight ? lastSection.id
      : sections.reduce((last,section) =>
        section.getBoundingClientRect().top <= at ? section : last,null)?.id;
    if (activeId === current) return;
    activeId = current;
    for (const link of allLinks) {
      if (link.hash === '#' + current) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }
  });
  window.addEventListener('scroll',update,{passive:true});
  window.addEventListener('resize',update,{passive:true});
  window.addEventListener('hashchange',update);
  window.addEventListener('pageshow',update);
  if ('ResizeObserver' in window) new ResizeObserver(update).observe(article);
  document.fonts?.ready.then(update);
  update();
}

if (root?.classList.contains('ribbon-page')) initArchive();
if (root?.matches('.case-page,.about-page')) initReading();
