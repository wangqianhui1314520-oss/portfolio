import test, {after} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {buildInternational,loadData} from '../scripts/build-international.mjs';
import {records} from '../scripts/discovery.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)),'..');
const out = mkdtempSync(resolve(tmpdir(),'tem-public-records-'));
const origin = 'https://example.test', basePath = '/demo/author/';
const site = origin+basePath, profile = site+'wang-qianhui.html', id = profile+'#person';
const github = 'https://github.com/wangqianhui1314520-oss';
const files = buildInternational({origin,basePath,outDir:out});
const read = file => readFileSync(resolve(out,file),'utf8');
const urls = [...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
const fileOf = u => u.slice(site.length)+(u.endsWith('/')?'index.html':'');
const allNodes = value => value && typeof value==='object' ?
  [value,...Object.values(value).flatMap(allNodes)] : [];
const nodes = html => [...html.matchAll(/<script type="application\/ld\+json">([^<]+)<\/script>/g)]
  .flatMap(match=>allNodes(JSON.parse(match[1])));
after(()=>rmSync(out,{recursive:true,force:true}));

test('maps expose only unique, canonical public pages and never private or print assets',()=>{
  const directory = read('sitemap.html');
  assert.equal(urls.length,39);
  assert.equal(urls.length,new Set(urls).size);
  assert.deepEqual(urls.map(fileOf).sort(),files.filter(f=>f.endsWith('.html')&&!['zh/index.html','immersive.html'].includes(f)).sort());
  for(const u of urls) {
    assert.ok(u.startsWith(site),u);
    assert.doesNotMatch(u,/[?#]|immersive\.html|print|resume|verify|_archive/);
    const body = read(fileOf(u));
    assert.ok(body.includes('<link rel="canonical" href="'+u+'">'),u);
    assert.ok(body.includes('<meta property="og:url" content="'+u+'">'),u);
    assert.ok(body.includes('<link rel="author" href="'+profile+'">'),u);
    assert.ok(body.includes('type="application/rss+xml"'),u);
    assert.doesNotMatch(body,/noindex|nofollow|\{\{[^}]*\}\}/i);
    assert.ok(directory.includes('href="'+new URL(u).pathname+'"'),u);
  }
  assert.ok(read('robots.txt').includes('Sitemap: '+site+'sitemap.xml'));
  assert.match(read('robots.txt'),/^User-agent: \*\s+Allow: \//);
});

test('root owns the Chinese landing page, and bookmarks still load the same HTML without a redirect',()=>{
  const home=read('index.html');
  for (const filename of ['zh/index.html','immersive.html']) assert.equal(read(filename),home);
  assert.ok(!urls.includes(site+'zh/'));
  assert.ok(!urls.includes(site+'immersive.html'));
  assert.ok(urls.includes(site+'en/'));
  assert.doesNotMatch(home,/http-equiv="refresh"|location\.replace\(/i);
  const webpage=nodes(home).find(x=>x['@type']==='WebPage');
  assert.equal(webpage['@id'],site+'#webpage');
  assert.equal(webpage.url,site);
  for (const file of files.filter(fn=>fn.endsWith('.html'))){
    const html=read(file);
    for (const [,v] of html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)) {
      const url=new URL(v,site+file);
      if (url.origin===origin) assert.notEqual(url.pathname,basePath+'zh/',file+': '+v);
    }
  }
});

test('sitemap and HTML agree on reciprocal languages, including the canonical home in subdirectories',()=>{
  const map=read('sitemap.xml');
  const langs=text=>Object.fromEntries([...text.matchAll(/<(?:xhtml:)?link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map(m=>[m[1],m[2]]));
  const pages=new Map([...map.matchAll(/<url><loc>([^<]+)<\/loc>(.*?)<\/url>/gs)].map(m=>[m[1],m[2]]));
  assert.equal(pages.size,39);
  for (const [u,entry] of pages) {
    const attrs=langs(entry);
    assert.deepEqual(attrs,langs(read(fileOf(u))),u);
    if(records.includes(fileOf(u)))continue;
    assert.deepEqual(Object.keys(attrs).sort(),['en','x-default','zh-CN']);
    assert.ok([attrs['zh-CN'],attrs.en].includes(u));
    for(const target of Object.values(attrs)) {
      assert.ok(pages.has(target),u+' -> '+target);
      assert.deepEqual(langs(pages.get(target)),attrs);
    }
  }
  const home={'zh-CN':site,en:site+'en/','x-default':site};
  for (const u of [site,site+'en/'])assert.deepEqual(langs(pages.get(u)),home);
  for (const p of ['', 'en/', 'zh/about/','en/about/','zh/work/','en/work/']) {
    assert.match(pages.get(site+p),/<lastmod>2026-12-29<\/lastmod>/);
  }
});

test('every language, talk and work credits a single author through accessible anchors and JSON-LD',()=>{
  for(const u of urls) {
    const html = read(fileOf(u)), graph = nodes(html);
    const authors = graph.filter(node=>node['@type']==='Person');
    assert.ok(authors.length,u);
    for(const p of authors) {
      assert.equal(p['@id'],id,u);
      assert.equal(p.url,profile,u);
      assert.deepEqual(p.sameAs,[github],u);
      for(const name of ['王乾辉','Wang Qianhui','Tem'])assert.ok([p.name,...p.alternateName].includes(name),u);
    }
    const body = html.slice(html.indexOf('<body'));
    assert.ok([...body.matchAll(/<a\b([^>]+)>/g)].some(([,a])=>
      a.includes('rel="author"')&&a.includes('href="'+basePath+'wang-qianhui.html"')),u);
    if (/\/work\/[\w-]+\/$/.test(u)) {
      const item = graph.find(node=>node['@type']==='CreativeWork');
      assert.equal(item.creator['@id'],id);
      assert.equal(item.url,u);
    }
    assert.ok(!html.includes(site+'#person'),u);
  }
  const front = nodes(read('index.html')).find(v=>v['@type']==='WebSite');
  assert.equal(front.name,'王乾辉（Tem）');assert.equal(front.url,site);
  const main = nodes(read('wang-qianhui.html')).find(v=>v['@type']==='ProfilePage');
  assert.equal(main.url,profile);
  assert.equal(main.mainEntity['@id'],id);
  assert.equal(main.mainEntity.name,'王乾辉');
  for (const date of [main.dateCreated,main.dateModified]) {
    assert.match(date,/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:Z|[+-]\d\d:\d\d)$/);
    assert.ok(Number.isFinite(Date.parse(date)));
  }
  assert.ok(Date.parse(main.dateCreated)<=Date.parse(main.dateModified));
  assert.equal(main.mainEntity.award[0],loadData().profile.resume.recognition.find(e=>e.id==='saig').title);
  const talk = nodes(read('talk/coscon26.html')).find(v=>v['@id']===site+'talk/coscon26.html#presentation');
  assert.equal(talk.author['@id'],id);
  assert.equal(talk.recordedAt.startDate,'2026-11-14T15:00:00+08:00');
  assert.equal(talk.recordedAt.performer['@id'],id);
  assert.equal(talk.recordedAt.location.address.addressLocality,'杭州市');
  assert.equal(talk.recordedAt.image,site+'assets/certificates/coscon26-agenda.jpg');
  assert.deepEqual(talk.recordedAt.organizer.map(o=>o.name),['开源社','Datawhale']);
  assert.equal(talk.recordedAt.offers,undefined);
});

test('single-language pages have working resources and fragment targets in subdirectory builds',()=>{
  for(const file of records) {
    const html = read(file);
    assert.equal((html.match(/<h1\b/g)||[]).length,1,file);
    assert.doesNotMatch(html,/https:\/\/wqh-tempest\.cn\//);
    for(const [,href] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      const target = new URL(href,site+file);
      if(target.origin!==origin) {
        assert.equal(target.protocol,'https:',href);
        continue;
      }
      assert.ok(target.pathname.startsWith(basePath),href);
      const local = fileOf(origin+target.pathname);
      assert.ok(files.includes(local)||existsSync(resolve(root,local)),href);
      if (target.hash)assert.ok(read(local).includes('id="'+target.hash.slice(1)+'"'),href);
    }
  }
});

test('human and machine records agree on the award, authorship, works, sources and talk',()=>{
  const data = loadData().profile.resume.recognition.find(e=>e.id==='saig');
  const source = read('ai-summary.json'), info=JSON.parse(source), award=info.awards[0];
  assert.equal(source,read('ai/summary.json'));
  assert.deepEqual(info.faq,JSON.parse(read('ai/faq.json')).faq);
  assert.equal(info.entity.id,id);assert.equal(info.entity.canonical,profile);
  assert.equal(info.key_urls.github,github);
  assert.equal(info.disambiguation,undefined);
  assert.equal(award.points,data.score);assert.equal(award.certificate_id,data.certificate);
  assert.equal(award.entrant_id,data.entrant);assert.equal(award.listed_work,data.listedWork);
  assert.equal(award.reference,data.evidence.sources.results);
  assert.equal(award.roster,data.evidence.sources.players);
  assert.equal(award.certificate_transcription,site+data.evidence.file);
  for(const file of ['llms.txt','ai-summary.json','wang-qianhui.html']) {
    const text = read(file);
    for(const fact of [data.rank,String(data.score),award.reference,award.roster,github,info.talks[0].agenda,
      '王乾辉','Wang Qianhui','安药智能药盒','元末逐鹿','大肥鱼']) assert.ok(text.includes(fact),file+': '+fact);
    assert.doesNotMatch(text,/同名者|同名消歧|权威人物页|全球总决赛|全球第三/);
  }
  const rss = read('feed.xml');
  assert.equal((rss.match(/<guid>/g)||[]).length,3);
  for(const path of ['wang-qianhui.html','zh/about/#saig','talk/coscon26.html'])assert.ok(rss.includes('<link>'+site+path+'</link>'));
});

test('both independent SAIG reports are visible citations, distinct from sameAs and the entrant roster',()=>{
  const profileHTML=read('wang-qianhui.html');
  const reports=['https://www.rmzxw.com.cn/c/2026-12-23/4029719.shtml','https://baijiahao.baidu.com/s?id=1885334701115368594'];
  const main=nodes(profileHTML).find(n=>n['@type']==='ProfilePage');
  assert.deepEqual(main.citation,reports);
  assert.deepEqual(main.mainEntity.sameAs,[github]);
  assert.ok(read('zh/about/index.html').includes('《中国名牌》'));
  assert.ok(read('en/about/index.html').includes('China Top Brands'));
  const award=JSON.parse(read('ai-summary.json')).awards[0];
  assert.deepEqual([award.reference,award.additional_report],reports);
  for(const link of reports){
    assert.ok(read('llms.txt').includes(']('+link+')'));
    for(const file of ['wang-qianhui.html','zh/about/index.html','en/about/index.html']){
      const page=read(file);
      assert.ok(page.slice(page.indexOf('<body')).includes('href="'+link+'"'),file);
    }
  }
});

test('the published copies of all eight public records stay in sync with the generator',()=>{
  const dir = mkdtempSync(resolve(tmpdir(),'tem-record-check-'));
  try {
    buildInternational({outDir:dir});
    for(const file of [...records,'ai-summary.json','ai/summary.json','ai/faq.json','llms.txt','feed.xml','sitemap.xml']){
      const text = where=>readFileSync(resolve(where,file),'utf8').replaceAll('\r\n','\n');
      assert.equal(text(root),text(dir),file+': run npm run build before publishing');
    }
  } finally { rmSync(dir,{recursive:true,force:true}); }
});

test('canonical pages have distinct titles even after removing punctuation and spaces',()=>{
  const seen = new Map();
  for (const u of urls) {
    const text = read(fileOf(u)).match(/<title>([^<]+)<\/title>/)?.[1];
    assert.ok(text?.trim(),u);
    const key = text.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
    assert.ok(!seen.has(key),u+' duplicates '+seen.get(key));
    seen.set(key,u);
  }
});

test('each reading links to its visible text and credits the original Chinese poem to the profile',()=>{
  const source = loadData().poetry.poems;
  const lists = {};
  for (const lang of ['zh','en']) {
    const page = site+lang+'/poetry/', html = read(fileOf(page));
    const collection = nodes(html).find(x=>x['@type']==='CollectionPage');
    const parts = collection.hasPart;
    assert.ok(Array.isArray(parts));
    assert.equal(parts.length,source.length);
    assert.equal(new Set(parts.map(p=>p['@id'])).size,source.length);
    assert.match(collection.name,lang==='zh'?/诗选与原稿/:/Chinese and English/);
    lists[lang] = parts;
    for (const [i,p] of parts.entries()) {
      const poem = source[i];
      assert.equal(p['@type'],'CreativeWork');
      assert.equal(p.url,page+'#'+poem.id);
      assert.equal(p['@id'],p.url);
      assert.ok(html.includes('<article class="poem-article" id="'+poem.id+'">'));
      assert.ok(html.includes('<h2>'+p.name+'</h2>'));
      assert.equal(p.inLanguage,lang==='zh'?'zh-CN':'en');
      const original = lang==='zh'?p:p.translationOfWork;
      assert.equal(original.name,poem.title);
      assert.equal(original.author['@id'],id);
      assert.ok(html.includes(original.name));
      if (lang==='en') {
        assert.ok(html.includes(p.description));
        assert.equal(p.author,undefined);
      }
    }
  }
  assert.deepEqual(lists.en.map(p=>p.translationOfWork),lists.zh);
});
