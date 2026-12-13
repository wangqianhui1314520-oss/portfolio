// One disposable object viewer per visit. Three and the requested model are
// imported only after activation; the rest of the page stays plain HTML.
const en = document.documentElement.lang.startsWith('en');
const tr = (zh, english) => en ? english : zh;
const root = new URL('../models/exhibits3/', import.meta.url);
const objects = {
  anyao: {
    name: tr('安药 · 智能药盒','AnYao · Smart pillbox'),
    color:'#a5edd9', view:[.61,.44], radius:3.64,
    controls: [tr('开盖','Open'),tr('分解','Explode')],
    note: tr('按封面重建的外观示意，非内部工程结构。','Exterior study based on the cover, not an engineering diagram.')
  },
  yuanmo: {
    name:tr('元末逐鹿 · 战略沙盘','Yuanmo · Strategy board'),
    color:'#ffc687', view:[.61,-.33], radius:3.68,
    controls:[tr('升起棋子','Raise pieces'),tr('俯视地图','Map view')],
    note:tr('根据阵营与博弈主题创作的立体示意。','Interpretive study of the factions, not a gameplay capture.')
  },
  dafeiyu: {
    name:tr('大肥鱼 · 记忆网络','Dafeiyu · Memory graph'),
    color:'#9bbdff', view:[1.28,-.25], radius:2.81,
    controls:[tr('展开网络','Expand graph'),tr('环绕','Orbit')],
    note:tr('记忆关联的概念可视化，不含用户数据。','Illustrative connections, not user data.')
  },
  'esp32-learn': {
    name:tr('ESP32 · 实训平台','ESP32 · Learning platform'),
    color:'#80e3d5', view:[.91,-.35], radius:3.22,
    controls:[tr('分层展示','Separate layers'),tr('点亮信号','Signal lights')],
    note:tr('围绕实训平台设计的电路板概念模型，非实物布线图。','Illustrative learning board, not a physical wiring diagram.')
  },
  poetry: {
    name:tr('乾元诗集 · 星图装帧','Qianyuan Poetry · Celestial binding'),
    color:'#ffda98', view:[1.22,-.15], radius:2.55,
    controls:[tr('打开书封','Open cover'),tr('翻页','Turn page')],
    note:tr('原创诗集的装帧设计。打开书封，翻一页。','A binding study for my poetry. Open the cover and turn a page.')
  },
  observatory: {
    name:tr('环轨观测站','Orbital observatory'),
    color:'#ffd0a0', view:[.69,-.49], radius:3.96,
    controls:[tr('转动光伏翼','Tilt arrays'),tr('自转','Spin habitat')],
    note:tr('双翼光伏阵列与独立旋转的环形舱。','Twin solar arrays and a separately rotating habitat.')
  }
};
const enter = tr('查看 3D 模型','Explore in 3D');
const page = location.pathname.match(/\/work\/(anyao|yuanmo|dafeiyu|esp32-learn|poetry)(?:\/|$)/)?.[1];
const actions=document.querySelector('.case-hero-actions');
if (page && actions && window.HTMLDialogElement) {
  const trigger=document.createElement('button');
  trigger.type='button';
  trigger.dataset.exhibit=page;
  trigger.className='tem3-model-launch';
  trigger.setAttribute('aria-haspopup','dialog');
  trigger.innerHTML=enter+'<span aria-hidden="true">↗</span>';
  actions.append(trigger);
}
const notify=open=>window.dispatchEvent(new CustomEvent('tem3:exhibit',{detail:{open}}));
// An HDR rim, a neutral ceiling and two narrow vertical softboxes. 128×64,
// no additional asset request or reflection pass while dragging.
function softboxes(T) {
  const data=new Uint16Array(128*64*4);
  for(let y=0;y<64;y++)for(let x=0;x<128;x++) {
    const key=y>35&&y<56&&x>60&&x<104?1.15:.03;
    const rim=(x>12&&x<18||x>106&&x<109)&&y>14&&y<51?2.1:0;
    const bounce=y<18?.13:0;
    data.set([key+rim*.68+bounce,key+rim*.93+bounce,key+rim*1.3+bounce,1].map(T.DataUtils.toHalfFloat),4*(y*128+x));
  }
  const tex=new T.DataTexture(data,128,64,T.RGBAFormat,T.HalfFloatType);
  tex.mapping=T.EquirectangularReflectionMapping;
  tex.needsUpdate=true;
  return tex;
}
document.addEventListener('click',event=>{
  const trigger=event.target.closest('[data-exhibit]');
  const id=trigger?.dataset.exhibit;
  if (!Object.hasOwn(objects,id)||document.querySelector('.tem3-model[open]')) return;
  event.preventDefault();
  openViewer(trigger,id);
});
function openViewer(trigger,id) {
  const md=objects[id];
  const dialog=document.createElement('dialog');
  dialog.className='tem3-model';
  dialog.style.setProperty('--ex-color',md.color);
  dialog.style.setProperty('--ex-haze',md.color+'25');
  dialog.setAttribute('aria-labelledby','exTitle');
  dialog.innerHTML='<div class="ex-head"><div><small>TEM &nbsp;/&nbsp; OBJECT STUDIES</small><strong id="exTitle"></strong></div><button type="button" class="ex-close" autofocus>×</button></div>'+
    '<div class="ex-canvas"><div class="ex-load" role="status"></div></div><div class="ex-foot"><div class="ex-controls"></div><p class="ex-caption"></p></div>';
  const get=s=>dialog.querySelector(s);
  const stage=get('.ex-canvas'),status=get('.ex-load'),caption=get('.ex-caption');
  const message=tr('拖动或用方向键旋转。','Drag or use arrow keys to rotate. ');
  caption.textContent=message+md.note;
  get('#exTitle').textContent=md.name;
  status.textContent=tr('装配模型…','Loading model…');
  get('.ex-close').setAttribute('aria-label',tr('关闭预览','Close viewer'));
  get('.ex-close').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{if (e.target===dialog) dialog.close();});
  const buttons=[...md.controls,tr('复位','Reset')].map((name,i)=>{
    const button=document.createElement('button');
    button.type='button';
    button.textContent=name;
    button.disabled=true;
    if (i<2) button.setAttribute('aria-pressed','false');
    get('.ex-controls').append(button);
    return button;
  });
  document.body.append(dialog);
  dialog.showModal();
  notify(true);
  const events=new AbortController(),signal=events.signal;
  let renderer,scene,frame=0,resize,stopped=false;
  function dispose(){
    stopped=true;
    events.abort();
    cancelAnimationFrame(frame);
    resize?.disconnect();
    scene?.traverse(o=>{
      o.geometry?.dispose();
      o.material?.dispose();
    });
    scene?.environment?.dispose();
    const canvas=renderer?.domElement;
    renderer?.dispose();
    renderer?.forceContextLoss();
    canvas?.remove();
    renderer=null;
  }
  function staticFallback(){
    if(stopped) return;
    dispose();
    const picture=document.createElement('img');
    picture.src=new URL(id+'.webp?v=4',root);
    picture.alt=md.name;
    stage.prepend(picture);
    status.textContent=tr('静态预览','Still preview');
    caption.textContent=md.note;
    get('.ex-controls').remove();
  }
  dialog.addEventListener('close',()=>{
    if(!stopped) dispose();
    dialog.remove();
    trigger.focus({preventScroll:true});
    notify(false);
  },{once:true});
  window.addEventListener('pagehide',()=>dialog.close(),{signal});
  async function start(){
    const level=navigator.connection?.saveData||innerWidth<520?'low':innerWidth<1280?'mid':'high';
    const [T, {GLTFLoader}, data]=await Promise.all([
      import('three'),
      import('../vendor/three-0.161.0/examples/jsm/loaders/GLTFLoader.js'),
      fetch(new URL(id+'-'+level+'.glb?v=4',root),{signal}).then(r=>{
        if(!r.ok) throw Error('Mesh HTTP '+r.status);
        return r.arrayBuffer();
      })
    ]);
    if(stopped) return;
    const gltf=await new GLTFLoader().parseAsync(data,root.href);
    if(stopped) return;
    scene=new T.Scene();
    const camera=new T.PerspectiveCamera(32,1,.1,80);
    const rig=new T.Group(),model=gltf.scene;
    scene.add(rig);
    rig.add(model);
    const node=name=>model.getObjectByName(name);
    const canvas=document.createElement('canvas');
    canvas.tabIndex=0;
    canvas.setAttribute('aria-label',md.name+' · '+message);
    const context=canvas.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'low-power'});
    if(!context) return staticFallback();
    renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true});
    if(context.getExtension('EXT_color_buffer_float'))scene.environment=softboxes(T);
    renderer.setPixelRatio(Math.min(1.6,devicePixelRatio||1));
    renderer.toneMapping=T.ACESFilmicToneMapping;
    renderer.toneMappingExposure=id==='anyao'?.87:1.08;
    canvas.addEventListener('webglcontextlost',staticFallback,{signal});
    stage.prepend(canvas);
    status.textContent='';
    const key=(hex,intensity,x,y,z)=>{
      const l=new T.DirectionalLight(hex,intensity);
      l.position.set(x,y,z);
      scene.add(l);
    };
    scene.add(new T.HemisphereLight(0xe1ecff,0x565375,1.02));
    key(0xffefd9,2.64,4,6,3);
    key(0xd8e7ff,1.88,-4,1,4);
    key(0xffe8c8,.71,2,-3,4);
    key(0xb6dcff,3.4,-3,3,-4);
    // Motion is opt-in. The moving cluster contains one shared point batch.
    let pulses;
    if(id==='dafeiyu'){
      const dots=new T.BufferGeometry();
      dots.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(21),3));
      pulses=new T.Points(dots,new T.PointsMaterial({size:.046,color:0xddffff,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
      pulses.frustumCulled=false;
      node('Memories').add(pulses);
    }
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    let [pitch,yaw]=md.view;
    let dragging=null;
    const target=[id==='anyao'?1:0,0],state=[...target];
    let last=0,spin=0;
    const orbital=id==='dafeiyu'||id==='observatory';
    const limit=(n,min,max)=>Math.min(max,Math.max(min,n));
    const wake=()=>{if (!frame&&!document.hidden&&!stopped) frame=requestAnimationFrame(tick);};
    function tick(now){
      frame=0;
      if(stopped||document.hidden)return;
      const dt=limit((now-last)/1000,1/120,.055);
      last=now;
      let animating=false;
      for(const i of [0,1]){
        if(Math.abs(state[i]-target[i])<.001||reduced.matches) state[i]=target[i];
        else{state[i]+=(target[i]-state[i])*(1-Math.exp(-dt*8));animating=true;}
      }
      const [a,b]=state;
      if(orbital&&target[1]&&!reduced.matches){spin+=dt*.36;animating=true;}
      if(id==='anyao'){
        node('TravelCover').rotation.x=-1.965*Math.min(a*1.7,1);
        for(let i=1;i<=4;i++)node('Flap'+i).rotation.x=-(i===2?1.56:1.12*b)*Math.max(0,(a-.45)/.55);
        node('Caddy').position.y=.51*b;
        node('Timer').position.x=-2.02-.756*b;
        model.position.set(.34*b,-.65*a-.29*b,.33*a);
      } else if(id==='yuanmo'){
        node('Dynasties').position.y=.518*a;
        model.position.y=-.48-.26*a;
      } else if(id==='dafeiyu'){
        node('Memories').scale.y=1+1.03*a;
        node('Memories').rotation.y=spin;
        node('Chronograph').rotation.y=-spin*.74;
        const attr=pulses.geometry.attributes.position;
        for(let i=0;i<7;i++){
          const angle=i*Math.PI*2/7;
          const t=.19+.78*((spin*1.42+i*.17+a*.11)%1);
          attr.setXYZ(i,1.348*Math.cos(angle)*t,.54*Math.sin(3*angle)*t,-1.348*Math.sin(angle)*t);
        }
        attr.needsUpdate=true;
      } else if(id==='esp32-learn'){
        node('ChipShield').position.y=.68*a;
        node('Carrier').position.y=.26*a;
        node('PulseLights').visible=b>.5;
        model.position.y=-.24*a;
      } else if(id==='poetry'){
        const open=Math.max(a,b);
        node('FrontLeaf').rotation.z=2.65*open;
        node('PoemLeaf').rotation.z=2.42*b;
        model.position.x=.8*open;
        model.scale.setScalar(1-.25*open);
      } else {
        node('Habitat').rotation.y=spin;
        node('Solar').rotation.x=.72*a;
        model.position.y=-.16;
      }
      rig.rotation.set(pitch,yaw,0,'XYZ');
      renderer.render(scene,camera);
      if(animating)wake();
    }
    function label(){
      buttons.slice(0,2).forEach((btn,i)=>btn.setAttribute('aria-pressed',String(!!target[i])));
      wake();
    }
    buttons.forEach((button,i)=>{
      button.disabled=false;
      button.onclick=()=>{
        if(i===2){
          [pitch,yaw]=md.view;
          target[0]=id==='anyao'?1:0;
          target[1]=spin=0;
        }else{
          target[i]=1-target[i];
          if(id==='anyao'||id==='poetry'){
            if(!i&&!target[0])target[1]=0;
            if(i&&target[1])target[0]=1;
          }
          if(id==='yuanmo'&&i)[pitch,yaw]=target[i]?[Math.PI/2,0]:md.view;
          if(orbital&&i&&reduced.matches){spin+=Math.PI/3;target[i]=0;}
        }
        label();
      };
    });
    if(orbital&&reduced.matches)buttons[1].textContent=tr('转动 60°','Turn 60°');
    function rotate(dx,dy){
      pitch=limit(pitch+dy,-1.49,Math.PI/2);
      yaw+=dx;
      if(id==='yuanmo')target[1]=0;
      label();
    }
    canvas.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return;
      canvas.setPointerCapture(e.pointerId);
      dragging=e;
    };
    canvas.onpointermove=e=>{
      if(dragging?.pointerId!==e.pointerId)return;
      rotate((e.clientX-dragging.clientX)*.009,(e.clientY-dragging.clientY)*.009);
      dragging=e;
    };
    canvas.onlostpointercapture=()=>{dragging=null;};
    canvas.onkeydown=e=>{
      const delta={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,-.12],ArrowDown:[0,.12]}[e.key];
      if(delta){e.preventDefault();e.stopPropagation();rotate(...delta);}
    };
    document.addEventListener('visibilitychange',wake,{signal});
    resize=new ResizeObserver(()=>{
      const width=stage.clientWidth,height=stage.clientHeight;
      if(!width||!height||stopped)return;
      camera.aspect=width/height;
      camera.position.z=md.radius/Math.sin(Math.atan(Math.tan(camera.fov*Math.PI/360)*Math.min(1,camera.aspect)));
      camera.updateProjectionMatrix();
      renderer.setSize(width,height,false);
      wake();
    });
    resize.observe(stage);
    label();
  }
  start().catch(()=>staticFallback());
}
