// The island and Starbay share a WebGLRenderer. Keep all targets and settings local.
window.createBayLighting=function(scene,sun,sky,model){
 const T=THREE,N=StarbayRules.N,mid=(N-1)/2,clock={value:0},wet={value:0},frost={value:0};
 const direction={value:new T.Vector3()},air={value:new T.Color()},dark={value:0},golden={value:0};
 const common={clock,wet,direction,air,dark,golden};
 const uniforms='uniform float clock,wet,dark,golden; uniform vec3 direction,air;';
 const key='mistbell.starbay.graphics';
 let quality=matchMedia('(pointer: coarse), (max-width:760px)').matches?1:2;
 try{const q=localStorage.getItem(key);if(['0','1','2'].includes(q))quality=Number(q)}catch{}
 let dirty=true,stamp='',age=0,target=null;
 const grade=q=>{
  if(![0,1,2].includes(q))return;
  quality=q;dirty=true;
  target?.dispose();target=null;
  sun.shadow.map?.dispose();sun.shadow.map=null;
  try{localStorage.setItem(key,String(q))}catch{}
 };
 scene.add(sun.target);
 sun.shadow.normalBias=.004;sun.shadow.bias=-.00018;
 const skyDome=new T.Mesh(new T.SphereGeometry(98,36,18),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:common,
  vertexShader:`varying vec3 ray;
   void main(){ray=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:uniforms+`varying vec3 ray;
   float randomCell(vec2 q){
    vec3 p=fract(vec3(q.xyx)*vec3(.1031,.103,.0973));
    p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);
   }
   float noiseField(vec2 p){
    vec2 c=floor(p),w=fract(p);w=w*w*(3.-2.*w);
    return mix(mix(randomCell(c),randomCell(c+vec2(1.,0.)),w.x),
               mix(randomCell(c+vec2(0.,1.)),randomCell(c+vec2(1.,1.)),w.x),w.y);
   }
   void main(){
    vec3 v=normalize(ray);
    float facing=max(0.,dot(v,direction));
    vec3 top=mix(vec3(.055,.36,.79),vec3(.006,.009,.05),dark);
    vec3 col=mix(air,top,smoothstep(-.08,.76,v.y)*(1.-.7*wet));
    col+=vec3(1.,.36,.095)*golden*pow(facing,5.)*.6;
    col+=mix(vec3(1.,.78,.39),vec3(.5,.75,1.),dark)*(1.-wet)*
      (.34*pow(facing,52.)+2.*smoothstep(.9991,.9994,facing));
    vec2 q=v.xz/max(.05,v.y+.04)*1.7+vec2(.023,.009)*clock;
    float density=noiseField(q)*.52+noiseField(q*2.2)*.29+noiseField(q*5.1)*.13+noiseField(q*11.)*.06;
    float cover=smoothstep(.47-.25*wet,.69-.12*wet,density)*smoothstep(.02,.17,v.y);
    vec3 cloud=mix(vec3(.84,.9,1.),vec3(.054,.083,.15),dark)*(1.25-.59*wet-.32*density);
    col=mix(col,cloud+golden*vec3(.35,.09,0.),cover);
    vec2 uv=v.xz/max(v.y,.02)*90.;
    float star=fract(sin(dot(floor(uv),vec2(34.2,121.7)))*4358.7);
    col+=dark*(1.-cover)*(1.-wet)*step(.98,star)*(1.-smoothstep(.02,.14,length(fract(uv)-.5)))*smoothstep(.1,.6,v.y);
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
   }`
 }));
 skyDome.name='星湾岛 · 天幕';scene.add(skyDome);
 // A polar coastline outside the buildable square. The water samples the same
 // radius table as the beach mesh so breaking waves follow each inlet.
 const count=1024,radii=new Uint8Array(count),points=[],indices=[],colors=[],rocks=[];
 const shoreColors=[0x9ecf67,0x99c65d,0xc1d978,0xf7df9e,0xe9bd80,0x89cab7],brush=new T.Color();
 for(let i=0;i<count;i++){
  const a=i/count*2*Math.PI,dx=Math.cos(a),dz=Math.sin(a);
  const grid=N*.5/Math.max(Math.abs(dx),Math.abs(dz));
  const cove=2.5+1.57*Math.sin(5*a)+1.06*Math.cos(9*a)+.66*Math.sin(19*a)+.29*Math.cos(43*a);
  const wide=Math.max(grid+.94,29.8+1.47*Math.sin(a*3))+Math.max(.05,cove);
  const dock=Math.abs(mid+dx*grid-StarbayRules.x(StarbayRules.hall));
  const r=dz>.7?T.MathUtils.lerp(grid+1.05,wide,T.MathUtils.smoothstep(dock,.65,4)):wide;
  radii[i]=Math.round((r-N/2)*12);
  const limit=N/2+radii[i]/12,span=limit-grid;
  const bump=Math.max(0,span-2)*(.055+.046*Math.cos(16*a));
  const layers=[[grid-.23,-.032],[grid+.12,.007],[grid+.38*span,.024+bump],
   [grid+.58*span,.006],[limit,-.144],[limit+.65,-.43]];
  layers.forEach(([radius,y],j)=>{
   points.push(dx*radius,y,dz*radius);
   brush.setHex(shoreColors[j]).multiplyScalar(1+.042*Math.sin(47*a));
   colors.push(brush.r,brush.g,brush.b);
   if(j){
    const u=i*6+j,v=((i+1)%count)*6+j;
    indices.push(u-1,v-1,u,u,v-1,v)
   }
  });
  const hash=Math.abs(Math.sin(i*47.33)*742.25)%1;
  if(hash<.23&&Math.sin(18*a)>.08&&span>2.3){
   const offset=limit+.86*Math.sin(i*1.45);
   rocks.push([dx*offset,dz*offset,.18+.29*Math.sin(i*81)**2])
  }
  if(hash>.58+.24*Math.sin(13*a)&&span>2.1){
   const f=.08+.36*(Math.abs(Math.sin(i*17.41)*11)%1),r=grid+f*span;
   rocks.push([dx*r,dz*r,-.74,bump*(f<.38?f/.38:(.58-f)/.2)])
  }
 }
 const coastGeo=new T.BufferGeometry();
 coastGeo.setAttribute('position',new T.Float32BufferAttribute(points,3));
 coastGeo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 coastGeo.setIndex(indices);coastGeo.computeVertexNormals();
 const beach=new T.Mesh(coastGeo,new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide}));
 beach.name='星湾岛 · 海湾沙洲';beach.position.set(mid,0,mid);beach.receiveShadow=true;scene.add(beach);
 const shoreData=new Uint8Array(count*4);
 radii.forEach((r,i)=>shoreData.set([r,0,0,255],i*4));
 const coastMap=new T.DataTexture(shoreData,count,1);
 coastMap.wrapS=T.RepeatWrapping;coastMap.minFilter=coastMap.magFilter=T.LinearFilter;coastMap.needsUpdate=true;
 const reflection={value:null},reflectVP={value:new T.Matrix4()},reflecting={value:0};
 let mirrorMap;
 const mirrorEye=new T.PerspectiveCamera(),mirrorMapCam=new T.OrthographicCamera();
 const shorePlane=[new T.Plane(new T.Vector3(0,1,0),.14)],forward=new T.Vector3();
 function reflect(gl,cam){
  const mc=cam.isPerspectiveCamera?mirrorEye:mirrorMapCam;
  mc.copy(cam,false);mc.position.y=-.294-cam.position.y;
  cam.getWorldDirection(forward);forward.y*=-1;
  mc.up.set(0,1,0).applyQuaternion(cam.quaternion);mc.up.y*=-1;
  mc.lookAt(forward.add(mc.position));mc.updateMatrixWorld();
  reflectVP.value.multiplyMatrices(mc.projectionMatrix,mc.matrixWorldInverse);
  if(!mirrorMap)mirrorMap=new T.WebGLRenderTarget(512,512);
  const saved=gl.clippingPlanes,bg=scene.background;
  try{
   gl.clippingPlanes=shorePlane;sea.visible=false;skyDome.position.copy(mc.position);
   scene.background=air.value;gl.setRenderTarget(mirrorMap);gl.render(scene,mc);
   reflection.value=mirrorMap.texture;reflecting.value=1
  }finally{
   gl.clippingPlanes=saved;sea.visible=true;skyDome.position.copy(cam.position);scene.background=bg
  }
 }
 const sea=new T.Mesh(new T.PlaneGeometry(180,180,160,160).rotateX(-Math.PI/2),new T.ShaderMaterial({
  uniforms:{...common,coastMap:{value:coastMap},reflection,reflectVP,reflecting,halfWidth:{value:N/2}},
  vertexShader:uniforms+`varying vec3 world;
   void main(){
    vec3 p=position;
    p.y+=.032*sin(p.x*1.6+p.z+clock)+.021*sin(p.z*2.2-clock*1.43);
    world=(modelMatrix*vec4(p,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
   }`,
  fragmentShader:uniforms+`uniform float halfWidth,reflecting; uniform sampler2D coastMap,reflection; uniform mat4 reflectVP; varying vec3 world;
   void main(){
    vec2 p=world.xz;vec2 coast=p-vec2(halfWidth-.5);
    float radius=texture2D(coastMap,vec2(atan(coast.y,coast.x)/6.2831853+.5/1024.,.5)).r*21.25;
    float d=length(coast)-halfWidth-radius;
    float a=sin(dot(p,vec2(3.,5.))+clock*1.6), b=sin(p.x*7.-p.y*3.+clock*2.+a);
    float detail=1.-smoothstep(.025,.17,length(fwidth(p)));
    float c=sin(p.y*20.+a*3.+clock*2.5+b)*detail;
    vec3 n=normalize(vec3(.12*a+.055*c,1.,.11*b+.08*c));
    vec3 v=isOrthographic?vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]):normalize(cameraPosition-world);
    float fresnel=pow(1.-max(dot(n,v),0.),4.);
    vec3 col=mix(vec3(.095,.79,.68),vec3(.011,.24,.48),smoothstep(0.,5.,d+.21*b));
    col=mix(col,air,.12+.76*fresnel);
    if(reflecting>.5){
     vec4 projected=reflectVP*vec4(world,1.);
     vec2 uv=projected.xy/projected.w*.5+.5+n.xz*.056;
     float border=smoothstep(0.,.055,min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y)));
     col=mix(col,texture2D(reflection,uv).rgb,border*(.19+.56*fresnel));
    }
    float foam=1.-smoothstep(.015,.096,abs(d-.19-.145*sin(clock*1.7+a*.38)-.058*b));
    col+=vec3(.72,.93,.87)*(foam*.72+.16*smoothstep(.92,1.,c));
    col*=1.-.74*dark-.21*wet;
    col+=vec3(1.,.93,.72)*pow(max(0.,dot(reflect(-v,n),direction)),85.)*(1.-wet)*1.8;
    col=mix(col,air,smoothstep(29.,78.,distance(world.xz,cameraPosition.xz))*float(!isOrthographic));
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
   }`
 }));
 sea.position.set(mid,-.147,mid);sea.name='星湾岛 · 潮汐';scene.add(sea);
 // Tile stone in world coordinates to keep the paving continuous around corners.
 function surface(kind){
  const m=new T.MeshStandardMaterial({roughness:.83,vertexColors:kind==='paint'||kind==='leaf',metalness:0});
  m.customProgramCacheKey=()=>kind;
  m.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{clock,wet,frost});
   s.vertexShader='varying vec3 bayPos;uniform float clock;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    bayPos=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
    ${['leaf','grass'].includes(kind)?'transformed.x+=sin(clock*2.+bayPos.z*4.+bayPos.x)*max(0.,position.y)*.069;':''}`);
   s.fragmentShader='varying vec3 bayPos;uniform float wet,frost,clock;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 p=bayPos.xz;
    float grain=sin(42.*p.x+3.*sin(p.y*18.))*sin(55.*p.y+p.x*6.);
    grain*=1.-smoothstep(.01,.08,length(fwidth(p)));
    float cloudShade=sin(p.x*.61+clock*.105+sin(p.y*.57))*sin(p.y*.53+clock*.077);
    diffuseColor.rgb*=1.-.095*smoothstep(.24,.94,cloudShade);
    ${kind==='road'?`
     vec2 uv=p*vec2(5.,8.);
     uv.x+=mod(floor(uv.y),2.)*.5;
     vec2 edge=abs(fract(uv)-.5);
     float seam=smoothstep(.42,.49,max(edge.x,edge.y));
     float tile=fract(sin(dot(floor(uv),vec2(13.13,3.01)))*431.3);
     diffuseColor.rgb*=.89+.22*tile-.28*seam+.055*grain;
    `:kind==='lawn'?`
     float variation=sin(p.x*3.+sin(p.y*4.))*sin(2.*p.y);
     diffuseColor.rgb*=vec3(.81,.96,1.)*(.94+.084*variation+.018*grain);
    `:'diffuseColor.rgb*=1.+grain*.023;'}
    diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.18*wet),vec3(.91,.95,1.),frost*max(0.,dot(normalize(vNormal),viewMatrix[1].xyz)));
   `).replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    roughnessFactor=mix(roughnessFactor,${kind==='road'?'.16+seam*.38':'.47'},wet);
   `);
  };
  return m
 }
 // Depth-aware contact shading and a bright-pass glow, evaluated in linear HDR.
 const pass=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,2);
 const post=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms:{lightDepth:{value:null},sunVP:{value:new T.Matrix4()},worldVP:{value:new T.Matrix4()},haze:{value:0},colorTex:{value:null},depthTex:{value:null},pixel:{value:new T.Vector2()},clip:{value:new T.Vector3()}},
  depthTest:false,depthWrite:false,
  vertexShader:'varying vec2 st; void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`uniform sampler2D colorTex,depthTex,lightDepth;
   uniform mat4 sunVP,worldVP;uniform float haze;
   #include <packing>
    uniform vec2 pixel; uniform vec3 clip; varying vec2 st;
   float depth(vec2 p){
    float z=texture2D(depthTex,p).r;
    return clip.z>.5?clip.x*clip.y/(clip.y-z*(clip.y-clip.x)):mix(clip.x,clip.y,z);
   }
   void main(){
    vec3 col=texture2D(colorTex,st).rgb,glow=vec3(0.);
    float center=depth(st),ao=0.;
    for(int i=0;i<8;i++){
     float angle=float(i)*2.39996;
     vec2 offset=vec2(cos(angle),sin(angle))*pixel;
     float dz=center-depth(st+offset*(2.+float(i)*.72));
     ao+=smoothstep(.023,.09,dz)*(1.-smoothstep(.14,.48,dz));
     glow+=max(texture2D(colorTex,st+offset*(2.+float(i)*1.24)).rgb-.91,0.);
    }
    col=col*(1.-ao*.048)+glow*.063;
    // March through the sun shadow map. Buildings interrupt the air column.
    if(haze>0.){
     vec4 nearRay=worldVP*vec4(st*2.-1.,-1.,1.);
     vec4 farRay=worldVP*vec4(st*2.-1.,texture2D(depthTex,st).r*2.-1.,1.);
     vec3 start=nearRay.xyz/nearRay.w,delta=farRay.xyz/farRay.w-start;
     float len=min(length(delta),12.);
     float scatter=0.;
     for(int j=0;j<12;j++){
      vec3 pos=start+normalize(delta)*len*(float(j)+.5)/12.;
      vec4 light=sunVP*vec4(pos,1.);
      if(all(greaterThan(light.xyz,vec3(0.)))&&all(lessThan(light.xyz,vec3(1.)))){
       float z=unpackRGBAToDepth(texture2D(lightDepth,light.xy));
       scatter+=step(light.z,z+.00005)*exp(-max(0.,pos.y)*.38);
      }
     }
     col+=vec3(1.,.82,.53)*scatter*(len/12.)*haze;
    }
    gl_FragColor=vec4(col*(1.05-.20*dot(st-.5,st-.5)),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 }));
 post.frustumCulled=false;pass.add(post);
 const lamps=Array.from({length:3},()=>new T.PointLight(0xffad52,0,1.57,2));
 scene.add(...lamps);
 let fixtures=[];
 function streetLights(){
  fixtures=[];
  model.s.lots.forEach((lot,i)=>{
   if(lot?.id==='road'&&i%3===0)fixtures.push(new T.Vector3(i%N+.405,.434,Math.floor(i/N)+.406))
  })
 }
 const size=new T.Vector2(),tint=new T.Color();
 function render(gl,cam,dt,reduced,x,z,inside){
  const {minute,night,weather}=model.s,rain=weather==='rain',snow=weather==='snow';
  const street=cam.isPerspectiveCamera;
  if(!reduced)clock.value+=dt;
  wet.value=T.MathUtils.damp(wet.value,rain?1:0,rain?3:.28,dt);
  frost.value=snow?.73:0;
  dark.value=night?1:0;
  const phase=T.MathUtils.clamp((minute-390)/750,0,1),height=Math.sin(phase*Math.PI);
  golden.value=night||rain?0:1-T.MathUtils.smoothstep(height,.08,.7);
  air.value.setHex(night?0x394569:rain?0x8298ae:0xb6dfe8).lerp(tint.setHex(0xffc891),golden.value*.47);
  if(scene.fog)scene.fog.color.copy(air.value);
  skyDome.visible=street&&!inside;skyDome.position.copy(cam.position);
  const dir=direction.value.set(night?-.62:phase*2-1,night?.85:.47+height,.52).normalize();
  const radius=street?9:Math.min(45,Math.max(7,Math.ceil(Math.hypot(cam.right,cam.top)*1.5)));
  const a=Math.round(x),b=Math.round(z),hash=[a,b,radius,night,inside,Math.floor(minute/4),weather].join();
  sun.castShadow=quality>0&&!inside;
  age+=dt;
  if(dirty||hash!==stamp){
   sun.target.position.set(a,0,b);sun.position.copy(sun.target.position).addScaledVector(dir,68);
   Object.assign(sun.shadow.camera,{left:-radius,right:radius,top:radius,bottom:-radius,near:.1,far:142});
   sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.setScalar(quality===2?2048:1024);
   if(night&&quality>0){
    const dist=p=>(p.x-x)**2+(p.z-z)**2;
    fixtures.sort((p,q)=>dist(p)-dist(q))
   }
   lamps.forEach((lamp,i)=>{
    lamp.intensity=night&&quality>0&&fixtures[i] ? .46:0;
    if(lamp.intensity)lamp.position.copy(fixtures[i])
   });
   dirty=true;stamp=hash
  }
  sun.color.setHex(night?0xadc4ff:0xfff1da).lerp(tint.setHex(0xffae68),golden.value*.84);
  sky.color.setHex(night?0x8eacff:rain?0xc1d6ec:0xfff8ee);
  sky.groundColor.setHex(night?0x716aaa:0xe3d6c0);
  sun.intensity=night?.64:rain?.68:3.05;
  sky.intensity=night?.86:rain?2.44:2.05;
  const prev=gl.getRenderTarget(),tone=gl.toneMapping,exposure=gl.toneMappingExposure,refresh=gl.shadowMap.needsUpdate;
  try{
   gl.shadowMap.needsUpdate=sun.castShadow&&(dirty||(!reduced&&age>(quality===2?.085:.25)));
   if(gl.shadowMap.needsUpdate){dirty=false;age=0}
   reflecting.value=0;
   if(quality<2||!gl.capabilities.isWebGL2||!gl.extensions.has('EXT_color_buffer_float'))return gl.render(scene,cam);
   gl.getDrawingBufferSize(size);
   const w=size.x,h=size.y,u=post.material.uniforms;
   if(!target){
    target=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,depthTexture:new T.DepthTexture(w,h),samples:2});
    u.colorTex.value=target.texture;u.depthTex.value=target.depthTexture
   }
   target.setSize(w,h);u.pixel.value.set(1/w,1/h);u.clip.value.set(cam.near,cam.far,+street);
   const shoreDistance=mid-Math.max(Math.abs(x-mid),Math.abs(z-mid));
   if(!inside&&shoreDistance<(street?11:radius+1)){
    const update=gl.shadowMap.needsUpdate;
    gl.shadowMap.needsUpdate=false;reflect(gl,cam);gl.shadowMap.needsUpdate=update
   }
   gl.setRenderTarget(target);gl.render(scene,cam);gl.setRenderTarget(prev);
   u.haze.value=street&&!inside&&!night&&!rain&&sun.shadow.map?(weather==='fog'?.024:.004+.012*golden.value):0;
   u.lightDepth.value=sun.shadow.map?.texture||null;
   u.sunVP.value.copy(sun.shadow.matrix);u.worldVP.value.multiplyMatrices(cam.matrixWorld,cam.projectionMatrixInverse);
   gl.toneMapping=T.ACESFilmicToneMapping;gl.toneMappingExposure=night?1.14:.90;
   gl.render(pass,ortho)
  }finally{
   gl.setRenderTarget(prev);gl.toneMapping=tone;gl.toneMappingExposure=exposure;gl.shadowMap.needsUpdate=refresh
  }
 }
 return {rocks,render,surface,grade,get quality(){return quality},invalidate(rebuild=true){dirty=true;if(rebuild)streetLights()},dispose(){
  coastMap.dispose();mirrorMap?.dispose();
  for(const o of [skyDome,sea,beach,post]){o.geometry.dispose();o.material.dispose()}
  target?.dispose();sun.shadow.dispose()
 }}
};
