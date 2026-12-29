import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {archiveView,projectVisible} from '../assets/js/portfolio-view.js';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const scope={window:{}};vm.runInNewContext(read('assets/js/data.js'),scope);const d=scope.window.PORTFOLIO_DATA;
test('archive URL defaults to all projects while category and project links preserve context',()=>{
 for(const [query,expected] of [['','grid'],['view=featured','featured'],['category=nexus','grid'],['view=grid','grid'],['view=list','list'],['view=ribbon','ribbon'],['project=dafeiyu','ribbon'],['view=invalid','grid']])assert.equal(archiveView(new URLSearchParams(query)),expected,query);
 assert.equal(projectVisible({category:'nexus',featured:false},'all','featured'),false);
 assert.equal(projectVisible({category:'nexus',featured:true},'nexus','grid'),true);
 assert.equal(projectVisible({category:'nexus',featured:true},'forge','grid'),false);
});
test('the editorial shortlist names three different capabilities without changing the complete archive',()=>{
 assert.equal(d.international.featured.length,3);
 assert.equal(new Set(d.international.featured.map(p=>p.id)).size,3);
 for(const selection of d.international.featured){assert.ok(d.works.some(w=>w.id===selection.id));for(const locale of ['zh','en']){assert.ok(selection[locale].capability);assert.ok(selection[locale].proof);}}
 for(const locale of ['zh','en']){
  const html=read(locale+'/work/index.html');
  assert.match(html,/data-view="grid"/);
  assert.match(html,/data-ribbon-view="grid" aria-pressed="true"/);
  assert.match(html,/data-browse-all hidden/);
  assert.equal((html.match(/data-browse-card\b/g)||[]).length,14);
  assert.equal((html.match(/data-featured="true"/g)||[]).length,3);
  for(const mode of ['featured','grid','list','ribbon'])assert.ok(html.includes(`data-ribbon-view="${mode}"`));
  assert.match(html,/portfolio-browse\.css\?v=[0-9a-f]{10}/);
 }
});
test('DaFeiYu presents a real historical interface crop before secondary case metadata',()=>{
 assert.match(d.works.find(w=>w.id==='dafeiyu').evidence.src,/dafeiyu-dashboard\.jpg$/);
 for(const locale of ['zh','en']){
  const html=read(locale+'/work/dafeiyu/index.html');
  assert.ok(html.indexOf('dafeiyu-dashboard.jpg')<html.indexOf('case-summary-grid'));
  assert.ok(html.includes('case-evidence-hero'));
  assert.match(html,/case-evidence\.css\?v=[0-9a-f]{10}/);
  assert.ok(html.includes(locale==='zh'?'历史运行界面':'earlier running interface'));
  assert.doesNotMatch(html,/brain-dash-real-original|1469843682|dsh-qq-onebot-bridge/);
 }
});
test('project video moves to the hero once, stays manually controlled and retains guide captions',()=>{
 for(const locale of ['zh','en']){
  const html=read(locale+'/work/growth/index.html');
  assert.equal((html.match(/<video\b/g)||[]).length,1);
  assert.match(html,/<video[^>]*controls/);
  assert.doesNotMatch(html,/<video[^>]*autoplay/);
  assert.ok(html.indexOf('<video')<html.indexOf('case-summary-grid'));
  assert.match(html,/id="film"/);
  assert.match(html,/growth-en\.vtt/);
 }
});

test('all 14 cases page in both directions in the same order as the home collection',()=>{
 const leads=d.international.featured.map(item=>item.id);
 const order=[...leads,...d.international.order.filter(id=>!leads.includes(id))];
 assert.equal(new Set(order).size,14);
 for(const locale of ['zh','en'])for(const [index,id] of order.entries()){
  const html=read(`${locale}/work/${id}/index.html`);
  const home=locale==='zh'?'/':'/en/';
  assert.ok(html.includes(`data-case-close href="${home}#works"`));
  for(const [step,delta] of [['prev',-1],['next',1]]){
   const other=order[(index+delta+order.length)%order.length];
   assert.ok(html.includes(`data-case-step="${step}" rel="${step}" href="/${locale}/work/${other}/"`),id+' '+step);
  }
  assert.match(html,/class="t4-position"><b>\d{2}<\/b> \/ 14<\/span>/);
  assert.ok(html.indexOf('case-exhibition.css')<html.indexOf('tem3-reading.css'),'dark project palette wins the cascade');
 }
});

test('case close respects the archive, old home aliases and direct visits at root and in subdirectories',()=>{
  const run=(base,language,source)=>{
    const origin='https://example.test';
    const folder=base+language+'/';
    const canonical=language==='zh'?base:folder;
    const back={href:origin+canonical+'#works',setAttribute(k,v){this[k]=v;}};
    const bar={querySelector:q=>q==='[data-case-close]'?back:{}};
    const loc=new URL(folder+'work/anyao/',origin);
    const document={querySelector:q=>q==='main'?{addEventListener(){}}:bar,addEventListener(){}};
    const navigation={currentEntry:{index:1},entries:()=>[{url:new URL(source,origin).href}]};
    const context={window:{navigation},document,location:loc,URL,matchMedia:()=>({matches:true}),addEventListener(){}};
    vm.runInNewContext(read('assets/js/tem3-reading.js'),context);
    return [back.href,Object.hasOwn(back,'data-archive-return')];
  };
  for(const prefix of ['/','/staging/author/'])for(const locale of ['zh','en']){
    const origin='https://example.test';
    const localized=prefix+locale+'/';
    const expected=origin+(locale==='zh'?prefix:localized)+'#works';
    const grid=localized+'work/?category=forge&view=list#projects';
    assert.deepEqual(run(prefix,locale,grid),[origin+grid,true]);
    for(const old of [localized+'#works',prefix+'#works',prefix+'immersive.html?work=anyao']){
      assert.deepEqual(run(prefix,locale,old),[origin+old,false]);
    }
    for(const bad of [prefix+'other/','https://unrelated.test'+grid,prefix+'work/']){
      assert.deepEqual(run(prefix,locale,bad),[expected,false]);
    }
  }
});
