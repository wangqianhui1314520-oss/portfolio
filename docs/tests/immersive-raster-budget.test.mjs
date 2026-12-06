import test from 'node:test';
import assert from 'node:assert/strict';
import {rasterBudget,reflectionRate,renderPixelRatio,useStaticGraphicsFallback} from '../assets/js/immersive-frame-budget.js';

test('software and low quality tiers cap the physical pixel work before the first draw',()=>{
 for(const [width,height,compact,cap] of [[1920,1080,false,720000],[390,844,true,420000],[4096,2160,false,720000]]){
  const light=rasterBudget({width,height,dpr:3,compact,tier:'light'});
  assert.ok(light.width*light.height<=cap);
  assert.equal(light.width,Math.floor(width*light.pixelRatio));
  assert.equal(light.height,Math.floor(height*light.pixelRatio));
  assert.equal(light.bloomScale,0);
  assert.equal(light.shadowSize,512);
  assert.equal(light.liveRadiance,false);
  assert.equal(light.reflectionSize,compact?224:320);
  assert.equal(light.reflectionMovingHz,compact?6:8);
  assert.equal(light.reflectionStillHz,compact?3:4);
  const full=rasterBudget({width,height,dpr:3,compact});
  assert.equal(full.pixelRatio,renderPixelRatio({width,height,dpr:3,compact}));
  assert.ok(light.width*light.height<full.width*full.height);
 }
});

test('the cinematic raster retains its quality while integrated GPUs avoid repeated blur and probe passes',()=>{
 const opts={width:1440,height:900,dpr:2};
 const full=rasterBudget(opts);
 assert.equal(full.bloomScale,.36);assert.equal(full.shadowSize,1536);assert.equal(full.reflectionSize,640);
 assert.equal(full.liveRadiance,true);
 const balanced=rasterBudget({...opts,tier:'balanced'});
 assert.equal(balanced.bloomScale,0);assert.equal(balanced.shadowSize,768);
 assert.equal(balanced.liveRadiance,false);assert.equal(balanced.reflectionMovingHz,10);
 assert.ok(balanced.pixelRatio<=.9&&balanced.width*balanced.height<=850000);
 assert.equal(rasterBudget({...opts,quality:.56}).bloomScale,0);
 assert.equal(reflectionRate({moving:true}),20);
 assert.equal(reflectionRate({moving:true,compact:true}),8);
 assert.equal(reflectionRate({moving:true,light:true}),8);
 assert.equal(reflectionRate({moving:true,light:true,compact:true}),6);
 assert.equal(reflectionRate({light:true}),4);
});

test('reported software rendering stays static unless the visitor explicitly requests full',()=>{
 assert.equal(useStaticGraphicsFallback({acceleration:'software-reported'}),true);
 assert.equal(useStaticGraphicsFallback({acceleration:'software-reported',preference:'low'}),true);
 assert.equal(useStaticGraphicsFallback({acceleration:'software-reported',preference:'full'}),false);
 assert.equal(useStaticGraphicsFallback({acceleration:'not-confirmed'}),false);
});
