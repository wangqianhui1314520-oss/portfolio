import * as T from 'three';
import {GLTFLoader} from '../vendor/three-0.161.0/examples/jsm/loaders/GLTFLoader.js';

const clamp=n=>Math.max(0,Math.min(1,n));
function ramp(n,a,b){const u=clamp((n-a)/(b-a));return u*u*(3-2*u)}
const tiers={ultra:['high',1.65,1],high:['mid',1.28,.75],medium:['low',1,.42]};
const TAU=Math.PI*2;
const models=new URL('../models/tem3/',import.meta.url);
const clearTree=obj=>{
  const materials=new Set();
  obj.traverse(node=>{if(node.isMesh||node.isPoints){node.geometry.dispose();materials.add(node.material)}});
  materials.forEach(m=>m.dispose());
};

// Procedural lat-long studio light strips. No external environment map.
function studio(){
  const w=256,h=128,data=new Uint8Array(w*h*4);
  const strips=[[.14,.22,.032,.45,255,172,103],[.71,.37,.09,.15,255,255,255],[.46,.25,.015,.34,120,208,255],[.88,.56,.026,.26,230,161,252],[.54,.68,.21,.027,163,187,255],[.28,.57,.028,.22,227,246,255]];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const u=x/w,v=y/h,i=(y*w+x)*4,sky=.5+.5*Math.cos(v*Math.PI);
    const rgb=[12+33*sky,19+49*sky,32+65*sky];
    for(const [cx,cy,rx,ry,r,g,b] of strips){
      const strength=Math.exp(-Math.pow((u-cx)/rx,4)-Math.pow((v-cy)/ry,6));
      rgb[0]+=r*strength;rgb[1]+=g*strength;rgb[2]+=b*strength;
    }
    data.set([...rgb.map(v=>Math.min(255,v)),255],i);
  }
  const tex=new T.DataTexture(data,w,h);
  tex.colorSpace=T.SRGBColorSpace;tex.mapping=T.EquirectangularReflectionMapping;tex.needsUpdate=true;
  return tex;
}

// Single draw call for the star field, flowing braided filaments and crystal dust.
function currents(){
  const count=15600,coords=new Float32Array(count*3);
  let seed=2884;
  for(let i=0;i<coords.length;i++){seed=seed*16807%2147483647;coords[i]=seed/2147483647}
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.BufferAttribute(coords,3));
  const material=new T.ShaderMaterial({
    depthWrite:false,transparent:true,blending:T.AdditiveBlending,toneMapped:false,
    uniforms:{clock:{value:0},progress:{value:0},gallery:{value:0},lab:{value:0},power:{value:0},dpr:{value:1},tint:{value:new T.Color()},mouse:{value:new T.Vector2()}},
    vertexShader:`
      uniform float clock,progress,gallery,lab,power,dpr;
      uniform vec3 tint;
      uniform vec2 mouse;
      varying vec3 vTint;
      varying float vAlpha;
      void main(){
        float a=position.x, b=position.y, c=position.z;
        float entry=smoothstep(0.,.87,progress);
        float flash=4.*entry*(1.-entry);
        float turn=clock*.12+progress*2.2;
        float v=fract(a+clock*.021+progress*.07);
        float k=b>.5?1.:-1.;
        float noise=fract(c*79.1);
        float height=(v-.5)*13.;
        float ang=height*(1.08+.17*gallery)+turn+(k+1.)*1.571;
        float spread=pow(c,3.)*(.43+gallery*.57)+.012;
        float radius=1.08+spread*sin(5.*ang+noise*51.);
        vec3 spiral=vec3(cos(ang)*radius,height+spread*sin(noise*72.),sin(ang)*radius);
        float ra=a*6.283185+turn*.6+noise*.12;
        float rad=2.34+cos(ra*4.+turn)*.21+(b-.5)*spread*3.8;
        vec3 orbital=vec3(cos(ra)*rad,sin(ra)*rad*.96,sin(ra*2.+turn)*.84);
        if(b<.42)orbital=vec3(cos(ra)*rad*1.65,sin(ra)*.6+cos(ra)*rad*.78,sin(ra)*rad*1.27);
        vec3 pos=mix(orbital,spiral,gallery);
        pos+=vec3(flash*pos.xy*1.22,flash*(.4+noise*3.));
        pos*=1.-power*.078;
        if(c>.76){
          pos=vec3((a-.51)*31.,(b-.5)*19.,-5.+noise*6.);
          pos.xy+=mouse*.32+vec2(.12*sin(clock*.4+noise),cos(turn+a*42.)*.12);
        }
        if(lab>.01&&c<.76)pos=mix(pos,orbital*vec3(.74,.74,.9),lab);
        vec4 mv=modelViewMatrix*vec4(pos,1.);
        gl_Position=projectionMatrix*mv;
        gl_PointSize=clamp(dpr*(1.55+pow(noise,6.)*5.2+flash*1.8)*9./max(1.,-mv.z),1.,15.);
        vTint=mix(vec3(.28,.66,1.),vec3(1.,.5,.34),smoothstep(.1,.92,b));
        vTint=mix(vTint,tint,.25+gallery*.43+lab*.48);
        vAlpha=(.37+noise*.54)*(.8+.2*cos(clock*1.5+53.*b))*(.82+flash*.6+power*.3);
        if(c>.76)vAlpha*=.55;
      }
    `,
    fragmentShader:`
      varying vec3 vTint;
      varying float vAlpha;
      void main(){
        float d=length(gl_PointCoord-.5)*2.;
        gl_FragColor=vec4(vTint,vAlpha*(1.-smoothstep(.0,1.,d))*(.24+.76*(1.-smoothstep(.05,.45,d))));
      }`
  });
  const points=new T.Points(geometry,material);points.frustumCulled=false;return points;
}
function ribbons(){
  const steps=192,positions=[],indices=[];
  for(let side=0;side<2;side++){
    const base=positions.length/3;
    for(let i=0;i<=steps;i++){
      for(const w of [-1,1])positions.push(i/steps,w,side);
      if(i<steps){const n=base+2*i;indices.push(n,n+1,n+2,n+2,n+1,n+3)}
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setIndex(indices);
  const mat=new T.ShaderMaterial({
    side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{t:{value:0},swirl:{value:0},tint:{value:new T.Color()}},
    vertexShader:`
      uniform float t,swirl;
      varying vec3 info;
      void main(){
        info=position;
        float h=(position.x-.5)*15.;
        float a=t+h*1.09+position.z*3.14159;
        vec3 helix=vec3(1.13*cos(a),h,1.13*sin(a));
        float theta=position.x*6.283185;
        float tilt=position.z*1.35-.42+.23*sin(t);
        vec3 band=vec3(cos(theta)*3.5,sin(theta)*.49,sin(theta)*2.4);
        band.xy=mat2(cos(tilt),sin(tilt),-sin(tilt),cos(tilt))*band.xy;
        vec3 pos=mix(band,helix,swirl);
        pos.xy+=position.y*mix(vec2(-sin(tilt),cos(tilt)),vec2(1.,.0),swirl)*.125;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);
      }`,
    fragmentShader:`
      uniform float t;
      uniform vec3 tint;
      varying vec3 info;
      void main(){
        float d=abs(info.y),p=.43+.57*pow(.5+.5*sin(19.*info.x-t*3.),3.);
        vec3 tone=mix(vec3(.3,.69,1.),tint,.38+.56*info.z);
        float a=(exp(-d*5.)*.27+(1.-smoothstep(.0,.095,d))*.9)*p;
        gl_FragColor=vec4(tone,a);
      }`
  });
  mat.forceSinglePass=true;
  const m=new T.Mesh(geo,mat);m.frustumCulled=false;return m;
}

export function createSpace(stage,initial,onChange,onFailure){
  const canvas=document.createElement('canvas');canvas.setAttribute('aria-hidden','true');
  const smooth=initial!=='medium'||stage.clientWidth<=680;
  const context=canvas.getContext('webgl2',{alpha:true,antialias:smooth,powerPreference:'low-power'});
  if(!context)throw new Error('WebGL2 unavailable');
  const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:smooth});
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.09;
  renderer.setClearColor(0,0);
  stage.querySelector('.t3-sky').append(canvas);
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(41,1,.08,64),loader=new GLTFLoader();
  const world=new T.Group(),dust=currents(),streams=ribbons(),tint=new T.Color();
  scene.add(world);world.add(dust,streams);
  scene.environment=studio();
  const lights=[[0xc2defe,2.15,-4,7,4],[0xffe1ba,2.45,4,3,3],[0x488eff,3.1,-1,-5,-2]];
  for(const [tone,p,x,y,z] of lights){const key=new T.DirectionalLight(tone,p);key.position.set(x,y,z);scene.add(key)}
  const accent=new T.PointLight(0x51abff,4,8);accent.position.set(.1,0,1.8);world.add(accent);
  const objects=new Map(),requested=new Map(),abort=new AbortController();
  let tier=initial,dead=false,scale=1,ratio=1,serial=0;
  const lost=event=>{event.preventDefault();if(!dead)onFailure()};
  canvas.addEventListener('webglcontextlost',lost);
  async function load(key){
    const quality=tiers[tier][0];
    if(requested.get(key)===quality||dead)return;
    requested.set(key,quality);
    const url=new URL(key+'-'+quality+'.glb',models);
    try{
      const response=await fetch(url,{signal:abort.signal});
      if(!response.ok)throw new Error(key);
      const gltf=await loader.parseAsync(await response.arrayBuffer(),models.href);
      const group=gltf.scene;
      if(dead||requested.get(key)!==quality){clearTree(group);return}
      const previous=objects.get(key);
      if(previous){world.remove(previous.group);clearTree(previous.group)}
      const flux=new Set();
      group.traverse(child=>{
        if(!child.isMesh)return;
        const m=child.material;
        if(/^Flux/.test(m.name)){flux.add(m);m.userData.energy=m.emissiveIntensity||1}
        if(m.transmission){m.transmission=0;m.transparent=true;m.opacity=.68}
        m.envMapIntensity=1.46;
      });
      const rotors=['RotorA','RotorB','StrandA','StrandB','Sigil','Nucleus'].map(id=>group.getObjectByName(id));
      for(const o of rotors)if(o)o.userData.rest=o.quaternion.clone();
      objects.set(key,{group,rotors,flux});
      world.add(group);onChange();
    }catch(e){if(!dead&&e.name!=='AbortError')stage.dataset.missing=key}
  }
  function resize({width:w,height:h,mobile}){
    if(dead||!h||!w)return;
    ratio=Math.min(devicePixelRatio||1,tiers[tier][1],Math.sqrt(2880000/(w*h)));
    renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);
    camera.aspect=w/h;camera.updateProjectionMatrix();
    scale=mobile?Math.min(.69*w/h,.36)/.61:Math.min(.398*w/h,.627)/.61;
    dust.geometry.setDrawRange(0,Math.floor(15600*tiers[tier][2]));
  }
  function render({p,time:t,x,y,hover,width:w,height:h,mobile}){
    if(dead||!w||!h)return;
    const entry=ramp(p,0,.97),end=ramp(p,3.08,4),open=entry*(1-end),gate=Math.sin(entry*Math.PI);
    if(p<1)load('core');
    if(p>.045&&p<3.98)load('helix');
    if(p>2.48)load('lab');
    const dx=mobile?0:.21-.16*open,dy=mobile?-.20+open*.12:-.01;
    camera.setViewOffset(w,h,-dx*w,-dy*h,w,h);
    camera.position.set(0,0,10-gate*4.4);
    world.scale.setScalar(scale+(1-scale)*open);
    world.rotation.set(-y*.081,x*.14,0);
    const hueA=ramp(p,.25,.92)-ramp(p,1,2),hueB=ramp(p,1,2)-ramp(p,2,3);
    tint.setRGB(.47+.53*hueA-.12*hueB,.72-.2*hueA+.25*hueB,1-.68*hueA-.2*hueB);
    tint.g+=(.1-tint.g)*end;tint.b+=(.22-tint.b)*end;tint.r+=(1-tint.r)*end;
    accent.color.copy(tint);accent.intensity=3+hover*5+gate*11+end*4;
    for(const [key,obj] of objects){
      const {group,rotors,flux}=obj;
      const [a,b,sa,sb,sigil,nucleus]=rotors;
      const k=key==='core',column=key==='helix';
      group.visible=k?p<.71:column?p>.36&&p<3.82:p>3.32;
      if(!group.visible)continue;
      const focus=k?1:column?ramp(p,.27,.66)*(1-ramp(p,3.18,3.82)):ramp(p,3.2,4);
      group.scale.setScalar(k?1:column?focus*1.53:focus*.94);
      group.position.set(0,.06*Math.sin(t*.94),k?entry*13.1/world.scale.x:column?-1.25:-.1);
      group.rotation.set(.04*Math.cos(t*.56)-.09*y,column?t*.17+p*1.65:-.24+.12*Math.sin(t*.52)+x*.25,k?-.09:.045);
      if(a){a.quaternion.copy(a.userData.rest);a.rotateZ(t*.117+entry*2.62+hover*.28);a.scale.setScalar(k?1+entry*.62:1)}
      if(b){b.quaternion.copy(b.userData.rest);b.rotateZ(-t*.171-entry*3.5-hover*.42);b.rotateX(Math.sin(t*.39)*.16+gate*.22)}
      if(nucleus){nucleus.quaternion.copy(nucleus.userData.rest);nucleus.rotateY(t*.21);nucleus.rotateZ(t*.058)}
      if(sigil){sigil.quaternion.copy(sigil.userData.rest);sigil.rotateY(entry*3.48);sigil.scale.setScalar(1-ramp(p,.04,.46))}
      if(sa)sa.rotation.y=.24*Math.sin(t*.75)+p*.16;
      if(sb)sb.rotation.y=-.16*Math.sin(t*.69)+p*.13;
      for(const m of flux){m.emissiveIntensity=m.userData.energy*(1+hover*1.46+gate*2);if(column)m.emissive.copy(tint)}
    }
    const u=dust.material.uniforms,s=streams.material.uniforms;
    u.clock.value=t;u.dpr.value=ratio;u.progress.value=p;u.mouse.value.set(x,y);u.power.value=hover;
    u.gallery.value=s.swirl.value=open;u.lab.value=end;
    u.tint.value.copy(tint);s.tint.value.copy(tint);s.t.value=t*.2+p*1.78;
    renderer.render(scene,camera);
    if(++serial%12===1){
      stage.dataset.calls=renderer.info.render.calls;stage.dataset.triangles=renderer.info.render.triangles;
      stage.dataset.meshes=renderer.info.memory.geometries;stage.dataset.textures=renderer.info.memory.textures;
    }
  }
  function dispose(){
    if(dead)return;
    dead=true;abort.abort();canvas.removeEventListener('webglcontextlost',lost);
    clearTree(scene);scene.environment.dispose();objects.clear();
    renderer.dispose();if(!context.isContextLost())renderer.forceContextLoss();canvas.remove();
  }
  return {render,resize,dispose,setTier(v){tier=v},has:key=>objects.has(key)};
}
