import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildInternational, loadData} from '../scripts/build-international.mjs';
import {localizedData} from '../assets/js/locale-data.js';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const read=(path,encoding='utf8')=>readFileSync(new URL('../'+path,import.meta.url),encoding);
const data=loadData();
const event=locale=>localizedData(data,locale).profile.resume.recognition.find(e=>e.id==='saig');
test('Official roster entry and certificate IDs are separate; no duplicate project award',()=>{
  for(const locale of ['zh','en']){
    const e=event(locale);
    assert.equal(e.certificate,'SAIG-OFF-003');assert.equal(e.entrant,'SAIG-044');
    assert.equal(e.score,1141.7);assert.equal(e.place,3);assert.equal(e.listedWork,'江城来信');
    assert.deepEqual(Object.values(e.totals),[108,32,1115]);
    assert.ok(e.featured&&!e.evidence.work);
    assert.equal(localizedData(data,locale).profile.resume.recognition.filter(v=>v.id==='saig').length,1);
    assert.match(e.title,locale==='zh'?/线下赛积分第三名/:/3rd place in the on-site points standings/);
    assert.match(e.evidence.sources.results,/rmzxw\.com\.cn/);
    assert.match(e.evidence.sources.players,/dlife\.love\/players/);
  }
  assert.equal(Array.from(data.international.awards).join(','),'yuanmo,anyao');
  assert.equal(data.international.order.length,14);
});
test('Every home has a pre-rendered, localized link, with the right public certificate and context',()=>{
  for(const locale of ['zh','en']){
    const e=event(locale),about=read(locale+'/about/index.html');
    assert.equal(about.split('id="saig"').length,2);
    assert.ok(about.includes('href="/'+e.evidence.file+'"'));
    assert.ok(about.includes('src="/'+e.evidence.preview+'"'));
    assert.ok(about.includes(e.certificate)&&about.includes(e.entrant)&&about.includes('1141.7'));
    assert.ok(about.includes('gsea-top50.pdf'));
    assert.ok(about.includes('class="saig-stats"')&&about.includes(locale==='zh'?'全场作品':'Total entries'));
    for(const s of Object.values(e.evidence.sources))assert.ok(about.includes('href="'+s+'"'));
    for (const path of [locale+'/index.html',...(locale==='zh'?['index.html','immersive.html']:[])]){
      const html=read(path),hero=html.split('id="t3-track"')[1].split('id="t5-dive"')[0];
      assert.ok(hero.includes('href="/'+locale+'/about/#saig"')&&hero.includes(e.short));
      assert.doesNotMatch(hero,/\.pdf|saig-2026-wang-qianhui\.png/);
      assert.doesNotMatch(hero,/&lt;br&gt;/);
      assert.ok(html.includes('1141.7'));
      assert.equal((html.match(/data-t4-id="/g)||[]).length,14);
    }
    assert.ok(read(locale+'/work/index.html').includes('/'+locale+'/about/#saig'));
    assert.doesNotMatch(about,/全球第三|世界第三|全球总决赛|个人提交了 1115|三等奖/);
  }
});
test('Subdirectory builds give the SAIG PDF, source and preview working rooted paths',()=>{
  const outDir=mkdtempSync(join(tmpdir(),'tem-saig-site-'));
  try{
    buildInternational({outDir,basePath:'/p/',origin:'https://example.org'});
    for(const locale of ['zh','en']){
      const about=readFileSync(join(outDir,locale,'about','index.html'),'utf8');
      const home=readFileSync(join(outDir,locale,'index.html'),'utf8');
      assert.ok(home.includes('href="/p/'+locale+'/about/#saig"'));
      assert.ok(about.includes('href="/p/'+event(locale).evidence.file+'"'));
      assert.ok(about.includes('src="/p/'+event(locale).evidence.preview+'"'));
      assert.ok(about.includes('href="/p/assets/css/recognition.css?v='));
    }
  }finally{rmSync(outDir,{recursive:true,force:true})}
});
test('Web-safe transcription and preview exist; both summaries match the profile and PDF',()=>{
  const e=event('zh'),pdf=read(e.evidence.file,null),png=read(e.evidence.preview,null);
  assert.equal(pdf.subarray(0,5).toString(),'%PDF-');
  assert.equal(png.toString('ascii',1,4),'PNG');assert.ok(pdf.length<500000);
  assert.ok(png.readUInt32BE(16)>=1200&&png.length<500000);
  const raw=read('ai-summary.json');
  assert.equal(raw,read('ai/summary.json'));
  const info=JSON.parse(raw).awards[0];
  assert.equal(info.points,e.score);assert.equal(info.rank,e.place);
  assert.equal(info.entrant_id,e.entrant);assert.equal(info.certificate_id,e.certificate);
  for(const route of ['wang-qianhui.html','llms.txt','resume.html','feed.xml']){
    const html=read(route);
    assert.ok(html.includes('1141.7')&&html.includes('线下赛积分第三名'),route);
    assert.ok(html.includes(e.evidence.file)||html.includes('/zh/about/#saig'),route);
  }
  assert.ok(data.profile.award.includes('1141.7'));
  const print=read('portfolio-print.html');
  assert.ok(print.includes('p.award')&&print.includes('class="page proof-sheet" id="saig"'));
  assert.ok(print.includes('D.international.order.map')&&print.includes('class="page proof-sheet" id="gsea"'));
  assert.equal(data.international.order.length,14);
  assert.ok(data.works.filter(w=>w.type==='作品证书').every(w=>!data.international.order.includes(w.id)));
});
