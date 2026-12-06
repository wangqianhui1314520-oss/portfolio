import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const file=new URL('../assets/js/immersive-audio.js',import.meta.url);
const script=readFileSync(file,'utf8').replace(/^import .*;\r?\n/m,'').replace(/^export /gm,'');
const tick=()=>new Promise(resolve=>setImmediate(resolve));
function build({muted=false}={}){
 const handlers=new Map(),domHandlers=new Map(),requests=[],sounds=[],launch={hidden:false};
 const dataset={opening:'waiting',graphics:'standby'};
 const append=(map,event,fn)=>map.set(event,[...(map.get(event)||[]),fn]);
 class AudioContext {
  state='running';
  currentTime=0;
  createGain(){return {gain:{value:0,linearRampToValueAtTime(){},setTargetAtTime(){},cancelScheduledValues(){}},connect(){}};}
  createBufferSource(){return {playbackRate:{},detune:{},connect(){},start(){sounds.push(this.buffer);},stop(){}};}
  async decodeAudioData(){return {duration:12};}
 }
 const window={AudioContext};
 const context={
  window, journey:{state:{step:'bridge'}}, subscribe(){},
  document:{body:{dataset},getElementById:id=>id==='openingLaunch'?launch:null,addEventListener:(event,fn)=>append(domHandlers,event,fn)},
  performance:{now:()=>1024},localStorage:{getItem:key=>muted&&key==='tem-sound'?'off':null,setItem(){}},
  addEventListener:(event,fn)=>append(handlers,event,fn),queueMicrotask,setTimeout:()=>0,clearTimeout(){},
  fetch:async url=>{requests.push(url);return {ok:true,arrayBuffer:async()=>new ArrayBuffer(1)};}
 };
 runInNewContext(script,context);
 const emit=(event,args={})=>{for(const fn of handlers.get(event)||[])fn({...args,type:event});};
 const ui=(event,id='')=>{for(const fn of domHandlers.get(event)||[])fn({target:{closest:()=>({id,dataset:{},classList:{contains:()=>false}})}});};
 const activate=(id,key=undefined)=>emit(key?'keydown':'pointerdown',{isTrusted:true,key,target:{closest:()=>['startOpening','skipOpening','replayOpening'].includes(id)?{}:null}});
 return {window,dataset,launch,requests,sounds,emit,ui,activate};
}
test('cold entrance, hovering, keyboard navigation and project selection never wake audio',async()=>{
 const app=build();
 app.ui('pointerover');app.activate('projectCard');app.ui('click');
 app.activate('workLink','Enter');app.activate('workLink','Tab');app.emit('tem:hud-lock');
 await tick();
 assert.equal(app.window.__temAudio().ctx,null);
 assert.deepEqual(app.requests,[]);
});
test('explicit flight downloads only its score during startup and plays after the visual flight starts',async()=>{
 const app=build();
 app.activate('startOpening');app.emit('tem:opening-start');
 app.dataset.opening='loading';app.dataset.graphics='loading';app.launch.hidden=true;
 await tick();
 assert.deepEqual(app.requests,['assets/audio/music/opening-14.wav']);
 assert.equal(app.sounds.length,0);
 app.emit('tem:scene-ready');app.dataset.opening='playing';app.dataset.graphics='ready';
 await tick();
 assert.equal(app.sounds.length,1);
 assert.equal(app.window.__temAudio().opening,true);
 app.dataset.opening='complete';app.emit('tem:opening-complete');app.emit('tem:opening-complete');
 await tick();
 assert.equal(app.requests.filter(url=>url.endsWith('bed-dream.wav')).length,1);
 assert.equal(app.window.__temAudio().bed,true);
});
test('muted flight and an unclicked direct entry make no audio requests',async()=>{
 for(const app of [build(),build({muted:true})]){
  if(!app.window.__temAudio().enabled){app.activate('startOpening');app.emit('tem:opening-start');}
  app.dataset.opening='complete';app.dataset.graphics='ready';app.launch.hidden=true;
  app.emit('tem:opening-complete');app.emit('tem:scene-ready');
  await tick();
  assert.deepEqual(app.requests,[]);
 }
});
