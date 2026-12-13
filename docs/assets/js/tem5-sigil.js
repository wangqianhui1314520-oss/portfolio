/* TEM 5 · a cast optical monogram, suspended in a single fold of glass. */
import * as T from 'three';

const {sin,PI}=Math;
const V=(...p)=>new T.Vector3(...p);
const smooth=(a,b,t)=>T.MathUtils.smoothstep(t,a,b);

function surface(positions,uv,indices){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

// Parallel cuts into the outline. Independent facets keep the creases crisp.
function monogram(){
  const outline=[],round=14;
  function point(x,y){outline.push(new T.Vector2(x,y))}
  function elbow(x,y,u,v,h,k){
    const arc=new T.CubicBezierCurve(outline.at(-1),new T.Vector2(x,y),new T.Vector2(u,v),new T.Vector2(h,k));
    outline.push(...arc.getPoints(round).slice(1));
  }
  point(2.09,1.84);point(-1.95,1.335);point(-2.17,.76);point(-.74,.88);
  elbow(-.58,.895,-.54,.826,-.54,.665);
  point(-.54,-1.88);point(.37,-1.715);point(.37,.815);
  elbow(.37,1,.445,1.024,.65,1.04);
  point(1.875,1.154);
  const n=outline.length;
  const bevel=outline.map((c,i)=>{
    const a=c.clone().sub(outline[(i+n-1)%n]).normalize();
    const b=outline[(i+1)%n].clone().sub(c).normalize();
    return new T.Vector2(-a.y-b.y,a.x+b.x).divideScalar(1+a.dot(b));
  });
  const positions=[],uv=[],indices=[];
  // A whole-number UV at each sharp corner permits a subpixel glint.
  const marks=[0,1,2,...Array(round+1).fill(2.5),3,4,...Array(round+1).fill(4.5),5,6];
  // [cut, depth, facet]
  const profile=[[.110,-.147,0],[.103,-.146,.07],[.009,-.085,.20],
    [0,-.068,.26],[0,.072,.47],[.005,.091,.55],[.064,.142,.88],[.078,.146,1]];
  function loop([d,z,f]){
    const points=outline.map((c,i)=>{
      const offset=bevel[i].clone().multiplyScalar(d);
      if(z>0){
        // The top ridge tapers towards the two points. A broad lower
        // bevel rolls into a fine cut down the sides of the stem.
        if(i<=1)offset.multiplyScalar(.31);
        if(i===2||i===n-1)offset.multiplyScalar(1.59);
        if(i>2&&i<n-1){
          offset.y*=1+.57*smooth(.72,.89,c.y);
          offset.x*=.83;
        }
      }
      return c.clone().add(offset);
    });
    for(let i=0;i<=n;i++){
      const c=points[i%n];
      positions.push(c.x,c.y,z);uv.push(f,marks[i]);
    }
    return points;
  }
  for(let i=1;i<profile.length;i++){
    const base=positions.length/3;
    loop(profile[i-1]);loop(profile[i]);
    for(let j=0;j<n;j++){
      const a=base+j,b=a+1;
      indices.push(a,b,b+n+1,a,b+n+1,a+n+1);
    }
  }
  for(const [d,z,f] of [profile[0],profile.at(-1)]){
    const base=positions.length/3;
    const points=loop([d,z,f]);
    for(const [a,b,c] of T.ShapeUtils.triangulateShape(points,[])){
      indices.push(base+a,base+(z>0?b:c),base+(z>0?c:b));
    }
  }
  return surface(positions,uv,indices);
}

// Centreline and span are designed in projection space, then lifted into
// 3D. A changing span in Z turns the ribbon through the two return bends.
function ribbon(){
  const keys=[
    [-2.82,1.02,0,-.22,.01,-.11],
    [-2.57,.23,.51,-.122,-.09,-.24],
    [-1.97,-.25,.94,-.14,-.21,-.15],
    [-1.19,-.66,1.18,-.07,-.27,-.13],
    [-.06,-1.08,1.32,0,-.32,-.06],
    [1.00,-1.42,1.21,.03,-.24,.01],
    [1.65,-1.51,.83,.10,-.18,-.12],
    [2.03,-1.30,.43,.098,-.062,.238],
    [2.09,-.99,0,.15,0,.225],
    [1.94,-.51,-.45,.11,.02,.23],
    [1.57,.04,-.91,.044,.03,.27],
    [1,.88,-1.38,.016,.034,.33],
    [.45,1.60,-1.64,.04,.02,.31],
    [-.32,2.02,-1.6,.04,.09,.26],
    [-1.33,2.27,-1.22,-.015,.173,.16],
    [-2.09,2.145,-.82,-.135,.157,.128],
    [-2.61,1.62,-.38,-.157,.089,.219]
  ];
  const center=new T.CatmullRomCurve3(keys.map(k=>V(...k.slice(0,3))),true,'catmullrom');
  const half=new T.CatmullRomCurve3(keys.map(k=>V(...k.slice(3))),true,'catmullrom');
  const cuts=8;
  function segment(a,b){
    const positions=[],uv=[],indices=[];
    const steps=(b-a)*18;
    for(let i=0;i<=steps;i++){
      const t=(a+i/18)/keys.length,c=center.getPoint(t),d=half.getPoint(t);
      const n=center.getTangent(t).cross(d).normalize();
      for(let j=0;j<=cuts;j++){
        const h=j*2/cuts-1;
        const v=c.clone().addScaledVector(d,h),k=1-v.z/6;
        v.set(v.x*k,v.y*k,v.z).addScaledVector(n,.021*(1-h*h));
        positions.push(v.x,v.y,v.z);uv.push(t,h);
        if(j===cuts||i===steps)continue;
        const l=i*(cuts+1)+j,m=l+cuts+1;
        indices.push(l,m,m+1,l,m+1,l+1);
      }
    }
    return surface(positions,uv,indices);
  }
  const parts=[segment(8,keys.length),segment(0,8)];
  // The transparent fold is drawn in two passes with shared normals.
  parts.forEach((g,index)=>{
    const dst=g.attributes.normal,src=parts[1-index].attributes.normal;
    for(let i=0;i<=cuts;i++){
      const j=src.count-cuts-1+i;
      const n=V().fromBufferAttribute(src,j).add(V().fromBufferAttribute(dst,i)).normalize();
      dst.setXYZ(i,n.x,n.y,n.z);
      src.setXYZ(j,n.x,n.y,n.z);
    }
  });
  return parts;
}

const vertexShader=/* glsl */`
  varying vec3 pos,N,V;
  varying vec2 cut;
  void main(){
    vec4 mv=modelViewMatrix*vec4(position,1.);
    N=normalMatrix*normal;
    V=-mv.xyz;
    pos=position;
    cut=uv;
    gl_Position=projectionMatrix*mv;
  }
`;

const fragmentShader=/* glsl */`
  uniform float clockTime,fade,charge;
  varying vec3 pos,N,V;
  varying vec2 cut;
  const vec3 copper=vec3(1.,.50,.265), ice=vec3(.33,.74,.89), lilac=vec3(.70,.49,1.);
  const vec3 silk=vec3(1.,.90,.83);
  float glow(float x,float w){float f=x/w;return 1./(1.+f*f);}
  float line(float x,float w){return glow(x,max(w,.52*fwidth(x)));}
  float gate(float x,float w){return smoothstep(-w,w,x);}
  // Split the three images of a narrow strip light at a dispersive edge.
  vec3 prism(float x,float w,float d){
    vec3 k=(x+d*vec3(-1.,0.,1.))/w;
    return 1./(1.+k*k);
  }
  vec3 studio(vec3 r,float warp){
    float u=r.x-.58*r.y+.14*sin(r.y*5.+warp);
    float v=r.y+.26*r.z+.11*sin(r.x*5.-warp);
    vec3 c=.48*prism(u+.65,.096,.064)*silk;
    c+=.41*glow(v-.57,.17)*lilac;
    c+=.66*glow(v+.67,.075)*copper;
    c+=.55*prism(u-.82,.022,-.025);
    c+=.65*glow(v-.8,.043)*silk;
    c+=.19*glow(u-.06,.13)*ice;
    return c;
  }
  void main(){
    vec3 n=normalize(N),v=normalize(V);
    float incidence=min(1.,abs(dot(n,v)));
    float fres=pow(1.-incidence,3.);
    vec3 r=reflect(-v,n);
    float t=clockTime;
    vec3 col;float alpha;
    #ifdef RIBBON
      float u=cut.x*6.2831853,h=cut.y;
      float d=1.-abs(h);
      float rim=glow(d,.142);
      float phase=cos(u*4.-t*.22)+.51*sin(u*7.+t*.17);
      float flipL=sin(u+.55),flipR=sin(u-2.54);
      float fold=glow(flipL,.25)+glow(flipR,.33);
      float arc=sin(u*3.+t*.16)*2.5+.81*phase+1.9*r.x+1.35*r.y;
      float twist=h*.78+sin(u*3.+t*.23)*.47;
      float a=arc+twist+.69*sin(arc*.71+h*.55)+rim*.33+fold*.35;
      float f=sin(a)+.15*sin(1.8*a+twist);
      float g=sin(arc*.56-h*.8);
      float edge=line(d,.035);
      float shine=.08+.92*pow(.5+.5*cos(3.*arc+twist),3.);
      float rimLight=.2+.8*pow(.5+.5*cos(3.*arc+u*7.+h),3.);
      col=vec3(.076,.088,.090)+.021*h;
      col+=.47*studio(r,a*.5)*(.52+.48*cos(a*.64));
      col+=prism(f,.191,.136)*(.20+.38*glow(g,.41))*mix(lilac,silk,.5+.5*sin(a*.31));
      col+=.27*glow(g,.22)*mix(copper,ice,.5+.5*cos(u*5.));
      col+=.42*glow(f-.39,.09)*shine*silk;
      col+=.36*prism(f+.30,.027,-.014)*shine*silk;
      col+=.17*prism(sin(a*1.9)-h*.54,.042,.033)*mix(ice,copper,rimLight);
      col+=.64*glow(d-.08,.075)*rimLight*studio(r,h);
      col+=edge*(.43+1.4*rimLight)*mix(ice,silk,.68+.32*sin(u*6.+t*.27));
      col+=line(d-.122,.019)*rimLight*.72*mix(copper,silk,shine);
      col+=.12*fres*silk;
      float seam=sin(u-2.546+.085*h);
      float flash=glow(seam,.081);
      float joint=sin(u-2.62+.23*h);
      col+=fold*.30*studio(r,twist)*glow(joint,.17);
      col+=prism(joint,.016,.011)*vec3(.58,.47,.41)*(.35+.65*shine);
      col+=glow(joint+.014,.005)*silk*.34;
      col+=flash*(.22+.27*glow(phase,.48))*silk;
      col+=glow(f-.57,.31)*copper*.19*fold;
      col+=glow(d-.07,.05)*(.15+rimLight*.43)*mix(copper,ice,.5+.5*cos(u*4.));
      float behind=gate(u-3.49,.35)*gate(4.59-u,.40)*gate(V.z-4.,1.8);
      float front=gate(u-.74,.44)*gate(1.91-u,.58);
      alpha=(.42+.16*fres+.64*edge+.12*abs(h)-front*.17);
      col*=1.-.88*behind;
      alpha*=1.-.75*behind;
    #else
      float x=pos.x,y=pos.y;
      float f=min(cut.x,1.-cut.x);
      float edge=line(f-.10,.018)+.96*line(cut.x-.52,.055);
      float facet=smoothstep(.001,.085,f);
      float corner=abs(fract(cut.y+.5)-.5);
      float seam=glow(corner,max(.0006,.74*fwidth(cut.y)))*facet;
      // Snell displacement towards the internal, silvered clearance cut.
      vec3 ray=refract(-v,n,.665);
      vec2 q=pos.xy+.41*ray.xy;
      float head=min(1.84+(q.x-2.09)*.125-q.y,q.y-.927-.089*q.x);
      float stem=min(.455-abs(q.x+.085),q.y+1.78-.18*q.x);
      float wall=min(max(head,stem),1.84+(q.x-2.09)*.125-q.y);
      float inside=glow(wall,.092);
      float wobble=sin(2.4*x-1.5*y+.19*t)+.48*sin(4.*y+.16*t);
      float shift=.31*(r.x-r.y)+.087*sin(t*.49)+.031*wobble;
      float a=x-.63*y-.27*y*y+shift+.164*inside;
      float b=x-.48*y-.14*y*y-.13*sin(y*2.)+shift-.139*inside;
      float hot=glow(y-1.3,.52)+glow(y+1.83,.22);
      float side=glow(x+.45,.3)+glow(x-.31,.18);
      float flash=.09+.91*pow(.5+.5*sin(8.*a+3.1*y+t*.47),2.);
      col=vec3(.114,.112,.122)+.016*sin(5.*b);
      col+=.203*studio(r,b)*(.18+hot);
      col+=.14*side*glow(y+.51,.7)*copper;
      // Staggered images of the studio strips behind each of the cuts.
      float left=a+2.71;
      col+=prism(left,.144,-.064)*mix(vec3(.34,.27,.23),silk,glow(y-1.32,.17))*gate(.245-abs(left),.033);
      col+=prism(left-.23,.024,-.014)*mix(copper,silk,flash)*.35;
      col+=.26*glow(left+.28,.1)*silk*glow(y-.9,.15);
      float shoulder=a+1.76+.14*sin(x*3.+t*.09);
      col+=prism(shoulder,.116,.08)*vec3(.27,.31,.39)*gate(y-.56,.13);
      col+=.31*prism(shoulder-.22,.028,.025)*glow(y-1.12,.19);
      float neck=x-.76*y-.218*y*y+shift+.80+.122*inside;
      float wedge=glow(x+.37,.65)*glow(y-.47,.54);
      col+=gate(-neck,.013)*glow(neck,.59)*wedge*(lilac*.46+.51*ice*glow(neck+.12,.11));
      col+=.57*prism(neck,.035,-.023)*wedge*silk;
      col+=.23*glow(neck-.18,.028)*wedge*copper*inside;
      col+=.24*glow(neck-.057,.037)*lilac*glow(y-.95,.48);
      float end=gate(x-.75,.38);
      col+=glow(a+.11,.23)*lilac*.32*end;
      col+=glow(a-.11,.193)*copper*.32*end;
      col+=prism(a-.016,.054,-.025)*silk*.58*end*glow(y-1.36,.18);
      float foot=gate(-y+.36,.24);
      col+=foot*gate(.17-b,.02)*glow(b,.24)*lilac*.36;
      col+=foot*prism(b+.22,.055,-.044)*ice*.30;
      col+=.27*foot*glow(b+.081,.125)*ice*glow(y+.47,.32);
      col+=foot*prism(b-.162,.017,.014)*silk*.22;
      col+=foot*glow(b-.42,.09)*copper*.26;
      col+=prism(x-.99*y-1.46+shift,.122,-.053)*silk*.85*glow(y+1.68,.24);
      col+=.18*prism(sin(8.*a)+.14*y,.065,.043)*flash;
      col+=.21*prism(sin(5.*a-.4)-.27*y,.21,-.17)*copper*inside;
      col+=.041*glow(sin(5.*b+.8)+.11*x,.039)*silk;
      // Internal return at the rim, before the external bevel.
      col=mix(col,col*.36+.71*studio(r,7.*a)*flash,inside*.72);
      col+=line(wall,.009)*(.08+.54*flash)*mix(ice,copper,.5+.5*sin(8.*a));
      col=mix(col,col*.44+studio(r,b)*(.42+.84*flash)+.29*prism(sin(6.*a+3.*y),.13,-.095)*silk,facet);
      col+=edge*(.48+flash)*mix(copper,ice,.5+.5*sin(6.*a));
      col+=fres*(.12+.32*flash)*silk;
      col+=seam*(.44+.6*flash)*silk;
      alpha=.62+.35*facet+.41*edge+.23*fres;
    #endif
    col+=charge*(.13+.29*fres)*copper;
    alpha+=.44*max(col.r,max(col.g,col.b));
    gl_FragColor=vec4(col,fade*min(1.,alpha));
  }
`;

function sparkle(uniforms){
  const material=new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,
    vertexShader:/* glsl */`
      varying vec2 xy;
      void main(){
        xy=position.xy;
        vec4 mv=modelViewMatrix*vec4(0.,0.,0.,1.);
        mv.xy+=xy*length(modelViewMatrix[0].xyz)*.48;
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader:/* glsl */`
      uniform float clockTime,fade,charge;
      varying vec2 xy;
      void main(){
        vec2 q=xy;q.y-=.12*q.x;q.x-=.31*q.y;
        float r=length(q);
        float h=exp(-abs(q.x)*88.)+exp(-abs(q.y)*89.);
        float s=(.84*h*exp(-r*4.)+.31*exp(-r*5.1)+2.*exp(-r*30.))*(1.-smoothstep(.72,1.,r));
        vec3 hue=vec3(1.,.36,.095)+vec3(.2,.5,.8)*exp(-r*25.);
        gl_FragColor=vec4(hue*min(s,1.)*(.75+.28*cos(clockTime*2.)+charge),fade*min(1.,s*6.));
      }`
  });
  const star=new T.Mesh(new T.PlaneGeometry(2,2),material);
  star.position.set(2.07,1.83,.155);
  star.renderOrder=5;
  return star;
}

export function createSigil(){
  const object=new T.Group(),hoop=new T.Group();
  object.name='Optical signature';
  hoop.name='Fold';
  const clockTime={value:0},charge={value:0},letterFade={value:1},bandFade={value:1};
  function glass(g,order,isBand){
    const material=new T.ShaderMaterial({
      uniforms:{clockTime,charge,fade:isBand?bandFade:letterFade},
      vertexShader,fragmentShader,defines:isBand?{RIBBON:1}:{},
      side:isBand?T.DoubleSide:T.FrontSide,transparent:true,depthWrite:true,toneMapped:false
    });
    material.forceSinglePass=true;
    const mesh=new T.Mesh(g,material);
    mesh.renderOrder=order;
    return mesh;
  }
  const [far,near]=ribbon();
  hoop.add(glass(far,1,true),glass(near,3,true));
  const letter=glass(monogram(),2,false);
  letter.name='Cast T';
  letter.add(sparkle({clockTime,charge,fade:letterFade}));
  object.add(hoop,letter);
  function update({time=0,width,height,x=0,y=0,hover=0,turn=0,pulse=2,p=0}){
    object.visible=p<.60&&width>0&&height>0;
    if(!object.visible)return;
    const enter=smooth(.11,.60,p),lift=smooth(.028,.37,p);
    const hit=pulse<1?sin(PI*pulse):0;
    clockTime.value=time;
    charge.value=hit+.14*hover+.52*lift;
    const compact=1-smooth(1,1.25,width/height);
    const size=Math.min(.9,width/height*.915);
    object.scale.setScalar(size*(1+.024*hover+.04*hit-.14*sin(turn)**2));
    object.position.set((.125*x+.16+.12*compact)*size,size*(-.075+.036*sin(time*.84)-.09*y),0);
    const spin=turn+.112*x+.053*sin(time*.54);
    letter.rotation.set(.082*y+.039*sin(time*.68),spin+lift*1.7,.024*sin(time*.51)-lift*.64);
    letter.position.set(-3.50*lift,.57*lift,.36*lift);
    letterFade.value=1-smooth(.19,.35,p);
    letter.visible=letterFade.value>0;
    hoop.rotation.set(-.085*y+.06*sin(time*.71)+.11*enter,
      .14*x+.081*sin(time*.46)+.26*sin(turn)-.15*enter,
      .050*sin(time*.49)+.12*sin(turn)+.92*enter+.065*hit);
    hoop.position.set(.23*enter+.068*compact,.04*enter-.06*compact,6.7*enter/size);
    hoop.scale.setScalar(1+.03*sin(time*.74)+.16*enter-.022*compact);
    bandFade.value=1-smooth(.42,.60,p);
  }
  function dispose(){
    object.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});
    object.clear();
  }
  return {object,update,dispose};
}
