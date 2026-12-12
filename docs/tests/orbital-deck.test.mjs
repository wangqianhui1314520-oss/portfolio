import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync, statSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
const read = path => readFileSync(resolve(root,path),'utf8');

test('all four launch routes build the bilingual deck with a native case link and deferred module',()=>{
  for (const [path,href] of [['index.html','/zh/work/yuanmo/'],['immersive.html','/zh/work/yuanmo/'],['zh/index.html','/zh/work/yuanmo/'],['en/index.html','/en/work/yuanmo/']]) {
    const html=read(path);
    assert.match(html,/data-orbit-deck/);
    assert.ok(html.includes('data-orbit-link href="'+href+'"'),path);
    assert.match(html,/type="module" src="assets\/js\/orbital-deck.js\?v=/);
    assert.doesNotMatch(html,/\{\{ORBIT_[A-Z_]+\}\}/);
  }
});
test('the launch gallery exposes three lazy project posters and no independent 3D scene',()=>{
  const template=read('templates/orbital-deck.html');
  const js=read('assets/js/orbital-deck.js');
  const posters=[...template.matchAll(/<img src="(assets\/covers\/[^"]+)"[^>]*>/g)];
  assert.equal(posters.length,3);
  assert.equal(new Set(posters.map(match=>match[1])).size,3);
  for(const [tag,src] of posters) {
    assert.match(tag,/loading="lazy"/);
    assert.ok(statSync(resolve(root,src)).size<80000,src);
  }
  assert.doesNotMatch(js,/from\s+['"]three|immersive-engine|setInterval/);
  for(const asset of ['assets/models/tem-orbital-identity.glb','assets/images/tem-orbital-identity.webp','assets/covers/r/yuanmo-factions-480.webp','assets/covers/r/anyao-cover-480.webp','assets/covers/r/dafeiyu-dashboard-480.webp']){
    assert.ok(existsSync(resolve(root,asset)),asset);
    assert.ok(statSync(resolve(root,asset)).size < 350_000,asset);
  }
});
test('panoramas are local, opt-in after the initial panorama and use versioned assets',()=>{
  const html=read('index.html');
  assert.match(html,/rel="preload" as="image" href="assets\/models\/tem3\/core.webp"/);
  assert.match(html,/src="assets\/images\/aurora-gate.webp"[^>]* loading="lazy"/);
  assert.doesNotMatch(html,/aurora-(tide|ember)\.webp/);
  for(const file of ['gate','tide','ember']){
    const image=readFileSync(resolve(root,'assets/images/aurora-'+file+'.webp'));
    assert.equal(image.toString('ascii',8,12),'WEBP');
    assert.ok(image.length < 220000);
  }
  assert.equal((html.match(/data-feature-id="/g)||[]).length,3);
  assert.doesNotMatch(html,/\{\{[A-Z_]+\}\}/);
  for(const page of ['zh/work/','zh/work/yuanmo/','zh/about/','en/about/','en/work/anyao/']) {
    const markup=read(page+'index.html');
    assert.equal(markup.match(/aurora-reading\.js/g)?.length,1,page);
    assert.equal(markup.match(/orbital-reading\.css/g)?.length,1,page);
  }
});
