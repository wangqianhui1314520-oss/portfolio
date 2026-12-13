import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {transitionRoute} from '../assets/js/page-transitions.js';

const resource=path=>new URL('../'+path,import.meta.url);
const read=path=>readFileSync(resource(path),'utf8');
test('TEM4: direct links and every scene are present before WebGL',()=>{
  for(const url of ['index.html','immersive.html','zh/index.html','en/index.html']){
    const html=read(url),locale=url.startsWith('en/')?'en':'zh';
    for(const id of ['t3-stage','t3-core','t3-quality','startOpening','launchTitle','t3-track','t3-classic']){
      assert.equal(html.split('id="'+id+'"').length,2,id);
    }
    assert.match(html,/data-exhibit="observatory"/);
    assert.ok(html.includes('assets/models/tem3/core-mobile.webp'));
    const ids=[...html.matchAll(/data-t4-id="([^"]+)"/g)].map(m=>m[1]);
    assert.equal(ids.length,14);assert.equal(new Set(ids).size,14);
    assert.ok(html.includes('id="works"')&&html.includes('id="t4-gallery" data-layout="grid"'));
    assert.ok(!html.includes('进入作品轨道'));
    for (const id of ids) assert.ok(html.includes('href="/'+locale+'/work/'+id+'/"'));
    for(const id of ['yuanmo','anyao','dafeiyu','esp32-learn']){
      const path=locale+'/work/'+id+'/';
      assert.ok(html.includes('href="/'+path+'"'));assert.ok(existsSync(resource(path+'index.html')));
    }
    assert.ok(!html.includes('[[创作')&&!html.includes('{{HELIX'));
    assert.ok(html.indexOf('type="importmap"')<html.indexOf('type="module"'));
    assert.ok(!/<script[^>]+src="https?:/.test(html));
  }
});
test('TEM3: model budgets and independent, animated parts',()=>{
  for(const id of ['core','helix','lab','observatory','anyao','dafeiyu','yuanmo']){
    const folder=['core','helix','lab'].includes(id)?'tem3':'exhibits3';
    assert.ok(existsSync(resource('assets/models/'+folder+'/'+id+'.webp')));
    assert.ok(existsSync(resource('../blender/'+(folder==='tem3'?'tem3-core':'tem3-exhibits')+'/'+id+'.blend')));
    for(const lod of ['low','mid','high']){
      const data=readFileSync(resource('assets/models/'+folder+'/'+id+'-'+lod+'.glb'));
      assert.equal(data.toString('ascii',0,4),'glTF');
      assert.equal(data.readUInt32LE(8),data.length);
      if(id==='core')assert.ok(data.length<1_000_000);
      const gltf=JSON.parse(data.subarray(20,20+data.readUInt32LE(12)));
      assert.ok(gltf.animations?.length&&gltf.materials.length>1,id+' '+lod);
      if(id==='core'||id==='lab')for(const name of ['RotorA','RotorB'])assert.ok(gltf.nodes.some(n=>n.name===name));
      if(id==='helix')for(const name of ['StrandA','StrandB'])assert.ok(gltf.nodes.some(n=>n.name===name));
    }
  }
});
test('TEM3: reversible same-origin hero to case transitions',()=>{
  const base='https://wqh-tempest.cn/';
  for(const page of ['/','/zh/','/en/','/immersive.html']){
    const detail=page==='/en/'?'/en/work/anyao/':'/zh/work/anyao/';
    assert.deepEqual(transitionRoute(page,detail,base),{kind:'open',project:'anyao'});
    assert.deepEqual(transitionRoute(detail,page,base),{kind:'return',project:'anyao'});
    assert.equal(transitionRoute('https://other.example'+page,detail,base),null);
  }
});
test('TEM4: embedded book and electronics models have all three working levels',()=>{
  for(const [id,folder,names] of [
    ['poetry','tem4-book',['FrontLeaf','PoemLeaf']],
    ['esp32-learn','tem4-pcb',['Carrier','ChipShield','PulseLights']]
  ]){
    assert.ok(existsSync(resource('../blender/'+folder+'/'+id+'.blend')));
    for(const locale of ['zh','en']){
      const html=read(locale+'/work/'+id+'/index.html');
      assert.match(html,/tem3-exhibits\.js\?v=/);
      assert.ok(html.includes('case-hero-actions'));
    }
    for(const level of ['low','mid','high']){
      const data=readFileSync(resource('assets/models/exhibits3/'+id+'-'+level+'.glb'));
      const meta=JSON.parse(data.subarray(20,20+data.readUInt32LE(12)));
      assert.ok(data.length<800000&&meta.animations.length);
      for(const name of names)assert.ok(meta.nodes.some(n=>n.name===name));
    }
  }
});
