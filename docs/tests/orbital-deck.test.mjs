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
test('launch shell keeps Three.js out of the deck and loads only one project poster up front',()=>{
  const template=read('templates/orbital-deck.html');
  const js=read('assets/js/orbital-deck.js');
  assert.equal([...template.matchAll(/src="assets\/covers\//g)].length,1);
  assert.doesNotMatch(js,/from\s+['"]three|immersive-engine|setInterval/);
  for(const asset of ['assets/models/tem-orbital-identity.glb','assets/images/tem-orbital-identity.webp','assets/covers/r/yuanmo-factions-480.webp','assets/covers/r/anyao-cover-480.webp','assets/covers/r/dafeiyu-dashboard-480.webp']){
    assert.ok(existsSync(resolve(root,asset)),asset);
    assert.ok(statSync(resolve(root,asset)).size < 350_000,asset);
  }
});
