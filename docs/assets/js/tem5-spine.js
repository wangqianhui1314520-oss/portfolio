import * as T from 'three';

// Sweep two strands in an untapered frame. Keeping the section continuous over
// the seam matters for the very narrow reflections along the bevels.
function strand(core) {
  const rings=core?208:320, sides=core?40:52;
  const positions=[],section=[],indices=[];
  const tangent=new T.Vector3(),radial=new T.Vector3(),lateral=new T.Vector3();
  for(let i=0;i<=rings;i++){
    const h=(i/rings-.5)*12;
    const slope=core ? 1.02 : 1.239;
    const a=h*slope+(core ? -.56 : -2.7);
    const s=Math.sin(a), c=Math.cos(a);
    const r=core ? .57 : 2.46-.18*Math.sin(h*.6);
    const dr=core ? 0 : -.108*Math.cos(h*.6);
    tangent.set(r*slope*c+dr*s,1,dr*c-r*slope*s).normalize();
    radial.set(s,0,c);
    lateral.crossVectors(tangent,radial).normalize();
    radial.crossVectors(lateral,tangent);
    const twist=(core ? -.61 : 2.75)*h+.17*Math.sin(1.6*h);
    for(let j=0;j<sides;j++){
      const q=j*2*Math.PI/sides;
      // A softened, asymmetric diamond turns inside each sweep. The bulb and
      // the two lips catch separate lights as the work index rotates the rig.
      const size=(core ? .65 : .396)*(1-.045*Math.cos(4*q)+.04*Math.sin(3*q+h));
      const u=size*Math.cos(q-twist),v=size*Math.sin(q-twist);
      positions.push(r*s+u*radial.x+v*lateral.x,h+u*radial.y+v*lateral.y,r*c+u*radial.z+v*lateral.z);
      section.push(Math.cos(q),Math.sin(q),h,h*(core ? .29 : 2.42));
      if(i<rings){
        const m=i*sides+j,n=i*sides+(j+1)%sides;
        indices.push(m,n,m+sides,n,n+sides,m+sides);
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setIndex(indices);
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('section',new T.Float32BufferAttribute(section,4));
  g.computeVertexNormals();
  return g;
}

const vertexShader=/* glsl */`
  attribute vec4 section;
  varying vec4 vSection;
  varying vec3 vNormal,vEye;
  void main(){
    vec4 point=modelViewMatrix*vec4(position,1.);
    vEye=-point.xyz;
    vNormal=normalMatrix*normal;
    vSection=section;
    gl_Position=projectionMatrix*point;
  }
`;

const fragmentShader=/* glsl */`
  uniform float uTime,uOpacity,uDepth,uPower;
  uniform vec3 uTint;
  varying vec4 vSection;
  varying vec3 vNormal,vEye;
  float bell(float v){return exp2(-v*v);}
  // Ruby / violet / opal chromatic separation at the critical angle.
  vec3 prism(float v){
    return .55+.45*cos(vec3(.12,2.22,4.28)+v);
  }
  vec3 spectrum(float d,float spread) {
    vec3 ray=d+vec3(-1.,0.,1.)*spread;
    return exp2(-ray*ray);
  }
  void main(){
    vec3 V=normalize(vEye),N=normalize(vNormal);
    vec3 R=reflect(-V,N),T=refract(-V,N,.675);
    float facing=clamp(dot(N,V),0.,1.);
    float rim=1.-facing;
    float h=vSection.z,t=uTime*.24;
    float phase=sin(h*1.83+t);
    float face=vSection.x+.28*vSection.y;
    float crease=2.*vSection.x*vSection.y;
    float nearSide=smoothstep(-.9,1.19,uDepth-vEye.z);

    // Analytic studio: two narrow strip boxes, a warm horizon and a broad
    // lavender ceiling reflected on the outside of the blown glass.
    float box=dot(R,vec3(.41,.88,-.22))+.26+.075*phase;
    float sky=dot(R,vec3(-.73,.58,.34))-.74;
    float window=dot(R,normalize(vec3(.65,.29,.72)));
    vec3 c=vec3(.087,.106,.124)+uTint*.048;
    c+=vec3(.24,.12,.19)*bell(sky*4.8);
    c+=vec3(.93,.8,.66)*(.47*bell(28.*box)+.14*bell(4.8*box));
    c+=vec3(.66,.83,1.)*(.11*bell(4.7*(sky+.38))+.19*bell(47.*(box-.084)));
    c+=vec3(1.,.88,.78)*.7*bell(54.*(window-1.));

    // The return from the opposite wall is split into displaced RGB rays.
    // Use transported section coordinates so the caustic winds with the glass.
    float path=crease+.53*face+.74*T.y-.39*T.x+.09*phase;
    float bend=path+.23*sin(3.4*h+t*1.1)+.16*R.x;
    vec3 stain=prism(4.8*path+.97*h+t);
    c+=.73*stain*(.078+.24*bell(bend*2.4));
    c+=vec3(.86,.94,1.)*spectrum(5.8*(bend-.44),1.27)*.13;
    c+=vec3(1.,.63,.86)*spectrum(9.8*(path+.32),1.06)*.23;
    c+=spectrum(28.*(path+.39),.48)*.17;
    c+=prism(-6.*path+t)*.32*bell(6.*(path-.94));

    // A second pitch for internal reflections breaks up the long bands.
    float a=atan(vSection.y,vSection.x)+vSection.w+.44*sin(h*1.8+t);
    float vein=sin(2.8*sin(a)+.6*R.x+.5*R.y-.28*cos(3.*a)+.4*phase);
    float caustic=cos(4.*a-.85*R.z+.5*phase);
    float valley=cos(3.*a+.6*R.y+.2*phase);
    float back=sin(4.*a+2.4*R.z+.42*cos(h*2.+t));
    c*=.68+.20*vein;
    c+=vec3(1.,.67,.44)*(.24*bell(19.*valley)+.09*bell(6.*valley));
    c+=vec3(.63,.97,1.)*spectrum(3.*(vein-.46),.64)*.22;
    c+=vec3(.98,.44,1.36)*spectrum(4.1*(back-.88),.88)*(.36+.34*vein);
    c+=vec3(.96,.87,1.)*bell(6.*(caustic+.8))*(.09+.45*rim);
    float energy=sin(h*5.-.38*t)+cos(2.2*h+t*.83);
    float glow=smoothstep(-.45,1.6,energy);

    // Thin white fire on the silhouette, split into amber and ice further in.
    float edge=rim*(.31+.69*rim);
    c+=vec3(1.,.91,1.18)*pow(.5+.5*back,4.)*glow*glow*.71;
    c+=vec3(1.2,.65,.43)*(.17+.66*glow)*bell(14.*(path-.99));
    c+=edge*(.48+prism(4.*rim+2.*h+t)*.49);
    c+=vec3(.72,.96,.95)*spectrum(4.8*(caustic-.78),.69)*(.16+.09*vein);
    c+=spectrum(13.*(facing-.17),.88)*.62;
    c+=vec3(1.,.84,.91)*bell(10.*facing);
    float glint=bell(3.1*(h-2.15+.25*phase))+bell(2.9*(h+2.73-.13*phase));
    c+=glint*edge*vec3(1.22,.96,.78);
    c*=uPower*(.5+.4*nearSide);
    float alpha=mix(.33,.72,nearSide)+.27*edge+.26*max(c.r,max(c.g,c.b));
    gl_FragColor=vec4(c*.87,uOpacity*min(1.,alpha)*(1.-smoothstep(5.1,5.88,abs(h))));
  }
`;

export function createSpine(){
  const object=new T.Group(),axis=new T.Group();
  object.name='Prismatic spine';
  object.visible=false;
  object.add(axis);
  const uniforms={
    uTime:{value:0},uDepth:{value:8},uOpacity:{value:0},
    uPower:{value:1},uTint:{value:new T.Color(1,.27,.12)}
  };
  const glass=new T.ShaderMaterial({
    uniforms,vertexShader,fragmentShader,
    transparent:true,depthWrite:true,toneMapped:false
  });
  const inner=new T.Mesh(strand(true),glass),outer=new T.Mesh(strand(false),glass);
  inner.position.x=.38;
  inner.rotation.z=-.115;
  inner.name='Refractive stem';
  outer.name='Prismatic helix';
  inner.renderOrder=1;
  outer.renderOrder=2;
  axis.add(inner,outer);
  function update({time=0,width,height,x=0,y=0,hover=0,turn=0,pulse=2,p=0,orbit=0,tint}){
    object.visible=p>.45;
    if(!object.visible)return;
    const aspect=width/height;
    const reveal=T.MathUtils.smoothstep(p,.45,.85);
    const approach=1-T.MathUtils.smoothstep(p,.45,1);
    const shape=T.MathUtils.clamp(aspect/1.5,.42,1.12);
    const impulse=Math.sin(Math.PI*T.MathUtils.clamp(pulse,0,1));
    object.position.set(.42*aspect+.084*x,.21-.073*y,-1.98-approach*6);
    object.rotation.z=.081*shape+.022*x+.18*approach;
    object.scale.set(shape*(1+.025*impulse),1+.55*approach,.49);
    axis.rotation.y=orbit*(Math.PI*2/14)+turn*.21+approach*3.4+
      .18*x+.11*y+.135*Math.sin(.29*time);
    uniforms.uTime.value=time;
    uniforms.uDepth.value=6-object.position.z;
    uniforms.uOpacity.value=reveal;
    uniforms.uPower.value=1+.12*hover+.22*impulse;
    if(tint)uniforms.uTint.value.copy(tint);
  }
  function dispose(){
    inner.geometry.dispose();
    outer.geometry.dispose();
    glass.dispose();
    object.clear();
  }
  return {object,update,dispose};
}
