// The public dock has its own navigable water, independent of player-built land.
window.StarbayVoyage=(()=>{
 const ports=['星湾岛','珊瑚国','雪松国','风车国'];
 const routes=['沿岸浮标练习','棕榈海岸 · 珊瑚灯塔','雪松峡湾 · 白雪钟楼','风车花湾 · 红顶磨坊'];
 const required=10;
 const canTravel=(level,id)=>Number.isInteger(id)&&id>=0&&id<ports.length&&(!id||level>=required);
 function launch(model,id,asset,report,stamp){
  if(!canTravel(model.m.level,id))return null;
  const T=THREE,scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,100);
  const materials=new Map(),owned=new Set(),pi=Math.PI;
  const shape=g=>{owned.add(g);return g};
  const sphere=shape(new T.SphereGeometry(1,16,10)),bar=shape(new T.CylinderGeometry(1,1,1,12));
  const ring=shape(new T.TorusGeometry(1,.045,6,48)),rock=shape(new T.DodecahedronGeometry(1,1));
  function add(parent,geo,color,x,y,z,a=1,b=a,c=a){
   if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color:color||0xffffff,vertexColors:!color,side:color?T.FrontSide:T.DoubleSide,roughness:.72}));
   const obj=new T.Mesh(typeof geo==='string'?asset(geo):geo,materials.get(color));
   obj.position.set(x,y,z);obj.scale.set(a,b,c);parent.add(obj);return obj
  }
  const sun=new T.DirectionalLight(0xffe3aa,2.45);sun.position.set(-5,9,4);
  scene.add(sun,new T.HemisphereLight(0xfff8ed,0x88b5bf,1.87));
  const water=new T.ShaderMaterial({
   uniforms:{time:{value:0},tint:{value:new T.Color()},boat:{value:new T.Vector4()},speed:{value:0}},
   vertexShader:`varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 p;uniform float time,speed;uniform vec3 tint;uniform vec4 boat;
    void main(){
     float a=sin(p.x*2.+p.y*3.-time), b=sin(p.y*5.-p.x*1.8+time+a);
     float shimmer=sin(p.y*21.+a*3.+time*2.)*cos(p.x*7.+b);
     float depth=smoothstep(.0,3.6,min(7.9-abs(p.x),8.-abs(p.y))+.19*b);
     float light=sin(p.x*.84+sin(p.y*.62+time*.35))*sin(p.y*.95+a*.23);
     vec3 col=mix(vec3(.26,.84,.68),tint,depth)*(.95+.06*a+.055*b+.09*light);
     col+=vec3(.5,.67,.64)*smoothstep(.82,1.,shimmer)*smoothstep(.1,.8,light+.22*b);
     float lace=abs(sin(p.x*3.+b*.58)+sin(p.y*3.1+a*.42)+.47*sin(p.x*2.-p.y*3.+time*.45));
     col+=vec3(.09,.19,.16)*(1.-smoothstep(.01,.14,lace))*(1.-depth*.84);
     vec2 q=p-boat.xy;
     float back=-dot(q,boat.zw),side=abs(dot(q,vec2(-boat.w,boat.z)));
     float foam=1.-smoothstep(.02,.16,abs(side-.32-.31*back+.052*b));
     col+=vec3(.58,.88,.84)*foam*speed*smoothstep(-.55,.3,back)*(1.-smoothstep(.5,3.3,back));
     col*=.64+.36*smoothstep(.12,.63,length(vec2(side,back*.43)));
     gl_FragColor=vec4(col,1.);
     #include <colorspace_fragment>
    }`
  });
  scene.add(new T.Mesh(shape(new T.PlaneGeometry(120,120).rotateX(-pi/2)),water));
  const boat=new T.Group(),land=new T.Group(),goal=new T.Group();
  scene.add(boat,land,goal);
  add(boat,'Skiff',null,0,0,0,2.4).rotation.y=pi/2;
  const body=new T.Group();boat.add(body);body.position.y=.19;
  add(body,sphere,0xe95a35,0,.21,0,.196,.24,.15);
  add(body,sphere,0x603d31,0,.49,0,.191);
  add(body,sphere,0xffcb95,0,.465,.06,.17);
  for(const s of [-1,1])add(body,sphere,0x332731,s*.067,.477,.215,.018);
  add(body,bar,0xffcf61,0,.61,0,.29,.035,.29);
  add(body,bar,0xe4a743,0,.69,0,.18,.14,.18);
  add(body,bar,0x137876,0,.65,0,.185,.048,.185);
  const oars=[];
  for(const s of [-1,1]){
   const oar=new T.Group();boat.add(oar);oars.push(oar);oar.position.set(.29*s,.25,.1);
   add(oar,bar,0xa9612b,s*.25,0,0,.024,.99,.024).rotation.z=pi/2;
   add(oar,sphere,0xffbf5a,s*.73,0,0,.208,.038,.095);
   add(oar,sphere,0xffcb95,-s*.145,0,0,.053);
   add(body,sphere,0x194e68,s*.155,.137,.057,.064,.127,.065)
  }
  const target=add(goal,ring,0xffe475,0,.054,0,1.24);target.rotation.x=pi/2;
  for(const s of [-1,1]){
   add(goal,bar,0x234755,s*1.43,.46,0,.059,1.1,.059);
   add(goal,bar,0xffce54,s*1.43,.62,0,.067,.29,.067);
   add(goal,sphere,0xfff1a0,s*1.43,1.06,0,.135)
  }
  const gem=add(goal,shape(new T.OctahedronGeometry(.25)),0xffbc28,0,.6,0);
  const position=boat.position;
  const mills=[];
  const cone=shape(new T.ConeGeometry(1,1,16));
  function scenery(n,side){
   for(let j=0;j<7;j++){
    const x=side*(.65+j*1.14),z=-11.5-.73*Math.cos(j*3+side);
    if(n===2){
     const h=2.4+1.3*Math.cos(j*2+side);
     add(land,cone,0x617b93,x,1,z-1.45,1.62,h,1.58);
     add(land,cone,0xf7fcff,x,1+h*.32,z-1.45,.612,h*.37,.612)
    }else if(n===1){
     if(j%2===0)add(land,'Palm',null,x,.42,z,2.25+.55*Math.sin(j+side)).rotation.y=j;
     add(land,rock,0xe4af74,x,.52,z,.8,.46,.69)
    }else add(land,'Cedar',null,x,.53,z,1.8+.46*Math.sin(j+side))
   }
   for(let j=0;j<16;j++){
    const x=side*(.9+j*.415),z=-9.3+.46*Math.sin(j+side);
    if(Math.abs(Math.abs(x)-4.7)<1.1)continue;
    const size=.21+.09*Math.sin(j*3.51);
    add(land,rock,n===2?0xe9f7ff:0x52884a,x,.65,z,.39,size,.36);
    if(n===3||n===1){
     for(let k=0;k<3;k++)add(land,sphere,[0xff5959,0xffca41,0xffefe1][(k+j)%3],x+.18*(k-1),.63+size,z+.1*Math.cos(k),.092)
    }
   }
  }
  let country=0,time=0,stroke=0,yaw=0,speed=0,step=0,last='';
  const practice=[[0,0],[-3,-5],[3,-5],[0,5]];
  function coast(n){
   country=n;land.clear();mills.length=0;
   water.uniforms.tint.value.setHex([0x229cae,0x14bda9,0x3977a0,0x308ea2][n]);
   const beach=[0xf4d9a3,0xffcd98,0xeafaff,0x93c768][n];
   for(const side of [-1,1]){
    for(let j=-1;j<=1;j++){
     const x=side*11.7,z=j*8;
     add(land,rock,beach,x,-.65,z,4,1.2,5.2);
     add(land,rock,n===2?0x7894a1:0x79b679,x,.02,z,3.4,1.28,4.3);
     for(let k=0;k<3;k++){
      const tree=add(land,n===1?'Palm':'Cedar',null,x-side*(1.4+.47*Math.sin(j+k)),.86,z+2.2*(k-1),2.2+k*.42);
      tree.rotation.y=k+j
     }
     for(let k=0;k<9;k++){
      const phase=j*9+k+side,r=.37+.24*Math.sin(phase*4);
      add(land,rock,n===2?0x9aadbc:0x88796b,x-side*(3.45+.22*Math.cos(phase)),.01,z+.89*(k-4),r+.13,r*.66,.54+r*.41).rotation.y=phase
     }
    }
   }
   add(land,rock,beach,0,-.54,12,9,1.12,2.9);
   for(const side of [-1,1]){
    scenery(n,side);
    const x=side*4.7;
    add(land,'Winch',null,x,.05,-8.68,2.25);
    add(land,'Skiff',null,side*2.92,.01,-7.59,1.75).rotation.y=side*.37;
    add(land,'Palm',null,side*2.7,.36,10.6,2.7);
    add(land,rock,beach,side*5.4,-.35,11,4.6,.99,2.49);
    add(land,rock,beach,x,-.46,-11,5.8,1.28,3.2);
    add(land,'Jetty',null,x,.03,-8.68,2.25);
    add(land,n===1?'Palm':'Cedar',null,x+side*1.9,.52,-9.8,3.4);
    if(n===1){
     add(land,bar,0x86432d,x,.95,-9.26,.21,.62,.19);
     for(let k=0;k<6;k++){
      const a=k*pi/3;
      add(land,bar,0x174357,x+.392*Math.sin(a),4.36,-10+.392*Math.cos(a),.034,.64,.034)
     }
     for(let j=0;j<6;j++)add(land,bar,j%2?0xf05b42:0xfff7dc,x,.91+j*.54,-10,.74-j*.051,.55,.74-j*.051);
     add(land,bar,0x16495e,x,4,-10,.82,.18,.82);
     add(land,bar,0xffdb71,x,4.36,-10,.42,.55,.42);
     add(land,cone,x===4.7?0xff7651:0xe64939,x,4.96,-10,.8,.72,.8)
    }else{
     add(land,n===3?'HarborMill':'Belfry',null,x,.67,-10,3.2);
     if(n===3)mills.push(add(land,'MillSails',null,x,3.32,-8.43,3.05))
    }
   }
   add(land,'Jetty',null,0,.03,10,2.4).rotation.y=pi;
   position.set(0,0,6);yaw=0;speed=0;step=0;goal.visible=true;
   goal.position.set(0,0,id?-5.5:0)
  }
  coast(0);
  function frame(gl,dt,w,h,reduced,dx,dz){
   dt=Math.min(.06,dt);
   if(!reduced)time+=dt;
   const length=Math.hypot(dx,dz);
   if(length>.08){
    const delta=Math.atan2(dx,dz)-yaw;
    yaw+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-dt*9))
   }
   speed+=(Math.min(length,1)*3.44-speed)*(1-Math.exp(-dt*4.6));
   stroke+=dt*speed*1.92;
   const amount=dt*speed*(1+.15*Math.sin(stroke));
   position.x=T.MathUtils.clamp(position.x+Math.sin(yaw)*amount,-6.3,6.3);
   position.z=T.MathUtils.clamp(position.z-Math.cos(yaw)*amount,-6.1,6.42);
   if(position.z< -5.02&&Math.abs(position.x)>2){
    if(Math.abs(position.x)<2+(-5.02-position.z))position.x=Math.sign(position.x)*2;
    else position.z=-5.02
   }
   position.y=.016*Math.sin(time*2.3);
   boat.rotation.y=-yaw;
   body.rotation.x=.16*Math.cos(stroke);
   oars.forEach((o,i)=>{
    const side=i?1:-1;
    o.rotation.y=side*.59*Math.cos(stroke);
    o.rotation.z=-side*(.2+.19*Math.sin(stroke))
   });
   water.uniforms.time.value=time;
   water.uniforms.boat.value.set(position.x,position.z,Math.sin(yaw),-Math.cos(yaw));
   water.uniforms.speed.value=speed/3.44;
   gem.rotation.y=time;gem.position.y=.62+.11*Math.sin(time*3);
   for(const mill of mills)mill.rotation.z=time;
   const d=Math.hypot(goal.position.x-position.x,goal.position.z-position.z);
   if(goal.visible&&d<1.18){
    if(!id){
     const next=practice[++step];
     if(next)goal.position.set(next[0],0,next[1]);else goal.visible=false
    }else if(!country){
     if(canTravel(model.m.level,id))coast(id)
    }else{
     goal.visible=false;stamp(id)
    }
   }
   const x=goal.position.x-position.x,z=goal.position.z-position.z;
   const arrow='↑↗→↘↓↙←↖'[(Math.round(Math.atan2(x,-z)*4/pi)+8)%8];
   const task=!goal.visible?(id?'已收集港口纪念章':'环湾完成 · 自由划船'):(!id?'浮标 '+(step+1)+'/4':country?'驶入港口':'出海去'+ports[id])+'　'+arrow+' '+Math.ceil(Math.hypot(x,z))+' 米';
   if(task!==last){report(ports[country],task);last=task}
   const half=Math.max(6.6,5.1*h/w),wide=half*w/h;
   cam.left=-wide;cam.right=wide;cam.top=half;cam.bottom=-half;cam.updateProjectionMatrix();
   const cx=position.x*.78,cz=position.z-1.6;
   cam.position.set(cx,14,cz+15);cam.lookAt(cx,0,cz);gl.render(scene,cam)
  }
  return {frame,dispose(){for(const g of owned)g.dispose();for(const m of materials.values())m.dispose();water.dispose()}}
 }
 return {ports,routes,required,canTravel,launch}
})();
