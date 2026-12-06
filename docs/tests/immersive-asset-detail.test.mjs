import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {coldModelDetail} from '../assets/js/immersive-asset-detail.js';

const modelDir=new URL('../assets/models/',import.meta.url);
function details(file){
 const buf=readFileSync(new URL(file,modelDir));
 assert.equal(buf.readUInt32LE(0),0x46546c67);
 assert.equal(buf.readUInt32LE(16),0x4e4f534a);
 const json=JSON.parse(buf.toString('utf8',20,20+buf.readUInt32LE(12)));
 return {bytes:buf.length,nodes:new Map(json.nodes.map(n=>[n.name,n])),faces:json.meshes.reduce((meshSum,m)=>meshSum+m.primitives.reduce((sum,p)=>sum+json.accessors[p.indices??p.attributes.POSITION].count/3,0),0)};
}
const framing=n=>n&&Object.fromEntries(['translation','rotation','scale','matrix','extras'].map(key=>[key,n[key]]));

test('cold renderer uses existing LOD for balanced and light, never for explicit full',()=>{
 assert.equal(coldModelDetail({tier:'balanced',compact:false}),'lod');
 assert.equal(coldModelDetail({tier:'light',compact:false}),'lod');
 assert.equal(coldModelDetail({tier:'cinematic',compact:false}),'full');
 assert.equal(coldModelDetail({tier:'cinematic',compact:true}),'lod');
 assert.equal(coldModelDetail({preference:'low'}),'lod');
 for(const tier of ['light','balanced','cinematic'])assert.equal(coldModelDetail({preference:'full',compact:true,tier}),'full');
});

test('actual observatory LOD keeps all authored camera roots and framing data with fewer vertices',()=>{
 const full=details('tem-refined-observatory-v21.glb'),lod=details('tem-refined-observatory-v21-lod.glb');
 assert.ok(lod.bytes<full.bytes/2);assert.ok(lod.faces<full.faces/2);
 for(const root of ['CABIN_V19','T_IDENTITY_V19','EXTERIOR_V19','SURFACE_FRAME_V19']){
  assert.ok(lod.nodes.has(root)&&full.nodes.has(root),root);
  assert.deepEqual(framing(lod.nodes.get(root)),framing(full.nodes.get(root)),root);
 }
});

test('actual star-sea LOD keeps the layout scene planet anchors with less geometry',()=>{
 const full=details('tem-star-sea-v20.glb'),lod=details('tem-star-sea-v20-lod.glb');
 const {planets}=JSON.parse(readFileSync(new URL('tem-star-sea-v20.json',modelDir),'utf8'));
 assert.ok(lod.bytes<full.bytes*.7);assert.ok(lod.faces<full.faces*.7);
 for(const {id} of planets){assert.ok(lod.nodes.has(id)&&full.nodes.has(id),id);assert.deepEqual(framing(lod.nodes.get(id)),framing(full.nodes.get(id)),id);}
});
