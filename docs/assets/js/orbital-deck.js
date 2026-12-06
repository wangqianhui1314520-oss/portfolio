// The launch deck is deliberately independent of the Three.js bootstrap.
const root = document.querySelector('[data-orbit-deck]');
if (root) start(root);

function start(deck) {
  const en = document.documentElement.lang === 'en';
  const map = deck.querySelector('[data-orbit-map]');
  const anchor = deck.querySelector('[data-orbit-link]');
  const cover = deck.querySelector('[data-orbit-cover]');
  const title = deck.querySelector('[data-orbit-title]');
  const modeButtons = [...deck.querySelectorAll('[data-orbit-mode]')];
  const projectButtons = [...deck.querySelectorAll('[data-orbit-project]')];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const reduced = () => motion.matches || document.body.dataset.motion === 'reduce';
  const names = {
    yuanmo: ['元末逐鹿','Contenders of the Late Yuan','游戏与交互','Games & interaction','yuanmo-factions-480.webp'],
    anyao: ['安药','AnYao','开源硬件','Open-source hardware','anyao-cover-480.webp'],
    dafeiyu: ['大肥鱼','DaFeiYu','本地 AI','Local AI','dafeiyu-dashboard-480.webp'],
  };
  const workBase = new URL('../', anchor.href);
  const localImage = file => new URL(`assets/covers/r/${file}`, document.baseURI).href;
  let current = 'yuanmo', imageAnimation, layoutAnimation, pointFrame = 0, requested = 0, pointX = 0, pointY = 0, mapBox;
  const imageCache = new Map();
  function announce(message) { deck.querySelector('[data-orbit-status]').textContent = message; }
  function setPressed(buttons, data, value) {
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset[data] === value)));
  }
  function artFor(id) {
    if (id === 'yuanmo' && cover.currentSrc === localImage(names.yuanmo[4]) && cover.complete) return Promise.resolve(true);
    if (!imageCache.has(id)) {
      const image = new Image();
      const ready = new Promise(resolve => {
        image.onload = () => resolve(true);
        image.onerror = () => { imageCache.delete(id); resolve(false); };
        image.src = localImage(names[id][4]);
      });
      imageCache.set(id, ready);
    }
    return imageCache.get(id);
  }
  async function selectProject(id) {
    if (!Object.hasOwn(names,id) || id === current) return;
    current = id;
    const token = ++requested;
    const entry = names[id];
    const destination = new URL(`${id}/`, workBase);
    setPressed(projectButtons,'orbitProject',id);
    deck.dataset.project = id;
    title.textContent = entry[en ? 1 : 0];
    deck.querySelector('[data-orbit-category]').textContent = entry[en ? 3 : 2];
    deck.querySelector('[data-orbit-number]').textContent = String(projectButtons.findIndex(button => button.dataset.orbitProject === id) + 1).padStart(2,'0');
    anchor.href = destination.href;
    announce(title.textContent);
    imageAnimation?.cancel();
    cover.style.opacity = '0';
    const ready = await artFor(id);
    if (token !== requested) return;
    if (!ready) return; // Keep the case link and title usable even if its image is unavailable.
    cover.src = localImage(entry[4]);
    cover.style.opacity = '';
    if (!reduced() && typeof cover.animate === 'function') imageAnimation = cover.animate([
      {clipPath:'inset(0 100% 0 0)',opacity:.5}, {clipPath:'inset(0 0 0 0)',opacity:1},
    ],{duration:280,easing:'cubic-bezier(.2,.7,.2,1)'});
  }
  function switchMode(mode) {
    if (mode === deck.dataset.mode || !['orbit','gallery'].includes(mode)) return;
    const before = anchor.getBoundingClientRect();
    layoutAnimation?.cancel();
    deck.dataset.mode = mode;
    mapBox = undefined;
    setPressed(modeButtons,'orbitMode',mode);
    deck.querySelector('[data-orbit-heading]').textContent = mode === 'orbit' ? (en ? 'Creative Star Chart' : '创作星图') : (en ? 'Selected Gallery' : '精选展厅');
    announce(`${deck.querySelector('[data-orbit-heading]').textContent} · ${title.textContent}`);
    if (reduced() || typeof anchor.animate !== 'function') return;
    const after = anchor.getBoundingClientRect();
    if (!before.width || !after.width || !after.height) return;
    layoutAnimation = anchor.animate([
      {transformOrigin:'top left',transform:`translate(${before.x-after.x}px,${before.y-after.y}px) scale(${before.width/after.width},${before.height/after.height})`},
      {transformOrigin:'top left',transform:'none'},
    ],{duration:340,easing:'cubic-bezier(.2,.7,.2,1)'});
  }
  modeButtons.forEach(button => button.addEventListener('click',() => switchMode(button.dataset.orbitMode)));
  projectButtons.forEach(button => button.addEventListener('click',() => selectProject(button.dataset.orbitProject)));
  deck.querySelectorAll('[data-orbit-controls]').forEach(element => { element.hidden = false; });
  function stopPoint() {
    if (pointFrame) cancelAnimationFrame(pointFrame);
    pointFrame = 0; mapBox = undefined;
    map.style.removeProperty('--od-x'); map.style.removeProperty('--od-y');
  }
  map.addEventListener('pointermove',event => {
    if (!fine.matches || event.pointerType !== 'mouse' || reduced() || deck.dataset.mode !== 'orbit') return;
    mapBox ??= map.getBoundingClientRect();
    pointX = (event.clientX - mapBox.left) / mapBox.width - .5;
    pointY = (event.clientY - mapBox.top) / mapBox.height - .5;
    if (!pointFrame) pointFrame = requestAnimationFrame(() => {
      pointFrame = 0;
      map.style.setProperty('--od-x',`${(pointX*10).toFixed(1)}px`);
      map.style.setProperty('--od-y',`${(pointY*7).toFixed(1)}px`);
    });
  },{passive:true});
  map.addEventListener('pointerleave',stopPoint);
  addEventListener('resize',stopPoint,{passive:true});
  motion.addEventListener('change',() => { if (reduced()) { stopPoint(); imageAnimation?.cancel(); layoutAnimation?.cancel(); } });
}
