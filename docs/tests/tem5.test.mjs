import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';

const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
test('TEM 5: the immersive lane is an enhancement to the static exhibition in both locales',()=>{
  for(const entry of ['zh/index.html','en/index.html','index.html','immersive.html']){
    const html=read(entry);
    for(const id of ['t5-orbit','t5-resume','t5-dive','t4-gallery','t3-core']){
      assert.equal(html.split('id="'+id+'"').length,2,id);
    }
    const hero=html.slice(html.indexOf('id="t3-track"'),html.indexOf('id="works"'));
    assert.match(hero,/id="t5-orbit"[^>]+inert/);
    assert.match(hero,/#works" class="t5-all" data-jump="works" data-all/);
    assert.doesNotMatch(hero,/aurora-gate|tem3\/core|<video/);
    assert.equal((html.match(/data-t4-id="/g)||[]).length,14);
    assert.match(html,/assets\/images\/tem5-field.webp/);
    assert.match(html,/assets\/images\/tem5-portrait.webp/);
  }
});
test('TEM 5: native vertical wheel, native deep links and one stage',()=>{
  const js=read('assets/js/tem5-orbit.js');
  assert.match(js,/a.href=source.href/);
  assert.doesNotMatch(js,/addEventListener\(['"](?:wheel|touchmove)['"]/);
  const space=read('assets/js/tem5-space.js');
  assert.equal((space.match(/new T.WebGLRenderer/g)||[]).length,1);
  for(const n of ['sigil','flux','spine']){
    assert.ok(space.includes('./tem5-'+n+'.js'));
    assert.match(read('assets/js/tem5-'+n+'.js'),/function dispose\(/);
  }
});
test('TEM 5: posters have a bounded offline cost; one source for all screen sizes',()=>{
  for(const f of ['field','portrait']){
    const url=new URL('../assets/images/tem5-'+f+'.webp',import.meta.url);
    assert.equal(readFileSync(url).toString('ascii',8,12),'WEBP');
    assert.ok(statSync(url).size<330000);
  }
});
