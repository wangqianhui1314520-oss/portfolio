/* One transparent surface, one view matrix. The camera's 6-unit frustum is
 * shared by the sculpture, distant glass spine and screen-space filaments. */
import * as T from 'three';
import {createSigil} from './tem5-sigil.js?v=5.0';
import {createSpine} from './tem5-spine.js?v=5.0';
import {createFlux} from './tem5-flux.js?v=5.0';

const density={ultra:1.85,high:1.42,medium:1.12};
export function createSpace(stage,tier,ids,fail){
  const canvas=document.createElement('canvas');
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(Math.atan(.5)*360/Math.PI,1,.05,75);
  camera.position.z=6;
  const palette={yuanmo:0xff491e,anyao:0x83cbe9,dafeiyu:0x6889ff,growth:0x44c990,
    'whale-heist':0x1aafd4,zhihu:0x4a99fa,rebirth:0xfa4772,kun:0x40cccc,ming:0xff7331,
    epoch:0xd485ff,'eufy-petlink':0x76c6ec,'esp32-learn':0x22d9ad,poetry:0xe3b684,novel:0xb89aea};
  const tints=ids.map(key=>new T.Color(palette[key]??0xff936a).convertLinearToSRGB());
  const tint=new T.Color();
  const nodes=[createSigil(),createSpine(),createFlux()];
  nodes.forEach(node=>scene.add(node.object));
  renderer.setClearColor(0,0);
  let dpr=1,ready=false;
  function loss(event){event.preventDefault();fail()}
  canvas.addEventListener('webglcontextlost',loss);
  stage.querySelector('.t3-sky').append(canvas);
  function resize({width,height}){
    if(!width||!height)return;
    const next=Math.min(window.devicePixelRatio||1,density[tier]||1,Math.sqrt(3800000/(width*height)));
    if(dpr===next&&canvas.width===Math.floor(width*next)&&canvas.height===Math.floor(height*next))return;
    dpr=next;
    renderer.setDrawingBufferSize(width,height,dpr);
    camera.aspect=width/height;camera.updateProjectionMatrix();
  }
  function render(state){
    const index=Math.floor(state.orbit),next=Math.min(ids.length-1,index+1);
    tint.copy(tints[index]).lerp(tints[next],T.MathUtils.smoothstep(state.orbit-index,0,1));
    const data={...state,tier,dpr,tint,caseId:ids[Math.round(state.orbit)]};
    nodes.forEach(node=>node.update(data));
    renderer.render(scene,camera);
    if(!ready){stage.setAttribute('data-ready','');ready=true}
  }
  function dispose(){
    canvas.removeEventListener('webglcontextlost',loss);
    nodes.forEach(n=>n.dispose());
    scene.clear();renderer.dispose();renderer.forceContextLoss();canvas.remove();
  }
  return {render,resize,dispose,setTier(value){tier=value}};
}
