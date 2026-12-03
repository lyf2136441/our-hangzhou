import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const T=THREE;
const textureCache=new Map();
function mat(color,rough=.85,extra={}){return new T.MeshStandardMaterial({color,roughness:rough,...extra});}
function tex(kind){
 if(textureCache.has(kind))return textureCache.get(kind);const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');
 if(kind==='asphalt'){x.fillStyle='#61666b';x.fillRect(0,0,256,256);for(let i=0;i<10000;i++){let v=Math.floor(65+Math.random()*55);x.fillStyle='rgb('+v+','+v+','+(v+2)+')';x.fillRect(Math.random()*256,Math.random()*256,1.3,1.3);}}
 else if(kind==='water'){x.fillStyle='#679eaa';x.fillRect(0,0,256,256);for(let i=0;i<850;i++){let a=Math.random()*256,b=Math.random()*256,l=4+Math.random()*14;x.strokeStyle='rgba(235,250,248,'+(Math.random()*.09+.025)+')';x.lineWidth=.65;x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+l*.5,b+Math.random()*2-1,a+l,b);x.stroke();}}
 else if(kind==='wood'){x.fillStyle='#b39776';x.fillRect(0,0,256,256);for(let i=0;i<5;i++){x.fillStyle=['#b59d80','#bda487','#a78e70'][i%3];x.fillRect(0,i*52,256,50);x.strokeStyle='#8e765e';x.beginPath();x.moveTo(0,i*52);x.lineTo(256,i*52);x.stroke();}for(let i=0;i<350;i++){x.strokeStyle='rgba(104,75,45,.12)';let y=Math.random()*256;x.beginPath();x.moveTo(0,y);x.bezierCurveTo(80,y+3,160,y-2,256,y+1);x.stroke();}}
 else if(kind==='stone'){x.fillStyle='#c9c4b8';x.fillRect(0,0,256,256);for(let a=0;a<4;a++)for(let b=0;b<4;b++){x.fillStyle=['#cbc7bd','#bfbdb2','#d5d1c7'][(a+b)%3];x.fillRect(a*64+1,b*64+1,62,62);}}
 else if(kind==='facade'){x.fillStyle='#c4c8c5';x.fillRect(0,0,256,256);for(let a=0;a<4;a++)for(let b=0;b<4;b++){let g=x.createLinearGradient(a*64,b*64,a*64+60,b*64+56);g.addColorStop(0,'#435763');g.addColorStop(.47,'#7799a8');g.addColorStop(1,'#354a55');x.fillStyle=g;x.fillRect(a*64+9,b*64+7,46,46);x.fillStyle='#a5bac1';x.fillRect(a*64+31,b*64+7,2,46);x.fillStyle='#d4d3ca';x.fillRect(a*64,b*64+55,64,5);}}
 else {x.fillStyle='#e5dfd1';x.fillRect(0,0,256,256);}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=6;textureCache.set(kind,t);return t;
}
function textureMat(kind,repeat=1,color=0xffffff){const t=tex(kind).clone();t.repeat.set(repeat,repeat);return mat(color,.83,{map:t});}
function box(g,x,y,z,w,h,d,m,shadow=true){const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=shadow;o.receiveShadow=true;g.add(o);return o;}
function plane(g,x,y,z,w,d,m){const o=new T.Mesh(new T.PlaneGeometry(w,d),m);o.rotation.x=-Math.PI/2;o.position.set(x,y,z);o.receiveShadow=true;g.add(o);return o;}
function cyl(g,x,y,z,r1,r2,h,m,s=16){const o=new T.Mesh(new T.CylinderGeometry(r1,r2,h,s),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;g.add(o);return o;}
function ball(g,x,y,z,rx,ry,rz,m){const o=new T.Mesh(new T.SphereGeometry(1,16,12),m);o.position.set(x,y,z);o.scale.set(rx,ry,rz);o.castShadow=true;g.add(o);return o;}
function label(g,text,x,y,z,scale=1,back='#233d3c'){
 const c=document.createElement('canvas');c.width=512;c.height=128;let ctx=c.getContext('2d');ctx.fillStyle=back;ctx.fillRect(0,0,512,128);ctx.strokeStyle='rgba(255,255,255,.35)';ctx.strokeRect(3,3,506,122);ctx.fillStyle='#fff7e8';ctx.font='bold 43px Microsoft YaHei';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,256,64,480);let tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;let m=new T.MeshBasicMaterial({map:tx,side:T.DoubleSide});let o=new T.Mesh(new T.PlaneGeometry(scale*4,scale),m);o.position.set(x,y,z);g.add(o);return o;
}
export function polygonContains(p,poly){let inside=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if(((a[1]>p.z)!=(b[1]>p.z))&&p.x<(b[0]-a[0])*(p.z-a[1])/(b[1]-a[1])+a[0])inside=!inside;}return inside;}
function polygon(g,points,m,y=.01,height=0){if(points.length<3)return;const s=new T.Shape();points.forEach((v,i)=>i?s.lineTo(v[0],-v[1]):s.moveTo(v[0],-v[1]));s.closePath();let geo=height?new T.ExtrudeGeometry(s,{depth:height,bevelEnabled:false}):new T.ShapeGeometry(s);geo.rotateX(-Math.PI/2);let o=new T.Mesh(geo,m);o.position.y=y;o.castShadow=height>0;o.receiveShadow=true;g.add(o);return o;}
function terrainSampler(d){if(!d||d.missing>=d.width*d.height)return()=>0;let {radius:r,width:W,height:H,elevations:h}=d;return(x,z)=>{let i=T.MathUtils.clamp((x+r)/(2*r)*(W-1),0,W-1),j=T.MathUtils.clamp((z+r)/(2*r)*(H-1),0,H-1),a=Math.floor(i),b=Math.floor(j),a2=Math.min(W-1,a+1),b2=Math.min(H-1,b+1),fx=i-a,fy=j-b;let A=h[b*W+a],B=h[b*W+a2],C=h[b2*W+a],D=h[b2*W+a2];return fx+fy<=1?A+fx*(B-A)+fy*(C-A):D+(1-fx)*(C-D)+(1-fy)*(B-D);};}
function terrainSurface(g,d,sample,waterZones,parks=[]){let {radius:r,width:W,height:H}=d;let arr=[],rgb=[],idx=[],low=new T.Color(0xb2c6a1),high=new T.Color(0x6d936e);
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){let x=-r+2*r*i/(W-1),z=-r+2*r*j/(H-1),h=sample(x,z);let water=waterZones.find(a=>polygonContains({x,z},a.points));if(water)h=Math.min(h,water.level-.18);arr.push(x,h,z);let c=low.clone().lerp(high,T.MathUtils.clamp((h-7)/110,0,1));if(parks.some(a=>polygonContains({x,z},a.points)))c.lerp(new T.Color(0x85a774),.34);rgb.push(c.r,c.g,c.b);}
 for(let j=0;j<H-1;j++)for(let i=0;i<W-1;i++){let a=j*W+i,b=a+W;idx.push(a,b,a+1,a+1,b,b+1);}
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(arr,3));geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.setIndex(idx);geo.computeVertexNormals();let m=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.96,side:T.DoubleSide}));m.receiveShadow=true;g.add(m);}
function panoramaSurface(g,d,localRadius){let {radius:r,width:W,height:H,elevations:h}=d,vs=[],cols=[],ind=[];const low=new T.Color(0xa4b69f),high=new T.Color(0x526c59);
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){let x=-r+2*r*i/(W-1),z=-r+2*r*j/(H-1),e=h[j*W+i];vs.push(x,e-.08,z);let c=low.clone().lerp(high,T.MathUtils.clamp(e/240,0,1));cols.push(c.r,c.g,c.b);}
 let outside=(i,j)=>Math.max(Math.abs(-r+2*r*i/(W-1)),Math.abs(-r+2*r*j/(H-1)))>=localRadius-70;
 for(let j=0;j<H-1;j++)for(let i=0;i<W-1;i++){let a=j*W+i,b=a+W;if(outside(i,j)||outside(i+1,j)||outside(i,j+1)){if(!(outside(i,j)&&outside(i+1,j)&&outside(i,j+1)))continue;ind.push(a,b,a+1);}if(outside(i+1,j)&&outside(i,j+1)&&outside(i+1,j+1))ind.push(a+1,b,b+1);}
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vs,3));geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));geo.setIndex(ind);geo.computeVertexNormals();let m=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.99,side:T.DoubleSide}));g.add(m);}
function atHeight(g,sample,x,z,fn){let a=new T.Group();a.position.y=sample(x,z);g.add(a);fn(a);return a;}
function road(g,pt,w,m,y=.035,mark=false,sample=()=>0){
 function strip(a,b,width,material,offset){let dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(l<.03)return;const px=-dz/l*width/2,pz=dx/l*width/2;let q=[[a[0]+px,a[1]+pz],[a[0]-px,a[1]-pz],[b[0]-px,b[1]-pz],[b[0]+px,b[1]+pz]];let verts=q.map(p=>[p[0],sample(p[0],p[1])+offset,p[1]]).flat();let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setAttribute('uv',new T.Float32BufferAttribute([0,0,width/4,0,width/4,l/4,0,l/4],2));geo.setIndex([0,1,2,0,2,3]);geo.computeVertexNormals();let o=new T.Mesh(geo,material);o.material.side=T.DoubleSide;o.receiveShadow=true;g.add(o);}
 for(let i=1;i<pt.length;i++){let a=pt[i-1],b=pt[i],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(l<.03)continue;let parts=Math.max(1,Math.ceil(l/9));for(let t=0;t<parts;t++)strip([a[0]+dx*t/parts,a[1]+dz*t/parts],[a[0]+dx*(t+1)/parts,a[1]+dz*(t+1)/parts],w,m,y);if(mark&&l>3){let steps=Math.floor(l/7);for(let u=1;u<=steps;u++){let t=(u-.5)/steps,d=Math.min(3,l/steps*.45)/2/l;strip([a[0]+dx*(t-d),a[1]+dz*(t-d)],[a[0]+dx*(t+d),a[1]+dz*(t+d)],.12,roadMark,y+.014);}}}
}
const roadMark=mat(0xeae6d6),sidewalkMaterial=mat(0xbab8ac);
function mergeStatic(g){
 g.updateMatrixWorld(true);const bins=new Map();for(const o of [...g.children]){if(!o.isMesh||Array.isArray(o.material)||o.material.map?.isCanvasTexture&&o.material.type==='MeshBasicMaterial')continue;let k=o.material.uuid+'|'+o.castShadow+'|'+o.receiveShadow;let list=bins.get(k)||[];list.push(o);bins.set(k,list);}
 for(const list of bins.values()){if(list.length<5)continue;let geos=list.map(o=>{let geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();geo.applyMatrix4(o.matrix);return geo;});try{let mg=mergeGeometries(geos,false);if(!mg)continue;let o=new T.Mesh(mg,list[0].material);o.castShadow=list[0].castShadow;o.receiveShadow=list[0].receiveShadow;for(let a of list){g.remove(a);a.geometry.dispose();}g.add(o);}finally{geos.forEach(x=>x.dispose());}}
}
function tree(g,x,z,scale=1){const bark=mat(0x78634c),fol=mat(0x64855d),hi=mat(0x83a474);cyl(g,x,1.1*scale,z,.13*scale,.18*scale,2.2*scale,bark);ball(g,x,2.7*scale,z,1.16*scale,1.55*scale,1.10*scale,fol);ball(g,x-.61*scale,2.48*scale,z+.16*scale,.76*scale,.98*scale,.73*scale,hi);}
function lamp(g,x,z){let m=mat(0x384342),l=mat(0xfff0cc,.58,{emissive:0xffd6a3,emissiveIntensity:.5});cyl(g,x,1.7,z,.055,.086,3.4,m);box(g,x,3.38,z,.42,.085,.30,l);box(g,x,.08,z,.31,.16,.31,m);}
function bench(g,x,z,rot=0){let b=new T.Group();g.add(b);b.position.set(x,0,z);b.rotation.y=rot;let w=mat(0xa17e58),m=mat(0x343b38);box(b,0,.48,0,1.7,.11,.46,w);box(b,0,.80,-.23,1.7,.25,.09,w);for(let s of [-1,1])box(b,s*.61,.25,0,.09,.5,.38,m);}
function portal(g,id,x,z,text,meta={}){
 const group=new T.Group();group.position.set(x,0,z);g.add(group);
 const style={cinema:[0x263b52,0x00bcd4,7.5],hotel:[0xc4aa84,0xffb972,12.7],mall:[0x48576d,0xeec16d,9.2],cafe:[0x705849,0xffce8d,5.4],home:[0xa8a39d,0xf6a6b6,8.2],campus:[0x9e9880,0x95d6c2,8.5]}[id]||[0x7a8e91,0x9bdfdf,6];
 const [bodyColor,accent,h]=style;
 const body=mat(bodyColor,.54),glass=mat(0x385566,.18,{metalness:.48}),frame=mat(0x222e37,.65),glow=mat(accent,.38,{emissive:accent,emissiveIntensity:.85});
 box(group,0,h/2,-4.8,9.5,h,9.6,body);
 box(group,0,h+.12,-4.8,9.9,.25,10,frame);
 for(let y=3.3;y<h-.5;y+=2.2){for(let x=-3.55;x<=3.6;x+=2.35){box(group,x,y,.06,1.58,1.46,.10,glass);box(group,x,y+.72,.13,1.75,.08,.12,glow,false);}}
 for(let side of [-1,1])for(let y=3.3;y<h-.5;y+=2.2)for(let zz=-2;zz>=-8;zz-=2.8)box(group,side*4.82,y,zz,.12,1.45,1.75,glass);
 box(group,0,1.22,.13,2.65,2.45,.23,frame);box(group,0,1.16,.29,2.15,2.20,.10,glass);box(group,0,1.17,.35,.08,2.2,.12,glow);
 box(group,0,2.74,.72,5.45,.25,1.45,frame);box(group,0,2.61,1.12,4.9,.07,.12,glow,false);
 label(group,text,0,3.1,.45,.76,'#233747');
 box(group,0,.08,.9,4.2,.16,2.0,mat(0xc3beb0));
 const mark=new T.Mesh(new T.RingGeometry(.66,.81,48),new T.MeshBasicMaterial({color:accent,side:T.DoubleSide,transparent:true,opacity:.95}));mark.rotation.x=-Math.PI/2;mark.position.set(0,.06,2.7);group.add(mark);
 return {id,x,z:z+2.7,title:text,kind:'portal',...meta};
}
export const places=[
 {id:'westlake',title:'西湖湖滨',sub:'上城区 · 湖滨生活区',lat:30.2537,lon:120.1612},
 {id:'jiliang',title:'中国计量大学周边',sub:'钱塘区 · 校园生活区',lat:30.3205,lon:120.3535},
 {id:'qianjiang',title:'钱江新城',sub:'上城区 · 城市夜景',lat:30.2445,lon:120.2133},
 {id:'wulin',title:'武林广场',sub:'拱墅区 · 商业街区',lat:30.2740,lon:120.1653},
 {id:'xixi',title:'西溪湿地周边',sub:'西湖区 · 休闲绿地',lat:30.2704,lon:120.0684},
 {id:'liangzhu',title:'良渚文化村周边',sub:'余杭区 · 文艺生活',lat:30.3785,lon:120.0299}
];
export async function exterior(id){
 let group=new T.Group(),colliders=[],actions=[],osm=null,dem=null,panorama=null,spawn={x:0,z:8};
 try{let r=await fetch('./map/'+id+'.json');if(r.ok){let obj=await r.json();if(obj.roads?.length>30&&obj.buildings?.length>10)osm=obj;}let dr=await fetch('./map/'+id+'-terrain.json');if(dr.ok)dem=await dr.json();if(id==='westlake'){let pr=await fetch('./map/westlake-panorama.json');if(pr.ok)panorama=await pr.json();}}catch{}
 let roadMat=textureMat('asphalt',1),ground=mat(0xc3c9b3),pavement=textureMat('stone',8),water=textureMat('water',.055,0xffffff),green=mat(0x82a876);
 let sample=terrainSampler(dem);
 if(!osm||!dem)plane(group,0,0,0,2600,2600,ground);
 if(osm){
  // Accurate OSM plan coordinates; height and facade are estimates where no survey exists.
  const waterZones=osm.water.map(w=>{let samples=w.points.filter((_,i)=>i%Math.max(1,Math.floor(w.points.length/24))===0).map(p=>sample(...p)).sort((a,b)=>a-b);return{...w,level:samples[Math.floor(samples.length*.30)]||0};});
  if(panorama&&dem)panoramaSurface(group,panorama,dem.radius);if(dem)terrainSurface(group,dem,sample,waterZones,osm.parks);
  for(let w of waterZones){polygon(group,w.points,water,w.level+.035);colliders.push({poly:w.points,water:true});}
  // Parks follow the actual ground; each triangle is draped and raised just above the terrain.
  if(!dem)for(let w of osm.parks)polygon(group,w.points,green,.014);

  const roads=osm.roads.filter(x=>x.kind);let roadm=roadMat;
  for(let r of roads){let width=({motorway:15,trunk:12,primary:10,secondary:8,tertiary:6,residential:5,minor:5,pedestrian:4,footway:2,path:2,service:3,cycleway:2}[r.kind]||4);let main=width>=6;if(main)road(group,r.points,width+3.4,sidewalkMaterial,.045,false,sample);road(group,r.points,width,(['path','footway','pedestrian'].includes(r.kind)?pavement:roadm),.067,main,sample);}
  const colors=[0xc6c4bc,0xc1b7a6,0xb6c8c9,0xd0c7b7,0x98afb6,0xb7c0c1];
  const bM=colors.map(c=>textureMat('facade',.095,c));const roofM=mat(0x909995,.9);
  for(let i=0;i<Math.min(osm.buildings.length,1100);i++){
   let b=osm.buildings[i];if(b.points.length>100)continue;let center=b.points.reduce((a,p)=>[a[0]+p[0]/b.points.length,a[1]+p[1]/b.points.length],[0,0]);let h0=sample(...center);let o=polygon(group,b.points,bM[i%6],h0+.03,Math.min(b.height,64));if(o){colliders.push({poly:b.points});let roof=polygon(group,b.points,roofM,h0+Math.min(b.height,64)+.045);}
  }
  let target=id==='westlake'?[-306,-13]:[0,0];let valid=roads.flatMap(r=>r.points).filter(v=>!colliders.some(c=>polygonContains({x:v[0],z:v[1]},c.poly)));
  let nearest=valid.sort((a,b)=>(a[0]-target[0])**2+(a[1]-target[1])**2-(b[0]-target[0])**2-(b[1]-target[1])**2)[0]||[0,0];spawn={x:nearest[0],z:nearest[1],y:sample(...nearest)};

  // Find walkable positions on a road next to the spawn; interactive venue shells are fictional.
  let candidates=valid.filter(v=>Math.hypot(v[0]-spawn.x,v[1]-spawn.z)>5&&Math.hypot(v[0]-spawn.x,v[1]-spawn.z)<95);
  for(const [i,[id2,title]] of [['cinema','湖畔影院'],['hotel','栖湖酒店'],['mall','晚风商场'],['cafe','晚风咖啡馆'],['home','我们的公寓'],['campus','校园图书馆']].entries()){
   let site=null;
   const clear=(x,z)=>!colliders.some(c=>c.poly?polygonContains({x,z},c.poly):Math.abs(x-c.x)<c.w/2+.3&&Math.abs(z-c.z)<c.d/2+.3);
   for(let v of candidates){if(Math.hypot(v[0]-spawn.x,v[1]-spawn.z)<8+i*3)continue;for(let offset of [0,8,-8,16,-16]){let x=v[0]+offset,z=v[1]-7;let ok=true;for(let dx=-5;dx<=5;dx+=2.5)for(let dz=-10;dz<=3;dz+=2.5)if(!clear(x+dx,z+dz))ok=false;if(ok&&actions.every(a=>Math.hypot(x-a.x,z-a.z)>17)){site=[x,z];break;}}if(site)break;}
   if(!site)continue;
   const [x,z]=site;atHeight(group,sample,x,z,g=>actions.push(portal(g,id2,x,z,title,{virtual:true})));colliders.push({x,z:z-4.8,w:9.5,d:9.6});
  }
  // street planting within a small walkable downtown area only.
  let i=0;for(let r of roads){for(let pt of r.points){if(Math.hypot(pt[0]-spawn.x,pt[1]-spawn.z)>110||Math.hypot(pt[0]-spawn.x,pt[1]-spawn.z)<14)continue;if(++i%4===0&&!colliders.some(c=>c.poly&&polygonContains({x:pt[0]+3,z:pt[1]+3},c.poly))){atHeight(group,sample,pt[0]+3,pt[1]+3,g=>tree(g,pt[0]+3,pt[1]+3,.85));if(i%8===0)atHeight(group,sample,pt[0]+2.2,pt[1]+2.2,g=>lamp(g,pt[0]+2.2,pt[1]+2.2));}}}
  if(id==='westlake'){actions.push({id:'lakeMemory',kind:'photo',title:'湖边合影，记录美好时光',x:spawn.x+3,z:spawn.z+4});
   for(let k=-2;k<=2;k++)if(k!==0){let x=spawn.x+2,z=spawn.z+k*7;if(!colliders.some(c=>c.poly&&polygonContains({x,z},c.poly))){atHeight(group,sample,x,z,g=>{bench(g,x,z,Math.PI/2);lamp(g,x+1.2,z);});}}
  } if(id==='westlake')for(let k=-4;k<=4;k++){if(Math.abs(k)<2)continue;let z=spawn.z+k*10,x=spawn.x+3;if(!colliders.some(c=>c.poly&&polygonContains({x,z},c.poly))){atHeight(group,sample,x,z,g=>tree(g,x,z,.9));if(k%2===0)atHeight(group,sample,x+1.5,z+.5,g=>bench(g,x+1.5,z+.5,Math.PI/2));}}

 }else{
  // Walkable concept block, explicitly marked illustrative until the region's OSM file arrives.
  plane(group,-70,.016,0,126,280,water);plane(group,1,.027,0,13,230,pavement);
  plane(group,14,.031,0,10,230,roadMat);
  plane(group,25,.028,0,12,230,pavement);
  for(let i=-7;i<=7;i++){let z=i*15;box(group,-6,.33,z,.32,.66,15,mat(0x8c9b9a));tree(group,2.6,z,1.1);lamp(group,6,z+5);if(i%2===0)bench(group,-1,z+3);}
  const wall=textureMat('facade',3,0xc5ceca);for(let i=0;i<12;i++){let z=-83+i*15;let h=12+(i%5)*3;box(group,38,h/2,z,16,h,13,wall);colliders.push({x:38,z,w:16,d:13});box(group,38,h+.15,z,16.2,.3,13.2,mat(0x767f7b));}
  for(let z=-85;z<=85;z+=10){plane(group,14,.037,z,.14,4,mat(0xe1d8ba));}
  for(const [i,[key,name]] of [['cinema','湖畔影院'],['hotel','栖湖酒店'],['mall','晚风商场'],['cafe','晚风咖啡馆'],['home','我们的公寓'],['campus','校园图书馆']].entries()){
   let z=-18+i*18;let sign=portal(group,key,25,z,name,{virtual:true});actions.push(sign);
   colliders.push({x:25,z:z-4.8,w:9.5,d:9.6});
  }
  spawn={x:9,z:7};
  actions.push({id:'lake',kind:'event',title:'西湖散步',x:-2,z:6});
 }
 mergeStatic(group);return {group,colliders,actions,spawn,source:osm?'OSM 道路/建筑轮廓 · '+(dem?'真实 DEM 高程':'平坦地面')+' · 示范室内':'示范街区 · 现实地理数据待接入',map:osm,groundHeight:osm?sample:()=>0};
}
function wall(g,coll,x,z,w,d,h=3.25,y=0,m=mat(0xe2d8c8),level=0){box(g,x,y+h/2,z,w,h,d,m);coll.push({x,z,w,d,level});}
function furniture(g,coll,x,z,w,d,h,m,y=0,level=0){const o=box(g,x,y+h/2,z,w,h,d,m);coll.push({x,z,w,d,level});return o;}
function stair(g,coll,stepMat,railMat){
 const x=8.0,start=4.0,end=-3.9,w=2.3,n=17,H=3.4,d=(start-end)/n;
 for(let i=0;i<n;i++){let z=start-(i+.5)*d,h=(i+1)*H/n;box(g,x,h/2,z,w,h,d+.015,stepMat);}
 for(let s of [-1,1]){let xx=x+s*(w/2+.04);for(let i=0;i<=n;i+=3){let z=start-i*d,y=i*H/n;cyl(g,xx,y+.53,z,.025,.025,1.05,railMat,10);}let a=new T.Vector3(xx,1.05,start),b=new T.Vector3(xx,H+1.05,end);let v=new T.Vector3().subVectors(b,a);let m=new T.Mesh(new T.CylinderGeometry(.035,.035,v.length(),12),railMat);m.position.copy(a.clone().add(b).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());g.add(m);}
 return {x,w,start,end,H};
}
function table(g,x,z,y,m){cyl(g,x,y+.46,z,.54,.54,.10,m);cyl(g,x,y+.23,z,.09,.09,.46,mat(0x59534e));}
function chair(g,x,z,y,color=0x938070){const m=mat(color),d=mat(0x564c43);box(g,x,y+.42,z,.58,.13,.60,m);box(g,x,y+.70,z-.25,.58,.58,.12,m);for(let sx of [-1,1])for(let sz of [-1,1])box(g,x+sx*.22,y+.2,z+sz*.22,.045,.4,.045,d);}
function indoorLight(g,x,y,z,c=0xfff0dc){const l=new T.PointLight(c,12,15,2);l.position.set(x,y,z);g.add(l);box(g,x,y+.08,z,1.6,.05,.7,mat(0xfff5e2,.76,{emissive:c,emissiveIntensity:.55}));}
export function interior(kind){
 const g=new T.Group(),coll=[],actions=[],W=24,D=22,H=3.4,base=textureMat('stone',8),wood=textureMat('wood',6),ivory=mat(0xe6dfd0),dark=mat(0x455450),gold=mat(0xa48d67,.55),oak=mat(0xad9476),cream=mat(0xd8cbbc),glass=mat(0x6b969e,.40,{metalness:.15});
 plane(g,0,0,0,W,D,kind==='hotel'?wood:base);plane(g,-2.65,H,0,18.7,22,wood);plane(g,10.65,H,0,2.7,22,wood);plane(g,8,H,-7.53,2.6,6.94,wood);plane(g,8,H,7.53,2.6,6.94,wood);
 // The walls and stair opening are physically traversable, with two real elevations.
 for(let lv=0;lv<2;lv++){
  let y=H*lv;
  wall(g,coll,-12,0,.23,D,3.35,y,ivory,lv);wall(g,coll,12,0,.23,D,3.35,y,ivory,lv);
  wall(g,coll,0,-11,W,.23,3.35,y,ivory,lv);wall(g,coll,0,11,W,.23,3.35,y,ivory,lv);
 }
 for(let z=-9;z<=9;z+=6){indoorLight(g,-7,3.05,z);indoorLight(g,4,3.05,z);indoorLight(g,-5,6.46,z);}
 const stairs=stair(g,coll,oak,dark);label(g,'二层  ↑',8,5.40,-5.1,.40,'#66776b');
 // Rail surrounding the floor opening, with an entrance to the stair.
 for(const [x,z,w,d] of [[6.65,.0,.10,7.9],[9.35,.0,.10,7.9],[8,4.08,2.7,.10]]){box(g,x,H+.48,z,w,.96,d,dark);coll.push({x,z,w,d,level:1});}
 actions.push({id:'exit',title:'返回街道',x:0,z:9.65,level:0,kind:'exit'});label(g,'出口 EXIT',0,2.62,10.75,.57,'#455951').rotation.y=Math.PI;box(g,0,1.17,10.78,2.4,2.35,.12,glass);
 if(kind==='cinema'){
  const carpet=mat(0x5c484a),screen=mat(0xeddfce,.6,{emissive:0xc3a98a,emissiveIntensity:.37});plane(g,-3.1,.014,-2.3,12,14,carpet);box(g,-3.1,2.17,-10.62,10,2.4,.14,screen);label(g,'杭州一夜  ·  序章',-3.1,2.19,-10.52,1.3,'#344b56');
  let red=mat(0x74454b),arm=mat(0x393b3b);
  for(let r=0;r<4;r++)for(let c=0;c<6;c++){let x=-8.3+c*1.6,z=-6.3+r*2.05;box(g,x,.55,z,.93,.24,.70,red);box(g,x,.97,z+.38,.94,.76,.17,red);box(g,x-.51,.75,z,.13,.24,.64,arm);box(g,x+.51,.75,z,.13,.24,.64,arm);coll.push({x,z,w:1.05,d:.86,level:0});actions.push({id:'movie',title:'坐下观看电影',x,z:z-.84,level:0,kind:'movie'});}
  furniture(g,coll,-4.0,7.8,6,.84,1.10,oak);label(g,'取票 · 爆米花',-4.0,2.05,8.35,.6);actions.push({id:'popcorn',title:'购买爆米花 ¥18',x:-4,z:6.55,level:0,kind:'buy',item:'爆米花',price:18});
  label(g,'二层 · 观影休息区',-3.8,5.8,-9.7,.65);for(let x of [-8,-4,0]){table(g,x,-5,H,oak);chair(g,x-1,-5,H);chair(g,x+1,-5,H);}
  actions.push({id:'cinema-up',title:'二层休息区打卡',x:-4,z:-3.9,level:1,kind:'memory'});
 }else if(kind==='hotel'){
  furniture(g,coll,-6,3.5,6,1.1,1.15,oak);label(g,'栖湖酒店 · 前台',-6,2.58,3.0,.82,'#435b55');actions.push({id:'checkin',title:'办理入住 ¥288',x:-6,z:5.0,level:0,kind:'hotel',price:288});
  box(g,0,.16,-7,6,.32,3,cream);box(g,0,.63,-8.25,6,.93,.48,cream);for(let x of [-4.5,4.5]){chair(g,x,-5.2,0,0xa68b76);table(g,x,-3.6,0,oak);}
  // Two real upstairs guest rooms behind door openings, no doorway collision.
  wall(g,coll,-8.0,-3.8,7.5,.18,3.25,H,ivory,1);wall(g,coll,1,-3.8,7.0,.18,3.25,H,ivory,1);wall(g,coll,-1,-7.4,.18,7.3,3.25,H,ivory,1);
  label(g,'201 · 湖景双人房',-4.7,5.85,-3.63,.55);label(g,'202 · 都市双人房',5.4,5.85,-3.63,.55);
  for(let x of [-6.2,4.3]){box(g,x,H+.24,-8.5,3.1,.48,3.8,oak);box(g,x,H+.55,-8.5,3.0,.27,3.66,cream);box(g,x,H+.76,-8.92,2.9,.16,2.60,mat(0xf0eee5));for(let s of [-1,1])box(g,x+s*.66,H+.75,-9.85,1.13,.21,.65,mat(0xf5f1e9));box(g,x,H+1.0,-10.35,3.3,1.15,.22,oak);coll.push({x,z:-8.5,w:3.1,d:3.8,level:1});actions.push({id:'rest',title:'在双人房休息',x,z:-6.3,level:1,kind:'rest'});}
  for(let x of [-6.2,4.3]){
   const y=H;box(g,x,y+1.70,-10.79,3.0,1.35,.10,glass);box(g,x,y+1.78,-10.70,3.12,.07,.08,oak);for(let sx of [-1,1]){box(g,x+sx*1.39,y+1.65,-10.62,.24,1.85,.22,cream);box(g,x+sx*2.03,y+.37,-9.43,.68,.74,.62,oak);cyl(g,x+sx*2.03,y+.86,-9.43,.05,.07,.28,gold);cyl(g,x+sx*2.03,y+1.09,-9.43,.23,.31,.22,mat(0xffecd2,.66,{emissive:0xd8a975,emissiveIntensity:.26}));}
   box(g,x,y+.87,-7.82,2.89,.08,1.18,mat(0x849c91));box(g,x,y+.91,-7.70,2.85,.04,.13,mat(0xa3b6ac)); 
  }
  actions.push({id:'view',title:'欣赏二层窗外风景',x:7.2,z:-8.5,level:1,kind:'memory'});
 }else if(kind==='mall'){
  let colors=[0xbd9a7f,0x879f95,0xb4a6a0,0x9babae];let goods=['衣橱','茶饮','纪念品','书店'];
  for(let i=0;i<4;i++){let x=-9+i*5.1,z=-8.1;box(g,x,1.32,z,4.4,2.64,.20,colors[i]&&mat(colors[i]));label(g,goods[i],x,2.63,z+.15,.53);furniture(g,coll,x,z+2.1,3.8,.78,1.05,oak);for(let j=0;j<4;j++)box(g,x-1.37+j*.9,1.23,z+2.1,.54,.4,.48,mat(colors[(i+j+1)%4]));}
  actions.push({id:'clothing',title:'选购情侣新衣 ¥129',x:-9,z:-4.9,level:0,kind:'buy',item:'情侣新衣',price:129});
  actions.push({id:'bubble',title:'购买奶茶 ¥22',x:-3.9,z:-4.9,level:0,kind:'buy',item:'奶茶',price:22});
  actions.push({id:'souvenir',title:'购买小猪青蛙纪念品 ¥39',x:1.2,z:-4.9,level:0,kind:'buy',item:'情侣纪念品',price:39});
  actions.push({id:'books',title:'选购一本书 ¥45',x:6.3,z:-4.9,level:0,kind:'buy',item:'旅行书',price:45});
  for(let x of [-7,-2,3]){table(g,x,1.9,0,oak);chair(g,x-.95,1.9,0);chair(g,x+.95,1.9,0);}
  actions.push({id:'cafe',title:'一起坐下喝奶茶',x:-2,z:3.0,level:0,kind:'memory'});
  label(g,'二楼 · 书店与休闲空间',-3.5,5.93,-9.8,.70);
  for(let x of [-8,-3,2]){furniture(g,coll,x,-7.7,3,.65,1.9,oak,H,1);for(let j=0;j<8;j++)box(g,x-1.25+j*.34,H+1.25,-7.6,.23,.60,.38,mat(colors[j%4]));}
  actions.push({id:'bookcorner',title:'二楼书店打卡',x:-3,z:-6.35,level:1,kind:'memory'});
 }
 else if(kind==='cafe'){
  const teal=mat(0x829b89),brass=mat(0xb59b70,.55),brown=mat(0x8f7057);
  furniture(g,coll,-5.9,-6.4,7,1.25,1.12,oak);box(g,-6,1.48,-6.3,2.1,.63,.85,mat(0x5c6667));box(g,-6,1.80,-5.84,1.72,.15,.10,mat(0x313d3d));for(let k=0;k<5;k++)cyl(g,-3.5+k*.38,1.29,-5.98,.12,.13,.30,cream);
  label(g,'晚风咖啡馆 · 现磨咖啡',-5.5,2.52,-7.65,.80);actions.push({id:'coffee',title:'购买两杯咖啡 ¥46',x:-5.7,z:-4.95,level:0,kind:'buy',item:'两杯咖啡',price:46});
  actions.push({id:'cake',title:'购买芝士蛋糕 ¥32',x:-2,z:-4.8,level:0,kind:'buy',item:'芝士蛋糕',price:32});
  for(let x of [-8,-4,0,4])for(let z of [-1.2,3.4]){table(g,x,z,0,oak);chair(g,x-.93,z,0,0x8aa28f);chair(g,x+.93,z,0,0xb8a592);}
  actions.push({id:'coffeetime',title:'共享下午茶时光',x:-4,z:1.0,level:0,kind:'memory'});
  label(g,'二层 · 阅读与窗景',-3,5.80,-9.8,.70);for(let x of [-8,-3,2]){table(g,x,-5.4,H,oak);chair(g,x-.9,-5.4,H);chair(g,x+.9,-5.4,H);}
  actions.push({id:'caferead',title:'一起在二层阅读',x:-3,z:-4.1,level:1,kind:'memory'});
 }else if(kind==='home'){
  const sage=mat(0x8ea89a),linen=mat(0xd9cfbd),brown=mat(0x9c846a);
  furniture(g,coll,-6,-4.8,5.1,1.5,.45,linen);box(g,-6,.95,-5.42,5,.78,.30,linen);box(g,-8.34,.71,-4.8,.38,.5,1.50,linen);box(g,-3.66,.71,-4.8,.38,.5,1.50,linen);box(g,-6,.78,-4.95,1.05,.44,.21,sage);
  table(g,-6,-2.65,0,oak);box(g,-6,2.18,-10.74,4.7,1.82,.06,mat(0x304b4e));label(g,'我们的杭州 · 回忆放映',-6,2.19,-10.65,.82);
  furniture(g,coll,4.1,-7.7,5.2,1.10,1.04,oak);box(g,5.1,1.10,-7.65,1.28,.10,.85,mat(0xa6a7a1,.40));cyl(g,4.12,1.28,-7.4,.13,.13,.35,cream);
  actions.push({id:'homeCook',title:'一起做晚餐',x:3.8,z:-5.9,level:0,kind:'memory'});actions.push({id:'homeFilm',title:'在客厅看电影',x:-6,z:-1.6,level:0,kind:'movie'});
  for(let x of [-5.1]){box(g,x,H+.25,-7.3,3.4,.50,3.8,oak);box(g,x,H+.62,-7.3,3.31,.25,3.65,linen);box(g,x,H+.85,-8.6,3.0,.22,.72,cream);box(g,x,H+.78,-6.85,3.1,.12,2.0,sage);coll.push({x,z:-7.3,w:3.4,d:3.8,level:1});}
  actions.push({id:'homeSleep',title:'回家休息到明天',x:-5.1,z:-4.9,level:1,kind:'homeRest'});actions.push({id:'homePhoto',title:'在家拍张合照',x:0,z:2,level:0,kind:'photo'});
 }else if(kind==='campus'){
  const green=mat(0x889f8e),brown=mat(0x9e866b),covers=[0xbfa27c,0x788e87,0xb3a5aa,0x8a969e];
  for(let x of [-9,-5,-1,3]){furniture(g,coll,x,-6.2,2.8,.85,2.15,oak);for(let level=0;level<4;level++)for(let j=0;j<8;j++){let y=.30+level*.47;box(g,x-1.12+j*.31,y,-5.80,.24,.35,.33,mat(covers[(level+j)%4]));}}
  for(let x of [-8,-3,2]){table(g,x,2.3,0,oak);chair(g,x-.93,2.3,0);chair(g,x+.93,2.3,0);}
  label(g,'校园图书馆 · 自习区',-4,2.55,7.8,.82);actions.push({id:'study',title:'一起自习 45 分钟',x:-3,z:3.5,level:0,kind:'study'});
  for(let x of [-7,-2,3]){table(g,x,-5.8,H,oak);chair(g,x-.95,-5.8,H);chair(g,x+.95,-5.8,H);}
  label(g,'二层 · 讨论室',-3,5.82,-9.7,.65);actions.push({id:'project',title:'讨论课程与科研项目',x:-2,z:-4.3,level:1,kind:'memory'});
 }
 return {group:g,colliders:coll,actions,spawn:{x:0,z:8.65},stairs,source:'原创可交互示范室内 · 非实际建筑测绘'};
}
