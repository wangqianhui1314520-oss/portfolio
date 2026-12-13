/* TEM 5 / ember filaments. One immutable random seed buffer, three bounded draws.
 * The streams are composed in optical space (so their silhouette survives cropping)
 * but each particle retains a true projected depth for interleaving with the sigil. */
import * as T from 'three';

const limits = { ultra: 156000, high: 76000, medium: 21500 };
const historyLength = 28;
const common = /* glsl */`
  uniform float uTime, uP, uOrbit, uTurn, uHover, uPulse, uDpr, uAspect, uGain, uScale;
  uniform vec2 uEye;
  uniform vec3 uTint;
  uniform vec4 uStyle;
  uniform vec4 uTrail[${historyLength}];
  varying vec4 ink;
  varying vec2 axis;
  varying float stretch;
  const float PI2 = 6.28318530718;
  float sat(float n){return clamp(n,0.,1.);}
  mat2 rot(float t){vec2 c=vec2(cos(t),sin(t));return mat2(c.x,c.y,-c.y,c.x);}
  void place(vec2 xy,float front,float size){
    // Camera faces down -Z. Preserve hardware depth-testing against the glass.
    float depth=max(.2,-viewMatrix[3].z*(1.-front));
    vec4 clip=projectionMatrix*vec4(0.,0.,-depth,1.);
    gl_Position=vec4(xy*clip.w,clip.zw);
    gl_PointSize=clamp(size*uDpr*uScale,1.,82.);
    axis=vec2(1.,0.);
    stretch=1.;
  }
`;

const field = common + /* glsl */`
  // A sweeping S in three spans. Negative Z slips behind the T, then comes forward.
  vec3 arc(vec3 a,vec3 b,vec3 c,vec3 d,float x){
    float y=1.-x;
    return a*y*y*y+3.*y*x*(y*b+x*c)+d*x*x*x;
  }
  vec3 current(float u){
    vec3 a=vec3(.046,-.33,.20),b=vec3(.05,.163,-.18);
    if(u<.35)return arc(vec3(-1.18,-.63,.58),vec3(-.60,-.45,.47),vec3(-.48,-.78,.36),a,u/.35);
    if(u<.64)return arc(a,vec3(.39,-.036,.10),vec3(-.61,-.04,-.02),b,(u-.35)/.29);
    return arc(b,vec3(.64,.72,-.42),vec3(.43,-.12,.19),vec3(1.19,.33,.28),(u-.64)/.36);
  }
  vec3 silk(float u,float seed,float lane,float edge,float t){
    vec3 q=current(u);
    // Multiple moving folds, not a single sine ribbon. Neighbouring seeds travel
    // together: turbulence only increases toward the frayed edges of the stream.
    float s=u*PI2;
    float curl=s*2.3-t*.49+uTurn*.51;
    float a=lane*PI2+curl+1.48*sin(curl+lane*.42);
    float whorl=sin(s*5.-t*.64+sin(s*2.+t*.72)+lane*.72);
    float fold=cos(s*13.+a*.64+t*.41+whorl*1.5);
    float fold2=sin(s*23.+a+t+fold);
    float width=.56+.21*sin(curl*2.2+t)+.12*fold+.38*pow(abs(2.*u-1.),2.);
    float rad=width*(.092+lane*.071+edge*.40);
    float ang=a+fold*.31+whorl*.52;
    q.xy+=vec2(.025*cos(t*.79+u*10.),.048*sin(t*.56+u*14.));
    q.y+=.045*whorl+.014*fold+.005*fold2;
    q.xyz+=rad*vec3(.52*cos(ang),sin(ang),.58*cos(ang));
    q.xy+=edge*vec2(.19*sin(seed*76.+curl),.23*cos(seed*163.+whorl));
    q.z+=.072*edge*fold;
    return q;
  }
  vec3 braid(float u,float seed,float lane,float edge,float t){
    float h=u*3.24-1.62;
    float a=h*(4.8+uStyle.x)+t*.34+uOrbit*1.05+3.14159*step(.5,lane);
    a+=.18*sin(6.*h+t+lane*4.)+.14*lane+.43*edge*sin(seed*423.);
    float r=.54+.12*sin(6.*h+.5*t+lane)+.19*edge*cos(seed*55.);
    float lift=.06*lane+.035*sin(24.*h+1.3*t+lane*3.);
    h+=lift+.15*edge*sin(seed*76.+t);
    return vec3(.075+r*cos(a),h+.15*sin(a),.41*sin(a));
  }
  void main(){
    float seed=position.x,lane=position.y,n=position.z;
    vec3 extra=fract(1731.*position);
    float t=uTime;
    float p=uP, gallery=smoothstep(.56,.94,p);
    float flash=smoothstep(.18,.48,p)*(1.-smoothstep(.50,.80,p));
    float u=fract(seed+t*.023+p*.175+uTurn*.028+uOrbit*.014);
    float e=n*n*n*n;
    float fade=smoothstep(0.,.065,u)*(1.-smoothstep(.92,1.,u));
    vec3 q=silk(u,extra.x,lane,e,t);
    float nearLens=(1.-smoothstep(.09,.25,u))*smoothstep(.27,.50,q.z);
    float compact=1.-smoothstep(.60,1.55,uAspect);
    q.y*=1.-.42*compact;
    q.x*=1.+.26*compact;
    q.xy+=uEye*vec2(.055,.078)*(q.z-.35);
    q.xy=rot(uTurn*.16)*q.xy;
    q.xy*=1.-.13*uHover-.21*smoothstep(.01,.28,p);
    // Energy collapses around the centre, then travels radially through the lens.
    float spiral=seed*PI2+p*4.6+lane*.26+e*.56;
    vec2 metric=vec2(uAspect,1.);
    vec2 dir=vec2(cos(spiral),sin(spiral));
    vec2 jet=dir*(.35+.18*lane+.38*e)*(.54+.46*smoothstep(.5,1.4,uAspect));
    jet*=.8+smoothstep(.27,.51,p)*(1.+extra.z*2.);
    jet.y+=.035*sin(spiral*4.+p*5.);
    vec3 burst=vec3(jet/metric,.08+extra.z*.55);
    q=mix(q,burst,flash*.61);
    q=mix(q,braid(u,extra.x,lane,e,t),gallery);
    float focal=mix(nearLens,smoothstep(.32,.50,q.z)*.38*e,gallery);

    // Residual pressure waves follow the last half second of pen / mouse motion.
    vec2 field=q.xy*metric;
    vec2 ripple=vec2(0.);
    float magnet=0.;
    for(int i=0;i<4;i++){
      vec4 tap=uTrail[i*6];
      vec2 d=field-tap.xy*metric;
      float r2=dot(d,d);
      float fall=sat(1.-r2*4.6);
      float weight=tap.w*fall*fall;
      float age=float(i)*.333;
      float speed=tap.z;
      ripple+=(d*(speed*(1.15-age)-.22)+vec2(-d.y,d.x)*(.09+speed*.14))*weight*(1.-age*.73);
      magnet+=weight*(.15+speed*.27);
    }
    float age=sat(uPulse),radius=length(field);
    float shock=1.-smoothstep(0.,.25,abs(radius-1.9*age));
    shock*=1.-age;
    field+=ripple*(.67+.5*n)+field*shock*.55;
    q.xy=field/metric;

    float glint=smoothstep(.88,.997,extra.z);
    float firefly=step(.978,extra.y);
    float bokeh=(1.-flash)*focal*(.5+.5*n)*firefly;
    float size=.86+.59*extra.x+glint*1.36+firefly*1.54+bokeh*29.;
    float life=.72+.28*sin(t*1.6+seed*471.+lane);
    float light=(.55+glint*1.7)*life*fade*(1.-.35*e);
    light*=mix(1.,.55,focal)*mix(1.,.67,firefly)*mix(1.,.33,bokeh);
    light*=min(uGain*1.14,1.26)*(1.+.32*uHover+.98*magnet+shock*2.7+flash*.16);
    size*=1.19+uHover*.08+.25*magnet+.04*flash;
    // A narrow incandescent strand at the centre of each fold.
    light*=.76+.40*(1.-e);
    light*=mix(1.,.73,compact);
    light*=1.-.42*gallery;
    vec3 ember=mix(vec3(1.,.026,.086),vec3(1.,.235,.13),.14+.86*lane);
    ember=mix(ember,vec3(1.,.82,.59),glint*.74);
    vec3 tint=mix(uTint,vec3(1.,.92,.86),glint*.66);
    vec3 color=mix(ember,tint,gallery);
    color=mix(color,vec3(1.,.25,.39),flash*.58);
    // Deep atmospheric dust: rare fine highlights, never a flat starfield.
    if(lane<.027){
      q=vec3(seed*2.2-1.1,n*2.2-1.1,extra.x*.63-.57);
      q.xy+=uEye*(.01-q.z*.053)+.026*vec2(sin(t*.46+extra.z*48.),cos(t*.22+seed*23.));
      size=.91+glint*1.31;
      light=(.073+.32*glint)*life*uGain;
      color=mix(vec3(.40,.59,.63),color,.44);
    }
    place(q.xy,q.z,size);
    ink=vec4(color,min(1.,light));
  }
`;

const sparks = common + /* glsl */`
  void main(){
    float seed=position.x,b=position.y,n=position.z;
    float age=sat(uPulse);
    float flash=smoothstep(.18,.43,uP)*(1.-smoothstep(.56,.77,uP));
    float g=smoothstep(.55,.92,uP);
    float r=fract(n+uTime*(.024+.06*b)+uP*.91+uOrbit*.059);
    float a=seed*PI2+uTime*.025+uTurn*.12+g*uOrbit*(.14+.08*b);
    vec2 dir=vec2(cos(a),sin(a));
    float shock=(1.-age)*smoothstep(0.,.09,age);
    vec2 loc=dir*(.28+r*r*1.87+sin(a*7.)*.12);
    loc.y+=.06*sin(a*4.-uTime);
    float flaring=max(flash,shock);
    float fade=smoothstep(.0,.32,r)*(1.-smoothstep(.76,1.,r));
    float alpha=(.053+b*b*.38)*fade*flaring;
    float len=3.+flaring*(6.+b*b*b*50.)*r;
    place(loc/vec2(uAspect,1.),r*.59,len);
    ink=vec4(mix(vec3(1.,.18,.081),vec3(1.,.88,.75),pow(b,5.)),alpha);
    stretch=max(1.,len*.58);
    axis=vec2(dir.x,-dir.y);
  }
`;

const trail = common + /* glsl */`
  void main(){
    float u=position.x,seed=position.y,b=position.z;
    float h=u*${historyLength-2}.0;
    int k=int(h);
    vec4 v=uTrail[k],w=uTrail[k+1];
    vec2 a=mix(v.xy,w.xy,fract(h));
    vec2 d=(v.xy-w.xy)*vec2(uAspect,1.);
    float velocity=length(d);
    vec2 dir=d/max(.0001,velocity);
    float idx=floor(b*5.);
    float fade=1.-u;
    float spread=.12+.11*idx+step(.69,seed)*seed*2.3;
    float ripple=sin(u*10.+idx*.85-uTime*4.);
    vec2 j=vec2(-dir.y,dir.x)*(.028*spread*ripple+.057*(b-.5)*spread);
    a+=j*(.14+u)*v.z/vec2(uAspect,1.);
    float size=.97+.79*b+step(.986,seed)*1.52;
    place(a,.91,size);
    float alpha=fade*fade*sat(velocity*118.)*.61*v.w;
    ink=vec4(mix(vec3(1.,.85,.74),vec3(.69,.90,1.),b),alpha);
  }
`;

const fragmentShader = /* glsl */`
  varying vec4 ink;
  varying vec2 axis;
  varying float stretch;
  void main(){
    vec2 pt=gl_PointCoord*2.-1.;
    vec2 uv=vec2(dot(pt,axis),dot(pt,vec2(-axis.y,axis.x))*stretch);
    float r2=dot(uv,uv);
    if(r2>1.)discard;
    gl_FragColor=vec4(ink.rgb,ink.a*(1.-smoothstep(.02,1.,r2)));
  }
`;

export function createFlux(){
  const object=new T.Group();
  object.name='Living current';
  const history=Array.from({length:historyLength},()=>new T.Vector4(0,0,0,0));
  const color=new T.Color(1,.25,.1), eye=new T.Vector2(), style=new T.Vector4();
  const uniforms={
    uTime:{value:0},uP:{value:0},uOrbit:{value:0},uTurn:{value:0},uHover:{value:0},
    uPulse:{value:2},uDpr:{value:1},uAspect:{value:1},uGain:{value:1},uScale:{value:1},
    uEye:{value:eye},uTint:{value:color},uTrail:{value:history},uStyle:{value:style}
  };
  let seed=1871,step=0,active=false;
  function layer(name,vertexShader,count){
    const data=new Float32Array(count*3);
    for(let j=0;j<data.length;j++){
      seed=seed*16807%2147483647;
      data[j]=seed/2147483647;
    }
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.BufferAttribute(data,3));
    const material=new T.ShaderMaterial({
      uniforms,vertexShader,fragmentShader,transparent:true,
      depthWrite:false,blending:T.AdditiveBlending,toneMapped:false
    });
    const cloud=new T.Points(geometry,material);
    cloud.frustumCulled=false;cloud.name=name;cloud.renderOrder=4;
    object.add(cloud);
    return cloud;
  }
  const silk=layer('Ember filaments',field,limits.ultra);
  const rays=layer('Wake',sparks,2100);
  const comet=layer('Cursor current',trail,1600);
  const last=new T.Vector4();
  function update({time,dt=.016,width,height,dpr=1,tier,x=0,y=0,px=x,py=y,active:touch=0,hover=0,turn=0,pulse=2,p=0,orbit=0,tint,caseId}){
    const count=limits[tier]||limits.high;
    const ratio=width/height;
    const size=T.MathUtils.clamp(Math.sqrt(height/860),.84,1.45);
    uniforms.uTime.value=time;uniforms.uP.value=p;uniforms.uOrbit.value=orbit;
    uniforms.uTurn.value=turn;uniforms.uHover.value=hover;uniforms.uPulse.value=pulse;
    uniforms.uDpr.value=dpr;uniforms.uAspect.value=ratio;uniforms.uScale.value=size;
    uniforms.uGain.value=T.MathUtils.clamp(width*height*.094/(size*size*count),.38,1.67);
    eye.set(x,-y);
    if(tint)color.copy(tint);
    const twist=caseId==='poetry'?-.88:caseId==='esp32-learn'?.94:caseId==='anyao'?-.63:.22;
    style.x+=(twist-style.x)*(1.-Math.exp(-dt*5.));

    // Resample the pointer to a fixed trail lifetime independent of frame rate.
    if(touch&&!active)history.forEach(v=>v.set(px,-py,0,0));
    active=!!touch;
    const head=history[0];
    const vx=(px-head.x)*ratio,vy=-py-head.y;
    const speed=touch?Math.min(1,Math.hypot(vx,vy)/Math.max(.002,dt*2.75)):0;
    last.copy(head);
    step+=Math.min(.12,dt)*60;
    const n=Math.floor(step);step-=n;
    const nextX=touch?px:last.x,nextY=touch?-py:last.y;
    head.set(nextX,nextY,speed,active?1:0);
    if(n>0){
      for(let i=historyLength-1;i>n;i--)history[i].copy(history[i-n]);
      for(let i=n;i>0;i--)history[i].copy(last).lerp(head,1-i/n);
    }
    silk.geometry.setDrawRange(0,count);
    rays.visible=(pulse>0&&pulse<1)||(p>.18&&p<.77);
    rays.geometry.setDrawRange(0,count>50000?2100:630);
    comet.visible=!!(active||history.some(v=>v.w>.01));
  }
  function dispose(){
    for(const node of object.children){node.geometry.dispose();node.material.dispose()}
    object.clear();
  }
  return {object,update,dispose};
}
