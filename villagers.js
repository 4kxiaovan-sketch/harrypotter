/* Mistbell Island residents. All meshes are authored here in local model space. */
(function (T) {
  'use strict';
  const geom = new Map(), mats = new Map(), PI = Math.PI, TAU = PI * 2;
  const V = (x,y,z) => new T.Vector3(x,y,z);
  const memo = (key, create) => {
    if (!geom.has(key)) geom.set(key, create());
    return geom.get(key);
  };
  const dark = 0x422523, ink = 0x321d20, pearl = 0xfff9e9, cream = 0xffedc6;
  const gold = 0xffbf3b, brass = 0xae6421, leather = 0x98512e, boot = 0x643731;
  const teal = 0x18857e, pine = 0x124d50, pink = 0xff8c79;
  function group(parent,x=0,y=0,z=0) {
    const g = new T.Group(); g.position.set(x,y,z); parent.add(g); return g;
  }
  function mesh(p,shape,c,x,y,z,a=1,b=1,d=1) {
    if (!mats.has(c)) {
      const metallic = c===gold || c===brass;
      mats.set(c,new T.MeshStandardMaterial({color:c,roughness:metallic?.48:c===ink?.36:.82,metalness:metallic?.2:0}));
    }
    const m=new T.Mesh(shape,mats.get(c));
    m.position.set(x,y,z); m.scale.set(a,b,d);
    m.castShadow = Math.max(a,b,d)>.09; m.receiveShadow=false; p.add(m); return m;
  }
  function ball(p,c,x,y,z,a,b=a,d=a) {
    const n = a>.32 ? 36 : Math.max(a,b,d)>.145 ? 20 : 12;
    return mesh(p,memo('s'+n,()=>new T.SphereGeometry(1,n,n*.65|0)),c,x,y,z,a,b,d);
  }
  function block(p,c,x,y,z,w,h,d,r=.015) {
    const shape=memo(['b',w,h,d,r].join(),()=>{
      const g=new T.BoxGeometry(w,h,d,6,6,6); g.clearGroups();
      const v=g.attributes.position, n=g.attributes.normal;
      const limit=V(w/2-r,h/2-r,d/2-r), min=limit.clone().negate();
      for(let i=0;i<v.count;i++){
        const v0=V().fromBufferAttribute(v,i), base=v0.clone().clamp(min,limit);
        const norm=v0.sub(base).normalize();
        n.setXYZ(i,norm.x,norm.y,norm.z);
        base.addScaledVector(norm,r); v.setXYZ(i,base.x,base.y,base.z);
      }
      return g;
    });
    return mesh(p,shape,c,x,y,z);
  }
  function ring(p,c,x,y,z,r,t) {
    return mesh(p,memo(['o',r,t].join(),()=>new T.TorusGeometry(r,t,7,32)),c,x,y,z);
  }
  function surface(vertices,indices) {
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    g.setIndex(indices); g.computeVertexNormals(); return g;
  }
  // A curved, tapering spindle. Each knot stores x, y, z and the local radius.
  function sweep(p,c,knots,detail=15,sides=9) {
    const shape=memo(['t',detail,sides,...knots].join(),()=>{
      const points=knots.map(k=>V(k[0],k[1],k[2]));
      const curve=new T.CatmullRomCurve3(points,false,'catmullrom',.5);
      const frames=curve.computeFrenetFrames(detail,false), verts=[], idx=[];
      for(let i=0;i<=detail;i++){
        const t=i/detail, pt=curve.getPointAt(t), u=curve.getUtoTmapping(t)*(knots.length-1);
        const k=Math.min(knots.length-2,Math.floor(u));
        const r=Math.max(.0001,knots[k][3]*(1-u+k)+knots[k+1][3]*(u-k));
        for(let j=0;j<sides;j++){
          const rad=TAU*j/sides;
          const v=pt.clone().addScaledVector(frames.normals[i],Math.cos(rad)*r).addScaledVector(frames.binormals[i],Math.sin(rad)*r);
          verts.push(v.x,v.y,v.z);
          if(i<detail) {
            const a=i*sides+j,b=i*sides+(j+1)%sides;
            idx.push(a,b,a+sides,b,b+sides,a+sides);
          }
        }
      }
      return surface(verts,idx);
    });
    return mesh(p,shape,c,0,0,0);
  }
  const cord=(p,c,points,r=.009)=>sweep(p,c,points.map(v=>[...v,r]),Math.max(6,points.length*3),7);
  function letter(p,x,y,z,size,seal=true) {
    const g=group(p,x,y,z); g.scale.setScalar(size);
    block(g,0xffebbc,0,0,0,.28,.18,.034,.015);
    cord(g,0xc58245,[[-.127,.078,.018],[0,-.008,.02],[.127,.078,.018]],.006);
    if(seal)ball(g,0xd7472c,0,-.015,.023,.032,.031,.012);
    return g;
  }
  function daisy(p,x,y,z,size) {
    const g=group(p,x,y,z); g.scale.setScalar(size);
    for(let i=0;i<5;i++) {
      const a=TAU*i/5;
      ball(g,pearl,-Math.sin(a)*.038,Math.cos(a)*.038,0,.025,.036,.014).rotation.z=a;
    }
    ball(g,gold,0,0,.017,.031,.031,.016);return g;
  }
  const scarlet=0xb33930,silver=0xcce4ea,leaf=0x457744,night=0x343264,skin=0xffcfac;
  const designs={
    // Hair, iris, everyday fabric, keepsake fabric
    绵绵:[0x743c2a,0xac611a,leaf,leaf],咕噜:[0xd4581e,0x287dab,teal,0xf5ddb4],
    木子:[0x251f24,0x358550,scarlet,0xf4e7cb],小谷子:[0x643019,0x904718,0xe4a44d,leaf],
    白白:[0xf2dec0,0x328eac,0x285178,0x534784],淼大爷:[0xfff4e1,0x4f89a9,0x284c87,0xffdf9f],
    斯内普:[0x221f29,0x413a47,0x242032,0x48325f]
  };
  function star(p,x,y,z,r,c=gold){
    for(const a of [0,PI/3,-PI/3])ball(p,c,x,y,z,r*.28,r,.009).rotation.z=a
  }
  function leafPin(p,x,y,z,c){
    const leaves=group(p,x,y,z);
    for(const d of [-1,1])ball(leaves,c,.03*d,0,0,.032,.068,.018).rotation.z=-d*.67;
    return leaves
  }
  function pin(p,k){
    const a=group(p,-.195,.603,.253);
    if(k===1){
      ball(a,pearl,0,0,0,.036,.066,.027).rotation.z=-.32;
      ball(a,pearl,-.019,.046,0,.059,.034,.03).rotation.z=.4;
      ball(a,ink,0,.053,.03,.008);block(a,pearl,0,-.053,0,.105,.027,.055,.009)
    }else if(k===2)leafPin(a,0,0,0,silver);
    else if(k===3){
      ball(a,silver,0,0,0,.034,.046,.025);
      for(let d of [-1,1])ball(a,silver,d*.037,.042,0,.02,.037,.016).rotation.z=-d*.85;
    }
    return a
  }
  // Draw garment prints and faces directly in model UV space. A given print
  // is shared by the walking model, the fitting room and all shelf miniatures.
  const fabric=[0x177365,0x9e3330,0x22534f,0x73723a,0x40335f];
  const hex=c=>'#'+c.toString(16).padStart(6,'0');
  function pattern(key,width,height,draw,light=.04){
    if(mats.has(key))return key;
    const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
    const ctx=canvas.getContext('2d');ctx.lineCap='round';ctx.lineJoin='round';draw(ctx);
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
    mats.set(key,new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.9,emissive:0xffffff,emissiveMap:map,emissiveIntensity:light}));
    return key
  }
  function portrait(name,closed){
    const stern=name==='斯内普',hero=name==='绵绵',iris=designs[name][1];
    return pattern('face:'+name+closed,512,512,c=>{
      const oval=(x,y,w,h,fill,angle=0)=>{c.beginPath();c.ellipse(x,y,w,h,angle,0,TAU);c.fillStyle=fill;c.fill()};
      const line=(path,color,w)=>{c.strokeStyle=color;c.lineWidth=w;c.stroke(new Path2D(path))};
      const blob=(path,color)=>{c.fillStyle=color;c.fill(new Path2D(path))};
      c.fillStyle=stern?'#ffe3cf':'#ffddc2';c.fillRect(0,0,512,512);
      for(let d of [-1,1]){
        c.save();c.translate(256,0);c.scale(d,1);
        const blush=c.createRadialGradient(139,344,2,139,344,61);
        blush.addColorStop(0,'#f47b69a8');blush.addColorStop(1,'#f89e8100');oval(139,344,62,54,blush);
        for(let k=0;k<3;k++)line('M'+(122+k*14)+' 338l-6 11','#d474618c',3);
        line(stern?'M41 221Q92 184 153 194':'M52 199Q101 153 153 187','#713b2d',8);
        if(!closed){
          c.save();
          if(stern){c.translate(0,133);c.scale(1,.57)}
          oval(103,273,55,55,'#fff9ee');
          const grad=c.createLinearGradient(0,223,0,330);
          grad.addColorStop(0,'#301818');grad.addColorStop(.5,hex(iris));grad.addColorStop(1,hero?'#ffcf60':name==='白白'?'#9ee9f5':hex(iris));
          oval(98,275,44,54,'#542b1c');oval(98,276,40,50,grad);
          oval(98,263,22,34,'#361d1e');oval(98,297,16,12,'#ffcd6d85');
          oval(98-d*18,246,14,17,'#fffef3');oval(98+d*19,295,7,8,'#fff6cd');oval(97,310,5,7,'#fff5ca');
          blob(name==='小谷子'?'M41 266Q72 193 144 222L157 247Q86 212 41 266':'M41 266Q59 217 102 213Q136 210 151 232L177 226L159 244L173 245L155 253L155 289Q148 242 109 235Q67 230 41 266','#472126');
          line('M61 314Q82 333 105 329','#9c4c3b',3);c.restore()
        }else line('M50 284Q100 313 155 279','#482328',10);
        if(name==='咕噜'||name==='小谷子')for(const [x,y] of [[21,307],[48,324],[64,344],[92,336],[107,352],[159,331]])oval(x,y,3,3,'#b76849');
        c.restore()
      }
      oval(256,320,5,4,'#c98162');
      if(stern)line('M224 369Q255 361 284 369','#612e26',5);
      else if(name==='咕噜'||name==='小谷子'){
        blob('M222 363Q252 355 290 363Q286 404 256 404Q226 401 222 363','#79332b');
        blob('M232 384Q253 362 282 378Q273 404 254 402Q237 400 232 384','#fa9881');
        blob('M227 364Q257 357 285 364Q255 375 227 364','#fff6e0')
      }else line('M224 365Q255 388 286 365','#723924',5)
    },.18)
  }
  function faceMesh(head,name){
    const petite=name==='绵绵'||name==='白白';
    const shape=memo(petite?'porcelain-petite':'porcelain',()=>{
      const g=new T.SphereGeometry(1,52,36),p=g.attributes.position,uv=g.attributes.uv;
      for(let i=0;i<p.count;i++){
        const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
        uv.setXY(i,.5+x*.5,.5+y*.5);
        const taper=petite ? .95-.21*Math.max(0,-y-.18) : 1+.12*Math.min(0,y+.4);
        p.setXYZ(i,x*taper,y,z)
      }
      g.computeVertexNormals();return g
    });
    const face=mesh(head,shape,portrait(name,false),0,0,0,.428,.388,.391);
    face.name=name+'/Face';
    let blink;
    return closed=>{
      if(closed&&!blink)blink=mats.get(portrait(name,true));
      face.material=closed?blink:mats.get('face:'+name+'false')
    }
  }
  function textile(color,kind,trim){
    return pattern(['textile',color,kind,trim].join(),768,256,c=>{
      const base=hex(color),edge=trim||'#f2c272',hem=kind==='skirt'||kind==='petticoat';
      c.fillStyle=base;c.fillRect(0,0,768,256);
      c.fillStyle=edge;c.strokeStyle=edge;
      c.fillRect(0,239,768,7);c.fillRect(0,227,768,2.6);
      if(!hem)for(const x of [5,756,14,751])c.fillRect(x,0,x===5||x===756?7:3,256);
      function spark(x,y,r){
        c.beginPath();
        for(let i=0;i<8;i++){let a=i*PI/4,t=i%2?r*.29:r;c.lineTo(x+Math.cos(a)*t,y+Math.sin(a)*t*1.2)}
        c.fill()
      }
      if(kind==='tide'||kind==='post'){
        const sea=kind==='tide',fade=c.createLinearGradient(0,65,0,227);
        fade.addColorStop(0,base);fade.addColorStop(1,sea?'#418eaa':'#08594e');
        c.fillStyle=fade;c.fillRect(17,0,734,226);
        c.fillStyle=edge;c.lineWidth=3;
        for(let x=32;x<746;x+=64){
          c.beginPath();c.arc(x+27,171,32,.12,PI-.12);c.stroke();
          spark(x+27,172,sea?12:8);
          if(sea){spark(x+19,111+x%39,4);spark(x,71+x%47,6)}
          else for(const d of [-1,1]){
            c.beginPath();c.ellipse(x+27+d*14,157,5,12,-d*.71,0,TAU);c.fill()
          }
        }
      }else if(kind==='night'){
        for(let i=0;i<48;i++)spark(28+(i*157)%710,24+(i*53)%174,4+(i*17)%8);
        for(const x of [58,674]){
          c.beginPath();c.arc(x,170,23,0,TAU);c.fill();
          c.fillStyle=base;c.beginPath();c.arc(x+10,159,22,0,TAU);c.fill();c.fillStyle=edge
        }
      }else if(kind==='garden'){
        for(let x=15;x<768;x+=49){
          c.fillStyle='#fff4c4';
          for(let j=0;j<6;j++){c.beginPath();c.arc(x+8*Math.cos(j*PI/3),204+8*Math.sin(j*PI/3),5.5,0,TAU);c.fill()}
          c.fillStyle='#ffc055';c.beginPath();c.arc(x,204,6,0,TAU);c.fill()
        }
      }else if(!hem){
        for(let x=34;x<760;x+=75){
          c.save();c.translate(x,209);c.rotate(-.58);c.lineWidth=2.5;
          c.beginPath();c.moveTo(0,0);c.lineTo(35,0);c.stroke();
          for(const d of [-1,1])for(let j=0;j<2;j++){
            c.beginPath();c.ellipse(8+14*j,6*d,9,3.5,d*.65,0,TAU);c.fill()
          }
          c.restore();spark(x+50,205,7)
        }
      }
      if(kind==='petticoat'||kind==='skirt'){
        for(let i=0;i<768;i+=32){c.fillStyle='#562f202c';c.fillRect(i,0,3,256)}
      }
    })
  }
  // A fluted, open-front mantle. Radius, split angle and folds grow toward
  // the hem, with continuous embroidery around the back as the wearer turns.
  function garment(parent,color,kind,y,length,waist,radius,split,folds,trim){
    const shape=memo(['folds',length,waist,radius,split,folds].join(),()=>{
      const v=[],uv=[],idx=[],cols=80,rows=13;
      for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
        const t=j/rows,u=i/cols,slit=split*(.19+.81*t),a=slit+u*(TAU-2*slit);
        const r=waist+(radius-waist)*Math.pow(t,1.35)+(folds>0?.024:.011)*t*Math.cos(a*Math.abs(folds));
        const z=r*Math.cos(a)*.75-.095*split*t;
        v.push(r*Math.sin(a),-length*t+.018*t*Math.sin(7*a)+.045*split*t*Math.cos(a),z);
        uv.push(u,1-t);
        if(i<cols&&j<rows){const n=j*(cols+1)+i;idx.push(n,n+cols+1,n+1,n+1,n+cols+1,n+cols+2)}
      }
      const g=surface(v,idx);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));return g
    });
    return mesh(parent,shape,textile(color,kind,trim),0,y,0)
  }
  function curl(h,name){
    const hair=designs[name][0],warm=0xb46438;
    ball(h,hair,0,.075,-.118,.494,.449,.405);
    ball(h,hair,0,-.145,-.205,.469,.309,.241);
    for(let j=-3;j<=3;j++){
      const x=j*.107;
      ball(h,hair,x,-.286-.031*(j%2),-.276,.148,.18,.138)
    }
    ball(h,hair,0,.238,-.002,.456,.293,.374);
    for(let d of [-1,1]){
      for(let k=0;k<4;k++){
        const z=.173-.148*k,x=.392+.037*Math.sin(1.2*k),drop=.303+.04*Math.sin(k*1.8);
        const path=[[d*.23,.344,z-.038,.118],[d*x,.153,z,.112],[d*(x-.014),-.031,z+.033,.089],
          [d*(x+.077),-.163,z,.095],[d*(x+.022),-drop*.78,z+.044,.094],[d*(x+.053),-drop-.032,z-.031,.064],[d*(x-.017),-drop-.078,z+.021,.032],[d*(x-.04),-drop-.018,z+.051,.002]];
        sweep(h,hair,path,23,10);
        if(k===0||k===3)sweep(h,warm,path.map(([a,b,c,r])=>[a+d*r*.49,b,c+r*(k===0?.841:-.84),r*.112]),21,6)
      }
      const wavy=[[.316*d,.043,.183,.055],[.443*d,-.106,.217,.065],[.369*d,-.247,.215,.049],[.395*d,-.348,.207,.036],[.333*d,-.39,.187,.013],[.312*d,-.36,.214,.002]];
      sweep(h,hair,wavy,19);sweep(h,warm,wavy.map(([x,y,z,r])=>[x,y,z+r*.95,r*.129]),19,5);
      sweep(h,hair,[[.444*d,.178,.007,.021],[.558*d,-.036,.027,.022],[.534*d,-.193,.081,.035],[.611*d,-.284,.051,.017],[.574*d,-.368,.082,.001]]);
      sweep(h,hair,[[d*.122,.416,.181,.085],[d*.29,.286,.273,.107],[d*.369,.119,.268,.076],[d*.421,.029,.27,.045],[d*.462,.095,.223,.002]]);
      sweep(h,hair,[[d*.286,.199,.265,.046],[d*.389,.01,.248,.048],[d*.37,-.111,.206,.036],[d*.429,-.203,.251,.001]]);
    }
    for(let j=-2;j<=2;j++){
      const sign=j<0?-1:1,x=j*.104,tip=.075+.032*Math.abs(j);
      const lock=[[x*.48,.408,.185,.086],[x*.82,.324,.295-.011*j*j,.092],[x,.202,.358-.014*j*j,.073],[x+.051*sign,tip+.031,.375-.019*j*j,.041],[x+.102*sign,tip,.366-.022*j*j,.001]];
      sweep(h,hair,lock,16,10);
      sweep(h,warm,lock.map(([a,b,c,r])=>[a-sign*.014,b,c+r*.955,r*.095]),15,5)
    }
  }
  function bell(p,x,y,z,size,c=gold){
    const g=group(p,x,y,z);g.scale.setScalar(size);
    ball(g,c,0,0,0,.073,.076,.073);ball(g,c,0,-.047,0,.087,.022,.083);
    ball(g,brass,0,-.072,0,.024);ball(g,pearl,-.023,.027,.058,.018);
    return g
  }
  function moon(g,x,y,z,size){
    const p=group(g,x,y,z);p.scale.setScalar(size);
    sweep(p,gold,[[.015,.084,0,.002],[-.057,.052,0,.02],[-.069,-.023,0,.032],[-.022,-.066,0,.028],[.056,-.057,0,.013],[.089,-.016,0,.001]],17)
  }
  function eyewear(h,type,raised=false,hatType=0){
    const goggles=type===1,monocle=type===2;
    const brimmed=raised&&hatType>=2;
    const y=brimmed?.465:raised?.32:-.031,frame=monocle||goggles?gold:ink;
    for(const d of [-1,1]){
      if(monocle&&d===-1)continue;
      const g=group(h,d*.17,y,brimmed?.455:raised?.426:.376);g.rotation.y=d*.25;
      if(brimmed)g.scale.set(.985,.78,1);
      if(raised)g.rotation.x=brimmed?-.409:-.28;
      if(goggles){
        ring(g,boot,0,0,0,.128,.034);
        if(raised){
          ball(g,0x624c48,0,0,.014,.114,.114,.025);
          ball(g,0xffdeb0,-.021,.024,.037,.08,.019,.008).rotation.z=.68;
          ball(g,pearl,-.052,.045,.04,.024)
        }
      }
      ring(g,frame,0,0,.024,.124,goggles?.019:.01);
      if(!monocle)cord(g,goggles?boot:frame,[[d*.12,.01,0],[d*.223,.025,-.078],[d*.293,.012,-.235]],goggles?.029:.012)
    }
    if(!monocle)cord(h,goggles?leather:ink,[[-.048,y+.014,raised?.471:.402],[0,y+.029,raised?.482:.416],[.048,y+.014,raised?.471:.402]],goggles?.024:.01);
    else cord(h,gold,[[.292,y-.005,.352],[.337,y-.21,.318],[.373,y-.277,.253],[.411,y-.124,.169]],.009)
  }
  function brim(h,n,color){
    const width=n===3?.643:.721;
    const shape=memo(['brim',n].join(),()=>{
      const v=[],uv=[],idx=[],cols=64,rows=12;
      for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
        const u=i/cols,t=j/rows,a=TAU*u,r=width*(.41+.59*t);
        v.push(r*Math.sin(a),.066*Math.cos(a)+t*t*(.042*Math.cos(a*3)-.061),r*.86*Math.cos(a));
        uv.push(u,1-t);
        if(j<rows&&i<cols){const p=j*(cols+1)+i;idx.push(p,p+cols+1,p+1,p+1,p+cols+1,p+cols+2)}
      }
      const result=surface(v,idx);result.setAttribute('uv',new T.Float32BufferAttribute(uv,2));return result
    });
    mesh(h,shape,textile(color,n===4?'night':n===3?'skirt':'leaves',n===3?'#b37536':'#edc375'),0,0,0)
  }
  function hat(h,n,bells,raised=false){
    if(n===1){
      ball(h,boot,0,.267,-.027,.509,.317,.458);
      ball(h,leather,0,.307,-.033,.489,.298,.44);
      for(const d of [-1,1]){
        ball(h,boot,.442*d,.158,.083,.098,.209,.193);
        cord(h,cream,[[0,.413,.395],[.246*d,.346,.356],[.375*d,.209,.294],[.453*d,.069,.206]],.031);
        for(let j=0;j<3;j++)ball(h,pearl,d*(.507+j*.036),.256+j*.058,.13,.043,.138,.036).rotation.z=-d*.82
      }
    }
    if(n===3){
      const g=group(h,0,.342,-.009);g.rotation.z=raised?.092:-.09;
      brim(g,3,0xf6bf64);
      ball(g,0xdda14d,0,.057,-.028,.458,.201,.402);
      ball(g,0xfad177,0,.083,-.025,.453,.189,.399);
      ball(g,0x5b5d2f,0,.091,0,.467,.084,.424);
      ball(g,0xeabe67,0,.145,-.035,.419,.132,.377);
      for(let j=0;j<3;j++)ring(g,0xbb813e,0,.145+j*.021,-.034,.409-.021*j,.006).rotation.x=PI/2;
      const s=raised?-1:1;
      for(let k=0;k<2;k++){
        ball(g,0x606230,s*(.449+k*.073),.107-.051*k,.232,.133,.056,.051).rotation.z=s*(.5-1.02*k);
        sweep(g,0x626133,[[s*.419,.087,.221,.061],[s*(.571+.052*k),-.056,.135,.047],[s*(.595+.089*k),-.25+k*.073,.054,.026]])
      }
      daisy(g,.374*s,.103,.319,1.6);daisy(g,.277*s,.066,.392,.81)
    }
    if(n===2||n===4){
      const g=group(h,0,.335,0),c=fabric[n];g.rotation.z=-.155;
      brim(g,n,c);
      sweep(g,c,[[0,.008,0,.471],[-.011,.128,-.017,.384],[.104,.249,-.038,.228],[.321,.301,-.041,.122],[.512,.254,.013,.064],[.626,.16,.101,.003]],28,24);
      ball(g,n===2?0x29423b:0x694969,0,.103,-.021,.446,.056,.415);
      if(n===2){
        for(let j=0;j<2;j++){
          const x=.621+j*.129,y=.088-j*.091;
          cord(g,gold,[[.626,.16,.101],[x,y,.162]],.01);
          bell(g,x,y-.04,.163,1.07,bells&(1<<j)?gold:0xd8912c)
        }
        for(let j=0;j<5;j++)ball(g,cream,.021+j*.063,.13+.022*(j%2),.441-j*.013,.018,.052,.011).rotation.z=j%2?.64:-.66
      }else{
        cord(g,gold,[[.626,.16,.101],[.684,.021,.163]],.01);moon(g,.709,-.055,.16,1.09);
        moon(g,.119,.237,.306,1.12);
        for(let j=0;j<6;j++)star(g,-.275+j*.09,.147+.069*(j%2),.405-.012*(j-3)**2,.024+.012*(j%2))
      }
    }
  }
  function hairdo(h,name,hair){
    const long=name==='斯内普'||name==='淼大爷',bob=name==='白白';
    if(bob){
      // A rounded bob with swept bangs and tapered ends framing the cheeks.
      ball(h,hair,0,.067,-.105,.505,.477,.425);
      ball(h,hair,0,-.144,-.206,.46,.318,.24);
      for(const d of [-1,1]){
        for(let k=0;k<4;k++){
          const z=.123-.12*k;
          sweep(h,hair,[[d*.18,.375,z,.118],[d*.377,.234,z,.147],[d*.434,-.036,z,.118],[d*.438,-.24,z,.112],[d*.364,-.394,z+.036,.071],[d*.262,-.426,z+.042,.003]],20,10)
        }
        sweep(h,hair,[[d*.18,.375,.206,.108],[d*.346,.194,.249,.095],[d*.366,-.014,.234,.049],[d*.34,-.159,.229,.02],[d*.294,-.211,.217,.002]],20)
      }
      for(let j=-2;j<=2;j++){
        const x=j*.115,side=j<0?-1:1,z=.374-.017*j*j;
        const lock=[[x*.46-.056,.439,.173,.079],[x*.79-.032,.326,z-.074,.105],[x,.202,z,.083],[x+side*.061,.116+.025*Math.abs(j),z+.012,.044],[x+side*.117,.077+.021*Math.abs(j),z-.018,.002]];
        sweep(h,hair,lock,20,10);
        sweep(h,0xffedc7,lock.map(([a,b,c,r])=>[a,b,c+r*.97,r*.102]),18,5)
      }
      return
    }
    ball(h,hair,0,.09,-.086,.531,.489,.455);
    for(const d of [-1,1]){
      ball(h,hair,d*.42,.053,-.019,.142,.337,.322);
      if(long){
        for(let i=0;i<3;i++){
          const x=d*(.425-.014*i),y=-.035-i*.123;
          ball(h,hair,x,y,-.12+i*.01,.143,.215,.258);
        }
        if(long)for(const s of [-1,0,1])
          ball(h,hair,d*(.282+s*.11),-.359,-.202,.15,.398,.144).rotation.z=-d*.072
      }
      if(long){
        sweep(h,hair,[[d*.014,.468,.19,.088],[d*.294,.357,.305,.132],[d*.423,.092,.261,.087],[d*.465,-.357,.19,.057],[d*.394,-.571,.147,.004]]);
      }
    }
    if(long){
      for(const d of [-1,1]){
        sweep(h,hair,[[d*.067,.482,.127,.07],[d*.248,.359,.301,.097],[d*.357,.176,.262,.061],[d*.342,-.046,.242,.047],[d*.397,-.197,.269,.029],[d*.333,-.294,.227,.002]]);
        sweep(h,hair,[[d*.469,.13,.015,.081],[d*.523,-.099,.124,.074],[d*.48,-.289,.158,.05],[d*.53,-.368,.135,.019],[d*.559,-.336,.086,.001]])
      }
      return
    }
    for(let j=-3;j<=3;j++){
      const x=j*.126,z=.401-x*x*.91,k=(j+3)%3;
      sweep(h,hair,[[x*.79,.394,z-.121,.126],[x,.28,z,.103],[x+.051,.162-(k*.04),z+.031,.056],[x+.098,.121-(k*.047),z+.029,.001]]);
    }
    for(let j=-2;j<=2;j++)sweep(h,hair,[[j*.15,.34,0,.139],[j*.18,.47,.078,.094],[j*.22+.08,.553+.052*(j%2),.155,.001]])
  }
  function accessory(g,k){
    if(k===1){
      block(g,boot,0,.01,0,.154,.344,.156,.058);
      block(g,leather,0,.01,.017,.15,.246,.141,.034);
      const fold=letter(g,0,0,.099,.37);fold.rotation.z=-1.4;
      for(let d of [-1,1]){
        ball(g,gold,0,d*.13,0,.083,.028,.084);
        for(let j=0;j<3;j++)ball(g,pearl,d*(.085+j*.025),.054+j*.037,.022,.03,.081,.026).rotation.z=-d*.97
      }
    }
    if(k===2||k===3){
      for(const d of [-1,1]){
        ball(g,boot,0,d*.143,0,.121,.028,.109);
        ball(g,gold,0,d*.124,0,.113,.017,.105);
        block(g,brass,d*.088,0,0,.014,.268,.02,.006);
        if(k===2)sweep(g,0xf3b552,[[0,d*.121,0,.081],[0,d*.074,0,.063],[0,0,0,.008]],8,14)
      }
      if(k===2){
        for(let d of [-1,1])ball(g,pearl,-.034,d*.082,.052,.009,.027,.011).rotation.z=-d*.46
      }
      if(k===3){ball(g,0xffda62,0,0,0,.081,.124,.081);ring(g,brass,0,.191,0,.056,.012);star(g,0,.013,.083,.053,pearl)}
    }
    if(k===4){
      ring(g,brass,0,0,0,.142,.017);ring(g,gold,0,0,0,.121,.018);ball(g,cream,0,0,0,.117,.117,.02);
      for(let j=0;j<12;j++){
        const a=j*PI/6;
        block(g,boot,-.093*Math.sin(a),.093*Math.cos(a),.017,.009,j%3?.017:.03,.008,.003).rotation.z=a
      }
      cord(g,gold,[[-.119,.049,0],[-.166,-.104,.018],[-.13,-.233,.011]],.007);star(g,-.13,-.252,.012,.048);
      cord(g,brass,[[-.054,.044,.023],[0,0,.024],[.036,.086,.024]],.012);ring(g,gold,0,.156,0,.032,.01)
    }
  }
  function prop(g,name,alt){
    if(name==='咕噜'){
      if(!alt)letter(g,0,0,0,1).rotation.z=.28;
      else{const a=pin(g,1);a.position.set(0,.026,0);a.scale.setScalar(2.34)}
    }else if(name==='木子'){
      if(!alt){
        g.rotation.z=.314;block(g,leather,0,.051,0,.044,.742,.042);
        sweep(g,0xb06b32,[[0,-.172,0,.036],[0,-.287,0,.084],[.037,-.39,0,.109]]);
        ball(g,gold,0,-.229,0,.08,.026,.08)
      }else{
        for(let d of [-1,1])ring(g,gold,d*.096,.11,0,.064,.016);
        ball(g,gold,0,.113,0,.113,.131,.106);block(g,brass,0,-.014,0,.05,.146,.05);
        block(g,gold,0,-.083,0,.2,.037,.124);star(g,0,.112,.109,.046,pearl)
      }
    }else if(name==='小谷子'){
      if(alt){
        sweep(g,0xa14d2c,[[0,-.114,0,.088],[0,.021,0,.121],[0,.056,0,.127]],7,18);
        ball(g,leather,0,.073,0,.143,.033,.146);
        leafPin(g,0,.163,0,silver).scale.setScalar(1.44);leafPin(g,0,.018,.123,gold);
        return
      }
      block(g,leather,0,.014,0,.254,.222,.073);
      block(g,cream,0,.016,.04,.229,.2,.025,.008);
      daisy(g,0,.028,.063,1.08)
    }else if(name==='白白'){
      if(alt)for(let d of [-1,1]){bell(g,d*.094,-.039,0,1.05);ring(g,gold,d*.079,.063,0,.027,.009)}
      else accessory(g,2)
    }else if(name==='淼大爷'){
      if(alt)accessory(g,4);
      else{ball(g,0x355780,0,0,0,.128);ring(g,gold,0,0,0,.149,.014).rotation.y=.65;star(g,0,.018,.127,.062)}
    }else if(alt){
      for(let d of [-1,1]){
        const page=group(g,d*.09,-.053,.024);page.rotation.z=d*.31;
        block(page,ink,0,0,0,.199,.057,.193);
        block(page,cream,0,.031,0,.194,.044,.187)
      }
      ball(g,silver,0,.077,0,.112,.064,.05);ball(g,silver,-.078,.161,0,.049,.084,.043);
      for(let d of [-1,1]){ball(g,silver,d*.066,.008,0,.022,.069,.024);ball(g,silver,-.083+d*.044,.222,0,.021,.052,.016).rotation.z=-d*.62}
    }else{
      ball(g,0x4ccd8d,0,0,0,.106);block(g,0x80e5c2,0,.096,0,.072,.117,.07);
      block(g,leather,0,.167,0,.088,.044,.084)
    }
  }
  function boots(leg,white,extra){
    ball(leg,white?pearl:skin,0,-.127-extra/2,0,.069,.184+extra/2,.074);
    if(extra)leg=group(leg,0,-extra,0);
    ball(leg,boot,0,-.357,.032,.098,.069,.132);
    ball(leg,ink,0,-.395,.027,.105,.028,.142);
    ball(leg,leather,0,-.307,0,.089,.102,.094);
    ball(leg,boot,0,-.223,0,.105,.05,.105);
    block(leg,gold,0,-.253,.096,.062,.05,.014,.005);
    block(leg,boot,0,-.253,.105,.04,.028,.007,.003);
    for(const s of [-1,1])block(leg,cream,0,-.314,.115,.094,.011,.011,.005).rotation.z=s*.61
  }
  function costume(body,name,alt,coat,cloth,shorts=false){
    const hero=name==='绵绵',garden=hero&&coat===3;
    const formal=name==='淼大爷'||name==='斯内普',wing=hero&&coat===1||name==='木子',post=name==='咕噜';
    const long=formal||hero&&(coat===4||coat===2)||!hero&&alt;
    const pants=shorts||wing||post,front=name==='白白'?(alt?0xe6c9ed:0xa4dedd):hero&&coat===2?0x453034:0xf4ce99;
    const edge=name==='白白'||hero&&coat===2?'#e7e0c7':'#f8cf80';
    const print=name==='白白'?'tide':hero&&coat===0?'post':hero&&coat===4||name==='淼大爷'?'night':'foliage';
    const outer=alt&&(post||wing)?scarlet:cloth;
    ball(body,garden?0xffdb9c:formal?cloth:cream,0,.717,0,.218,.257,.171);
    if(!pants){
      garment(body,formal?cloth:front,formal?print:'petticoat',.688,formal?.609:.367,.169,formal?.419:.391,0,20,edge);
      if(!formal)garment(body,garden?cloth:hero&&coat===4?0x654339:front,garden?'garden':'skirt',.694,.324,.182,.406,0,16,edge)
    }else for(let d of [-1,1])ball(body,0x654236,d*.115,.459,0,.136,.127,.155);
    if(!garden){
      garment(body,outer,print,.902,long?.675:.576,.241,long?.625:.528,formal?.54:wing||post?.96:.609,10,edge);
      if(!wing&&!post||alt){
        garment(body,outer,print,.936,.224,.234,.458,.21,8,edge);
        ball(body,outer,0,.905,-.079,.333,.096,.218)
      }
      if(wing||post||alt&&!formal)for(const d of [-1,1]){
        const flap=group(body,d*.168,.649,.152);flap.rotation.z=d*.124;
        block(flap,cloth,0,0,0,.137,.476,.077,.018);
        block(flap,gold,-d*.051,0,.044,.011,.447,.009,.003);
        if(d===1&&wing)letter(flap,0,-.159,.065,.383)
      }
    }else{
      ball(body,cream,0,.925,0,.226,.068,.161);
      block(body,cloth,0,.758,.126,.274,.269,.1,.029);
      for(const d of [-1,1]){
        block(body,cloth,d*.114,.864,.171,.053,.162,.049);
        ball(body,gold,d*.114,.801,.199,.019);
        block(body,0xa5934d,d*.156,.529,.205,.141,.119,.048,.023).rotation.y=d*.45;
        daisy(body,d*.173,.594,.221,.585)
      }
      ball(body,0xb09245,0,.677,0,.237,.039,.202);
      for(const d of [-1,1])ball(body,0xb69b49,.127+d*.067,.666,.22,.078,.034,.024).rotation.z=d*.41;
      ball(body,brass,.127,.671,.237,.029)
    }
    if(wing||post||name==='白白'&&!alt){
      const stripe=wing||post?scarlet:0x247d91;
      ball(body,stripe,0,.933,.057,.295,.087,.215);
      const tail=group(body,-.17,.936,-.085);tail.rotation.z=.21;
      sweep(tail,stripe,[[0,0,0,.062],[-.235,-.13,-.186,.08],[-.438,-.067,-.275,.076],[-.606,-.152,-.265,.035]]).scale.z=.65;
      for(let k=0;k<3;k++)ball(tail,gold,-.355-k*.051,-.081-k*.002,-.155,.014,.079,.043).rotation.z=.19;
      for(const d of [-1,1])ball(body,post||wing?gold:name==='白白'?silver:ink,d*.151,.944,.236,.021,.063,.029).rotation.z=.38*d
    }
    if(wing||post||hero&&coat===4||formal){
      ball(body,boot,0,.593,.024,.246,.052,.212);
      block(body,gold,0,.59,.244,.088,.088,.018,.007);block(body,boot,0,.59,.257,.057,.05,.013,.006)
    }
    if(formal){
      for(const d of [-1,1]){
        const lapel=group(body,d*.128,.78,.174);
        lapel.rotation.z=-d*.37;
        block(lapel,name==='淼大爷'?0x324276:0x2f2838,0,0,0,.113,.362,.046);
        block(lapel,gold,-d*.046,0,.024,.014,.35,.012,.005)
      }
      cord(body,gold,[[-.17,.854,.261],[-.031,.753,.28],[.121,.847,.26]],.008)
    }
    if(hero)bell(body,0,.869,.327,.71);
    else if(!post){
      ball(body,gold,.113,.859,.243,.056,.055,.02);
      ball(body,name==='斯内普'?0x6f3c94:0x205477,.113,.859,.258,.034,.034,.016);
    }
    if(hero&&coat===4){
      for(const d of [-1,1])ball(body,0x73477d,d*.064,.826,.276,.045,.085,.023).rotation.z=-d*.51
    }
  }
  function letterBag(body,seal){
    cord(body,boot,[[-.211,.891,.081],[-.104,.824,.225],[.126,.631,.269],[.316,.499,.167],[.336,.557,-.148],[.058,.735,-.286],[-.176,.872,-.145]],.026);
    const bag=group(body,.28,.464,.224);bag.rotation.set(-.11,.29,.124);
    block(bag,boot,0,0,0,.294,.228,.132,.042);
    block(bag,leather,0,.033,.048,.292,.144,.085,.036);
    for(const d of [-1,1]){
      block(bag,brass,.104*d,-.044,.092,.031,.121,.021,.009);
      block(bag,gold,.104*d,-.038,.105,.042,.033,.013,.006)
    }
    letter(bag,0,.033,.093,.496,seal)
  }
  function ribbon(parent,x,y,z,size,color,center){
    const bow=group(parent,x,y,z);bow.scale.setScalar(size);
    for(const d of [-1,1]){
      ball(bow,color,d*.086,.014,0,.095,.061,.032).rotation.z=d*.32;
      ball(bow,center,d*.074,.011,.028,.043,.006,.006).rotation.z=d*.32;
      sweep(bow,color,[[.024*d,0,0,.031],[.059*d,-.076,.01,.035],[.11*d,-.126,.037,.022]],9,6).scale.z=.6
    }
    ball(bow,center,0,0,.038,.045,.046,.022);
    ball(bow,pearl,-.012,.011,.058,.011)
  }
  function cropHair(h){
    const chestnut=0x562c22;
    ball(h,chestnut,0,.119,-.11,.49,.423,.422);
    for(const d of [-1,1]){
      ball(h,chestnut,d*.392,.13,0,.092,.214,.235);
      sweep(h,chestnut,[[d*.333,.27,.14,.118],[d*.385,.127,.183,.085],[d*.403,-.038,.166,.012]]);
      sweep(h,0x74361d,[[d*.31,.362,.028,.106],[d*.45,.243,.01,.065],[d*.556,.268,-.033,.002]])
    }
    for(let i=-3;i<=3;i++){
      const x=i*.106,z=.381-i*i*.013;
      const path=[[x*.58-.048,.44,.083,.098],[x-.057,.358,z-.09,.116],[x,.253,z,.091],[x+.076,.155+.038*Math.cos(i*1.8),z+.015,.042],[x+.12,.118+.043*Math.cos(i*1.8),z,.001]];
      sweep(h,i%2?0x743b23:0x673221,path,16,10);
      sweep(h,0xa25931,path.map(([a,b,c,r])=>[a,b,c+r*.968,r*.087]),13,6)
    }
    sweep(h,chestnut,[[-.088,.42,0,.054],[-.014,.569,-.045,.046],[.14,.61,-.085,.002]]);
    sweep(h,0x814225,[[0,.446,0,.072],[.088,.534,.04,.05],[.205,.537,.052,.001]])
  }
  function gardener(body,alt){
    const denim=alt?0x236550:0x284c65;
    ball(body,alt?cream:0xf8bd5e,0,.817,0,.29,.113,.156);
    ball(body,alt?cream:0xf8bd5e,0,.73,0,.244,.257,.184);
    ball(body,denim,0,.525,0,.247,.126,.187);
    block(body,denim,0,.668,.14,.328,.23,.111,.042);
    for(const d of [-1,1]){
      const pts=[[d*.115,.73,.195],[d*.159,.887,.134],[d*.154,.95,.006],[d*.148,.852,-.13],[d*.128,.587,-.153]];
      sweep(body,denim,pts.map(p=>[...p,.032]));
      if(d===1)cord(body,cream,[[.124,.582,.204],[0,.561,.204],[-.124,.582,.204]],.004);
      ball(body,brass,d*.119,.749,.217,.029,.029,.014);
      ball(body,gold,d*.119,.749,.23,.02,.02,.01);
      ball(body,cream,d*.077,.892,.145,.099,.049,.043).rotation.z=d*.44
    }
    block(body,alt?0x328366:0x386686,0,.647,.207,.18,.109,.031,.013);
    leafPin(body,0,.652,.231,alt?silver:0x9ddd79).scale.setScalar(.62);
    ribbon(body,0,.865,.197,.58,alt?0xda772d:0x387557,gold)
  }
  function doll(root,name,look){
    const hero=name==='绵绵',alt=!hero&&look[0],elder=name==='淼大爷';
    const [hair,,daily,festive]=designs[name],[top,face,coat,hand,badge,bells]=look;
    const style=hero?look[6]||0:0;
    const cloth=hero?(coat?fabric[coat]:[fabric[0],0x2775ad,0xbd4667,0x644491][style]):alt?festive:daily;
    const body=group(root),head=group(body,0,1.352,.026),legs=[],arms=[];
    // Raise the hips by the added stocking length so the soles stay on the ground.
    const extraLeg=hero ? .2 : 0;
    if(hero){
      body.scale.set(.92,1.14,.95);
      head.position.y=1.236;
      head.scale.set(.72/body.scale.x,.78/body.scale.y,.78/body.scale.z)
    }else if(name==='白白'){
      head.position.y=1.332;
      head.scale.set(.76,.81,.81)
    }
    const garden=hero&&coat===3;
    const mailing=hero&&(hand===0||hand===5),tube=hero&&hand===1;
    ball(body,skin,0,.954,0,.128,.135,.13);
    for(const d of [-1,1]){
      const leg=group(body,d*.137,.431,0);leg.name='Leg'+d;legs.push(leg);boots(leg,hero&&coat===0||name==='咕噜',extraLeg);
      if(name==='小谷子'){
        const denim=alt?0x236550:0x284c65;
        ball(leg,denim,0,-.004,0,.133,.174,.156);
        ball(leg,alt?0x388166:0x386686,0,-.132,0,.12,.038,.139);
        ball(leg,cream,0,-.195,0,.074,.075,.078)
      }
      const arm=group(body,d*.227,.834,mailing||tube?.123:.053);arms.push(arm);
      const cuff=group(arm,d*.106,-.17,.093);
      const sleeve=name==='小谷子'?(alt?cream:0xf8bd5e):garden?0xefbe65:hero&&coat===0?cream:cloth;
      ball(arm,sleeve,d*.058,-.084,.046,.111,.177,.122).rotation.z=-d*.44;
      ball(cuff,sleeve,0,0,0,.118,.092,.11);
      ball(cuff,garden?cream:gold,0,-.041,.034,.106,.04,.101);
      ball(cuff,sleeve,0,-.066,.037,.099,.042,.098);
      ball(cuff,skin,d*.017,-.119,.066,.073,.074,.073);
      ball(cuff,skin,-d*.045,-.101,.096,.031,.046,.036)
    }
    if(name==='小谷子')gardener(body,alt);
    else costume(body,name,alt,coat,cloth,!coat&&(style===1||style===3));
    if(hero){
      ribbon(body,0,.858,.286,.82,coat===4?0xb274af:0xcb4350,gold);
      for(const leg of legs){
        ball(leg,cream,0,-.226,0,.076,.024,.078);
        ribbon(leg,0,-.256,.077,.32,cloth,gold)
      }
    }
    if(name==='白白'){
      ribbon(body,0,.851,.276,.88,alt?0xe594bd:0x2da89f,pearl);
      moon(body,0,.752,.287,.54);
      for(let j=-4;j<=4;j++){
        const x=j*.047;
        ball(body,pearl,x,.768+.099*(j/4)**2,.266-.64*x*x,.014)
      }
    }
    if(hero){
      const brooch=pin(body,badge);brooch.position.set(-.167,.806,.285);
      if(!hand||hand===5){
        letterBag(body,hand===5);
        const mail=letter(body,0,.618,.369,1.3,true);mail.rotation.z=.106;
      }else{
        const held=group(tube?body:arms[0],-.204,-.25,.252);
        if(hand===1){held.position.set(-.031,.705,.35);held.rotation.z=1.18;held.scale.setScalar(1.49)}
        if(hand===2){held.position.set(-.16,-.117,.247);held.rotation.z=.15;held.scale.setScalar(1.2)}
        if(hand===3){held.position.set(.082,-.482,.205);held.rotation.z=.937;held.scale.setScalar(1.19)}
        if(hand===4){held.position.set(-.168,-.121,.242);held.scale.setScalar(1.12)}
        accessory(held,hand)
      }
    }else{
      if(name==='咕噜'){
        if(alt){
          const sash=group(body,0,.695,.247);sash.rotation.z=.692;
          for(let j=0;j<10;j++)for(let k=0;k<2;k++)block(sash,(j+k)%2?scarlet:cream,(k-.5)*.067,.253-.065*j,0,.068,.067,.034,.004)
        }else{letterBag(body,false);pin(body,1).position.set(-.146,.797,.256)}
      }
      prop(group(arms[0],-.166,-.196,.338),name,alt)
    }
    const blink=faceMesh(head,name);
    for(const d of [-1,1]){
      ball(head,skin,d*.399,-.067,.074,.072,.092,.059);
      ball(head,0xe89275,d*.412,-.072,.115,.039,.058,.023)
    }
    if(style===1)cropHair(head);
    else if(style===2)hairdo(head,'白白',0xf3c884);
    else if(style===3)hairdo(head,'木子',0x252337);
    else if(hero)curl(head,name);
    else if(name==='小谷子')cropHair(head);
    else hairdo(head,name,hair);
    if(hero){
      head.name='Head';
      const raised=face===5;
      hat(head,top,bells,raised);
      if(top===0)ribbon(head,.307,.155,.319,.82,0xb83240,cream);
      const fox=group(head,.303,.133,.351);
      for(const d of [-1,1])ball(fox,0xeb722c,d*.046,.038,0,.028,.059,.024).rotation.z=d*.38;
      ball(fox,0xef7129,0,0,0,.081,.055,.036);
      for(const d of [-1,1]){
        ball(fox,cream,d*.029,-.021,.024,.044,.023,.017).rotation.z=.32*d;
        ball(fox,ink,d*.03,.005,.036,.01)
      }
      ball(fox,ink,0,-.021,.042,.009);
      if(face===1||face===2||raised)eyewear(head,raised?1:face,raised,top);
      if(face===3)daisy(head,.241,-.147,.302,.59);
      if(face===4)for(let d of [-1,1])star(head,d*.234,-.152,.299,.042)
    }else if(name==='木子'){eyewear(head,0);eyewear(head,1,true)}
    else if(name==='小谷子'&&alt){
      const cap=group(head,0,.373,0);cap.rotation.z=.081;
      ball(cap,0x2a6d55,0,.103,-.029,.488,.199,.45);
      ball(cap,0x19463c,0,.042,.294,.441,.033,.237);
      ball(cap,0x19463c,0,.302,-.029,.037);
      leafPin(cap,0,.119,.427,silver)
    }
    else if(name==='白白'){
      for(const d of [-1,1]){
        const lock=group(head,d*.43,-.135,.149);
        ribbon(lock,0,0,.086,.59,alt?0xa884bb:0x247c91,pearl);
        for(let j=0;j<3;j++)ball(lock,pearl,.021*d,-.079-.034*j,.104,.014);
        star(lock,.022*d,-.192,.104,.042)
      }
      moon(head,-.32,.166,.391,.88);
      star(head,-.249,.188,.432,.034,pearl);
      star(head,-.396,.096,.346,.025)
    }
    else if(elder){
      for(const d of [-1,1]){
        ring(head,gold,.162*d,-.056,.389,.107,.011).scale.y=.78;
        ball(head,hair,d*.118,-.195,.273,.167,.121,.116).rotation.z=d*.41
      }
      block(head,gold,0,-.055,.389,.128,.016,.023,.008);
      sweep(head,hair,[[0,-.201,.275,.183],[0,-.33,.295,.164],[.055,-.563,.245,.011]],16,14);
      ball(head,cloth,0,.425,0,.457,.195,.404);ball(head,gold,0,.362,0,.47,.042,.415);
      star(head,0,.482,.396,.069)
    }
    return (t,moving,nod=0)=>{
      const walk=moving?Math.sin(t*12):0;
      body.position.y=extraLeg*body.scale.y+.01*Math.sin(t*3)+.05*Math.abs(walk);
      head.rotation.set(-.061+.23*nod+.021*Math.sin(t*2.1),.041*Math.sin(t*1.45),.031*Math.cos(t*2.3));
      for(let j=0;j<2;j++){
        legs[j].rotation.x=(j?1:-1)*walk*.53;
        arms[j].rotation.x=(j?-1:1)*walk*(mailing||tube?.08:.32)-(mailing?.434:tube?.47:.117);
        arms[j].rotation.z=(j?1:-1)*(mailing?-.751:tube?-.492:hero?(hand===3&&!j?.937:hand===2&&!j?.15:.235):.07)
      }
      blink((t+name.length*.62)%4.4<.115)
    }
  }
  // Blender joint names are also the anchors for the existing wardrobe.
  function islandDoll(root,name,look){
    const key='gulu',alt=look[0];
    const rig=window.islandModels.clone(key),part=id=>rig.getObjectByName(id);
    root.add(rig);
    const body=part('Torso'),head=part('Head'),eyes=part('Eyes'),closed=part('Blink');
    const mixer=new T.AnimationMixer(rig);
    mixer.clipAction(window.islandModels.clips[key]).play();
    if(alt){
      part('Mail').visible=part('Coat').visible=part('Headwear').visible=false;
      costume(body,name,true,0,designs[name][3]);
      const sash=group(body,0,.695,.247);sash.rotation.z=.692;
      for(let j=0;j<10;j++)for(let k=0;k<2;k++)block(sash,(j+k)%2?scarlet:cream,(k-.5)*.067,.253-.065*j,0,.068,.067,.034,.004);
      prop(group(part('Grip-1'),0,0,.18),name,true)
    }
    return (t,moving,nod=0)=>{
      const step=moving?t*1.83%1:0;
      mixer.setTime(step);
      if(!moving){
        body.position.y=.013*Math.sin(t*3);
        head.rotation.set(-.153+.23*nod+.017*Math.sin(t*2.1),.048*Math.sin(t*1.45),.024*Math.cos(t*2.3))
      }
      closed.visible=(t+name.length*.62)%4.4<.115;
      eyes.visible=!closed.visible
    }
  }
  window.makeVillager=function(name,look=[0,0,0,0,0,0]){
    const root=new T.Group();
    if(name==='小谷子')root.userData.gender='male';
    root.userData.dress=next=>{
      if(root.userData.outfit===next.join())return;
      root.clear();root.userData.outfit=next.join();
      const make=window.islandModels&&name==='咕噜'?islandDoll:doll;
      root.userData.animate=make(root,name,next);root.userData.animate(.8,false);
      root.traverse(o=>{if(o.isMesh)o.castShadow=false})
    };
    root.userData.dress(look);return root
  }
})(THREE);
