import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const $=id=>document.getElementById(id),scene=new T.Scene(),camera=new T.PerspectiveCamera(63,innerWidth/innerHeight,.06,1300);
const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.45));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.14;$('view').appendChild(renderer.domElement);
scene.background=new T.Color(0x9ab1c8);scene.fog=new T.FogExp2(0x9ab1c8,.0016);scene.add(new T.HemisphereLight(0xd3e7ff,0x6e634e,2.6));const sun=new T.DirectionalLight(0xffe3b6,3.3);sun.position.set(-30,65,40);scene.add(sun);scene.add(sun.target);sun.castShadow=true;sun.shadow.camera.left=-26;sun.shadow.camera.right=26;sun.shadow.camera.top=26;sun.shadow.camera.bottom=-26;sun.shadow.camera.near=.2;sun.shadow.camera.far=110;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0003;sun.shadow.normalBias=.02;renderer.shadowMap.type=T.PCFSoftShadowMap;
let quality='high';try{quality=localStorage.getItem('hangzhou-race-quality')||'high'}catch{}
function applyQuality(){let high=quality==='high';renderer.setPixelRatio(Math.min(devicePixelRatio,high?1.65:1));renderer.shadowMap.enabled=high;renderer.shadowMap.autoUpdate=high;$('qualityBtn').textContent=high?'高清':'流畅';try{localStorage.setItem('hangzhou-race-quality',quality)}catch{}}
$('qualityBtn').onclick=()=>{quality=quality==='high'?'smooth':'high';applyQuality()};applyQuality();
async function fullScreen(){try{if(document.fullscreenElement){await document.exitFullscreen();return;}await document.documentElement.requestFullscreen?.();await screen.orientation?.lock?.('landscape');}catch{}}
$('fullscreenBtn').onclick=fullScreen;$('rotateFull').onclick=fullScreen;
const mat=(c,rough=.7,metal=0,emit=0)=>new T.MeshStandardMaterial({color:c,roughness:rough,metalness:metal,emissive:emit,emissiveIntensity:emit?1.5:0});
const dark=mat(0x27354b),road=mat(0x5b606e,.86),white=mat(0xe4f3ff,.5),neon=mat(0x08d8fc,.3,.2,0x0089bc),pink=mat(0xff327e,.4,.2,0xaa1059),glass=mat(0x0b253c,.15,.66);
function box(g,x,y,z,w,h,d,m){let o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);g.add(o);return o;}
// A point-to-point route: city boulevard, bridge, mountain switchbacks and a tunnel.
const envScene=new T.Scene();envScene.background=new T.Color(0x3a5576);
for(const [x,y,z,w,h,c] of [[0,12,0,14,8,0xe7f4ff],[-9,3,0,6,15,0x71ddff],[9,4,0,8,15,0xff759f],[0,3,-10,10,8,0xffd8ac]]){let m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:c}));m.position.set(x,y,z);m.lookAt(0,1,0);envScene.add(m);}
const pmrem=new T.PMREMGenerator(renderer);scene.environment=pmrem.fromScene(envScene,.045).texture;pmrem.dispose();
const surface=document.createElement('canvas');surface.width=surface.height=256;const sx=surface.getContext('2d');sx.fillStyle='#777b82';sx.fillRect(0,0,256,256);for(let i=0;i<14000;i++){let v=75+Math.random()*95|0;sx.fillStyle='rgba('+v+','+v+','+(v+3)+',.34)';sx.fillRect(Math.random()*256,Math.random()*256,1.4,1.3);}const pavement=new T.CanvasTexture(surface);pavement.wrapS=pavement.wrapT=T.RepeatWrapping;pavement.colorSpace=T.SRGBColorSpace;road.map=pavement;road.needsUpdate=true;
const sky=new T.Mesh(new T.SphereGeometry(950,28,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{},vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`
varying vec3 v;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(a),hash(a+vec2(1.,0.)),f.x),mix(hash(a+vec2(0.,1.)),hash(a+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){return noise(p)*.55+noise(p*2.1)*.27+noise(p*4.3)*.12+noise(p*8.3)*.06;}
void main(){vec3 d=normalize(v);float h=max(d.y,0.);vec3 col=mix(vec3(.85,.79,.66),vec3(.20,.47,.73),pow(h,.48));vec3 sd=normalize(vec3(-.7,.35,.45));float sun=max(dot(d,sd),0.);col+=vec3(.92,.59,.31)*pow(sun,18.)*.39;col+=vec3(1.,.85,.62)*smoothstep(.9975,.9991,sun);vec2 uv=d.xz/max(.12,d.y+.12)*2.3;float cl=smoothstep(.55,.72,fbm(uv))*smoothstep(.04,.27,d.y);col=mix(col,vec3(.97,.91,.83),cl*.88);gl_FragColor=vec4(col,1.);}
`}));
sky.frustumCulled=false;scene.add(sky);
const grain=document.createElement('canvas');grain.width=grain.height=128;const gc=grain.getContext('2d');gc.fillStyle='#929085';gc.fillRect(0,0,128,128);for(let i=0;i<5000;i++){let v=80+Math.random()*100|0;gc.fillStyle='rgba('+v+','+v+','+v+',.25)';gc.fillRect(Math.random()*128,Math.random()*128,2,2);}const grainTex=new T.CanvasTexture(grain);grainTex.wrapS=grainTex.wrapT=T.RepeatWrapping;grainTex.repeat.set(3,3);grainTex.colorSpace=T.SRGBColorSpace;
const ground=new T.Mesh(new T.PlaneGeometry(2600,2600),mat(0x6e8063));ground.rotation.x=-Math.PI/2;ground.position.set(300,-2,280);scene.add(ground);
// Original mountain rally course, with tight switchbacks, climbs, descent and tunnel.
const controls=[
 [0,0,0],[0,2,75],[-12,4,140],[24,7,205],[88,10,230],[155,17,225],
 [218,23,185],[229,28,138],[195,34,110],[132,42,117],[85,50,151],[65,59,194],
 [100,68,254],[169,78,292],[241,88,285],[302,98,249],[337,108,194],
 [325,116,152],[281,124,134],[237,133,151],[212,141,195],[229,151,241],
 [296,164,295],[374,173,331],[443,184,314],[479,193,265],[477,203,208],
 [435,213,172],[383,220,181],[343,227,224],[358,231,272],[414,237,360],
 [497,240,412],[552,238,398],[583,229,344],[602,214,277],[644,200,224],
 [701,183,240],[729,168,296],[710,152,349],[672,135,383],[639,120,437],
 [656,103,498],[726,85,531],[794,68,516],[841,53,466],[855,35,401],
 [910,20,358],[982,8,374],[1042,0,425]
];
const route=new T.CatmullRomCurve3(controls.map(p=>new T.Vector3(...p)),false,'centripetal'),N=1200,width=5.6,points=route.getSpacedPoints(N);
// Deliberate roller hills, ramped crests and dips embedded in the road surface.
const gradeFeatures=[{f:.042,w:.019,h:9},{f:.091,w:.026,h:-6},{f:.155,w:.026,h:14},{f:.27,w:.028,h:12},{f:.33,w:.021,h:-8},{f:.44,w:.03,h:19},{f:.52,w:.022,h:-10},{f:.71,w:.024,h:13},{f:.79,w:.028,h:-12},{f:.91,w:.023,h:11}];
for(let i=0;i<=N;i++){let t=i/N;for(let g of gradeFeatures){let d=Math.abs(t-g.f)/g.w;if(d<1)points[i].y+=g.h*Math.pow(Math.cos(d*Math.PI/2),2);}}
const length=points.slice(1).reduce((sum,p,i)=>sum+p.distanceTo(points[i]),0);
const stages=[{name:'发车 · 河谷热身',end:.15},{name:'第一赛段 · 叠浪发卡弯',end:.36},{name:'第二赛段 · 云端连续弯',end:.58},{name:'第三赛段 · 高山隧道',end:.67},{name:'第四赛段 · 峡谷下坡',end:.87},{name:'终点冲刺 · 山谷长直道',end:1}];
function indexAt(f){return Math.round(N*f);}
const normals=points.map((p,i)=>{let d=points[Math.min(i+1,N)].clone().sub(points[Math.max(i-1,0)]).normalize();return new T.Vector3(d.z,0,-d.x).normalize()});
function lane(i,off=0,y=.06){return points[i].clone().addScaledVector(normals[i],off).add(new T.Vector3(0,y,0));}
function strip(o1,o2,m,y=.05){
 let v=[],idx=[],uv=[];for(let i=0;i<=N;i++){for(let off of [o1,o2]){let p=lane(i,off,y);v.push(p.x,p.y,p.z);uv.push(off/4,i*length/N/4)}if(i<N){let k=2*i;idx.push(k,k+1,k+2,k+1,k+3,k+2)}}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(idx);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();let mesh=new T.Mesh(g,m);mesh.material.side=T.DoubleSide;mesh.receiveShadow=true;scene.add(mesh);
}
strip(-width,width,road);strip(-width-.23,-width,white,.085);strip(width,width+.23,white,.085);strip(-width-.65,-width-.23,dark,.04);strip(width+.23,width+.65,dark,.04);
const gravel=mat(0x968c75,.95),grass=mat(0x596945,.95),rock=mat(0x786d5f,.92),rail=mat(0x9eabb1,.4,.55),orange=mat(0xffc36b,.5,.1,0x884515),yellow=mat(0xffd682,.5),concrete=mat(0x727f8e,.8);
function safeSpot(p,radius=1,height=2,ignoreIndex=-100){return !points.some((q,j)=>Math.abs(j-ignoreIndex)>7&&Math.abs(q.y-p.y)<height&&Math.hypot(q.x-p.x,q.z-p.z)<width+radius+.75);}
function place(i,off,y,w,h,d,m){let p=lane(i,off,y);if(Math.abs(off)>width+.5&&!safeSpot(p,Math.min(4,Math.max(w,d)*.35),Math.max(2,h/2),i))return new T.Object3D();let o=box(scene,p.x,p.y,p.z,w,h,d,m);let v=points[Math.min(i+1,N)].clone().sub(points[Math.max(i-1,0)]);o.rotation.y=Math.atan2(v.x,v.z);return o;}
function terrainRibbon(side,off1,off2,material){let v=[],ind=[];for(let i=0;i<=N;i++){let p=lane(i,side*off1,-.12),q=lane(i,side*off2,-.6-Math.abs(Math.sin(i*.09))*3.5);v.push(p.x,p.y,p.z,q.x,q.y,q.z);if(i<N){let k=2*i;ind.push(k,k+1,k+2,k+1,k+3,k+2);}}let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ind);g.computeVertexNormals();material.side=T.DoubleSide;scene.add(new T.Mesh(g,material));}
for(let side of [-1,1]){terrainRibbon(side,width+.65,width+3.4,gravel);terrainRibbon(side,width+3.4,width+11,grass);}
for(let i=4;i<N;i+=7){place(i,0,.09,.15,.035,2.6,yellow);}
for(let i=7;i<N;i+=12){for(let side of [-1,1]){place(i,side*(width+.9),.58,.13,1.16,.16,rail);place(i,side*(width+.9),.95,.18,.21,Math.min(7,length/N*12),rail);if(i%24===7)place(i,side*(width+.9),1.09,.23,.14,.32,orange);}}
// Mountain terrain: graded shoulder follows the lower course elevation near each bend.
function hillHeight(x,z){let closest=Infinity,alt=0,nearLower=Infinity;for(let i=0;i<=N;i+=2){let p=points[i],d=(p.x-x)**2+(p.z-z)**2;if(d<closest){closest=d;alt=p.y;}if(d<23**2)nearLower=Math.min(nearLower,p.y);}let distance=Math.sqrt(closest);if(nearLower<Infinity)alt=Math.min(alt,nearLower);let relief=distance<23?0:(Math.sin(x*.025)*Math.cos(z*.021)+Math.sin((x+z)*.012))*Math.min(20,(distance-12)*.18);return Math.max(-2,alt-4.4+relief-Math.max(0,distance-42)*.19);}
const tv=[],ti=[],tc=[],tu=[],gx=151,gz=101,baseCol=new T.Color(0x697b59),highCol=new T.Color(0x917e66);
for(let j=0;j<gz;j++)for(let i=0;i<gx;i++){let x=-110+i*9,z=-170+j*9,y=hillHeight(x,z);tv.push(x,y,z);tu.push(x/30,z/30);let c=baseCol.clone().lerp(highCol,T.MathUtils.clamp((y+Math.sin(x*.05)*10)/230,0,1));tc.push(c.r,c.g,c.b);}
for(let j=0;j<gz-1;j++)for(let i=0;i<gx-1;i++){let a=j*gx+i;ti.push(a,a+gx,a+1,a+1,a+gx,a+gx+1);}
const terrainGeo=new T.BufferGeometry();terrainGeo.setAttribute('position',new T.Float32BufferAttribute(tv,3));terrainGeo.setAttribute('color',new T.Float32BufferAttribute(tc,3));terrainGeo.setIndex(ti);terrainGeo.setAttribute('uv',new T.Float32BufferAttribute(tu,2));terrainGeo.computeVertexNormals();const terrainMesh=new T.Mesh(terrainGeo,new T.MeshStandardMaterial({vertexColors:true,roughness:.93,side:T.DoubleSide,map:grainTex,bumpMap:grainTex,bumpScale:.14}));terrainMesh.receiveShadow=true;scene.add(terrainMesh);
const peaks=new T.Group();scene.add(peaks);
const rockTex=document.createElement('canvas');rockTex.width=rockTex.height=256;const rc=rockTex.getContext('2d');rc.fillStyle='#a39c90';rc.fillRect(0,0,256,256);
for(let i=0;i<13000;i++){let v=72+Math.random()*128|0;rc.fillStyle='rgba('+v+','+v+','+Math.max(0,v-12)+',.30)';rc.fillRect(Math.random()*256,Math.random()*256,Math.random()*6+1,Math.random()*2+1);}
for(let i=0;i<55;i++){let y=Math.random()*256;rc.strokeStyle='rgba(65,55,45,.30)';rc.lineWidth=.8+Math.random()*1.5;rc.beginPath();rc.moveTo(0,y);for(let x=0;x<256;x+=17)rc.lineTo(x,y+Math.sin(x*.047+i)*3+x*.05);rc.stroke();}
const rt=new T.CanvasTexture(rockTex);rt.colorSpace=T.SRGBColorSpace;rt.wrapS=rt.wrapT=T.RepeatWrapping;rt.repeat.set(3,2);rock.map=rt;rock.bumpMap=rt;rock.bumpScale=.38;rock.needsUpdate=true;
function cragGeometry(){const g=new T.IcosahedronGeometry(1,3),a=g.attributes.position;for(let i=0;i<a.count;i++){let x=a.getX(i),y=a.getY(i),z=a.getZ(i),n=1+.12*Math.sin(13*x+3*y)*Math.sin(11*z+4*y)+.05*Math.cos(29*x+19*z);a.setXYZ(i,x*n,y*n,z*n);}g.computeVertexNormals();return g;}
const crag=cragGeometry();
for(let i=14;i<N;i+=16){let side=i%3===0?-1:1,off=side*(22+(i%9)*2),p=lane(i,off);let h=8+(i%17)*.65;if(points.some(q=>(q.x-p.x)**2+(q.z-p.z)**2<18**2&&Math.abs(q.y-p.y)<h+9))continue;let mountain=new T.Mesh(crag.clone(),rock);mountain.position.set(p.x,hillHeight(p.x,p.z)+h*.28,p.z);mountain.scale.set(7+(i%6),h,8+(i%8));mountain.rotation.y=i*.37;peaks.add(mountain);if(i%2===0){for(let s of [-1,1]){let q=lane(i,s*(width+7));if(!safeSpot(q,2,5))continue;let trunk=new T.Mesh(new T.CylinderGeometry(.10,.20,2.6,7),mat(0x6b5040));trunk.position.set(q.x,hillHeight(q.x,q.z)+1.3,q.z);scene.add(trunk);let top=new T.Mesh(new T.ConeGeometry(1.55,4.3,7),grass);top.position.set(q.x,hillHeight(q.x,q.z)+3.5,q.z);scene.add(top);}}}
for(let j=0;j<22;j++){let a=j*Math.PI*2/22,x=450+Math.cos(a)*710,z=245+Math.sin(a)*610;let h=60+(j*31%220);let mountain=new T.Mesh(new T.ConeGeometry(1,1,7),mat(j%2?0x738173:0x8c9990,.96));mountain.position.set(x,h/2-12,z); mountain.scale.set(100,h,150);mountain.rotation.y=j*.8;scene.add(mountain);}
for(let i=indexAt(.58);i<indexAt(.67);i+=4){place(i,-width-1,2.5,.75,5,8,concrete);place(i,width+1,2.5,.75,5,8,concrete);place(i,0,5.3,width*2+3,.55,8,dark);place(i,0,5.0,4,.11,.23,neon);}
for(let f of [0,.15,.36,.58,.67,.87,.995]){let i=Math.max(1,Math.min(N-1,indexAt(f)));for(let s of [-1,1])place(i,s*(width+1),2.6,.35,5.2,.4,dark);place(i,0,5.2,width*2+2.5,.55,.7,dark);place(i,0,4.94,width*2,.15,.45,neon);}
// Landscape highlights; keep every decoration outside the cleared driving corridor.
const waterM=new T.MeshPhysicalMaterial({color:0x45b6bc,roughness:.16,metalness:.16,clearcoat:1,transparent:true,opacity:.8});
const foamM=new T.MeshBasicMaterial({color:0xc2f7ff,transparent:true,opacity:.55});
const falls=[];
function scenicSpot(i,side,offset,radius,height){for(let k=offset;k<=offset+60;k+=5){let p=lane(i,side*k);if(safeSpot(p,radius,height))return p;}return null;}
function waterfall(i,side){let p=scenicSpot(i,side,22,14,35);if(!p)return;let base=hillHeight(p.x,p.z),h=25;let cluster=new T.Group();cluster.position.set(p.x,base,p.z);cluster.rotation.y=Math.atan2(points[i].x-p.x,points[i].z-p.z);scene.add(cluster);
 const stone=new T.Mesh(crag.clone(),rock);stone.scale.set(11,h/2+3,6.5);stone.position.set(0,h/2-1,-3.5);cluster.add(stone);
 for(let x of [-4,0,4]){let column=new T.Mesh(new T.PlaneGeometry(3.4,h),new T.MeshPhysicalMaterial({color:0x99e4ed,roughness:.22,metalness:.1,transparent:true,opacity:.78,side:T.DoubleSide}));column.position.set(x,h/2,3);cluster.add(column);}
 const pool=new T.Mesh(new T.CircleGeometry(12,40),waterM);pool.position.set(0,.15,5);pool.rotation.x=-Math.PI/2;pool.scale.y=.55;cluster.add(pool);
 for(let k=0;k<8;k++){let streak=box(cluster,-4.6+(k%5)*2.3,Math.random()*h,3.12,.17,3+.7*(k%3),.04,foamM);falls.push({streak,h,phase:k*.13});}
 for(let j=0;j<7;j++){let mist=new T.Mesh(new T.SphereGeometry(1.05,12,8),foamM);mist.scale.set(1.4,.45,1);mist.position.set(-5+j*1.7,.7,4+Math.sin(j)*2);cluster.add(mist);}
}
waterfall(indexAt(.20),1);waterfall(indexAt(.77),-1);
for(let f of [.04,.49,.94]){let i=indexAt(f),p=scenicSpot(i,f>.5?-1:1,20,10,4);if(!p)continue;let y=hillHeight(p.x,p.z);const lake=new T.Mesh(new T.CircleGeometry(13,48),waterM);lake.rotation.x=-Math.PI/2;lake.scale.y=.64;lake.position.set(p.x,y+.15,p.z);scene.add(lake);for(let k=0;k<5;k++){let a=k*1.26;let lamp=box(scene,p.x+Math.cos(a)*9,y+.7,p.z+Math.sin(a)*6,.24,1.4,.24,orange);}}
const flower=mat(0xffadc5,.48,0,0x552943),leaf=mat(0x476b47,.9);
for(let i=23;i<N;i+=27){let side=i%2?1:-1,p=scenicSpot(i,side,10,2,5);if(!p)continue;let y=hillHeight(p.x,p.z);let trunk=new T.Mesh(new T.CylinderGeometry(.15,.28,3.1,9),mat(0x6b4e3f));trunk.position.set(p.x,y+1.55,p.z);scene.add(trunk);let bloom=i%3===0?flower:leaf;for(let j=0;j<3;j++){let crown=new T.Mesh(new T.IcosahedronGeometry(1.4,1),bloom);crown.position.set(p.x+Math.sin(j*2.1)*.9,y+3.4+Math.cos(j)*.5,p.z+Math.cos(j*2.1)*.9);scene.add(crown);}}
// Distant mixed forest and meadow detail, with instancing for mobile performance.
const dummy=new T.Object3D(),treeTrunk=new T.InstancedMesh(new T.CylinderGeometry(.12,.26,3.1,8),mat(0x6c5644),560),treeCanopy=new T.InstancedMesh(new T.ConeGeometry(1.75,4.7,13,3),mat(0x507449,.85),1120),bushes=new T.InstancedMesh(new T.IcosahedronGeometry(.8,1),mat(0x71964f,.95),820),wildFlowers=new T.InstancedMesh(new T.IcosahedronGeometry(.17,0),mat(0xffc9d8,.5,0,0x4d1d2d),800);
let nt=0,nc=0,nb=0,nf=0;function stamp(mesh,index,x,y,z,sx,sy,sz,angle=0){dummy.position.set(x,y,z);dummy.rotation.set(0,angle,0);dummy.scale.set(sx,sy,sz);dummy.updateMatrix();mesh.setMatrixAt(index,dummy.matrix);}
let seed=87423;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
for(let k=0;k<1300;k++){let index=Math.min(N-1,Math.floor(rand()*N)),side=rand()<.5?-1:1,dist=13+rand()*68,p=lane(index,side*dist);let radius=2.4;if(!safeSpot(p,radius,12)||nt>=560)continue;let groundY=hillHeight(p.x,p.z),h=.65+rand()*1.1;
 stamp(treeTrunk,nt++,p.x,groundY+1.55*h,p.z,h,h,h,rand()*7);
 stamp(treeCanopy,nc++,p.x,groundY+3.7*h,p.z,h,h,h,rand()*7);stamp(treeCanopy,nc++,p.x,groundY+5.4*h,p.z,h*.72,h*.73,h*.72,rand()*7);
 let shade=new T.Color().setHSL(.22+rand()*.08,.36+rand()*.16,.24+rand()*.15);treeCanopy.setColorAt(nc-2,shade);treeCanopy.setColorAt(nc-1,shade);
}
for(let k=0;k<2300;k++){let index=Math.floor(rand()*N),side=rand()<.5?-1:1,p=lane(index,side*(8+rand()*20));if(!safeSpot(p,1.1,3))continue;let y=hillHeight(p.x,p.z);if(nb<820){let h=.5+rand()*.6;stamp(bushes,nb++,p.x,y+.55*h,p.z,h,h*.85,h,rand()*6);}if(nf<800){stamp(wildFlowers,nf++,p.x+.2,y+.72,p.z,.9,.9,1);}}
for(let [mesh,count] of [[treeTrunk,nt],[treeCanopy,nc],[bushes,nb],[wildFlowers,nf]]){mesh.count=count;mesh.instanceMatrix.needsUpdate=true;scene.add(mesh);}
const phrases=['遇见你，是我最幸运的事','我们一起搞怪，一起快乐','你在身边，就是最温柔的风景','世界需要拥抱、理解，以及爱','我的副驾位置，永远留给你','你想去哪里，我就陪你去哪里','好好生活，和你并肩奔赴未来','山路再长，终点也还是你'];
let photos=[];try{photos=JSON.parse(localStorage.getItem('ourhangzhou-drive-photos')||'[]')}catch{}
const boards=[];
function boardTexture(text,photo){let c=document.createElement('canvas');c.width=1024;c.height=512;let ctx=c.getContext('2d');function draw(img){let g=ctx.createLinearGradient(0,0,1024,512);g.addColorStop(0,'#11273d');g.addColorStop(1,'#3d2046');ctx.fillStyle=g;ctx.fillRect(0,0,1024,512);if(img){let ratio=Math.min(900/img.width,354/img.height);ctx.save();ctx.globalAlpha=.32;ctx.filter='blur(15px)';let cover=Math.max(1024/img.width,512/img.height);ctx.drawImage(img,(1024-img.width*cover)/2,(512-img.height*cover)/2,img.width*cover,img.height*cover);ctx.restore();ctx.drawImage(img,(1024-img.width*ratio)/2,15,img.width*ratio,img.height*ratio);}else{ctx.fillStyle='#eac6e7';ctx.font='90px serif';ctx.textAlign='center';ctx.fillText('♥',512,222);ctx.font='24px system-ui';ctx.fillText('OUR HANGZHOU / PIG & FROG',512,275);}ctx.fillStyle='#fff5ed';ctx.textAlign='center';ctx.font='bold 41px Microsoft YaHei';ctx.fillText(text,512,446,950);ctx.strokeStyle='#72e5ff';ctx.lineWidth=9;ctx.strokeRect(8,8,1008,496);texture.needsUpdate=true}let texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;draw(null);if(photo){let img=new Image();img.onload=()=>draw(img);img.src=photo;}return texture;}
function addBoard(i,side,text,n){let p=lane(i,side*13);for(let off=13;off<=35&&!safeSpot(p,6,6);off+=3)p=lane(i,side*off);if(!safeSpot(p,6,6))p=lane(i,-side*26);let d=points[i+1].clone().sub(points[i-1]).normalize(),group=new T.Group();group.position.set(p.x,p.y-.06,p.z);group.rotation.y=Math.atan2(-d.x,-d.z);scene.add(group);for(let x of [-3.6,3.6])box(group,x,1.8,0,.19,3.6,.2,dark);box(group,0,4.4,0,11.4,5.7,.25,dark);let mesh=new T.Mesh(new T.PlaneGeometry(11.15,5.45),new T.MeshBasicMaterial({map:boardTexture(text,photos[n]),side:T.DoubleSide}));mesh.position.set(0,4.4,.14);group.add(mesh);boards.push({mesh,text,n});}
[.035,.14,.25,.37,.49,.72,.85,.945].forEach((f,n)=>addBoard(indexAt(f),n%2?1:-1,phrases[n],n));
$('photoFiles').addEventListener('change',async e=>{let files=[...e.target.files].slice(0,8);let newPhotos=await Promise.all(files.map(f=>new Promise((resolve,reject)=>{let reader=new FileReader();reader.onload=()=>{let img=new Image();img.onload=()=>{let c=document.createElement('canvas');let scale=Math.min(1,800/img.width,600/img.height);c.width=Math.max(1,Math.round(img.width*scale));c.height=Math.max(1,Math.round(img.height*scale));c.getContext('2d').drawImage(img,0,0,c.width,c.height);resolve(c.toDataURL('image/jpeg',.8));};img.onerror=reject;img.src=reader.result;};reader.onerror=reject;reader.readAsDataURL(f)}))).catch(()=>null);if(!newPhotos)return;photos=newPhotos;try{localStorage.setItem('ourhangzhou-drive-photos',JSON.stringify(photos))}catch{}for(let b of boards){b.mesh.material.map.dispose();b.mesh.material.map=boardTexture(b.text,photos[b.n]);b.mesh.material.needsUpdate=true}$('photoStatus').textContent='已加入 '+photos.length+' 张专属照片';});
// Private photo bundle: only an authenticated AES-GCM decryption key carried in
// the URL fragment can recover the photos. The fragment is never sent to the host.
async function unlockMemories(){
 let keyText=new URLSearchParams(location.hash.slice(1)).get('memories');
 if(!keyText){try{keyText=localStorage.getItem('ourhangzhou-memories-key')}catch{}}
 if(!keyText)return;
 const status=$('photoStatus');
 try{
  if(!/^[A-Za-z0-9_-]{43}$/.test(keyText))throw new Error('Invalid key');
  status.textContent='正在解锁 8 张专属回忆…';
  const value=keyText.replace(/-/g,'+').replace(/_/g,'/')+'=';
  const bytes=Uint8Array.from(atob(value),c=>c.charCodeAt(0));
  const key=await crypto.subtle.importKey('raw',bytes,'AES-GCM',false,['decrypt']);
  const response=await fetch('./couple-memories.enc');if(!response.ok)throw new Error('Could not load memories');
  const cipher=new Uint8Array(await response.arrayBuffer());
  const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:cipher.slice(0,12)},key,cipher.slice(12));
  const files=JSON.parse(new TextDecoder().decode(plain));if(!Array.isArray(files)||files.length!==8||files.some(x=>typeof x!=='string'||!x.startsWith('data:image/jpeg;base64,')))throw new Error('Invalid photo album');
  photos=files;
  for(const b of boards){b.mesh.material.map.dispose();b.mesh.material.map=boardTexture(b.text,photos[b.n]);b.mesh.material.needsUpdate=true;}
  try{localStorage.setItem('ourhangzhou-memories-key',keyText)}catch{}
  status.textContent='已解锁 8 / 8 张专属回忆 · 沿途发现你们的照片';
 }catch{status.textContent='无法解锁专属照片，请检查专属链接，或选择本机照片。';}
}
unlockMemories();
const cars=[{name:'法拉利 488 风格',color:0xe83236,max:67,acc:25,steer:1.37,desc:'意式流线超跑',type:'ferrari'},{name:'兰博基尼 Huracán 风格',color:0x9fe827,max:70,acc:26,steer:1.33,desc:'楔形锐利超跑',type:'lambo'},{name:'极氪 001 FR 风格',color:0xc1c8dc,max:53,acc:29,steer:1.62,desc:'电动猎装性能车',type:'zeekr'}];
let car=new T.Group();scene.add(car);const contact=new T.Mesh(new T.PlaneGeometry(4.5,6),new T.MeshBasicMaterial({map:(()=>{let c=document.createElement('canvas');c.width=c.height=64;let x=c.getContext('2d'),g=x.createRadialGradient(32,32,4,32,32,32);g.addColorStop(0,'rgba(5,11,17,.85)');g.addColorStop(1,'rgba(5,11,17,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new T.CanvasTexture(c)})(),transparent:true,depthWrite:false}));contact.rotation.x=-Math.PI/2;scene.add(contact);let chosen=0,speed=0,heading=0,pos=new T.Vector3(),keys=new Set(),started=false,segment=0,progress=0,lapStart=0,finished=false,best=Number(localStorage.getItem('hangzhou-rally-best-v2')||0),viewMode=0,stageIndex=0,stageStart=0,stageTimes=[];
function loft(sections,m){let v=[],ids=[],sides=24;for(let [z,wide,low,high] of sections){for(let j=0;j<sides;j++){let a=2*Math.PI*j/sides;v.push(Math.cos(a)*wide,(low+high)/2+Math.sin(a)*(high-low)/2,z);}}for(let k=0;k<sections.length-1;k++)for(let j=0;j<sides;j++){let a=k*sides+j,b=k*sides+(j+1)%sides,c=a+sides,d=b+sides;ids.push(a,b,c,b,d,c);}for(let end of [0,sections.length-1])for(let j=1;j<sides-1;j++){let a=end*sides;ids.push(a,a+j,a+j+1);}let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ids);g.computeVertexNormals();let mesh=new T.Mesh(g,m);mesh.material.side=T.DoubleSide;car.add(mesh);return mesh;}
function build(){while(car.children.length){let o=car.children[0];car.remove(o);o.geometry?.dispose();}let c=cars[chosen],body=new T.MeshPhysicalMaterial({color:c.color,roughness:.21,metalness:.7,clearcoat:1,clearcoatRoughness:.16}),rubber=mat(0x080b12),trim=mat(0x151c25,.33,.4),rim=mat(0xc1d0e0,.24,.75),rear=mat(0xff284c,.25,.2,0xe01225),head=mat(0xcffcff,.15,.2,0xa5dfff);
let wagon=c.type==='zeekr',sharp=c.type==='lambo';
loft([[-2.32,.93,.32,.64],[-2.08,1.07,.25,.77],[-1.95,1.12,.24,.83],[-.95,1.08,.22,.84],[.1,.97,.2,.76],[1.28,1.10,.25,sharp?.67:.74],[2.15,.95,.24,.48],[2.35,.61,.28,.4]],body);
loft(wagon?[[-1.84,.77,.81,1.36],[-1.25,.80,.81,1.58],[.5,.77,.76,1.54],[1.32,.66,.72,1.08]]:[[-1.45,.65,.73,.92],[-.83,.72,.77,sharp?1.17:1.27],[.02,.72,.74,sharp?1.22:1.30],[.85,.58,.66,.82]],glass);
for(let x of [-.91,.91]){box(car,x,.53,2.05,.42,.08,.2,head);box(car,x*.80,.60,-2.24,.42,.10,.13,rear);box(car,x,.36,.2,.16,.19,2.5,trim);let mirror=box(car,x*1.21,.92,.52,.27,.12,.18,body);for(let z of [-1.42,1.38]){let tire=new T.Mesh(new T.CylinderGeometry(.46,.46,.36,32),rubber);tire.rotation.z=Math.PI/2;tire.position.set(x*1.02,.46,z);car.add(tire);let wh=new T.Mesh(new T.CylinderGeometry(.31,.31,.37,20),rim);wh.rotation.z=Math.PI/2;wh.position.copy(tire.position);car.add(wh);for(let i=0;i<5;i++){let angle=i*Math.PI*2/5;let spoke=box(car,x*1.02+Math.sign(x)*.2,.46+Math.cos(angle)*.14,z+Math.sin(angle)*.14,.04,.25,.055,trim);spoke.rotation.x=angle;}}}
if(sharp){box(car,0,.84,-1.97,1.9,.09,.47,body);for(let x of [-.77,.77])box(car,x,.71,-2,.10,.26,.13,trim);}else if(!wagon)for(let x of [-.28,.28]){let exhaust=new T.Mesh(new T.CylinderGeometry(.115,.115,.22,14),rim);exhaust.rotation.x=Math.PI/2;exhaust.position.set(x,.28,-2.30);car.add(exhaust);let tip=new T.Mesh(new T.CircleGeometry(.079,14),trim);tip.position.set(x,.28,-2.415);tip.rotation.y=Math.PI;car.add(tip);}
box(car,0,.37,2.16,1.18,.21,.16,trim);box(car,0,.32,-2.25,1.65,.20,.12,trim);for(let x of [-.6,-.3,0,.3,.6])box(car,x,.21,-2.26,.055,.2,.38,trim);box(car,0,.17,0,1.73,.045,3.7,neon);car.traverse(o=>{if(o.isMesh)o.castShadow=true;});
}
function reset(){pos.copy(lane(5,0,.03));heading=Math.atan2(points[6].x-points[5].x,points[6].z-points[5].z);speed=0;segment=5;progress=0;finished=false;lapStart=performance.now();stageStart=lapStart;stageIndex=0;stageTimes=[];$('remaining').textContent=(length/1000).toFixed(2)+' km';$('routeStatus').textContent=stages[0].name;$('stageInfo').textContent='第 1 / 6 段';build();}
cars.forEach((c,i)=>{let b=document.createElement('button');b.innerHTML='<span class="swatch" style="background:#'+c.color.toString(16).padStart(6,'0')+'"></span><b>'+c.name+'</b><small>'+c.desc+'</small>';b.onclick=()=>{chosen=i;document.querySelectorAll('#cars button').forEach((x,j)=>x.classList.toggle('selected',i===j));build()};$('cars').appendChild(b);});$('cars').firstChild.classList.add('selected');$('start').onclick=()=>{started=true;reset();$('garage').classList.add('hide')};$('garageBtn').onclick=()=>{started=false;keys.clear();$('garage').classList.remove('hide')};
addEventListener('keydown',e=>{let k=e.key.toLowerCase();if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();if(k==='v'&&!e.repeat)cycleView();if(k==='r'&&!e.repeat)recover();keys.add(k)});addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));addEventListener('blur',()=>keys.clear());
for(let b of document.querySelectorAll('[data-key]')){let k=b.dataset.key;b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(k);b.classList.add('on')});for(let t of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(t,()=>{keys.delete(k);b.classList.remove('on')});}
const down=(...k)=>k.some(x=>keys.has(x));
const viewNames=['第三人称','第一人称','引擎盖视角'];
function cycleView(){viewMode=(viewMode+1)%viewNames.length;$('viewBtn').textContent=viewNames[viewMode];$('cockpit').classList.toggle('hide',viewMode!==1);}
function recover(){if(!started||finished)return;pos.copy(lane(segment,0,.03));let a=points[Math.max(0,segment-1)],b=points[Math.min(N,segment+1)];heading=Math.atan2(b.x-a.x,b.z-a.z);speed=0;}
$('viewBtn').onclick=cycleView;$('resetBtn').onclick=recover;
const map=$('miniMap'),ctx=map.getContext('2d');const minX=Math.min(...points.map(p=>p.x)),maxX=Math.max(...points.map(p=>p.x)),minZ=Math.min(...points.map(p=>p.z)),maxZ=Math.max(...points.map(p=>p.z));const mscale=Math.min((map.width-26)/(maxX-minX),(map.height-26)/(maxZ-minZ)),mx=(map.width-(maxX-minX)*mscale)/2,mz=(map.height-(maxZ-minZ)*mscale)/2;
const project=p=>[mx+(p.x-minX)*mscale,map.height-mz-(p.z-minZ)*mscale];
function drawMap(){ctx.clearRect(0,0,map.width,map.height);ctx.fillStyle='#112438';ctx.fillRect(0,0,map.width,map.height);ctx.strokeStyle='#56738c';ctx.lineWidth=5;ctx.lineJoin='round';ctx.lineCap='round';ctx.beginPath();points.forEach((p,i)=>{let [x,y]=project(p);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.stroke();ctx.strokeStyle='#7fe3ff';ctx.lineWidth=3;ctx.beginPath();for(let i=0;i<=segment;i++){let [x,y]=project(points[i]);i?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke();for(let f of [0,.15,.36,.58,.67,.87,1]){let [x,y]=project(points[indexAt(f)]);ctx.fillStyle=f===1?'#ffd58a':'#c8ddea';ctx.beginPath();ctx.arc(x,y,3.2,0,7);ctx.fill()}let [x,y]=project(pos);ctx.save();ctx.translate(x,y);ctx.rotate(heading);ctx.fillStyle='#ff5d88';ctx.strokeStyle='#ffd1e0';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(0,-8);ctx.lineTo(-5,6);ctx.lineTo(0,3);ctx.lineTo(5,6);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();}
function batchStatic(){scene.updateMatrixWorld(true);let groups=new Map();for(let o of [...scene.children]){if(!o.isMesh||o.isInstancedMesh||o===sky||o===contact||o===terrainMesh||Array.isArray(o.material)||o.material.transparent||o.material.isShaderMaterial||o.geometry.type==='BufferGeometry')continue;let key=o.material.uuid+'|'+o.castShadow+'|'+o.receiveShadow;let list=groups.get(key)||[];list.push(o);groups.set(key,list);}for(let list of groups.values()){if(list.length<5)continue;let parts=list.map(o=>{let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrix);return g;});try{let joined=mergeGeometries(parts,false);if(!joined)continue;let mesh=new T.Mesh(joined,list[0].material);mesh.receiveShadow=list[0].receiveShadow;mesh.castShadow=list[0].castShadow;scene.add(mesh);for(let o of list){scene.remove(o);o.geometry.dispose();}}finally{parts.forEach(g=>g.dispose());}}}
batchStatic();
const elevationCanvas=$('elevationMap'),ectx=elevationCanvas.getContext('2d'),minY=Math.min(...points.map(p=>p.y)),maxY=Math.max(...points.map(p=>p.y));
function drawElevation(){let w=elevationCanvas.width,h=elevationCanvas.height;ectx.clearRect(0,0,w,h);ectx.fillStyle='#14283c';ectx.fillRect(0,0,w,h);ectx.beginPath();ectx.moveTo(0,h);for(let i=0;i<=N;i+=3)ectx.lineTo(i/N*w,h-4-(points[i].y-minY)/Math.max(1,maxY-minY)*(h-8));ectx.lineTo(w,h);ectx.closePath();let g=ectx.createLinearGradient(0,0,0,h);g.addColorStop(0,'#7bddb4');g.addColorStop(1,'#335879');ectx.fillStyle=g;ectx.fill();let x=segment/N*w;ectx.strokeStyle='#ffcf83';ectx.lineWidth=2;ectx.beginPath();ectx.moveTo(x,0);ectx.lineTo(x,h);ectx.stroke();}
let last=performance.now(),lastHud=0;reset();
function updateProgress(now){let current=segment/N;progress=Math.max(progress,current);let index=stages.findIndex(s=>current<=s.end);if(index<0)index=stages.length-1;if(index>stageIndex){stageTimes.push((now-stageStart)/1000);stageStart=now;stageIndex=index;}
if(!finished){$('routeStatus').textContent=stages[index].name;$('stageInfo').textContent='第 '+(index+1)+' / '+stages.length+' 段 · '+((now-stageStart)/1000).toFixed(1)+' s';}$('remaining').textContent=((1-current)*length/1000).toFixed(2)+' km';}
function frame(now){
 let dt=Math.min(.05,(now-last)/1000);last=now;
 if(started&&!finished){let c=cars[chosen],boost=down('shift'),throttle=down('w','arrowup'),brake=down('s','arrowdown',' '),steer=(down('a','arrowleft')?1:0)-(down('d','arrowright')?1:0);
 const roadAhead=points[Math.min(N,segment+1)],roadBehind=points[Math.max(0,segment-1)],grade=(roadAhead.y-roadBehind.y)/Math.max(.1,Math.hypot(roadAhead.x-roadBehind.x,roadAhead.z-roadBehind.z));const climb=grade*9.6;
 speed=Math.max(0,Math.min(c.max*(boost?1.18:1),speed+(throttle?c.acc*(boost?1.3:1):-3.8)*dt-(brake?28:0)*dt-climb*dt));
 heading+=steer*c.steer*dt*Math.min(1,speed/10);
 let next=pos.clone().add(new T.Vector3(Math.sin(heading)*speed*dt,0,Math.cos(heading)*speed*dt));
 function projectToRoad(p,from){let nearest=from,distance=Infinity,roadY=pos.y,cx=pos.x,cz=pos.z,tangent=new T.Vector3();
  for(let i=Math.max(0,from-5);i<Math.min(N,from+8);i++){const a=points[i],b=points[i+1],dx=b.x-a.x,dz=b.z-a.z,t=T.MathUtils.clamp(((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz),0,1);const x=a.x+t*dx,z=a.z+t*dz,d=(p.x-x)**2+(p.z-z)**2;if(d<distance){nearest=i+(t>.5?1:0);distance=d;roadY=T.MathUtils.lerp(a.y,b.y,t)+.09;cx=x;cz=z;tangent.set(dx,0,dz).normalize();}}
  return {nearest,distance,roadY,cx,cz,tangent};}
 let hit=projectToRoad(next,segment),limit=width-.65;
 if(hit.distance>limit*limit){
  // Remove only outward motion: a rubbing vehicle can still creep along the edge.
  const move=next.clone().sub(pos),forward=move.dot(hit.tangent),dir=forward<-.025?-1:1;
  const slide=Math.max(Math.abs(forward),throttle?2.4*dt:0)*dir;
  const edge=new T.Vector3(next.x-hit.cx,0,next.z-hit.cz).normalize();
  next.set(hit.cx+edge.x*limit,hit.roadY,hit.cz+edge.z*limit).addScaledVector(hit.tangent,slide);
  hit=projectToRoad(next,hit.nearest);if(hit.distance>limit*limit){let f=limit/Math.sqrt(hit.distance);next.x=hit.cx+(next.x-hit.cx)*f;next.z=hit.cz+(next.z-hit.cz)*f;}
  speed=Math.max(throttle?2.4:0,speed*Math.exp(-4.0*dt));
  const aligned=Math.atan2(hit.tangent.x*dir,hit.tangent.z*dir),angle=Math.atan2(Math.sin(aligned-heading),Math.cos(aligned-heading));heading+=angle*Math.min(.12,dt*1.8);
 }
 next.y=hit.roadY;pos.copy(next);segment=hit.nearest;
 updateProgress(now);if(segment>=N-2){finished=true;speed=0;let time=(now-lapStart)/1000;if(!best||time<best){best=time;try{localStorage.setItem('hangzhou-rally-best-v2',String(best));}catch{}}$('routeStatus').textContent='完成拉力赛 · '+time.toFixed(1)+' s';$('stageInfo').textContent='全程 '+(length/1000).toFixed(2)+' km';}
 }
 const slope=(points[Math.min(N,segment+1)].y-points[Math.max(0,segment-1)].y)/Math.max(.1,points[Math.min(N,segment+1)].distanceTo(points[Math.max(0,segment-1)]));car.position.copy(pos);car.rotation.set(-Math.asin(slope),heading,0,'YXZ');car.visible=viewMode!==1;contact.visible=viewMode!==1;contact.position.copy(pos);contact.position.y+=.006;contact.rotation.set(-Math.PI/2+Math.asin(slope),0,heading,'YXZ');sun.target.position.copy(pos);sun.position.copy(pos).add(new T.Vector3(-24,50,-18));sky.position.copy(camera.position);
 const fwd=new T.Vector3(Math.sin(heading),0,Math.cos(heading)),look=pos.clone().addScaledVector(fwd,18).add(new T.Vector3(0,1.3+slope*18,0));
 if(viewMode===0){let tail=pos.clone().addScaledVector(fwd,-7.1).add(new T.Vector3(0,3.4-slope*4,0));camera.position.lerp(tail,.58);camera.lookAt(pos.clone().addScaledVector(fwd,5).add(new T.Vector3(0,1.2+slope*5,0)));}
 else if(viewMode===1){camera.position.copy(pos).addScaledVector(fwd,.32).add(new T.Vector3(0,1.22,0));camera.lookAt(look);}
 else {camera.position.copy(pos).addScaledVector(fwd,1.7).add(new T.Vector3(0,.86,0));camera.lookAt(look);}
 if(now-lastHud>70){$('speedVignette').style.opacity=Math.min(.65,speed/85);$('speed').textContent=Math.round(speed*3.6);$('lap').textContent=Math.round(progress*100)+'%';$('best').textContent=best?best.toFixed(1)+'s':'--';$('cockpitSpeed').textContent=Math.round(speed*3.6);$('elevation').textContent=Math.round(pos.y)+' m';$('grade').textContent=(slope>=0?'+':'')+(slope*100).toFixed(0)+'%';drawMap();drawElevation();lastHud=now;}
 for(const f of falls){f.streak.position.y=f.h-((now*.010+f.phase*f.h)%f.h);}
 renderer.render(scene,camera);requestAnimationFrame(frame);
}requestAnimationFrame(frame);
window.__race={get snapshot(){return {position:pos.toArray(),heading,speed,segment,finished,waterfalls:falls.length,roadLength:length}}};
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
