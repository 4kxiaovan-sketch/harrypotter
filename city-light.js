// The island and Starbay share a WebGLRenderer. Keep all targets and settings local.
window.createBayLighting=function(scene,sun,sky,model){
 const T=THREE,N=StarbayRules.N,mid=(N-1)/2,clock={value:0},wet={value:0},frost={value:0};
 const direction={value:new T.Vector3()},air={value:new T.Color()},dark={value:0},golden={value:0};
 const magic={value:0},common={clock,wet,direction,air,dark,golden,magic};
 const uniforms='uniform float clock,wet,dark,golden,magic; uniform vec3 direction,air;';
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
    // Layered island silhouettes wrap the horizon at every heading.
    for(int i=0;i<3;i++){
     float j=float(i);
     vec2 bearing=normalize(v.xz+vec2(.00001));
     float ridge=noiseField(bearing*5.+j*13.)*.103+noiseField(bearing*16.+j)*.058+noiseField(bearing*55.)*.017-.026*j;
     vec3 rock=mix(vec3(.103,.194,.264),vec3(.017,.038,.073),dark);
     col=mix(col,mix(air,rock,.33+.186*j),1.-smoothstep(ridge-.006,ridge+.003,v.y));
    }
    vec2 uv=v.xz/max(v.y,.02)*90.;
    float star=fract(sin(dot(floor(uv),vec2(34.2,121.7)))*4358.7);
    col+=dark*(1.-cover)*(1.-wet)*step(.98,star)*(1.-smoothstep(.02,.14,length(fract(uv)-.5)))*smoothstep(.1,.6,v.y);
    vec2 tail=vec2(fract(clock*.081)-.5,.31);
    vec2 comet=vec2(atan(v.x,v.z)/6.28318,v.y)-tail;
    comet.y+=comet.x*1.23+tail.x*.72;
    col+=magic*vec3(.66,.89,1.)*exp(-abs(comet.y)*690.-abs(comet.x)*37.)*step(comet.x,.004);
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
   }`
 }));
 skyDome.name='星湾岛 · 天幕';scene.add(skyDome);
 // A polar coastline outside the buildable square. The water samples the same
 // radius table as the beach mesh so breaking waves follow each inlet.
 const count=1024,radii=new Uint8Array(count),points=[],indices=[],colors=[],rocks=[],shells=[];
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
  if(hash<.08&&span>1.4){
   const r=grid+.743*span;shells.push([dx*r,dz*r,-.043,a])
  }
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
 // Sample the logical map at quarter-tile intervals. One shared water plane
 // intersects the lowered beds, so a lake needs no second reflection pass.
 const segments=4*N,stride=segments+1;
 // Seamless, mipmapped material channels. No image downloads; filter away
 // pore-size detail before it can shimmer in the overhead camera.
 function fibres(){
  const n=128,data=new Uint8Array(n*n*4);
  let seed=13;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  const layers=[4,8,16,32,64].map(k=>{
   const values=Float32Array.from({length:k*k},random);
   const v=(x,y)=>values[(x%k)+(y%k)*k];
   return (x,y)=>{
    const a=x*k/n,b=y*k/n,i=Math.floor(a),j=Math.floor(b),u=a-i,w=b-j;
    return (v(i,j)*(1-u)+v(i+1,j)*u)*(1-w)+(v(i,j+1)*(1-u)+v(i+1,j+1)*u)*w
   }
  });
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const [a,b,c,d,e]=layers.map(f=>f(x,y));
   const cloud=a*.34+b*.29+c*.21+d*.11+e*.05;
   const wood=.5+.5*Math.cos(y/n*2*Math.PI*17+cloud*16);
   data.set([255*cloud,255*(.4*e+.3*d+.3*random()),255*wood,255],(y*n+x)*4)
  }
  const tex=new T.DataTexture(data,n,n);
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.generateMipmaps=true;
  tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.needsUpdate=true;
  return tex
 }
 const fibreMap={value:fibres()},seasonTint={value:new T.Color()};
 const fieldGeo=new T.PlaneGeometry(N,N,segments,segments).rotateX(-Math.PI/2);
 fieldGeo.translate(mid,0,mid);
 const fieldColor=new T.BufferAttribute(new Float32Array(stride*stride*3),3);
 fieldGeo.setAttribute('color',fieldColor);
 const ground=new T.Mesh(fieldGeo,surface('ground'));
 ground.name='星湾岛 · 连续地形';ground.receiveShadow=true;scene.add(ground);
 const depthMap=new T.DataTexture(new Uint8Array(stride*stride*4),stride,stride);
 depthMap.magFilter=depthMap.minFilter=T.LinearFilter;
 let basins=[],lastTerrain;
 function sculpt(){
  const {terrain}=model.s,heights=fieldGeo.attributes.position;
  seasonTint.value.setHex([0xfff9e4,0xd8ffdc,0xffbc7d,0xd7e4fa][model.s.season]);
  const signature=JSON.stringify(terrain);
  if(signature===lastTerrain)return;
  lastTerrain=signature;
  const cells=new Float32Array(N*N);
  basins=[];
  for(const [key,kind] of Object.entries(terrain)){
   if(kind==='water'){cells[key]=-1;basins.push(+key)}
   if(kind==='hill')cells[key]=1
  }
  const read=(a,b)=>cells[Math.max(0,Math.min(N-1,b))*N+Math.max(0,Math.min(N-1,a))];
  const smooth=t=>t*t*(3-2*t);
  for(let k=0;k<heights.count;k++){
   const x=heights.getX(k),z=heights.getZ(k),a=Math.floor(x),b=Math.floor(z);
   const u=smooth(x-a),v=smooth(z-b);
   const f=(read(a,b)*(1-u)+read(a+1,b)*u)*(1-v)+(read(a,b+1)*(1-u)+read(a+1,b+1)*u)*v;
   const grain=Math.sin(4*x+z)*Math.cos(5*z-x)+.46*Math.sin(x*13+z*7);
   const h=.012+f*(f<0?.354+.074*grain:.34+.045*grain+.07*Math.sin(x*1.3+z));
   heights.setY(k,h);
   const base=h<-.095?0x796958:h<-.02?0xc69f71:h>.22?0x66884d:0x83ae63;
   brush.setHex(base).multiplyScalar(1+.078*grain+.11*Math.sin(x*.9+z*.63));
   fieldColor.setXYZ(k,brush.r,brush.g,brush.b);
   // Keep shallow-water colour independent of small bumps on the lake bed.
   depthMap.image.data[k*4+1]=Math.round(Math.max(0,-f)*255);
   depthMap.image.data[k*4]=Math.max(0,Math.min(255,Math.round(-h*620)))
  }
  depthMap.needsUpdate=fieldColor.needsUpdate=heights.needsUpdate=true;
  fieldGeo.computeVertexNormals();fieldGeo.computeBoundingSphere()
 }
 const reflection={value:null},reflectVP={value:new T.Matrix4()},reflecting={value:0};
 let mirrorMap,mirrorAge=1;
 const mirrorPose=new T.Matrix4(),cameraVP=new T.Matrix4();
 const mirrorEye=new T.PerspectiveCamera(),mirrorMapCam=new T.OrthographicCamera();
 const shorePlane=[new T.Plane(new T.Vector3(0,1,0),.14)],forward=new T.Vector3();
 function reflect(gl,cam){
  const mc=cam.isPerspectiveCamera?mirrorEye:mirrorMapCam;
  mc.copy(cam,false);mc.position.y=-.294-cam.position.y;
  cam.getWorldDirection(forward);forward.y*=-1;
  mc.up.set(0,1,0).applyQuaternion(cam.quaternion);mc.up.y*=-1;
  mc.lookAt(forward.add(mc.position));mc.updateMatrixWorld();
  reflectVP.value.multiplyMatrices(mc.projectionMatrix,mc.matrixWorldInverse);
  if(!mirrorMap)mirrorMap=new T.WebGLRenderTarget(640,384);
  const saved=gl.clippingPlanes,bg=scene.background;
  try{
   gl.clippingPlanes=shorePlane;sea.visible=false;skyDome.position.copy(mc.position);
   scene.background=air.value;gl.setRenderTarget(mirrorMap);gl.render(scene,mc);
   reflection.value=mirrorMap.texture;reflecting.value=1
  }finally{
   gl.clippingPlanes=saved;sea.visible=true;skyDome.position.copy(cam.position);scene.background=bg
  }
 }
 const wake=new T.Vector4(-100,-100,0,0);
 const sea=new T.Mesh(new T.PlaneGeometry(180,180,160,160).rotateX(-Math.PI/2),new T.ShaderMaterial({
  uniforms:{...common,wake:{value:wake},depthMap:{value:depthMap},coastMap:{value:coastMap},reflection,reflectVP,reflecting,halfWidth:{value:N/2}},
  vertexShader:uniforms+`varying vec3 world;
   void main(){
    vec3 p=position;
    p.y+=.032*sin(p.x*1.6+p.z+clock)+.021*sin(p.z*2.2-clock*1.43);
    world=(modelMatrix*vec4(p,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
   }`,
  fragmentShader:uniforms+`uniform vec4 wake; uniform float halfWidth,reflecting; uniform sampler2D coastMap,reflection,depthMap; uniform mat4 reflectVP; varying vec3 world;
   void main(){
    vec2 p=world.xz;vec2 coast=p-vec2(halfWidth-.5);
    float radius=texture2D(coastMap,vec2(atan(coast.y,coast.x)/6.2831853+.5/1024.,.5)).r*21.25;
    float d=length(coast)-halfWidth-radius;
    float shelf=d+.28*sin(p.x*1.8+p.y*1.6)+.23*sin(p.y*2.75-p.x*.96);
    float swell=sin(p.y*2.2-p.x*.89-clock*1.21)+sin(p.x*2.9+p.y*.77+clock*.87);
    float a=sin(dot(p,vec2(3.,5.))+clock*1.6), b=sin(p.x*7.-p.y*3.+clock*2.+a);
    float detail=1.-smoothstep(.025,.17,length(fwidth(p)));
    float c=sin(p.y*20.+a*3.+clock*2.5+b)*detail;
    float ripples=sin(p.x*38.+p.y*64.+clock*4.+a*3.)*sin(p.x*42.-p.y*32.+clock*3.);
    vec3 n=normalize(vec3(.046*a+.042*c+.028*swell,1.,.052*b+.036*c+detail*(.038+.095*wet)*ripples));
    vec3 v=isOrthographic?vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]):normalize(cameraPosition-world);
    float fresnel=pow(1.-max(dot(n,v),0.),4.);
    vec3 col=mix(vec3(.24,.83,.72),vec3(.014,.44,.45),smoothstep(-.3,2.8,shelf));
    col=mix(col,vec3(.008,.121,.272),smoothstep(1.6,10.,shelf+.34*swell));
    bool inland=max(abs(coast.x),abs(coast.y))<halfWidth;
    if(inland){
     vec2 bed=texture2D(depthMap,coast/(halfWidth*2.+.25)+.5).rg;
     d=bed.r-.34;
     col=mix(vec3(.39,.83,.63),vec3(.004,.302,.313),smoothstep(.38,1.,bed.g+.046*b+.032*swell));
     vec2 offset=p-wake.xy;
     if(dot(offset,offset)<3.24){
      float aft=-dot(offset,wake.zw);
      float side=abs(dot(offset,vec2(-wake.w,wake.z)));
      float trail=side-.16-.29*aft-.024*b;
      float spray=(1.-smoothstep(.01,.085,abs(trail)))*smoothstep(-.39,.02,aft)*(1.-smoothstep(.2,1.58,aft));
      col+=vec3(.53,.86,.83)*spray*(.74+.26*ripples);
     }
     col+=vec3(.19,.29,.28)*detail*smoothstep(.83,1.,ripples)*(.29+.36*wet);
     col+=vec3(.52,.65,.57)*(1.-smoothstep(.024,.112,abs(d-.092-.053*a)))*(.67+.33*b);
    }
    // Intersecting bands of refracted light fade out as the bottom recedes.
    vec2 ca=p*9.+vec2(a,b)*.78;
    float filaments=abs(sin(ca.x+clock*.64)+sin(ca.y-clock*.55)+.64*sin(dot(ca,vec2(.7,-.83))+swell));
    float shallow=inland?1.-smoothstep(.16,.72,d):1.-smoothstep(1.,4.,shelf);
    col+=vec3(.076,.133,.101)*shallow*detail*(1.-smoothstep(.01,.19,filaments))*(1.-wet);
    col=mix(col,air,.045+.72*fresnel);
    float glint=pow(max(.0,dot(normalize(direction.xz),normalize(-v.xz+vec2(.00001)))),6.);
    col=mix(col,vec3(.39,.201,.35),golden*.29);
    col+=vec3(1.,.42,.115)*golden*(.21+.79*glint)*(.34+.11*swell+.24*max(.0,c));
    if(reflecting>.5){
     vec4 projected=reflectVP*vec4(world,1.);
     vec2 uv=projected.xy/projected.w*.5+.5+n.xz*.056;
     float border=smoothstep(0.,.055,min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y)));
     col=mix(col,texture2D(reflection,uv).rgb,border*(.21+.56*fresnel)*(inland?1.:1.-smoothstep(.3,7.,d)));
    }
    float foam=inland?0.:1.-smoothstep(.015,.096,abs(d-.19-.145*sin(clock*1.7+a*.38)-.058*b));
    foam+=inland?0.:(1.-smoothstep(.02,.146,abs(shelf-.75+.21*swell)))*smoothstep(-.45,.61,a);
    col+=vec3(.72,.93,.87)*(foam*.72+(inland?.034:.14)*smoothstep(.95,1.,c)*(.52+.48*ripples));
    col*=1.-.66*dark-.21*wet;
    col=mix(col,col*vec3(.53,.76,1.5),dark);
    col+=mix(vec3(1.,.93,.72),vec3(1.,.51,.19),golden)*pow(max(0.,dot(reflect(-v,n),direction)),85.)*(1.-wet)*1.8;
    col+=magic*vec3(.39,.69,.99)*smoothstep(.92,1.,ripples)*smoothstep(.9,1.,c)*detail;
    col=mix(col,air,smoothstep(29.,78.,distance(world.xz,cameraPosition.xz))*float(!isOrthographic));
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
   }`
 }));
 sea.position.set(mid,-.147,mid);sea.name='星湾岛 · 潮汐';scene.add(sea);
 // Tile stone in world coordinates to keep the paving continuous around corners.
 function surface(kind){
  const m=new T.MeshStandardMaterial({roughness:.83,vertexColors:['paint','leaf','ground','window'].includes(kind),metalness:0});
  m.customProgramCacheKey=()=>kind;
  m.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{clock,wet,frost,fibreMap,seasonTint,dark});
   s.vertexShader='varying vec3 bayPos;uniform float clock;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    #ifdef USE_INSTANCING
    bayPos=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
    #else
    bayPos=(modelMatrix*vec4(position,1.)).xyz;
    #endif
    ${['leaf','grass'].includes(kind)?'transformed.x+=sin(clock*2.+bayPos.z*4.+bayPos.x)*max(0.,position.y)*.069;':''}`);
   s.fragmentShader='varying vec3 bayPos;uniform float wet,frost,clock,dark;uniform sampler2D fibreMap;uniform vec3 seasonTint;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 p=bayPos.xz;
    vec2 surfaceUV=p+bayPos.y*vec2(.37,1.);
    vec3 fibre=texture2D(fibreMap,surfaceUV*1.37).rgb;
    float grain=fibre.g-.5;
    grain*=1.-smoothstep(.01,.08,length(fwidth(p)));
    float cloudShade=sin(p.x*.61+clock*.105+sin(p.y*.57))*sin(p.y*.53+clock*.077);
    diffuseColor.rgb*=1.-.095*smoothstep(.24,.94,cloudShade);
    ${kind==='road'?`
     vec2 uv=p*vec2(5.,7.)+(fibre.rg-.5)*vec2(.14,.075);
     uv.x+=mod(floor(uv.y),2.)*.5;
     vec2 edge=abs(fract(uv)-.5);
     float seam=smoothstep(.43,.5,max(edge.x,edge.y)+.065*min(edge.x,edge.y));
     seam=mix(seam,.13,smoothstep(.08,.26,length(fwidth(p))));
     float tile=fract(sin(dot(floor(uv),vec2(13.13,3.01)))*431.3);
     float puddle=wet*smoothstep(.48,.65,texture2D(fibreMap,p*.36).r+.085*grain);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.28,.36,.43),puddle*.36);
     diffuseColor.rgb*=.79+.26*tile-.39*seam+.26*grain+.35*(fibre.r-.5);
    `:kind==='ground'?`
     vec2 patchUV=p*.28;
     float variation=texture2D(fibreMap,patchUV).r;
     float meadow=sin(p.x*1.15+sin(p.y*1.41))*sin(p.y*1.57+p.x*.54);
     diffuseColor.rgb*=mix(vec3(.74,.93,.99),vec3(1.15,1.06,.88),smoothstep(-.84,.68,meadow+grain));
     diffuseColor.rgb*=seasonTint*(.98+.56*(fibre.r-.5)+.36*grain);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.33,.225,.117),smoothstep(.57,.88,variation+.19*grain)*.58);
    `:kind==='leaf'||kind==='grass'?`
     diffuseColor.rgb*=seasonTint*(.84+.45*grain+.38*(fibre.r-.5));
    `:`
     float patina=texture2D(fibreMap,surfaceUV*.41).r;
     diffuseColor.rgb*=.86+.21*patina+.06*smoothstep(.025,.48,bayPos.y);
     float timber=step(diffuseColor.b*1.9,diffuseColor.r)*step(diffuseColor.g*1.4,diffuseColor.r);
     diffuseColor.rgb*=.96+grain*.21+(fibre.r-.5)*.37+timber*(fibre.b-.5)*.17;
    `}
    diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.18*wet),vec3(.91,.95,1.),frost*max(0.,dot(normalize(vNormal),viewMatrix[1].xyz)));
   `).replace('#include <emissivemap_fragment>',`
    #include <emissivemap_fragment>
    ${kind==='window'?`
     vec3 pigment=diffuseColor.rgb;
     float litPane=step(pigment.r,pigment.b*.5)*step(.15,pigment.b);
     litPane*=step(.16,bayPos.y)*(1.-smoothstep(.41,.46,bayPos.y));
     float address=fract(sin(dot(floor(bayPos.xz*3.),vec2(63.1,17.7)))*438.13);
     totalEmissiveRadiance+=vec3(1.,.47,.127)*litPane*smoothstep(.09+.43*address,.9,dark)*(.7+.54*address);
    `:''}
   `).replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    // Perturb in view space using the same relief as the paving joints.
    float relief=${kind==='road'?'.003*(fibre.r+grain*.32)-.006*seam':'.0014*(fibre.r+grain*.35)'};
    vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);
    vec3 rx=cross(sy,normal),ry=cross(normal,sx);
    float det=dot(sx,rx);
    normal=normalize(normal-sign(det)*(dFdx(relief)*rx+dFdy(relief)*ry)/max(abs(det),.000005));
   `).replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    roughnessFactor=mix(roughnessFactor+.16*(fibre.r-.5),${kind==='road'?'.32+seam*.38-.23*puddle':'.47'},wet);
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
  wet.value=T.MathUtils.damp(wet.value,rain?1:0,rain?3:.85,dt);
  magic.value=T.MathUtils.damp(magic.value,night&&weather==='stars'?1:0,3,dt);
  frost.value=T.MathUtils.damp(frost.value,snow?.79:model.s.season===3?.57:0,5,dt);
  dark.value=T.MathUtils.damp(dark.value,night?1:0,15,dt);
  if(Math.abs(dark.value-Number(night))<.01)dark.value=Number(night);
  const phase=T.MathUtils.clamp((minute-390)/750,0,1),height=Math.sin(phase*Math.PI);
  golden.value=T.MathUtils.damp(golden.value,night||rain?0:1-T.MathUtils.smoothstep(height,.08,.7),5,dt);
  air.value.setHex(0xb6dfe8).lerp(tint.setHex(0x8298ae),wet.value)
   .lerp(tint.setHex(phase<.5?0xffd697:0xff9c88),golden.value*.69)
   .lerp(tint.setHex(0x394569),dark.value);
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
  sun.color.setHex(0xfff1da).lerp(tint.setHex(phase<.5?0xffb568:0xff883c),golden.value*.94)
   .lerp(tint.setHex(0xadc4ff),dark.value);
  sky.color.setHex(0xf2f8ff).lerp(tint.setHex(0xc1d6ec),wet.value)
   .lerp(tint.setHex(phase<.5?0xb5d9fc:0xd6a2e7),golden.value*.72)
   .lerp(tint.setHex(0x8eacff),dark.value);
  sky.groundColor.setHex(night?0x716aaa:0xe3d6c0);
  sun.intensity=T.MathUtils.lerp(2.64-1.98*wet.value,.86,dark.value);
  sky.intensity=T.MathUtils.lerp(1.69+.43*wet.value,.94,dark.value);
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
   const nearLake=basins.some(i=>Math.abs(i%N-x)<(street?13:radius)&&Math.abs(Math.floor(i/N)-z)<(street?13:radius));
   if(!inside&&(nearLake||shoreDistance<(street?11:radius+1))){
    const update=gl.shadowMap.needsUpdate;
    cameraVP.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
    mirrorAge+=dt;
    if(!mirrorMap||mirrorAge>.075||!cameraVP.equals(mirrorPose)||update){
     gl.shadowMap.needsUpdate=false;reflect(gl,cam);gl.shadowMap.needsUpdate=update;
     mirrorAge=0;mirrorPose.copy(cameraVP)
    }else reflecting.value=1
   }
   gl.setRenderTarget(target);gl.render(scene,cam);gl.setRenderTarget(prev);
   u.haze.value=street&&!inside&&!night&&!rain&&sun.shadow.map?(weather==='fog'?.024:.004+.012*golden.value):0;
   u.lightDepth.value=sun.shadow.map?.texture||null;
   u.sunVP.value.copy(sun.shadow.matrix);u.worldVP.value.multiplyMatrices(cam.matrixWorld,cam.projectionMatrixInverse);
   gl.toneMapping=T.ACESFilmicToneMapping;gl.toneMappingExposure=night?1.17:.91;
   gl.render(pass,ortho)
  }finally{
   gl.setRenderTarget(prev);gl.toneMapping=tone;gl.toneMappingExposure=exposure;gl.shadowMap.needsUpdate=refresh
  }
 }
 return {wake,sculpt,rocks,shells,render,surface,grade,get quality(){return quality},invalidate(rebuild=true){dirty=true;if(rebuild)streetLights()},dispose(){
  fibreMap.value.dispose();depthMap.dispose();coastMap.dispose();mirrorMap?.dispose();
  for(const o of [ground,skyDome,sea,beach,post]){o.geometry.dispose();o.material.dispose()}
  target?.dispose();sun.shadow.dispose()
 }}
};
