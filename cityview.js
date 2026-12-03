import * as T from 'three';
import {places,polygonContains} from './world.js';
const color=v=>new T.Color(v);
export async function makeCityOverview(){
 const [d,b,f]=await Promise.all([fetch('./city-terrain.json').then(r=>r.json()),fetch('./hangzhou-districts.geojson').then(r=>r.json()),fetch('./city-features.json').then(r=>r.json()).catch(()=>({water:[],roads:[]}))]);
 const {bounds,width:W,height:H,elevations:hs}=d,[lo,la,hi,ha]=bounds;
 const cx=(lo+hi)/2,cy=(la+ha)/2,scale=44,vertical=.0055;
 const group=new T.Group();const project=(lon,lat)=>[(lon-cx)*scale*.88,(cy-lat)*scale];
 const heightAt=(lon,lat)=>{let j=T.MathUtils.clamp((ha-lat)/(ha-la)*(H-1),0,H-1),i=T.MathUtils.clamp((lon-lo)/(hi-lo)*(W-1),0,W-1),x=Math.floor(i),y=Math.floor(j),fx=i-x,fy=j-y,x2=Math.min(W-1,x+1),y2=Math.min(H-1,y+1);return ((hs[y*W+x]*(1-fx)+hs[y*W+x2]*fx)*(1-fy)+(hs[y2*W+x]*(1-fx)+hs[y2*W+x2]*fx)*fy)*vertical;};
 const polygons=[];for(let f of b.features){let ps=f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates;for(let poly of ps)polygons.push(poly[0]);}
 const inside=(lon,lat)=>polygons.some(poly=>polygonContains({x:lon,z:lat},poly));
 const pos=[],cols=[],indexes=[],mask=[];const low=color(0xa9be8d),mid=color(0x668b66),high=color(0xb0a88a);
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){let lon=lo+(hi-lo)*i/(W-1),lat=ha-(ha-la)*j/(H-1),p=project(lon,lat),h=hs[j*W+i];pos.push(p[0],h*vertical,p[1]);let c=h<400?low.clone().lerp(mid,Math.min(1,h/400)):mid.clone().lerp(high,Math.min(1,(h-400)/1100));cols.push(c.r,c.g,c.b);mask.push(inside(lon,lat));}
 for(let j=0;j<H-1;j++)for(let i=0;i<W-1;i++){let a=j*W+i,c=(j+1)*W+i;if(mask[a]&&mask[a+1]&&mask[c])indexes.push(a,c,a+1);if(mask[a+1]&&mask[c]&&mask[c+1])indexes.push(a+1,c,c+1);}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));geo.setIndex(indexes);geo.computeVertexNormals();let terrain=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.89,side:T.DoubleSide}));terrain.receiveShadow=true;terrain.castShadow=true;group.add(terrain);
 // administrative boundaries drape over real elevation.
 for(let poly of polygons){let points=poly.map(p=>{let q=project(p[0],p[1]);return new T.Vector3(q[0],heightAt(p[0],p[1])+.13,q[1]);});const line=new T.Line(new T.BufferGeometry().setFromPoints(points),new T.LineBasicMaterial({color:0x496a5e,transparent:true,opacity:.86}));group.add(line);}
 // Main road centerlines from actual OSM tile geometry.
 const seg=[];for(let road of f.roads||[]){for(let i=1;i<road.length;i++){let a=road[i-1],b=road[i];if(!inside(a[0],a[1])&&!inside(b[0],b[1]))continue;for(let p of [a,b]){let q=project(...p);seg.push(q[0],heightAt(...p)+.19,q[1]);}}}
 let rg=new T.BufferGeometry();rg.setAttribute('position',new T.Float32BufferAttribute(seg,3));group.add(new T.LineSegments(rg,new T.LineBasicMaterial({color:0xd7cda5,transparent:true,opacity:.80})));
 for(let poly of f.water||[]){let center=poly.reduce((v,p)=>[v[0]+p[0]/poly.length,v[1]+p[1]/poly.length],[0,0]);if(!inside(...center))continue;let sh=new T.Shape();poly.forEach((p,i)=>{let q=project(...p);i?sh.lineTo(q[0],-q[1]):sh.moveTo(q[0],-q[1])});sh.closePath();let g=new T.ShapeGeometry(sh);g.rotateX(-Math.PI/2);const a=g.attributes.position;for(let i=0;i<a.count;i++){let lon=a.getX(i)/(scale*.88)+cx,lat=cy-a.getZ(i)/scale;a.setY(i,heightAt(lon,lat)+.07);}g.computeVertexNormals();let o=new T.Mesh(g,new T.MeshStandardMaterial({color:0x679ba9,roughness:.60,side:T.DoubleSide}));group.add(o);}
 const markers=[];
 function sprite(txt,x,y,z,accent='#527360',sz=9){let c=document.createElement('canvas');c.width=512;c.height=128;let ctx=c.getContext('2d');ctx.fillStyle=accent;ctx.beginPath();ctx.roundRect(4,12,504,102,23);ctx.fill();ctx.fillStyle='#fffaf0';ctx.font='bold 42px Microsoft YaHei';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(txt,256,64,490);let tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;let s=new T.Sprite(new T.SpriteMaterial({map:tx,depthTest:false}));s.scale.set(sz,sz*.25,1);s.position.set(x,y,z);group.add(s);return s;}
 for(let f of b.features){let q=f.properties.centroid||f.properties.center;if(!q||!inside(...q))continue;let p=project(...q);sprite(f.properties.name,p[0],heightAt(...q)+1.6,p[1],'#506b5c',8);}
 for(let p of places){let q=project(p.lon,p.lat),h=heightAt(p.lon,p.lat);let o=new T.Mesh(new T.SphereGeometry(.50,20,12),new T.MeshStandardMaterial({color:0xd7849a,emissive:0x9a495c,emissiveIntensity:.4}));o.position.set(q[0],h+.6,q[1]);group.add(o);markers.push({place:p,position:o.position.clone()});}
 return {group,markers,source:'真实行政区边界 · AWS/Mapzen DEM 高程 · OSM 道路与水系（地形垂直比例放大）'};
}
