import {readFileSync, writeFileSync, mkdirSync, existsSync} from 'node:fs';
import {resolve, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {runInNewContext} from 'node:vm';
import {createHash} from 'node:crypto';
import {localizedData, localePath, projectPath} from '../assets/js/locale-data.js';
import {translateMarkup} from '../assets/js/i18n.js';
import {discovery, records} from './discovery.mjs';
import {renderBookTitles} from '../assets/js/immersive-profile.js';

const workspace = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const assetVersion='cinematic-v21.25';
// The reading pages' own files carry a content fingerprint, so they refresh without touching the universe's revision.
const fingerprint = path => createHash('sha256').update(readFileSync(resolve(workspace, path))).digest('hex').slice(0, 10);
export const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const json = value => JSON.stringify(value).replace(/</g, '\\u003c');
const choose = (locale, zh, en) => locale === 'en' ? en : zh;
const categories = {forge:['游戏与交互','Games & Interaction'],lumen:['AI 影像','AI Cinema'],echo:['文学与世界观','Writing & Worlds'],nexus:['技术实验','Technology Lab']};
const category = (locale, id) => categories[id]?.[locale === 'en' ? 1 : 0] || '';
export function loadData() {
  const scope = {window:{}};
  runInNewContext(readFileSync(resolve(workspace, 'assets/js/data.js'), 'utf8'), scope);
  return scope.window.PORTFOLIO_DATA;
}
export function buildInternational({outDir = workspace, origin = 'https://wqh-tempest.cn', basePath = '/', data = loadData()} = {}) {
  if (!/^https?:\/\/[a-z0-9.-]+(?::\d+)?$/i.test(origin)) throw new Error('SITE_ORIGIN must be an HTTP(S) origin without a path.');
  if (!/^\/(?:[\w-]+\/)*$/.test(basePath)) throw new Error('SITE_BASE_PATH must be / or a directory path ending in /.');
  const asset = path => basePath + path;
  // /zh/ is a compatibility alias. Only the Chinese home lives at the root;
  // deep links and the English home keep their language prefix.
  const href = (locale, path = '') => locale === 'zh' && !path ? basePath : localePath(locale, path, basePath);
  const workHref = (locale, id) => projectPath(locale, id, basePath);
  const files = [];
  const temGlyph = '<svg class="tem-glyph" width="42" height="38" viewBox="0 0 48 40" fill="currentColor" aria-hidden="true"><path d="M2 5 43 5 36 12H4ZM11 16H22L28 12H34L24 36H19L19 21Z"/><path fill="#ed9e54" d="M41 0 42.6 4.2 47 6 42.6 7.8 41 12 39.3 7.8 35 6 39.3 4.2Z"/></svg>';
  const resource = path => asset('assets/'+path)+'?v='+fingerprint('assets/'+path);
  const stylesheet = name => `<link rel="stylesheet" href="${resource('css/'+name+'.css')}">`;
  const moduleTag = name => `<script type="module" src="${resource('js/'+name+'.js')}"></script>`;
  const exhibits = () => stylesheet('tem3-exhibits')+moduleTag('tem3-exhibits');
  const reading = () => stylesheet('tem3-reading')+moduleTag('tem3-reading');
  const orbitalReadingStyle = () => `<script type="module" src="${asset('assets/js/aurora-reading.js')}?v=${fingerprint('assets/js/aurora-reading.js')}"></script><link rel="stylesheet" href="${asset('assets/css/orbital-reading.css')}?v=${fingerprint('assets/css/orbital-reading.css')}">`;
  function save(path, contents) {const full = resolve(outDir, path);mkdirSync(dirname(full), {recursive:true});writeFileSync(full, contents);files.push(path);}
  const publicInfo = discovery({origin, basePath, data, esc, resource});
  function metadata(locale, route, title, description, cover = publicInfo.cover, work = null) {
    const canonical = origin + href(locale, route);
    const schema = publicInfo.schema(locale, route, canonical, title, description, work);
    return `<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="${route.startsWith('work/') ? '#060b13' : '#080e18'}"><title>${esc(title)}</title><meta name="description" content="${esc(description)}"><link rel="canonical" href="${esc(canonical)}"><link rel="alternate" hreflang="zh-CN" href="${origin + href('zh',route)}"><link rel="alternate" hreflang="en" href="${origin + href('en',route)}"><link rel="alternate" hreflang="x-default" href="${origin + (route ? href('en',route) : basePath)}"><meta property="og:type" content="website"><meta property="og:url" content="${esc(canonical)}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:image" content="${origin + asset(cover)}"><meta property="og:locale" content="${locale === 'en' ? 'en_US' : 'zh_CN'}"><meta property="og:site_name" content="${publicInfo.brand}">${publicInfo.headLinks}<meta name="twitter:card" content="summary_large_image"><link rel="icon" href="${asset('assets/covers/tem-mark.svg')}" type="image/svg+xml"><script type="application/ld+json">${json(schema)}</script>`;
  }
  // Every page shares the same five destinations; narrow screens fold them behind one menu button.
  // Inline, so both documents have opted in before their first frame; reduced motion opts out.
  const viewTransition = '<style>@view-transition{navigation:auto}@media(prefers-reduced-motion:reduce){@view-transition{navigation:none}}</style>';
  function navItems(locale, route, active, contactLink = 'href="#contact"') {
    const other = locale === 'en' ? 'zh' : 'en';
    const home = href(locale);
    const works = route==='work/' ? href(locale,'work/') : home+'#works';
    const about = route==='about/' ? href(locale,'about/') : home+'#about';
    return `<a ${active === 'work' ? 'aria-current="page"' : ''} href="${works}">${choose(locale,'作品','Work')}</a><a class="universe-nav" href="${home}#lab">${choose(locale,'实验室','Lab')}</a><a ${active === 'about' ? 'aria-current="page"' : ''} href="${about}">${choose(locale,'关于我','About')}</a><a class="contact-nav" ${contactLink}>${choose(locale,'联系','Contact')}</a><a class="language-switch" data-language-switch lang="${other === 'en' ? 'en' : 'zh-CN'}" hreflang="${other === 'en' ? 'en' : 'zh-CN'}" href="${href(other,route)}" aria-label="${choose(locale,'Switch to English','切换到中文')}">${other === 'en' ? 'English' : '中文'}</a>`;
  }
  function menuToggle(locale, controls) {
    return `<button type="button" class="menu-toggle" data-menu-toggle aria-expanded="false" aria-controls="${controls}"><span>${choose(locale,'菜单','Menu')}</span><i aria-hidden="true"></i></button>`;
  }
  function navigation(locale, route, active, projectBar) {
    return `<a class="skip-link" href="#content">${choose(locale,'跳到正文','Skip to content')}</a><header class="site-header"><nav class="shell site-nav" aria-label="${choose(locale,'主导航','Main navigation')}"><a class="wordmark" href="${href(locale)}">${route==='poetry/'?'':temGlyph}TEM <span>—</span></a>${projectBar}${menuToggle(locale,'siteMenu')}<div class="nav-links" id="siteMenu">${navItems(locale,route,active)}</div></nav></header>`;
  }
  function contact(locale, profile) {
    const email = profile.links.find(link => link.url.includes('gmail.com'));
    const github = profile.links.find(link => link.url.includes('github.com'));
    return `<section id="contact" class="contact-strip"><div><span class="eyebrow">OPEN A CHANNEL</span><h2>${choose(locale,'让下一个世界，从对话开始。','Let’s make the next world.')}</h2><p>${choose(locale,'游戏系统策划、AI 产品原型与技术实现合作。也欢迎创作交流。','Game systems, AI product prototypes, and implementation. Creative conversations are welcome too.')}<br>Jiangsu, China · UTC+8</p></div><div class="contact-links"><a href="${esc(email.url)}">${esc(email.url.slice(7))} ↗</a>${github ? `<a href="${esc(github.url)}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>` : ''}</div></section>`;
  }
  function footer(locale) {return `<footer class="site-footer"><span>© 2026 ${publicInfo.authorLink(locale)}</span><span>${choose(locale,'理解过去，生活当下，畅想未来。','Understand the past. Live in the present. Imagine the future.')}</span><a href="${href(locale,'poetry/')}">${choose(locale,'阅读诗集 ↗','Read the poetry ↗')}</a></footer>`;}
  // The standalone crystal viewer imports Three by name; a page that shows it declares where that name points.
  const threeImportMap = `<script type="importmap">{"imports":{"three":"${asset('assets/vendor/three-0.161.0/build/three.module.js')}"}}</script>`;
  const transitionStyles = () => `<link rel="stylesheet" href="${asset('assets/css/page-transitions.css')}?v=${fingerprint('assets/css/page-transitions.css')}">`;
  // Modules run after parsing; render-blocking keeps pagereveal registration ahead of the first frame.
  const transitionScript = () => `<script type="module" blocking="render" src="${asset('assets/js/page-transitions.js')}?v=${fingerprint('assets/js/page-transitions.js')}"></script>`;
  const exhibitionAssets = () => `<link rel="stylesheet" href="${asset('assets/css/exhibition-motion.css')}?v=${fingerprint('assets/css/exhibition-motion.css')}"><script type="module" src="${asset('assets/js/exhibition-motion.js')}?v=${fingerprint('assets/js/exhibition-motion.js')}"></script>`;
  function documentPage(locale, route, title, description, body, active = 'work', cover, schema, head = '', projectBar = '') {
    const d = localizedData(data, locale);
    // Case studies, About and poetry share one reading theme; each keeps a class of its own for its layout.
    const pageClass = route === 'work/' ? 'portfolio-page' : route.startsWith('work/') ? 'reading-page case-page' : route === 'about/' ? 'reading-page about-page' : route === 'poetry/' ? 'reading-page poems-page' : '';
    const storyStyle = /^(?:about\/|work\/.+)/.test(route) ? `<link rel="stylesheet" href="${asset('assets/css/case-story.css')}?v=${fingerprint('assets/css/case-story.css')}">` : '';
    const readingStyle = `<link rel="stylesheet" href="${asset('assets/css/reading-polish.css')}?v=${fingerprint('assets/css/reading-polish.css')}">`;
    return `<!doctype html><html lang="${locale === 'en' ? 'en' : 'zh-CN'}"><head>${metadata(locale,route,title,description,cover,schema)}${head}${['work/yuanmo/','work/dafeiyu/','work/anyao/','work/esp32-learn/','work/poetry/'].includes(route)?threeImportMap+exhibits():''}<link rel="stylesheet" href="${asset('assets/css/fonts.css')}?v=${fingerprint('assets/css/fonts.css')}"><link rel="stylesheet" href="${asset('assets/css/international-site.css')}?v=${fingerprint('assets/css/international-site.css')}">${transitionStyles()}${storyStyle}${readingStyle}${route==='about/'||route.startsWith('work/')?orbitalReadingStyle():''}${viewTransition}<script type="module" src="${asset('assets/js/international-static-fast.js')}?v=${fingerprint('assets/js/international-static-fast.js')}"></script>${transitionScript()}${route.startsWith('work/')?'':reading()}</head><body${pageClass?` class="${pageClass}"`:''}${route.startsWith('work/') && route!=='work/' ? ` data-project="${esc(route.split('/')[1])}"` : ''}>${navigation(locale,route,active,projectBar)}<main id="content" class="shell">${body}${contact(locale,d.profile)}</main><div class="shell">${footer(locale)}</div></body></html>`;
  }
  // Legacy archive URLs retain their editorial order; case controls use the homepage sequence.
  function orderedProjects(d) {
    const works = d.works.filter(w => categories[w.sector]);
    const order = data.international.order || [];
    return [...order.map(id => works.find(w => w.id === id)).filter(Boolean), ...works.filter(w => !order.includes(w.id))];
  }
  function projectWallOrder(d) {
    const featuredIds = new Set(data.international.featured.map(entry=>entry.id));
    const archive = orderedProjects(d);
    return [...Array.from(featuredIds,id=>archive.find(w=>w.id===id)).filter(Boolean),...archive.filter(w=>!featuredIds.has(w.id))];
  }
  // Evidence a recruiter scans for first: an award, something to open, the source.
  function badges(locale, work) {
    const list = [];
    if (data.international.awards?.includes(work.id)) list.push(['award', choose(locale,'获奖','Award')]);
    if (/^https:\/\//.test(work.play?.url || '')) list.push(['live', work.sector === 'forge' ? choose(locale,'可试玩','Playable') : choose(locale,'在线体验','Live demo')]);
    if ((work.links || []).some(link => /^https:\/\/github\.com\//.test(link.url))) list.push(['source', choose(locale,'开源','Open source')]);
    // A completion or participation certificate counts too, unless an award already speaks for it.
    if (!list.some(([kind]) => kind === 'award') && (work.images || []).some(image => /^assets\/certificates\//.test(image.src))) list.push(['certificate', choose(locale,'参赛证明','Certificate')]);
    return list;
  }
  const badgeMarkup = (list, limit = list.length) => list.slice(0, limit).map(([kind,label]) => `<span class="ribbon-badge" data-badge="${kind}">${esc(label)}</span>`).join('');
  // Responsive WebP copies (scripts/build-covers.py) with the original JPEG as the fallback.
  const coverSets = (() => {try {return JSON.parse(readFileSync(resolve(workspace,'assets/covers/r/manifest.json'),'utf8'));} catch {return {};}})();
  function picture(cover, {alt = '', sizes, className = '', loading = 'lazy', priority = false, width = 960, height = 600}) {
    const set = coverSets[cover];
    const attributes = `${className ? `class="${className}" ` : ''}src="${asset(cover)}" alt="${esc(alt)}" width="${set?.width || width}" height="${set?.height || height}" loading="${loading}" decoding="async"${priority ? ' fetchpriority="high"' : ''}`;
    if (!set) return `<img ${attributes}>`;
    return `<picture><source type="image/webp" srcset="${set.variants.map(v => `${asset(v.src)} ${v.width}w`).join(', ')}" sizes="${sizes}"><img ${attributes}></picture>`;
  }
  // Natural size of a local JPEG or PNG, so certificates reserve their own proportions before they load.
  function imageSize(path) {
    try {
      const bytes = readFileSync(resolve(workspace, path));
      if (bytes.toString('latin1', 1, 4) === 'PNG') return {width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20)};
      for (let at = 2; at + 9 < bytes.length && bytes[at] === 0xff; at += 2 + bytes.readUInt16BE(at + 2)) {
        const marker = bytes[at + 1];
        if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return {width: bytes.readUInt16BE(at + 7), height: bytes.readUInt16BE(at + 5)};
      }
    } catch {}
    return null;
  }
  const previewFile = id => existsSync(resolve(workspace, `assets/videos/previews/${id}.mp4`)) ? `assets/videos/previews/${id}.mp4` : '';
  function workIndex(locale, d) {
    const ordered = orderedProjects(d), pad = value => String(value).padStart(2,'0');
    const email = d.profile.links.find(link => link.url.includes('gmail.com'));
    const social = d.profile.links.find(link => link.url.includes('douyin.com'));
    const github = d.profile.links.find(link => link.url.includes('github.com'));
    const githubLink = label => github ? `<a href="${esc(github.url)}" target="_blank" rel="noopener noreferrer">${label} ↗</a>` : '';
    const intro = data.international.intro[locale];
    const title = choose(locale,'王乾辉 Tem · 游戏与 AI 产品策划作品集','Wang Qianhui (Tem) · Game & AI Product Design');
    const description = choose(locale,'王乾辉（Tem）的游戏与 AI 产品策划作品集：玩法系统、互动叙事与 Agent 原型，辅以硬件实现。精选案例注明个人角色、设计决策与现有证据。','Game and AI product design by Wang Qianhui (Tem): systems, interactive narrative, and agent prototypes, supported by hardware implementation. Selected cases explain my role, design decisions, and available evidence.');
    const palettes = {dafeiyu:['#0c2034','#fff0d3'],growth:['#081b28','#d5edf5'],yuanmo:['#10192e','#d6e5fc'],zhihu:['#071e27','#d0edf2'],ming:['#0c182b','#dce9fb'],epoch:['#090f22','#d3e1ff'],rebirth:['#0d1b25','#cfeaf3'],kun:['#101a31','#d9e4fa'],novel:['#13182e','#e0e4ff'],poetry:['#101c2b','#dbeaf4'],'esp32-learn':['#06222b','#ccf4f6'],'eufy-petlink':['#0a202b','#d5eef3'],anyao:['#0b1f24','#d3eeec'],'whale-heist':['#071a2c','#d0eaf8']};
    const notes = work => data.international.projectCards?.[work.id]?.[locale] || {};
    const summary = work => notes(work).summary || work.subtitle || '';
    const result = work => notes(work).result || work.status || '';
    const role = work => work.contribution?.role || work.role || '';
    const counts = Object.fromEntries(Object.keys(categories).map(id => [id, ordered.filter(w => w.sector === id).length]));
    const shortLabels = {forge:['游戏','Games'],lumen:['影像','AI film'],echo:['文学','Writing'],nexus:['技术','Tech']};
    const archiveImage = work => work.evidence?.type==='image' ? work.evidence.src : work.cover;
    const projectStrip = ordered.map((work,index)=>{
      const [background, ink] = palettes[work.id] || palettes.growth;
      const list = badges(locale, work), play = /^https:\/\//.test(work.play?.url || '') ? work.play.url : '';
      const visual = archiveImage(work), focus = data.international.coverFocus?.[work.id], set = coverSets[visual] || imageSize(visual);
      // The expanded cover takes its own proportions, so text baked into wide artwork is never cropped.
      const aspect = set ? (set.width / set.height).toFixed(3) : '1.600';
      const label = [work.title, ...list.map(([,text]) => text)].join(' · ');
      return `<article class="ribbon-item" data-ribbon-item data-project-id="${esc(work.id)}" data-project-category="${esc(work.sector)}" style="--ribbon-aspect:${aspect}${focus ? `;--ribbon-image-x:${esc(focus)}` : ''}"><a class="ribbon-link" href="${workHref(locale,work.id)}" data-title="${esc(work.title)}" data-category="${esc(category(locale,work.sector))}" data-year="${esc(work.year)}" data-summary="${esc(summary(work))}" data-role="${esc(role(work))}" data-result="${esc(result(work))}" data-badges="${esc(JSON.stringify(list))}"${play ? ` data-play="${esc(play)}"` : ''}${previewFile(work.id) ? ` data-preview="${asset(previewFile(work.id))}"` : ''} data-background="${background}" data-ink="${ink}" aria-label="${esc(label)} — ${choose(locale,'查看案例','View case study')}"><span class="ribbon-cover">${picture(visual, {alt: work.title, sizes: '(max-width: 799px) 78vw, min(36vw, 54vh)', loading: 'lazy', priority: false})}${list.length ? `<span class="ribbon-badges" aria-hidden="true">${badgeMarkup(list, 2)}</span>` : ''}<span class="ribbon-item-number" aria-hidden="true">${pad(index+1)}</span></span><span class="ribbon-item-title" aria-hidden="true">${esc(work.title)}</span></a></article>`;
    }).join('');
    // The same projects as a scannable list: number, title, my role, outcome, type and year.
    const listView = `<section class="ribbon-list" data-ribbon-list aria-labelledby="ribbonListHeading" hidden><h2 class="sr-only" id="ribbonListHeading">${choose(locale,'作品列表','Project list')}</h2><ol class="ribbon-list-items">${ordered.map((work,index)=>`<li class="ribbon-row" data-ribbon-row data-project-id="${esc(work.id)}" data-project-category="${esc(work.sector)}"><a class="ribbon-row-link" href="${workHref(locale,work.id)}"><span class="ribbon-row-number" aria-hidden="true">${pad(index+1)}</span><span class="ribbon-row-thumb">${picture(archiveImage(work), {sizes: '112px', width: 112, height: 70})}</span><span class="ribbon-row-main"><span class="ribbon-row-title">${esc(work.title)}</span><span class="ribbon-row-role">${esc(role(work))}</span><span class="ribbon-row-meta">${esc(category(locale,work.sector))} · ${esc(work.year)}</span></span><span class="ribbon-row-result">${esc(result(work))}</span><span class="ribbon-badges">${badgeMarkup(badges(locale, work))}</span><span class="ribbon-row-arrow" aria-hidden="true">↗</span></a></li>`).join('')}</ol></section>`;
    const toolbar = `<div class="ribbon-toolbar"><div class="ribbon-views" role="group" aria-label="${choose(locale,'浏览方式','View')}">${[['featured',choose(locale,'精选','Selected')+' 3'],['grid',choose(locale,'全部作品','All projects')+' '+ordered.length],['list',choose(locale,'列表','List')],['ribbon',choose(locale,'作品带','Ribbon')]].map(([mode,label])=>`<button type="button" data-ribbon-view="${mode}" aria-pressed="${mode==='grid'}" title="${label}"><span class="ribbon-view-label">${label}</span></button>`).join('')}</div><div class="ribbon-filters" role="group" aria-label="${choose(locale,'按类型筛选作品','Filter projects by type')}"><button type="button" data-ribbon-filter="all" aria-pressed="true"><span class="label-long">${choose(locale,'全部','All')}</span><span class="label-short">${choose(locale,'全部','All')}</span><span class="ribbon-filter-count">${ordered.length}</span></button>${Object.keys(categories).filter(id=>counts[id]).map(id=>`<button type="button" data-ribbon-filter="${id}" aria-pressed="false"><span class="label-long">${category(locale,id)}</span><span class="label-short">${shortLabels[id][locale==='en'?1:0]}</span><span class="ribbon-filter-count">${counts[id]}</span></button>`).join('')}</div></div>`;
    const featured = new Map((data.international.featured || []).map((entry,index)=>[entry.id,{...entry[locale],index}]));
    const browse = `<section class="portfolio-browse" id="portfolioBrowse" data-browse aria-labelledby="browseHeading" tabindex="-1"><header class="browse-heading"><span class="eyebrow">TEM / ARCHIVE</span><h2 id="browseHeading" data-browse-heading>${choose(locale,'全部作品','All projects')}</h2><p data-browse-description>${choose(locale,'游戏与交互、AI 影像、文学与世界观、技术实验。','From game systems and AI films to fiction and connected devices.')}</p><span class="browse-count" data-browse-count>${ordered.length}${choose(locale,' 件作品',' projects')}</span></header><div class="browse-grid">${projectWallOrder(d).map((work,number)=>{
      const selection=featured.get(work.id), proof=selection?.proof || summary(work);
      const visual=work.evidence?.type==='image'?work.evidence.src:work.cover;
      const mediaSizes = selection ? '(max-width: 1496px) 92vw, 1400px' : '(max-width: 799px) 92vw, 46vw';
      return `<a class="browse-card" data-browse-card data-project-id="${esc(work.id)}" data-project-category="${esc(work.sector)}" data-featured="${Boolean(selection)}"${previewFile(work.id) ? ` data-exhibition-preview="${asset(previewFile(work.id))}"` : ''} data-featured-order="${selection ? selection.index+1 : 'archive'}" href="${workHref(locale,work.id)}"><figure class="browse-media">${picture(visual,{alt:work.title,sizes:mediaSizes,loading:selection?'eager':'lazy',priority:selection?.index===0})}${work.evidence?.src?`<figcaption>${choose(locale,'历史界面 · 局部','Historical interface crop')}</figcaption>`:''}</figure><div class="browse-card-copy"><div class="browse-topline"><span class="browse-sequence" aria-hidden="true">${pad(number+1)}</span><span class="browse-capability">${esc(selection?.capability || category(locale,work.sector))}</span></div><h3 class="browse-title">${esc(work.title)}</h3><p class="browse-proof">${esc(proof)}</p><dl class="browse-facts"><div><dt>${choose(locale,'我的职责','My role')}</dt><dd class="browse-role">${esc(role(work))}</dd></div><div><dt>${choose(locale,'交付成果','Outcome')}</dt><dd class="browse-result">${esc(result(work))}</dd></div></dl><div class="browse-card-bottom"><span class="ribbon-badges">${badgeMarkup(badges(locale,work),2)}</span><span class="browse-cta">${choose(locale,'查看案例','Read case study')} <span aria-hidden="true">↗</span></span></div></div></a>`;
    }).join('')}</div><a class="browse-all" href="?view=grid" data-browse-all hidden>${choose(locale,'查看全部 '+ordered.length+' 件作品','Explore all '+ordered.length+' projects')} <span aria-hidden="true">→</span></a></section>`;
    const introBlock = `<section class="ribbon-intro" aria-labelledby="ribbonPageTitle"><h1 id="ribbonPageTitle"><span class="ribbon-intro-name" translate="no">${esc(intro.name)}</span><span class="exhibition-statement"><span>${choose(locale,'把想法变成','Ideas, made')}</span><span>${choose(locale,'可体验的作品。','into experiences.')}</span></span><span class="ribbon-intro-role">${intro.role.map(track=>`<span class="ribbon-intro-track"><small>${esc(track.label)}</small><span class="ribbon-intro-track-text">${esc(track.text)}</span></span>`).join('')}</span></h1><p class="ribbon-intro-text">${esc(intro.text)}</p><ul class="ribbon-intro-proof">${[`${choose(locale,`${ordered.length} 件作品`,`${ordered.length} projects`)} · ${intro.proof[0]}`, ...intro.proof.slice(1)].map((item,i)=>i===0?`<li><a href="${href(locale,'about/')}#saig">${esc(item)} ↗</a></li>`:`<li>${esc(item)}</li>`).join('')}</ul><div class="ribbon-intro-actions"><a class="ribbon-intro-cv" href="${href(locale,'about/')}#experience">${choose(locale,'履历与荣誉','Experience')} <span aria-hidden="true">↗</span></a><a class="ribbon-intro-contact" href="${href(locale,'about/')}#contact" data-about-open>${choose(locale,'联系我','Contact me')} <span aria-hidden="true">→</span></a></div></section>`;
    const modelViewer = `<figure class="ribbon-model" data-tem-viewer data-state="loading" data-model-url="${asset('assets/models/tem3/badge.glb')}?v=${fingerprint('assets/models/tem3/badge.glb')}"><div class="ribbon-model-aura" aria-hidden="true"></div><canvas class="ribbon-model-canvas" data-tem-canvas tabindex="0" role="img" aria-label="${choose(locale,'Tem 交互式 3D 水晶标志。拖动旋转，滚轮缩放，方向键调整视角，回车唤醒，Home 重置。','Interactive Tem 3D crystal. Drag to rotate, scroll to zoom, use arrow keys to turn, Enter to energize, and Home to reset.')}" aria-describedby="temModelHint"></canvas><div class="ribbon-model-fallback" aria-hidden="true"><span>T</span></div><figcaption class="ribbon-model-caption"><small id="temModelHint">${choose(locale,'拖动旋转 · 点击唤醒','Drag to rotate · Click to energize')}</small></figcaption><div class="ribbon-model-controls"><button type="button" data-tem-reset tabindex="-1" disabled>${choose(locale,'重置视角','Reset view')}</button><button type="button" data-tem-pulse tabindex="-1" disabled>${choose(locale,'唤醒','Energize')} <span aria-hidden="true">↗</span></button></div></figure>`;
    // The panel names the project at the reader's focus; JavaScript keeps it in step with the ribbon.
    const first = ordered[0], firstBadges = badges(locale, first);
    const step = (direction, disabled) => `<button type="button" class="ribbon-step" data-ribbon-${direction} aria-label="${direction === 'prev' ? choose(locale,'上一个作品','Previous project') : choose(locale,'下一个作品','Next project')}" aria-disabled="${disabled}"><span aria-hidden="true">${direction === 'prev' ? '←' : '→'}</span></button>`;
    const current = `<section class="ribbon-current" data-ribbon-current aria-labelledby="ribbonCurrentHeading"><h2 class="sr-only" id="ribbonCurrentHeading">${choose(locale,'当前作品','Current project')}</h2><div class="ribbon-current-bar">${step('prev', true)}<span class="ribbon-current-position" data-current-position>01 / ${pad(ordered.length)}</span>${step('next', false)}<span class="ribbon-current-meta"><span data-current-category>${esc(category(locale,first.sector))}</span><span data-current-year>${esc(first.year)}</span></span></div><a class="ribbon-current-title" data-current-link href="${workHref(locale,first.id)}"><span class="sr-only">${choose(locale,'查看项目：','Open project: ')}</span><span data-current-title${/\s/.test(first.title) ? ' class="is-spaced"' : ''}>${esc(first.title.replace(/·/g, '⁠·'))}</span><span class="ribbon-current-arrow" aria-hidden="true">↗</span></a><p class="ribbon-current-summary" data-current-summary>${esc(summary(first))}</p><p class="ribbon-current-facts"><span class="ribbon-fact"><span class="ribbon-fact-label">${choose(locale,'角色','Role')}</span><span data-current-role>${esc(role(first))}</span></span><span class="ribbon-fact"><span class="ribbon-fact-label">${choose(locale,'成果','Outcome')}</span><span data-current-result>${esc(result(first))}</span></span><span class="ribbon-badges" data-current-badges>${badgeMarkup(firstBadges)}</span></p><p class="ribbon-help"><span class="ribbon-help-pointer">${choose(locale,'滚动或拖动浏览 · 键盘 ← → 逐个切换','Scroll or drag to browse · Press ← → to step through')}</span><span class="ribbon-help-touch">${choose(locale,'滑动浏览','Swipe to browse')}</span></p></section>`;
    const about = `<dialog class="ribbon-about" id="ribbonContact" aria-labelledby="ribbonAboutTitle"><button type="button" class="ribbon-about-close" data-about-close>${choose(locale,'关闭','CLOSE')}</button><h2 class="sr-only" id="ribbonAboutTitle">${choose(locale,'联系与简介','Contact & profile')}</h2><div class="ribbon-about-title" aria-hidden="true"><span>TEM</span><span>WANG</span></div><div class="ribbon-about-copy"><p class="ribbon-about-lead">${choose(locale,'让下一个世界，从对话开始。','Let’s make the next world.')}</p><p>${choose(locale,'游戏系统策划、AI 产品原型与技术实现合作。也欢迎创作交流。','Game systems, AI product prototypes, and implementation. Creative conversations are welcome too.')}<br>Jiangsu, China · UTC+8</p><div class="ribbon-about-links"><a href="${esc(email.url)}">${esc(email.url.slice(7))} ↗</a>${githubLink('GITHUB')}<a href="${esc(social.url)}" target="_blank" rel="noopener noreferrer">DOUYIN ↗</a></div><p>${choose(locale,'我是王乾辉，主要做游戏与 AI 产品策划，连接玩法、叙事与系统；也通过原型开发和硬件实现，把设计推进到可以体验的交付。','I’m <span translate="no">Wang Qianhui</span>, a game and AI product designer connecting play, narrative, and systems. Prototyping and hardware help me turn those designs into work people can experience.')}</p><div class="ribbon-about-links"><a href="${href(locale,'about/')}">${choose(locale,'完整介绍','FULL PROFILE')} ↗</a><a href="${href(locale,'poetry/')}">${choose(locale,'原创诗集','POETRY')} ↗</a></div></div><div class="ribbon-about-details"><section><h3>${choose(locale,'创作领域','PRACTICE')}</h3><ul>${Object.keys(categories).map(id=>`<li>${category(locale,id)}</li>`).join('')}</ul></section><section><h3>${choose(locale,'经历与记录','EXPERIENCE & RECORDS')}</h3><ul>${d.profile.resume.recognition.slice(0,4).map(item=>`<li><small>${esc(item.kind)}</small><span>${esc(item.title)}</span></li>`).join('')}</ul></section><a href="${href(locale)}">${choose(locale,'进入创作宇宙','ENTER THE UNIVERSE')} ↗</a></div><div class="ribbon-about-credit" translate="no">TEM · WANG QIANHUI © 2026</div></dialog>`;
    const header = `<header class="ribbon-header"><a class="ribbon-wordmark" href="${href(locale)}" aria-label="Tem — ${choose(locale,'创作宇宙','Home')}">${temGlyph}TEM</a><nav class="ribbon-nav" aria-label="${choose(locale,'主导航','Main navigation')}">${menuToggle(locale,'ribbonMenu')}<div class="ribbon-menu" id="ribbonMenu">${navItems(locale,'work/','work',`href="${href(locale)}#contact" data-about-open`)}</div></nav></header>`;
    // Expanded projects: the cover moves right and this column carries every fact, so no title ever sits on an image.
    const caption = `<div class="ribbon-project-caption" data-ribbon-caption><div class="ribbon-project-info"><div class="ribbon-project-meta"><span data-ribbon-position>01 / ${pad(ordered.length)}</span><span data-ribbon-category></span><span data-ribbon-year></span></div><h2 class="ribbon-project-title" data-ribbon-title></h2><p class="ribbon-project-summary" data-ribbon-summary></p><dl class="ribbon-project-facts"><div><dt>${choose(locale,'我的角色','My role')}</dt><dd data-ribbon-role></dd></div><div><dt>${choose(locale,'成果','Outcome')}</dt><dd data-ribbon-result></dd></div></dl><p class="ribbon-badges" data-ribbon-badges></p><div class="ribbon-project-actions"><a class="ribbon-explore" data-ribbon-open href="${workHref(locale,first.id)}">${choose(locale,'查看案例','Read the case study')} <span aria-hidden="true">↗</span></a><a class="ribbon-play" data-ribbon-play href="${esc(first.play?.url || workHref(locale,first.id))}" target="_blank" rel="noopener noreferrer" data-label-play="${choose(locale,'试玩','Play')}" data-label-live="${choose(locale,'在线体验','Try it live')}" hidden>${choose(locale,'试玩','Play')} <span aria-hidden="true">↗</span></a></div><div class="ribbon-project-steps">${step('prev', true)}${step('next', false)}</div></div><button type="button" class="ribbon-collapse" data-ribbon-collapse aria-label="${choose(locale,'返回作品总览','Return to project overview')}">×</button></div>`;
    const footer = `<footer class="ribbon-footer"><div class="ribbon-identity"><span>© 2026 ${publicInfo.authorLink(locale)}</span><span>JIANGSU, CHINA · UTC+8</span></div><div class="ribbon-links"><a href="${esc(email.url)}">EMAIL</a>${githubLink('GITHUB')}<a href="${esc(social.url)}" target="_blank" rel="noopener noreferrer">DOUYIN ↗</a></div></footer>`;
    return `<!doctype html><html lang="${locale==='en'?'en':'zh-CN'}"><head>${metadata(locale,'work/',title,description)}<meta name="color-scheme" content="light dark">${threeImportMap}<link rel="stylesheet" href="${asset('assets/css/fonts.css')}?v=${fingerprint('assets/css/fonts.css')}"><link rel="stylesheet" href="${asset('assets/css/international-site.css')}?v=${fingerprint('assets/css/international-site.css')}">${transitionStyles()}<link rel="stylesheet" href="${asset('assets/css/portfolio-browse.css')}?v=${fingerprint('assets/css/portfolio-browse.css')}">${viewTransition}<script type="module" src="${asset('assets/js/international-static-fast.js')}?v=${fingerprint('assets/js/international-static-fast.js')}"></script>${transitionScript()}<link rel="stylesheet" href="${asset('assets/css/archive-exhibition.css')}?v=${fingerprint('assets/css/archive-exhibition.css')}">${exhibitionAssets()}${orbitalReadingStyle()}${reading()}</head><body class="portfolio-page ribbon-page" data-view="grid"><a class="skip-link" href="#portfolioBrowse" data-skip-projects>${choose(locale,'跳到作品','Skip to projects')}</a>${header}<main id="content" class="ribbon-gallery" aria-labelledby="ribbonPageTitle" tabindex="-1"><p class="sr-only">${choose(locale,'用顶部按钮按类型筛选，或切换为列表。作品带中滚动、拖动或用 ← → 键逐个浏览，当前作品的编号、标题、我的角色与成果显示在作品带下方。点击图片直接查看案例。','Use the buttons at the top to filter by type or switch to a list. In the ribbon, scroll, drag, or press ← → to step through the projects; the current project’s number, title, my role, and its outcome appear below. Select any cover to open the case study.')}</p><div class="ribbon-side">${introBlock}${modelViewer}</div>${toolbar}<div class="ribbon-horizon" aria-hidden="true"></div><span class="ribbon-anchor" aria-hidden="true"></span><div class="ribbon-stage" id="projects" tabindex="-1" aria-label="${choose(locale,'作品带','Project ribbon')}"><div class="ribbon-track">${projectStrip}</div></div>${current}${caption}${listView}${browse}<p class="sr-only" data-ribbon-announce aria-live="polite" aria-atomic="true"></p></main>${footer}${about}<noscript><style>body.ribbon-page[data-view=featured] .browse-card[data-featured=false]{display:block}body.ribbon-page[data-view=featured] .browse-heading,body.ribbon-page .ribbon-toolbar,body.ribbon-page .browse-all{display:none}</style><p class="ribbon-noscript">${choose(locale,'全部作品已展开，点击图片或标题进入案例。','All projects are shown. Select an image or title to open a case study.')}</p></noscript></body></html>`;
  }
  function casePage(locale, d, work) {
    const study = data.international.caseStudies[work.id]?.[locale];
    const narrative = data.international.caseNarratives?.[work.id]?.[locale];
    const hasVideo = Boolean(work.video), hasGuide = Boolean(data.international.guides[work.id]);
    // Explicit hero evidence wins over gallery records. Certificates and event
    // credentials stay in their evidence section; they never stand in for a product.
    const imageRecord = value => typeof value === 'string' ? {src:value} : value;
    const productImage = value => {
      const image = imageRecord(value);
      if (!image?.src || !/\.(?:avif|gif|jpe?g|png|svg|webp)(?:[?#].*)?$/i.test(image.src)) return null;
      if (/(?:^|\/)certificates?\//i.test(image.src) || /(?:cert(?:ificate)?[-_.]|[-_.]cert(?:ificate)?\b|agenda)/i.test(image.src) || /证书|凭证|获奖证|讲师证|议程|\bcertificate\b|\bagenda\b/i.test(image.caption || '')) return null;
      return image;
    };
    const heroImage = productImage(work.evidence?.type === 'image' ? work.evidence : null)
      || productImage(work.heroImage) || (work.images || []).map(productImage).find(Boolean);
    const sourceLinks = [...(work.links || [])];
    if (work.play?.url && !sourceLinks.some(l => l.url === work.play.url)) sourceLinks.push({label:choose(locale,'打开作品','Open project'),url:work.play.url});
    const links = sourceLinks.filter(l => /^https:\/\//.test(l.url));
    const availability = work.collection === 'poetry' ? choose(locale,'中英双语阅读','Bilingual reading') : links.length ? choose(locale,'外部发布入口 · 原作中文','External release · Original in Chinese') : hasVideo ? choose(locale,'视频展示 · 原作中文','Video showcase · Original in Chinese') : choose(locale,'项目档案 · 原作中文','Project archive · Original in Chinese');
    const sections = [['overview',choose(locale,'关于作品','Overview')],...(hasVideo?[['film',choose(locale,'作品影像','Project film')]]:[]),...(study?[['design',choose(locale,'设计过程','Design approach')]]:[]),...(work.value?[['value',choose(locale,'功能与价值','Features & value')]]:[]),...(work.contribution?[['contribution',choose(locale,'个人贡献','My contribution')],['outcome',choose(locale,'交付结果','Outcome')]]:[]),...(work.images?.length?[['evidence',choose(locale,'证书与记录','Certificates & records')]]:[]),['access',choose(locale,'作品入口','Access')]];
    const notes = data.international.projectCards?.[work.id]?.[locale];
    const projectURL = links.find(link=>link.url===work.play?.url)?.url;
    const primaryAction = work.collection === 'poetry'
      ? `<a class="button-primary" href="${href(locale,'poetry/')}">${choose(locale,'阅读诗集','Read the collection')} <span aria-hidden="true">→</span></a>`
      : projectURL
        ? `<a class="button-primary" href="${esc(projectURL)}" target="_blank" rel="noopener noreferrer">${work.sector==='forge'?choose(locale,'试玩作品','Play the project'):choose(locale,'打开项目','Open the project')} <span aria-hidden="true">↗</span></a>`
        : `<a class="button-primary" href="#${hasVideo?'film':study?'design':'overview'}">${hasVideo?choose(locale,'观看演示','Watch the demo'):study?choose(locale,'查看设计','Explore the design'):choose(locale,'阅读作品介绍','Read about the work')} <span aria-hidden="true">↓</span></a>`;
    const heroActions = `<div class="case-hero-actions">${primaryAction}${projectURL&&hasVideo?`<a class="button-secondary" href="#film">${choose(locale,'观看演示','Watch the demo')} <span aria-hidden="true">↓</span></a>`:work.contribution?`<a class="button-secondary" href="#contribution">${choose(locale,'我的贡献','My contribution')} <span aria-hidden="true">↓</span></a>`:''}</div>`;
    const mediaNote = hasGuide ? choose(locale,'英文作品导览字幕说明项目背景与设计，并非音频逐句翻译。原始视频与音轨保留。','English project-guide subtitles provide context and design notes; they are not a dialogue transcript. The original video and audio are preserved.') : choose(locale,'保留原始中文视频。英文项目介绍见本页。','Original Chinese-language video. Read the English project overview on this page.');
    const film = hasVideo ? `<figure id="film" class="case-evidence-media" data-evidence-kind="video"><div class="case-evidence-frame"><video controls playsinline preload="none" poster="${asset(work.videoPoster || work.cover)}" aria-label="${esc(work.title)}"><source src="${asset(work.video)}" type="video/mp4">${hasGuide?`<track kind="subtitles" src="${asset('assets/captions/'+work.id+'-en.vtt')}" srclang="en" label="English project guide" ${locale==='en'?'default':''}>`:''}<a href="${asset(work.video)}">${choose(locale,'打开视频','Open video')}</a></video><img class="case-evidence-print-poster" src="${asset(work.videoPoster || work.cover)}" alt="${esc(work.title)}" loading="lazy" decoding="async"></div><figcaption><span class="case-evidence-tag">${choose(locale,'作品视频 · 点击播放','Project video · Play to watch')}</span><details class="case-evidence-note"><summary>${choose(locale,'原片与字幕说明','Video & subtitle notes')}</summary><small>${mediaNote}</small></details></figcaption></figure>`:'';
    const heroMedia = film || (() => {
      const image = heroImage || {src:work.cover};
      const size = imageSize(image.src) || {width:1200,height:750};
      const label = heroImage ? choose(locale,'产品界面与实物记录','Product interface & documentation') : choose(locale,'项目封面 · 非运行演示','Project cover · Not a live demonstration');
      return `<figure class="case-evidence-media" data-evidence-kind="${heroImage?'image':'cover'}"><a class="case-evidence-frame case-evidence-image-link" href="${asset(image.src)}" data-case-media target="_blank" rel="noopener noreferrer" aria-label="${esc(choose(locale,'查看原图：','View full image: ')+(image.caption || work.title))}">${picture(image.src, {className:'case-cover',alt:image.alt || image.caption || work.title,sizes:'(max-width: 1440px) 92vw, 1320px',loading:'eager',priority:true,width:size.width,height:size.height})}</a><figcaption><span class="case-evidence-tag">${label}</span>${image.caption?`<span class="case-evidence-caption">${esc(image.caption)}</span>`:''}</figcaption></figure>`;
    })();
    const narrativeURL = work.id === 'anyao' && projectURL ? projectURL : hasVideo ? '#film' : '#caseMedia';
    const narrativeSource = narrative ? `<a class="text-link" href="${esc(narrativeURL)}"${/^https:/.test(narrativeURL)?' target="_blank" rel="noopener noreferrer"':''}>${esc(narrative.evidence)} ↗</a>` : '';
    const design = narrative
      ? `<section id="design" class="case-section case-story" data-design-illustration="true"><span class="eyebrow">DESIGN & EVIDENCE</span><h2>${esc(narrative.title)}</h2><p class="case-story-note">${esc(narrative.note)}</p><ol class="case-story-steps">${narrative.steps.map((step,index)=>`<li><span class="case-story-number" aria-hidden="true">${String(index+1).padStart(2,'0')}</span><div><h3>${esc(step.title)}</h3><p>${esc(step.text)}</p></div></li>`).join('')}</ol><div class="case-story-verify"><h3>${choose(locale,'如何验证','How to verify')}</h3><p>${esc(narrative.verify)}</p>${narrativeSource}</div></section>`
      : study ? `<section id="design" class="case-section"><span class="eyebrow">DESIGN APPROACH</span><h2>${choose(locale,'从问题到体验','From a question to an experience')}</h2><p>${esc(study.challenge)}</p><p>${esc(study.context)}</p>${study.decisions.map(item=>`<h3>${esc(item.title)}</h3><p>${esc(item.text)}</p>`).join('')}</section>`:'';
    const contribution = work.contribution ? `<section id="contribution" class="case-section"><h2>${choose(locale,'我负责什么','My contribution')}</h2><p><strong>${esc(work.contribution.role)}</strong><br>${esc(work.contribution.period)}</p><ul>${work.contribution.actions.map(text=>`<li>${esc(text)}</li>`).join('')}</ul><div class="tag-list">${(work.stack||[]).map(tag=>`<span>${esc(tag)}</span>`).join('')}</div></section><section id="outcome" class="case-section"><h2>${choose(locale,'交付与结果','Delivery & outcome')}</h2><div class="result-panel"><p>${esc(work.contribution.outcome)}</p></div>${study?.proof?`<details class="manuscript"><summary>${choose(locale,'查看相关原始凭证','View the original record')}</summary><img class="proof-image" src="${asset(study.proof)}" alt="${esc(work.title)} — ${choose(locale,'项目原始凭证','original project record')}" loading="lazy" decoding="async"></details>`:''}</section>`:'';
    const excerpt = work.excerpt ? `<section class="case-section"><h2>${choose(locale,'阅读片段','A passage from the world')}</h2><blockquote class="poem-text">${esc(work.excerpt)}</blockquote>${locale==='en'?`<small>${choose(locale,'','AI-assisted English literary translation of the original Chinese passage.')}</small><details class="original-poem"><summary>Read the Chinese original</summary><p class="original-excerpt" lang="zh-CN">${esc(data.works.find(w=>w.id===work.id).excerpt)}</p></details>`:''}</section>`:'';
    const access = `<section id="access" class="case-section"><h2>${choose(locale,'继续探索','Continue exploring')}</h2><p>${availability}</p><div class="case-actions">${links.map(link=>`<a href="${esc(link.url)}" target="_blank" rel="noopener noreferrer">${esc(link.label)} ↗</a>`).join('')}${work.collection==='poetry'?`<a href="${href(locale,'poetry/')}">${choose(locale,'阅读全文','Read the collection')} ↗</a>`:''}<a href="${href(locale)}?work=${encodeURIComponent(work.id)}">${choose(locale,'在创作宇宙中打开','Open in the creative universe')} ↗</a><a href="${href(locale,'work/')}">${choose(locale,'更多作品','More projects')} ↗</a></div></section>`;
    const value = work.value ? `<section id="value" class="case-section"><h2>${choose(locale,'功能 · 场景 · 需求 · 价值','Features · scenarios · needs · value')}</h2>${[['features',choose(locale,'核心功能','Core features')],['scenarios',choose(locale,'应用场景','Application scenarios')],['needs',choose(locale,'解决的需求','Needs addressed')],['business',choose(locale,'商业价值','Commercial value')]].map(([key,label])=>{const items=work.value?.[key];return items?.length?`<h3>${esc(label)}</h3><ul>${items.map(text=>`<li>${esc(text)}</li>`).join('')}</ul>`:'';}).join('')}</section>` : '';
  const evidence = work.images?.length ? `<section id="evidence" class="case-section"><h2>${choose(locale,'证书与现场记录','Certificates & records')}</h2><div class="evidence-grid">${work.images.map(image=>`<figure class="evidence-item"><a class="case-image-record" href="${esc(asset(image.original || image.src))}" data-case-media target="_blank" rel="noopener noreferrer" aria-label="${esc(choose(locale,'查看原图：','View full image: ')+image.caption)}"><img src="${asset(image.src)}" alt="${esc(image.caption)}"${(size => size ? ` width="${size.width}" height="${size.height}"` : '')(imageSize(image.src))} loading="lazy" decoding="async"></a><figcaption>${esc(image.caption)}</figcaption></figure>`).join('')}</div></section>` : '';
    const orderedWorks = projectWallOrder(d);
    const current = orderedWorks.findIndex(w=>w.id===work.id);
    const total = orderedWorks.length;
    const previous = orderedWorks[(current+total-1)%total];
    const nextWork = total>1 ? orderedWorks[(current+1)%total] : null;
    const pageNumber = n=>String(n).padStart(2,'0');
    const stepLink = (project,rel,label,symbol)=>`<a data-case-step="${rel}" rel="${rel}" href="${workHref(locale,project.id)}" aria-label="${label} · ${esc(project.title)}" title="${esc(project.title)}">${symbol}</a>`;
    const projectBar = nextWork ? `<div class="t4-track" role="group" aria-label="${choose(locale,'切换作品','Browse projects')}">
      <a class="t4-close" data-case-close href="${href(locale)}#works" aria-label="${choose(locale,'返回作品','Back to work')}" aria-keyshortcuts="Escape"><i aria-hidden="true">×</i><span>${choose(locale,'返回作品','Back to work')}</span></a>
      ${stepLink(previous,'prev',choose(locale,'上一个作品','Previous project'),'←')}
      <span class="t4-position"><b>${pageNumber(current+1)}</b> / ${pageNumber(total)}</span>
      ${stepLink(nextWork,'next',choose(locale,'下一个作品','Next project'),'→')}
    </div>` : '';
    const nextNotes = nextWork && data.international.projectCards?.[nextWork.id]?.[locale];
    const nextProject = nextWork?`<nav class="case-pagination" aria-label="${choose(locale,'继续浏览作品','Continue browsing projects')}"><a class="case-next-link" href="${workHref(locale,nextWork.id)}"><div><small>${choose(locale,'下一个作品','Next project')} / ${category(locale,nextWork.sector)}</small><h2>${esc(nextWork.title)}</h2><p>${esc(nextNotes?.summary || nextWork.subtitle)}</p></div><span aria-hidden="true">→</span></a></nav>`:'';
    const facts = [['role',choose(locale,'我的职责','My role'),work.contribution?.role||work.role],['period',choose(locale,'创作时间','Period'),work.contribution?.period||work.year],['status',choose(locale,'项目状态','Status'),work.status]].filter(([, ,value])=>value);
    const milestones = data.international.caseMilestones?.[work.id]?.[locale];
    const impact = milestones?.length ? `<section class="case-impact" aria-label="${choose(locale,'项目落地记录','Project milestones')}"><span class="eyebrow">FROM PROTOTYPE TO PRACTICE</span><ol>${milestones.map((label,index)=>`<li><small>${String(index+1).padStart(2,'0')} / ${['IN USE','SHOWCASED','SUPPORTED'][index] || 'MILESTONE'}</small><strong>${esc(label)}</strong></li>`).join('')}</ol></section>` : '';
    const body = `<section id="caseMedia" class="case-evidence-hero" aria-labelledby="caseTitle"><header class="page-intro case-intro"><span class="eyebrow">${category(locale,work.sector)} / ${esc(work.year)}</span><h1 id="caseTitle">${esc(work.title)}</h1>${locale==='en'?`<div class="original-title" lang="zh-CN">${esc(work.originalTitle)}</div>`:''}<p>${esc(notes?.summary || work.subtitle)}</p></header>${heroMedia}${heroActions}</section><div class="case-evidence-details"><div class="case-summary-grid">${facts.map(([,label,value])=>`<div><small>${label}</small><strong>${esc(value)}</strong></div>`).join('')}</div><div class="page-meta"><span>${availability}</span><button class="print-link" type="button" data-print>${choose(locale,'打印案例 ↗','Print case study ↗')}</button></div></div>${impact}<div class="case-layout"><nav class="case-index" aria-label="${choose(locale,'案例目录','Case study sections')}">${sections.map(([id,label])=>`<a href="#${id}">${label}</a>`).join('')}</nav><article class="case-article"><section id="overview" class="case-section"><h2>${choose(locale,'关于作品','Project overview')}</h2><p>${esc(work.desc)}</p>${!narrative && study?.facts?.length?`<div class="case-facts">${study.facts.map(text=>`<span>${esc(text)}</span>`).join('')}</div>`:''}${!narrative && work.highlights?.length?`<ul>${work.highlights.map(text=>`<li>${esc(text)}</li>`).join('')}</ul>`:''}${work.specs?.length?`<details class="case-technical"><summary>${choose(locale,'项目参数与背景','Project details & context')}</summary><dl>${work.specs.map(item=>`<dt>${esc(item.k)}</dt><dd>${esc(item.v)}</dd>`).join('')}</dl></details>`:''}</section>${design}${value}${contribution}${evidence}${excerpt}${access}</article></div>${nextProject}`;
    const evidenceStyle = `<link rel="stylesheet" href="${asset('assets/css/case-evidence.css')}?v=${fingerprint('assets/css/case-evidence.css')}"><link rel="stylesheet" href="${asset('assets/css/case-media.css')}?v=${fingerprint('assets/css/case-media.css')}"><script type="module" src="${asset('assets/js/case-media.js')}?v=${fingerprint('assets/js/case-media.js')}"></script><link rel="stylesheet" href="${asset('assets/css/case-exhibition.css')}?v=${fingerprint('assets/css/case-exhibition.css')}">${exhibitionAssets()}`;
    return documentPage(locale,'work/'+work.id+'/',work.title+choose(locale,' · 王乾辉 Tem',' · Wang Qianhui (Tem)'),work.desc,body,'work',work.cover,{'@context':'https://schema.org','@type':'CreativeWork',name:work.title,description:work.desc,inLanguage:locale==='en'?'en':'zh-CN',url:origin+workHref(locale,work.id),image:origin+asset(work.cover)},'',projectBar).replace('</head>',evidenceStyle+reading()+'</head>');
  }
  function aboutPage(locale,d) {
    const p=d.profile,r=p.resume;
    // The identity is the crystal of the work archive: its still picture at once, the live model once it has loaded
    // on wide screens. The page scrolls, so the wheel stays with the page and a failed load says nothing.
    const crystal=`<figure class="about-crystal" data-tem-viewer data-tem-wheel="page" data-tem-fallback-hint="" data-state="loading" data-model-url="${asset('assets/models/tem3/badge.glb')}?v=${fingerprint('assets/models/tem3/badge.glb')}"><div class="about-crystal-stage"><div class="about-crystal-aura" aria-hidden="true"></div><img class="about-crystal-still" src="${asset('assets/models/tem3/core.webp')}?v=${fingerprint('assets/models/tem3/core.webp')}" alt="" width="690" height="600" decoding="async"><canvas class="about-crystal-canvas" data-tem-canvas tabindex="0" role="img" aria-label="${choose(locale,'Tem 交互式 3D 水晶标志。拖动旋转，方向键调整视角，回车唤醒，Home 重置。','Interactive Tem 3D crystal. Drag to rotate, use arrow keys to turn, Enter to energize, and Home to reset.')}" aria-describedby="temModelHint"></canvas></div><figcaption class="about-crystal-caption"><small id="temModelHint">${choose(locale,'拖动旋转 · 点击唤醒','Drag to rotate · Click to energize')}</small></figcaption></figure>`;
    const saig = r.recognition.find(e=>e.id==='saig');
    function recordEvidence(evidence) {
      if (!evidence) return '';
      if (evidence.work) return `<a class="text-link" href="${workHref(locale,evidence.work)}#evidence">${esc(evidence.label)} ↗</a>`;
      if (!evidence.file) return '';
      return `<a class="record-certificate" href="${asset(evidence.file)}" target="_blank" rel="noopener noreferrer">
        <img src="${asset(evidence.preview)}" width="1400" height="999" loading="lazy" decoding="async" alt="">
        <span>${esc(evidence.label)} ↗</span></a>`;
    }
    function resultRecord(e) {
      const {file,preview,sources}=e.evidence;
      const link = (key,label) => `<a href="${esc(sources[key])}" hreflang="zh-CN" target="_blank" rel="noopener noreferrer">${esc(label)} <span aria-hidden="true">↗</span></a>`;
      const links = ['results','brandReport','event','entries'].map(key=>link(key,e.labels[key])).join('');
      const totals = Object.entries(e.totals).map(([key,value])=>`<div><dt>${esc(e.statLabels[key])}</dt><dd>${value.toLocaleString(locale==='en'?'en-US':'zh-CN',{useGrouping:locale==='en'})}</dd></div>`).join('');
      return `<article class="recognition-item" data-featured id="saig" tabindex="-1" aria-labelledby="saig-heading">
        <header class="saig-header"><div class="saig-meta">${choose(locale,'王乾辉','Wang Qianhui')} · <time datetime="${e.date}">${esc(e.period)}</time></div>
          <h3 id="saig-heading">${esc(e.competition)}</h3>
          <div class="saig-result"><strong>${esc(e.rank)}</strong><b>${esc(e.scoreLabel)}</b></div>
        </header>
        <div class="saig-columns">
          <div class="saig-copy">
            <p>${esc(e.context)}</p>
            <dl class="saig-stats" aria-label="${choose(locale,'赛事总计','Event totals')}">${totals}</dl>
            <p class="saig-roster">${link('players',e.registration)}</p>
            <div class="saig-references">${links}</div>
          </div>
          <figure>
            <a class="saig-pdf" href="${asset(file)}" target="_blank" rel="noopener noreferrer">
              <img src="${asset(preview)}" width="1400" height="990" loading="lazy" decoding="async" alt="${esc(e.alt)}">
              <span>${esc(e.label)} <span aria-hidden="true">↗</span></span>
            </a>
            <figcaption>${esc(e.detail)}<br>${choose(locale,'证书编号','Certificate ID')} · ${esc(e.certificate)}</figcaption>
          </figure>
        </div>
      </article>`;
    }
    const recognition=e=>e.id==='saig' ? resultRecord(e) :
      `<article class="recognition-item"${e.featured?' data-featured':''}><span>${esc(e.kind)}</span><div><h3>${esc(e.title)}</h3><p>${esc(e.text)}</p>${recordEvidence(e.evidence)}</div></article>`;
    const quickRead = `<section class="career-quick" id="career"><span class="eyebrow">PROFILE / AT A GLANCE</span><h2>${choose(locale,'游戏策划是主线，技术是实现方式。','Game design first. Technology makes it tangible.')}</h2><p>${esc(r.summary)}</p><ul class="career-evidence">${data.international.featured.map(selection=>{const work=d.works.find(item=>item.id===selection.id);return `<li><a href="${workHref(locale,work.id)}#design"><span>${esc(selection[locale].capability)}</span><strong>${esc(work.title)}</strong><span aria-hidden="true">↗</span></a></li>`;}).join('')}</ul><nav class="career-jump" aria-label="${choose(locale,'履历快捷入口','Profile shortcuts')}"><a class="text-link" href="#experience">${choose(locale,'履历','Experience')} ↓</a><a class="text-link" href="#recognition">${choose(locale,'荣誉与记录','Recognition')} ↓</a><a class="text-link" href="#contact">${choose(locale,'联系合作','Get in touch')} ↓</a></nav></section>`;
    const practice = `<section id="practice"><span class="eyebrow">PRACTICE & SKILLS</span><h2>${esc(r.headline)}</h2>${r.capabilities.map(c=>`<h3>${esc(c.title)}</h3><p>${esc(c.text)}</p><a class="text-link" href="${workHref(locale,c.evidence)}">${esc(c.proof)} ↗</a>`).join('')}</section>`;
    const experience = `<section id="experience"><span class="eyebrow">EXPERIENCE</span><h2>${choose(locale,'实践留下的坐标','Experience, recorded')}</h2>${r.experience.map(e=>`<article class="timeline-item"><small>${esc(e.period)} / ${esc(e.kind)}</small><h3>${esc(e.title)}</h3><strong>${esc(e.role)}</strong><p>${esc(e.text)}</p></article>`).join('')}</section>`;
    const records = `<section id="recognition"><span class="eyebrow">RECOGNITION</span><h2>${choose(locale,'荣誉与记录','Recognition & Records')}</h2>${r.recognition.map(recognition).join('')}<small>${choose(locale,'获奖、讲师、完赛、社区、参赛与认证分别记录。','Awards, speaking, completion, community, participation, and certification are recorded separately.')}</small></section>`;
    const personal = `<section id="curiosity"><h2>${choose(locale,'名字与好奇','A name, and a curiosity')}</h2><p>${esc(p.intro)}</p><p>${esc(p.persona.origin)}</p><blockquote>${esc(p.persona.motto)}</blockquote><p>${esc(p.persona.outlook)}</p><div class="tag-list">${p.persona.interests.map(item=>`<span>${esc(item.name)}</span>`).join('')}</div><p style="margin-top:25px">${esc(p.persona.curiosity)}</p></section>`;
    const reading = `<section id="reading"><span class="eyebrow">READING & REFLECTION</span><h2>${choose(locale,'书里的世界','Worlds that stayed with me')}</h2>${p.readings.map(item=>`<details class="book-item"><summary>${renderBookTitles(item.books,locale)}</summary><p>${esc(item.reflection)}</p></details>`).join('')}<p style="margin-top:25px"><a class="text-link" href="${href(locale,'poetry/')}">${choose(locale,'读我的诗 ↗','Read my poetry ↗')}</a></p></section>`;
    const body=`<section class="page-intro"><span class="eyebrow">TEM / GAME & AI PRODUCT DESIGN</span><h1 translate="no">${choose(locale,'王乾辉（Tem）','Wang Qianhui (Tem)')}</h1><p>${esc(p.title)}<br>${choose(locale,'设计玩法与 AI 交互，也亲手开发可体验的原型。','Designing gameplay and AI interactions, and building prototypes people can experience.')}</p><a class="saig-bylink" href="#saig">${esc(saig.short)} <span aria-hidden="true">↘</span></a><div class="profile-byline">${publicInfo.authorLink(locale,choose(locale,'王乾辉简介与演讲 →','Profile & talks (in Chinese) →'))}</div></section><div class="about-layout"><aside class="about-identity">${crystal}<blockquote>${esc(p.tagline)}</blockquote></aside><div class="about-copy">${quickRead}${practice}${experience}${records}${personal}${reading}</div></div>`;
    return documentPage(locale,'about/',choose(locale,'王乾辉（Tem）｜个人经历、作品与荣誉','About Wang Qianhui (Tem) · Game & AI Product Designer'),choose(locale,'王乾辉（Tem）的个人履历。','Wang Qianhui (Tem) · ')+saig.title+' · '+saig.scoreLabel+choose(locale,'。','. ')+r.summary,body,'about',undefined,null,threeImportMap+stylesheet('recognition'));
  }
  function poetryPage(locale,d) {
    const collection=d.poetry;
    const poemHTML=poem=>`<article class="poem-article" id="${poem.id}"><header><span class="eyebrow">${esc(poem.theme)}</span><h2>${esc(poem.title)}</h2><small>${esc(collection.author)} · <time datetime="${poem.date}">${esc(poem.dateLabel)}</time></small></header>${locale==='en'?'<p class="translation-note">AI-assisted literary translation. The author’s Chinese text and original manuscript are preserved below.</p>':''}<div class="poem-text">${poem.paragraphs.map(line=>`<p>${esc(line)}</p>`).join('')}</div>${locale==='en'?`<details class="original-poem"><summary>Read the Chinese original · <span lang="zh-CN">${esc(poem.originalTitle)}</span></summary><div class="poem-text" lang="zh-CN">${poem.originalParagraphs.map(line=>`<p>${esc(line)}</p>`).join('')}</div></details>`:''}<details class="manuscript"><summary>${choose(locale,'查看作者原稿','View the original manuscript')}</summary><img src="${asset(poem.image)}" alt="${esc(poem.title)} — ${choose(locale,'作者原稿','original manuscript')}" loading="lazy" decoding="async"></details><a class="text-link" href="#poetryIndex">${choose(locale,'返回目录 ↑','Back to index ↑')}</a></article>`;
    const body=`<div class="poetry-page"><section class="page-intro"><span class="eyebrow">TEM / ORIGINAL POETRY</span><h1>${esc(collection.title)}</h1><p>${esc(collection.description)}</p><small>${esc(collection.totalLabel)}</small></section><ol id="poetryIndex" class="poem-list">${collection.poems.map((poem,i)=>`<li><a href="#${poem.id}"><div><span class="eyebrow">0${i+1} / ${esc(poem.theme)}</span><h2>${esc(poem.title)}</h2><small>${esc(poem.dateLabel)}</small></div><span aria-hidden="true">↘</span></a></li>`).join('')}</ol>${collection.poems.map(poemHTML).join('')}</div>`;
    const title=collection.title+choose(locale,'｜王乾辉（Tem）诗选与原稿',' in Chinese and English · Wang Qianhui (Tem)');
    return documentPage(locale,'poetry/',title,collection.description,body,'about','assets/covers/growth-kv.jpg');
  }
  const template=readFileSync(resolve(workspace,'templates/universe.html'),'utf8');
  const helixTemplate=readFileSync(resolve(workspace,'templates/helix.html'),'utf8');
  // First paint does not depend on scene CSS, the optional flight or Three.
  const critical='*{box-sizing:border-box}body{margin:0;background:#03050a;color:#fff}body.expedition:has(#openingLaunch:not([hidden])){overflow:hidden}button,a{cursor:pointer}button{font:inherit}a{color:inherit}'+
    ['landing-polish','tem3','tem5'].map(name=>readFileSync(resolve(workspace,'assets/css/'+name+'.css'),'utf8')).join('')
    .replaceAll('../images/','assets/images/').replace(/\/\*[\s\S]*?\*\//g,'').replace(/\s+/g,' ');
  const orbitalTemplate=readFileSync(resolve(workspace,'templates/orbital-deck.html'),'utf8');
  const orbitalLabels={
    HEADING:['创作星图','Creative Star Chart'], MODES:['浏览模式','View mode'],
    MODE:['星轨','Orbit'], GALLERY:['展厅','Gallery'], WORKS:['精选作品','Selected work'],
    YUANMO:['元末逐鹿','Contenders of the Late Yuan'], ANYAO:['安药','AnYao'],
    DAFEIYU:['大肥鱼','DaFeiYu'], GAMES:['游戏与交互','Games & interaction'],
  };
  // Generate all links in the HTML; neither the model nor filtering gates navigation.
  function homeGallery(locale, d) {
    const works = projectWallOrder(d);
    const labels = {all:['全部','All'],forge:['游戏与交互','Games'],lumen:['AI 影像','AI film'],echo:['文学','Writing'],nexus:['技术实验','Tech']};
    const filters = Object.entries(labels).map(([id,pair]) => {
      const count=works.filter(work=>id==='all'||work.sector===id).length;
      return count ? `<button type="button" data-filter="${id}" aria-pressed="${id==='all'}">${choose(locale,...pair)}<small>${count}</small></button>`:'';
    }).join('');
    const cards = works.map((work,i)=>{
      const id=esc(work.id), name=esc(work.title), categoryTitle=esc(category(locale,work.sector));
      const visual=work.evidence?.type==='image'?work.evidence.src:work.cover;
      const preview=previewFile(work.id);
      const sculpted=id==='poetry'||id==='esp32-learn';
      const cover=sculpted?`<img class="t4-edition" loading="lazy" src="${asset('assets/models/exhibits3/'+id+'.webp')}?v=4" width="940" height="738" alt="">`:picture(visual,{alt:'',sizes:i<3?'(max-width:610px) 93vw, (max-width:1040px) 47vw, 32vw':'(max-width:610px) 93vw, 54vw',loading:'lazy'});
      const media=preview?` data-preview="${asset(preview)}"`:'';
      const accent=({forge:'#ffd19d',lumen:'#ff9d79',echo:'#c7acff',nexus:'#8fe1ff'})[work.sector];
      const extra=['anyao','dafeiyu'].includes(id)?`<img class="t4-study" data-study="${asset('assets/models/exhibits3/'+id+'.webp')}?v=4" loading="lazy" alt="">`:'';
      return `<a class="t4-card" data-t4-id="${id}" data-sector="${esc(work.sector)}" href="${workHref(locale,work.id)}"${media} style="--tint:${accent}">
        <div class="t4-art">${cover}${extra}<div class="t4-glint"></div></div>
        <span class="t4-seq">${String(i+1).padStart(2,'0')}</span>
        <div class="t4-caption"><strong>${name}</strong><small>${categoryTitle}</small></div>
        <span class="t4-arrow" aria-hidden="true">↗</span>
      </a>`;
    }).join('\n');
    const social=d.profile.links.filter(link=>/^https:\/\/(?:www\.)?(?:github|douyin)\.com\//.test(link.url))
      .map(link=>`<a href="${esc(link.url)}" target="_blank" rel="noopener noreferrer">${link.url.includes('github')?'GitHub':choose(locale,'抖音','Douyin')} ↗</a>`).join('');
    return {cards, filters, count:works.length, social};
  }
  function renderShell(locale,d) {
    const {profile}=d;
    const {cards, filters, count, social}=homeGallery(locale,d);
    const saig=profile.resume.recognition.find(record=>record.id==='saig');
    const mail = profile.links.find(link=>link.url.startsWith('mailto:')&&link.url.includes('gmail.com'))?.url.slice(7)
      ?? profile.links.find(link=>link.url.startsWith('mailto:'))?.url.slice(7) ?? '';
    return template.replace('{{HELIX}}',helixTemplate)
      .replace('{{HELIX_CSS}}',critical)
      .replaceAll('{{COUNT}}',String(count)).replace('{{CARDS}}',()=>cards).replace('{{FILTERS}}',filters).replace('{{SOCIAL}}',social)
      .replaceAll('{{SAIG_SHORT}}',esc(saig.short))
      .replaceAll('{{SAIG_RECORD}}',esc(saig.short+' · '+saig.scoreLabel))
      .replaceAll('{{SAIG_FULL}}',esc(saig.short+' · '+saig.rank+' · '+saig.scoreLabel))
      .replaceAll('{{PROFILE_HASH}}',fingerprint('assets/js/data.js'))
      .replaceAll('{{BOOT_HASH}}',fingerprint('assets/js/international-boot.js'))
      .replace(/\[\[([^|]+)\|([^\]]+)\]\]/g, (_,zh,en)=>esc(choose(locale,zh,en)))
      .replace('{{HELIX_HEAD}}',viewTransition+moduleTag('tem3')+moduleTag('tem3-exhibits'))
      .replaceAll('{{MAIL}}',esc(mail))
      .replaceAll('{{HOME}}',href(locale))
      .replaceAll('{{SHORT_LANG}}',choose(locale,'EN','中文'))
      .replaceAll('{{DECK_HASH}}',fingerprint('assets/js/orbital-deck.js'))
      .replaceAll('{{SKIN_HASH}}',fingerprint('assets/css/tem-launch-v21-24.css'));
  }
  const orbitalMarkup=locale=>orbitalTemplate.replace(/\{\{ORBIT_([A-Z_]+)\}\}/g,(_,key)=>esc(choose(locale,...orbitalLabels[key]))).trim();
  for(const locale of ['zh','en']) {
    const d=localizedData(data,locale), title=choose(locale,'王乾辉（Tem）｜游戏与 AI 产品策划 · SAIG 线下赛季军','Wang Qianhui (Tem) — Game & AI Product Designer');
    const saig=d.profile.resume.recognition.find(record=>record.id==='saig');
    const description=choose(locale,
      `王乾辉（Tem），游戏与 AI 产品策划、独立开发者，主理腾魄斯特软件开发工作室。以 ${saig.scoreLabel}获${saig.title}。代表作有《元末逐鹿》、安药智能药盒和《大肥鱼 · 本地伴侣》。`,
      `Wang Qianhui (Tem), game and AI product designer. ${saig.title} with ${saig.scoreLabel}. Explore games, AI products, hardware and writing.`);
    const home=translateMarkup(renderShell(locale,d).replace('{{ORBITAL_DECK}}',orbitalMarkup(locale)).replaceAll('{{ASSET_VERSION}}',assetVersion).replaceAll('{{LANG}}',locale==='en'?'en':'zh-CN').replaceAll('{{BASE}}',basePath).replaceAll('{{META}}',metadata(locale,'',title,description)).replaceAll('{{WORK}}',href(locale,'work/')).replaceAll('{{ABOUT}}',href(locale,'about/')).replaceAll('{{POETRY}}',href(locale,'poetry/')).replaceAll('{{OTHER}}',href(locale==='en'?'zh':'en')).replaceAll('{{OTHER_LABEL}}',locale==='en'?'中文':'English').replaceAll('{{OTHER_LANG}}',locale==='en'?'zh-CN':'en'),locale);
    // Keep old launch links, query strings and hashes functional, without redirects.
    save(locale+'/index.html',home);
    if(locale==='zh'){save('index.html',home);save('immersive.html',home);}
    save(locale+'/work/index.html',workIndex(locale,d));save(locale+'/about/index.html',aboutPage(locale,d));save(locale+'/poetry/index.html',poetryPage(locale,d));
    for(const work of d.works.filter(w=>categories[w.sector]))save(locale+'/work/'+work.id+'/index.html',casePage(locale,d,work));
  }
  function timestamp(seconds){return new Date(seconds*1000).toISOString().slice(11,23);}
  for(const [id,cues] of Object.entries(data.international.guides))save('assets/captions/'+id+'-en.vtt','WEBVTT\n\n'+cues.map((cue,i)=>`${i+1}\n${timestamp(cue.start)} --> ${timestamp(cue.end)}\n${cue.text}\n`).join('\n'));
  save('assets/covers/tem-mark.svg','<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#080e18"/><path d="M15 16h34v8H36v25h-8V24H15z" fill="#b5dff0"/></svg>');
  const routes=['','work/','about/','poetry/',...data.works.filter(w=>categories[w.sector]).map(w=>'work/'+w.id+'/')];
  publicInfo.saveRecords(save);
  const mapEntry = (location, alternates='', updated='') =>
    `<url><loc>${location}</loc>${updated?'<lastmod>'+updated+'</lastmod>':''}${alternates}</url>`;
  const variants = route => ['zh-CN','en','x-default'].map(language=>{
    const target = language==='zh-CN' ? href('zh',route) : language==='en'||route ? href('en',route) : basePath;
    return `<xhtml:link rel="alternate" hreflang="${language}" href="${origin+target}"/>`;
  }).join('');
  // Major editorial changes only. Never advance dates just because the site was built.
  const revisedPages = new Map([['','2026-12-29'],['about/','2026-12-29'],['work/','2026-12-29']]);
  const sitemap=[
    ...routes.flatMap(route=>['zh','en'].map(locale=>
      mapEntry(origin+href(locale,route),variants(route),revisedPages.get(route)))),
    ...records.map(record=>mapEntry(origin+asset(record),'',publicInfo.updated))
  ].join('\n');
  save('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">'+sitemap+'</urlset>');
  save('robots.txt','User-agent: *\nAllow: /\nDisallow: '+basePath+'_archive/\nSitemap: '+origin+basePath+'sitemap.xml\n');
  return files;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const files=buildInternational({origin:process.env.SITE_ORIGIN||'https://wqh-tempest.cn',basePath:process.env.SITE_BASE_PATH||'/'});
  console.log('Generated '+files.length+' international site files.');
}
