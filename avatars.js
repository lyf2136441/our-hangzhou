import * as THREE from 'three';
const P=(x,y,z)=>new THREE.Vector3(x,y,z);
const PI=Math.PI;
function mat(hex,rough=.77){return new THREE.MeshStandardMaterial({color:hex,roughness:rough,metalness:0});}
function ball(parent,name,pos,scale,material,segments=32){const m=new THREE.Mesh(new THREE.SphereGeometry(1,segments,24),material);m.name=name;m.position.set(...pos);m.scale.set(...scale);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
function tube(parent,name,points,radius,material){const curve=new THREE.CatmullRomCurve3(points.map(p=>P(...p)));const m=new THREE.Mesh(new THREE.TubeGeometry(curve,Math.max(16,points.length*6),radius,8,false),material);m.name=name;m.castShadow=true;parent.add(m);return m;}
function ring(parent,name,points,r,material){return tube(parent,name,[...points,points[0]],r,material);}
function patch(parent,name,verts,faces,material){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(verts.flat(),3));g.setIndex(faces.flat());g.computeVertexNormals();const m=new THREE.Mesh(g,material);m.name=name;m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
function hairLock(parent,name,points,width,depth,material){
 const spline=new THREE.CatmullRomCurve3(points.map(p=>P(...p)));const verts=[],indices=[],ns=16,nr=10;
 for(let i=0;i<=ns;i++){const t=i/ns,p=spline.getPoint(t),d=spline.getTangent(t),a=new THREE.Vector3(0,0,1).cross(d).normalize(),b=d.clone().cross(a).normalize();if(a.length()<.01)a.set(1,0,0);const taper=Math.pow(Math.sin(Math.PI*(.06+.94*t)),.52)*.93+.035;for(let j=0;j<nr;j++){const q=p.clone().addScaledVector(a,Math.cos(j*2*PI/nr)*width*taper).addScaledVector(b,Math.sin(j*2*PI/nr)*depth*taper);verts.push([q.x,q.y,q.z]);}}
 for(let i=0;i<ns;i++)for(let j=0;j<nr;j++){let a=i*nr+j,b=i*nr+(j+1)%nr,c=(i+1)*nr+(j+1)%nr,d=(i+1)*nr+j;indices.push([a,b,c],[a,c,d]);}
 return patch(parent,name,verts,indices,material);
}
export function makeAvatar(type='pig'){
 const pig=type==='pig',root=new THREE.Group();root.name=pig?'Pig_Everyday_Hoodie':'Frog_Everyday_Hoodie';
 const skin=mat(pig?0xf1c2a5:0xf4cdb6,.65),skinShadow=mat(0xdca08b),hair=mat(0x231d20,.61),hairHi=mat(0x382b2d,.63),white=mat(0xfff6e7,.35),iris=mat(0x604231,.38),pupil=mat(0x241c1e,.32),lip=mat(0xb75e69,.75),blush=mat(pig?0xe69a8b:0xe69c9b,.86),hood=mat(pig?0xe9a4b5:0x92c8a0,.94),rib=mat(pig?0xcf8198:0x6eaa83,.96),inner=mat(pig?0xf8c7d3:0xc5e6c1,.94),pants=mat(pig?0x333b47:0xf2e5ce,.86),shoe=mat(pig?0xf5ede2:0xeff3e8,.72),sole=mat(pig?0xd6cfc3:0xcbd9c7,.92),rim=mat(pig?0x3e383b:0x9c8251,.36),black=mat(0x332526,.55);
 const head=new THREE.Group();head.name='Head';head.position.y=1.43;root.add(head);
 // Face and ears are smooth anatomical caricature geometry, not pasted photographs.
 ball(head,'face',[0,-.015,.072],[.171,.188,.144],skin,48);
 
 
 for(let s of [-1,1]){ball(head,'ear',[s*.162,-.035,.021],[.035,.054,.026],skin);ball(head,'ear inner',[s*.175,-.034,.037],[.017,.032,.011],skinShadow);}
 // A soft hat/hood shell with an actual open face cut-out.
 const hv=[],hf=[],n=76,m=23;
 for(let i=0;i<=m;i++)for(let j=0;j<n;j++){const a=j*2*PI/n;const opening=1.06+.07*Math.sin(a);const theta=opening+(PI-opening)*i/m;hv.push([.215*Math.sin(theta)*Math.cos(a),.237*Math.sin(theta)*Math.sin(a)+.012,.018+.213*Math.cos(theta)]);}
 for(let i=0;i<m;i++)for(let j=0;j<n;j++){let a=i*n+j,b=i*n+(j+1)%n,c=(i+1)*n+(j+1)%n,d=(i+1)*n+j;hf.push([a,b,c],[a,c,d]);}
 const hmaterial=hood.clone();hmaterial.side=THREE.DoubleSide;patch(head,'open fabric hood',hv,hf,hmaterial);
 const border=[];for(let j=0;j<n;j++)border.push(hv[j]);ring(head,'padded hood rim',border,.017,inner);
 // Defined glass-free stylized eyes with pupils, eyelashes and tiny highlights.
 for(let s of [-1,1]){
  const x=s*.066,y=.018,z=.200;ball(head,'eye white',[x,y,z],[.040,.027,.013],white,32);
  ball(head,'iris',[x+s*.001,y-.0005,z+.012],[.020,.020,.008],iris);
  ball(head,'pupil',[x+s*.001,y,z+.019],[.010,.012,.004],pupil);
  ball(head,'catchlight',[x-.007,y+.008,z+.024],[.005,.005,.0025],white,16);
  tube(head,'upper lash',[[x-.040,y+.006,z+.007],[x-.024,y+.024,z+.017],[x,y+.028,z+.020],[x+.026,y+.023,z+.016],[x+.041,y+.006,z+.006]],pig?.0031:.0039,black);
  tube(head,'brow',[[x-.034,y+.051,z-.006],[x-.015,y+.062,z+.007],[x+.012,y+.063,z+.007],[x+.032,y+.052,z-.007]],pig?.005:.0041,hair);
  ball(head,'gentle blush',[s*.108,-.048,.182],[.021,.010,.003],blush,24);
 }
 ball(head,'nose',[0,-.027,.218],[.016,.023,.017],skin);
 tube(head,'smile',[[-.035,-.082,.196],[-.022,-.089,.204],[0,-.091,.209],[.022,-.089,.204],[.035,-.082,.196]],.0038,lip);
 ball(head,'lower lip',[0,-.096,.205],[.019,.004,.004],blush,20);
 // Hair visible inside the hood. Pig: tousled short; frog: airy fringe and longer face-framing locks.
 const style=pig?[[[-.137,.091,.128],[-.10,.163,.156],[-.043,.121,.201]], [[-.10,.12,.132],[-.04,.19,.15],[.011,.080,.202]], [[-.06,.146,.13],[.022,.199,.131],[.073,.118,.178]],[[.007,.154,.122],[.083,.188,.125],[.124,.104,.151]],[[.08,.13,.124],[.13,.142,.129],[.148,.049,.118]]]:
 [[[-.143,.082,.118],[-.11,.174,.139],[-.078,.074,.199]],[[-.096,.125,.13],[-.069,.19,.133],[-.039,.068,.207]],[[-.045,.141,.131],[-.020,.196,.145],[-.008,.067,.209]],[[.005,.14,.132],[.040,.18,.145],[.030,.072,.207]],[[.052,.132,.132],[.095,.169,.14],[.073,.079,.196]],[[.100,.108,.126],[.14,.147,.129],[.132,.056,.163]]];
 for(let i=0;i<style.length;i++)hairLock(head,'styled fringe '+i,style[i],pig?.047:.034,pig?.015:.013,i%3===0?hairHi:hair);
 if(!pig){for(let s of [-1,1]){hairLock(head,'silky front lock',[[s*.147,.100,.09],[s*.171,-.004,.114],[s*.154,-.156,.125],[s*.139,-.285,.100],[s*.115,-.34,.133]],.040,.027,hair);hairLock(head,'layered side hair',[[s*.17,.069,.018],[s*.185,-.09,.027],[s*.166,-.25,.020],[s*.153,-.34,.039]],.046,.025,hairHi);}}
 // Recognizable eyewear, slightly oversized but balanced with the face.
 for(let s of [-1,1]){
  const points=[];for(let j=0;j<64;j++){let a=j*2*PI/64,k=pig?.78:.94;points.push([s*.071+.058*Math.sign(Math.cos(a))*Math.pow(Math.abs(Math.cos(a)),k),.014+.044*Math.sign(Math.sin(a))*Math.pow(Math.abs(Math.sin(a)),k),.232-.013*Math.pow(Math.abs(Math.cos(a)),2)]);}
  ring(head,'glasses rim',points,pig?.0051:.0034,rim);
  tube(head,'glasses temple',[[s*.128,.023,.218],[s*.154,.025,.191],[s*.181,.019,.092],[s*.18,.001,.05]],.0033,rim);
 }
 tube(head,'bridge',[[-.013,.028,.234],[0,.035,.237],[.013,.028,.234]],.004,rim);
 // Animal features are on the hood, not on the person's face.
 if(pig){
  for(let s of [-1,1]){let e=ball(head,'pig ear',[s*.139,.227,.008],[.060,.076,.039],hood);e.rotation.z=-s*.34;let inn=ball(head,'pig ear inside',[s*.14,.238,.036],[.035,.049,.009],inner);inn.rotation.z=-s*.34;}
  ball(head,'pig snout on hood',[0,.218,.141],[.045,.026,.021],inner);
  for(let s of [-1,1])ball(head,'pig nostril',[s*.015,.218,.161],[.006,.008,.003],rib);
 } else {
  for(let s of [-1,1]){ball(head,'frog raised eye',[s*.118,.227,.045],[.062,.067,.057],hood);ball(head,'frog white',[s*.118,.241,.092],[.031,.031,.015],white);ball(head,'frog pupil',[s*.113,.241,.105],[.015,.018,.006],black);ball(head,'frog glint',[s*.108,.248,.111],[.005,.005,.002],white,16);}
  tube(head,'frog hat smile',[[-.031,.184,.157],[0,.177,.167],[.031,.184,.157]],.0036,rib);
 }
 ball(root,'neck',[0,1.208,.0],[.078,.095,.070],skin);
 // Volumetric fleece hoodie, cuffs, kangaroo pocket and drawstrings.
 ball(root,'hoodie torso',[0,.965,0],[.205,.266,.123],hood,40);
 ball(root,'hoodie lower band',[0,.756,0],[.183,.054,.124],rib);
 ball(root,'hoodie kangaroo pocket',[0,.858,.112],[.133,.078,.025],inner);
 tube(root,'pocket seam',[[-.12,.877,.126],[-.083,.830,.139],[0,.822,.139],[.083,.830,.139],[.12,.877,.126]],.0036,rib);
 for(let s of [-1,1]){tube(root,'drawstring',[[s*.061,1.164,.103],[s*.070,1.097,.132],[s*.057,1.014,.14]],.0045,inner);ball(root,'string cap',[s*.057,1.011,.139],[.006,.011,.006],rim);}
 const arms=[];for(let s of [-1,1]){const g=new THREE.Group();g.name=s<0?'arm_L':'arm_R';g.position.set(s*.181,1.111,0);g.rotation.z=s*.30;root.add(g);ball(g,'sleeve',[0,-.128,0],[.065,.154,.067],hood);ball(g,'sleeve cuff',[0,-.265,0],[.052,.033,.052],rib);ball(g,'hand',[0,-.307,.006],[.046,.062,.036],skin);ball(g,'thumb',[s*-.032,-.295,.024],[.017,.034,.017],skin);arms.push(g)}
 if(!pig){
  const skirtM=pants.clone();skirtM.side=THREE.DoubleSide;const skirt=new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(.246,-.29),new THREE.Vector2(.232,-.21),new THREE.Vector2(.183,-.07),new THREE.Vector2(.143,0)],80),skirtM);skirt.position.y=.74;skirt.scale.z=.78;skirt.castShadow=true;root.add(skirt);
  for(let i=0;i<28;i++){let a=2*PI*i/28;tube(root,'skirt pleat',[[.149*Math.cos(a),.731,.115*Math.sin(a)],[.188*Math.cos(a),.633,.147*Math.sin(a)],[.237*Math.cos(a),.460,.185*Math.sin(a)]],.004,mat(0xe4d5bc));}
 }
 const legs=[];for(let s of [-1,1]){const g=new THREE.Group();g.name=s<0?'leg_L':'leg_R';g.position.set(s*.092,.717,0);root.add(g);const limb=new THREE.Mesh(new THREE.CapsuleGeometry(pig?.070:.054,.42,8,18),pig?pants:skin);limb.position.y=-.277;limb.castShadow=true;g.add(limb);ball(g,'sock',[0,-.58,.004],[.058,.075,.060],inner);ball(g,'shoe upper',[0,-.641,.037],[.084,.058,.112],shoe);ball(g,'rubber sole',[0,-.677,.038],[.086,.024,.114],sole);tube(g,'shoe lace',[[-.035,-.615,.065],[0,-.609,.077],[.035,-.615,.065]],.004,rib);legs.push(g)}
 // Small matching animal badge on hoodie's chest.
 const badge=new THREE.Group();badge.position.set(.112,1.039,.119);root.add(badge);
 ball(badge,'matching badge',[0,0,0],[.029,.024,.008],inner);for(let s of [-1,1])ball(badge,'badge ears',[s*.019,.023,0],[.009,.010,.005],hood);
 root.userData={head,arms,legs,type};return root;
}
export function animateAvatar(model,speed,clock){const amp=Math.min(1,speed/2);const t=clock*7;model.userData.arms.forEach((a,i)=>a.rotation.x=Math.sin(t+i*Math.PI)*.48*amp);model.userData.legs.forEach((a,i)=>a.rotation.x=-Math.sin(t+i*Math.PI)*.55*amp);model.userData.head.position.y=1.43+.011*Math.sin(t*2)*amp;}
