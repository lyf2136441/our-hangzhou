import * as THREE from 'three';
import {makeAvatar,animateAvatar} from './avatars.js';
import {exterior,interior,places,polygonContains} from './world.js';
import {makeCityOverview} from './cityview.js';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
const T=THREE,$=s=>document.getElementById(s);
const mobile=matchMedia('(pointer:coarse)').matches||innerWidth<=700;
const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,mobile?1:1.5));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.06;
$('game').appendChild(renderer.domElement);
const scene=new T.Scene(), camera=new T.PerspectiveCamera(58,innerWidth/innerHeight,.08,9000);
let ambient=new T.HemisphereLight(0xdceffc,0xb2ac94,2.05);scene.add(ambient);
let sun=new T.DirectionalLight(0xffefd6,2.5);sun.castShadow=true;sun.shadow.mapSize.set(mobile?1024:2048,mobile?1024:2048);sun.shadow.camera.left=-30;sun.shadow.camera.right=30;sun.shadow.camera.top=30;sun.shadow.camera.bottom=-30;sun.shadow.camera.near=.1;sun.shadow.camera.far=100;sun.shadow.bias=-.00022;scene.add(sun,sun.target);
let fill=new T.DirectionalLight(0xcde8ff,.65);fill.position.set(-5,7,3);scene.add(fill);
const pig=makeAvatar('pig'),frog=makeAvatar('frog');scene.add(pig,frog);
let active=pig,partner=frog,world=null,area='westlake',sceneType='outdoor',showcase=false,overview=false,outerReturn=null,near=null,worldSwitch=false;
let keys=new Set(),dragging=false,lastX=0,lastY=0,yaw=Math.PI,pitch=.40,camDistance=5.8,clock=0,weather=0,paused=false,filmInterval=null;
let playerPos=new T.Vector3(0,0,8),partnerPos=new T.Vector3(.9,0,8),direction=new T.Vector3(0,0,1);
let state={money:2000,minutes:570,memories:[],items:[],checkedIn:false};
try{const v=JSON.parse(localStorage.getItem('ourhangzhou-v1'));if(v)state={...state,...v};}catch{}
function save(){try{localStorage.setItem('ourhangzhou-v1',JSON.stringify(state));}catch{}}
function toast(s){$('toast').textContent=s;$('toast').classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>$('toast').classList.remove('show'),2300);}
function ui(){let h=Math.floor(state.minutes/60)%24,m=Math.floor(state.minutes)%60;$('time').textContent=String(h).padStart(2,'0')+':'+String(m).padStart(2,'0');$('money').textContent='¥ '+state.money.toLocaleString('zh-CN');$('character').textContent=active===pig?'猪猪':'蛙蛙';$('floor').textContent=overview?'全域总览':showcase?'展厅':sceneType==='outdoor'?'室外':playerPos.y>2.9?'二层':'一层';}
function remember(s){if(!state.memories.includes(s))state.memories.push(s);save();toast('已记录：'+s);}
function clearWorld(){near=null;$('interaction').classList.remove('show');if(world?.group){scene.remove(world.group);world.group.traverse(o=>{if(o.geometry)o.geometry.dispose();});}world=null;}
const names={cinema:'湖畔影院',hotel:'栖湖酒店',mall:'晚风商场',cafe:'晚风咖啡馆',home:'我们的公寓',campus:'校园图书馆'};
async function switchScene(kind='outdoor',id=area,returnPosition=null){
 if(worldSwitch)return;worldSwitch=true;paused=true;$('loading').classList.remove('hide');closeOverlay();
 clearWorld();showcase=false;overview=false;$('showtag').classList.remove('show');sceneType=kind;area=id;
 try{
  world=kind==='outdoor'?await exterior(area):interior(kind);scene.add(world.group);
  let sp=returnPosition||world.spawn;playerPos.set(sp.x,kind==='outdoor'?(world.groundHeight?.(sp.x,sp.z)||0):0,sp.z);partnerPos.copy(playerPos).add(new T.Vector3(.75,0,.4));if(kind==='outdoor')partnerPos.y=world.groundHeight?.(partnerPos.x,partnerPos.z)||0;yaw=kind==='outdoor'&&area==='westlake'?Math.PI/2:0; pitch=.30;camDistance=kind==='outdoor'?5.1:3.7;
  active.visible=partner.visible=true;direction.set(0,0,-1);active.rotation.y=partner.rotation.y=kind==='outdoor'&&area==='westlake'?-Math.PI/2:Math.PI;
  $('place').textContent=kind==='outdoor'?places.find(p=>p.id===area)?.title||'杭州街区':names[kind];$('source').textContent=world.source;$('task').textContent=kind==='outdoor'?'在街区寻找影院、酒店或商场入口。':kind==='cinema'?'买爆米花，选择座位，或去二层休息区。':kind==='hotel'?'前台入住，沿楼梯登上二层双人客房。':kind==='mall'?'选购商品、喝奶茶，也可以上楼逛书店。':kind==='cafe'?'点一杯咖啡，和对方一起读书。':kind==='home'?'做饭、观影、上楼休息，记录共同生活。':'到图书馆自习，去二楼讨论室。';
  $('minisource').textContent=kind==='outdoor'?(world.map?'地理数据':'示范'):'楼层';
  applyLighting();ui();updateVisuals(true);toast('已到达'+$('place').textContent);
 }catch(e){console.error(e);toast('场景加载失败');}
 finally{worldSwitch=false;paused=false;$('loading').classList.add('hide');}
}
function applyLighting(){const indoor=sceneType!=='outdoor'||showcase;const night=(state.minutes/60<6||state.minutes/60>=19);if(!indoor){scene.background=new T.Color(night?0x203646:weather===1?0xbacbd0:0xc8e0eb);scene.fog=new T.Fog(scene.background,weather===1?100:350,weather===1?1100:7400);ambient.intensity=night?.92:weather===1?1.65:2.0;sun.intensity=night?.35:weather===1?1.05:2.45;sun.color.set(night?0x99bce9:0xffecd1);}else{scene.background=new T.Color(0xc4c3b4);scene.fog=null;ambient.intensity=2.35;sun.intensity=1.35;sun.color.set(0xfff2dc);}}
function collision(pos,level){
 if(!world)return false;
 const indoor=sceneType!=='outdoor';if(indoor&&(Math.abs(pos.x)>11.65||Math.abs(pos.z)>10.65))return true;
 if(!indoor&&!world.map&&(pos.x< -5.6||Math.abs(pos.z)>110||pos.x>67))return true;
 if(!indoor&&world.map&&(Math.abs(pos.x)>1050||Math.abs(pos.z)>1050))return true;
 for(let c of world.colliders){if(c.level!=null&&c.level!==level)continue;if(c.poly){if(polygonContains(pos,c.poly))return true;}else if(Math.abs(pos.x-c.x)<c.w/2+.22&&Math.abs(pos.z-c.z)<c.d/2+.22)return true;}
 return false;
}
function stairHeight(p,prev){if(!world?.stairs)return world?.groundHeight?.(p.x,p.z)||0;const s=world.stairs;
 const inX=Math.abs(p.x-s.x)<s.w/2+.03;
 if(inX&&p.z<=s.start&&p.z>=s.end){return Math.max(0,Math.min(s.H,(s.start-p.z)/(s.start-s.end)*s.H));}
 if(prev.y>s.H-.22){if(inX&&p.z>s.start+.08)return s.H;return s.H;}
 if(prev.y>.22&&prev.y<s.H-.22){if(inX&&p.z<s.end)return s.H;if(inX&&p.z>s.start)return 0;return prev.y;}
 return 0;
}
function canMove(cur,next){const ny=stairHeight(next,cur);if(world?.stairs){const s=world.stairs;let inNext=Math.abs(next.x-s.x)<s.w/2+.03&&next.z<s.start&&next.z>s.end;let inPrev=Math.abs(cur.x-s.x)<s.w/2+.03&&cur.z<s.start&&cur.z>s.end;if(inNext&&!inPrev&&cur.y<.2&&next.z<s.start-.52)return false;if(inNext&&!inPrev&&cur.y>s.H-.2&&next.z>s.end+.52)return false;let mid=cur.y>.20&&cur.y<s.H-.20;if(mid&&Math.abs(next.x-s.x)>s.w/2-.12)return false;if(cur.y>s.H-.15&&Math.abs(next.x-s.x)<s.w/2&&next.z>s.end&&next.z<s.start&&!((next.z<cur.z)||(cur.z<=s.end+.50)||(Math.abs(cur.x-s.x)<s.w/2)))return false;}
 if(collision(next,ny>2.9?1:0))return false;next.y=ny;return true;}
function findAction(){if(!world||showcase||overview)return null;let level=sceneType==='outdoor'?0:playerPos.y>2.9?1:0;let best=null,dist=2.65;
 for(let a of world.actions){if((a.level??0)!==level)continue;let d=Math.hypot(playerPos.x-a.x,playerPos.z-a.z);if(d<dist){dist=d;best=a;}}return best;}
function interaction(){near=findAction();let el=$('interaction');if(near){el.innerHTML='<span class="kbd">E</span> '+near.title+'<small>按 E 或点这里互动</small>';el.classList.add('show');el.style.pointerEvents='auto';el.onclick=doAction;}else{el.classList.remove('show');el.style.pointerEvents='none';}}
const albumKey='ourhangzhou-album-v1';
let photos=[];
try{photos=JSON.parse(localStorage.getItem(albumKey)||'[]');if(!Array.isArray(photos))photos=[];}catch{}
function saveAlbum(next){try{localStorage.setItem(albumKey,JSON.stringify(next));photos=next;return true;}catch{return false;}}
function takePhoto(){
 if(worldSwitch||!world||paused)return;
 renderer.render(scene,camera);
 const canvas=renderer.domElement,stamp=Date.now(),place=$('place').textContent;
 const thumb=document.createElement('canvas');
 thumb.width=Math.min(640,canvas.width);thumb.height=Math.round(canvas.height*thumb.width/canvas.width);
 thumb.getContext('2d').drawImage(canvas,0,0,thumb.width,thumb.height);
 const photo={id:stamp,place,time:$('time').textContent,image:thumb.toDataURL('image/jpeg',.8)};
 const stored=saveAlbum([photo,...photos].slice(0,24));
 let link=document.createElement('a');link.href=canvas.toDataURL('image/png');link.download='我们的杭州_回忆合照_'+stamp+'.png';link.click();
 remember(place+' · 合照');toast(stored?'合照已加入纪念相册':'相册空间不足，原图仍可下载');
}
function album(){
 showOverlay(panel('我们的纪念相册','每一张照片都是两个人的小故事。相册保留最近 24 张，拍照时同时下载原图。','<div class="albumGrid" id="albumGrid"></div>'));
 const grid=$('albumGrid');
 if(!photos.length){grid.textContent='还没有照片。在喜欢的地方点击拍照，收藏第一张合照吧。';return;}
 for(const photo of photos){
  const card=document.createElement('article');card.className='photoCard';
  const img=document.createElement('img');img.src=photo.image;img.alt=photo.place;img.loading='lazy';
  const caption=document.createElement('div');caption.className='photoCaption';
  const title=document.createElement('b');title.textContent=photo.place;
  const date=document.createElement('small');date.textContent=new Date(photo.id).toLocaleDateString('zh-CN')+' · 游戏时间 '+photo.time;
  const actions=document.createElement('div');actions.className='photoActions';
  const download=document.createElement('a');download.href=photo.image;download.download='我们的杭州_'+photo.id+'.jpg';download.textContent='保存相册图';
  const remove=document.createElement('button');remove.textContent='移除';remove.onclick=()=>{if(saveAlbum(photos.filter(p=>p.id!==photo.id)))album();else toast('未能更新相册');};
  actions.append(download,remove);caption.append(title,date,actions);card.append(img,caption);grid.append(card);
 }
}
function purchase(a){if(state.money<a.price){toast('余额不足');return;}state.money-=a.price;state.items.push(a.item);remember('一起购买'+a.item);ui();save();}
async function doAction(){near=findAction();if(!near||paused||worldSwitch)return;let a=near;
 if(a.kind==='portal'){outerReturn={x:playerPos.x,z:playerPos.z};await switchScene(a.id,area);return;}
 if(a.kind==='exit'){await switchScene('outdoor',area,outerReturn);outerReturn=null;return;}
 if(a.kind==='buy'){purchase(a);return;}
 if(a.kind==='movie'){watchFilm();return;}if(a.kind==='photo'){takePhoto();return;}if(a.kind==='study'){state.minutes=(state.minutes+45)%1440;remember('一起在校园图书馆自习');ui();return;}if(a.kind==='homeRest'){state.minutes=(state.minutes+8*60)%1440;remember('一起在家迎来新的一天');ui();applyLighting();return;}
 if(a.kind==='hotel'){if(state.checkedIn){toast('已入住，前往二层客房');return;}if(state.money<a.price){toast('余额不足');return;}state.money-=a.price;state.checkedIn=true;remember('一起入住栖湖酒店');ui();save();return;}
 if(a.kind==='rest'){if(!state.checkedIn){toast('请先前往一层前台办理入住');return;}state.minutes=(state.minutes+9*60)%1440;remember('一起在杭州住了一晚');ui();applyLighting();return;}
 remember(a.title);state.minutes=(state.minutes+15)%1440;ui();
}
function closeOverlay(){if(filmInterval){clearInterval(filmInterval);filmInterval=null;}$('overlay').classList.remove('show');$('overlay').innerHTML='';paused=false;}
function showOverlay(content){paused=true;$('overlay').innerHTML=content;$('overlay').classList.add('show');document.querySelector('.close')?.addEventListener('click',closeOverlay);}
function panel(t,sub,inner){return '<div class="panel"><div class="row"><div><div class="sub">OUR HANGZHOU</div><h1>'+t+'</h1></div><button class="close">×</button></div><p>'+sub+'</p>'+inner+'</div>'}
function watchFilm(){showOverlay(panel('湖畔影院 · 观影','原创游戏内过场影片，15 秒。','<div class="movie"><canvas id="filmCanvas" width="900" height="410" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover"></canvas><div class="movieTitle" style="text-shadow:0 2px 8px #061418"><div class="sub" style="color:#e2cab1">A NIGHT IN HANGZHOU</div><h1 id="filmTitle">杭州一夜</h1><div class="line"></div><p id="filmText">天色渐暗，灯光在湖面醒来。</p></div><div class="filmProgress"><span id="filmProgress"></span></div></div><p>你们坐在一起，看完属于这座城市的故事。</p>'));
 const cvs=$('filmCanvas'),ctx=cvs.getContext('2d');
 function filmFrame(t){const W=cvs.width,H=cvs.height;ctx.clearRect(0,0,W,H);let g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#142b46');g.addColorStop(.58,'#516f7b');g.addColorStop(.60,'#315b65');g.addColorStop(1,'#142e42');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  ctx.fillStyle='#f2d9ac';ctx.beginPath();ctx.arc(650,79,33,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff4d9';for(let i=0;i<36;i++){let a=(i*151)%W,b=(i*67)%160;ctx.globalAlpha=.4+.3*Math.sin(i+t);ctx.fillRect(a,b,1.5,1.5);}ctx.globalAlpha=1;
  for(let l=0;l<3;l++){ctx.fillStyle=['#324c58','#294452','#1b3745'][l];ctx.beginPath();ctx.moveTo(-20,225);for(let x=-20;x<=W+20;x+=24){let y=200-l*7-28*Math.sin(x*.008+l*1.4)-16*Math.sin(x*.019+l);ctx.lineTo(x,y);}ctx.lineTo(W+20,245);ctx.lineTo(-20,245);ctx.closePath();ctx.fill();}
  // Pagoda silhouette and animated ripples.
  let px=155;ctx.fillStyle='#233543';for(let k=0;k<5;k++){let y=196-k*14,w=43-k*6;ctx.fillRect(px-w/4,y-11,w/2,16);ctx.beginPath();ctx.moveTo(px-w*.68,y-11);ctx.lineTo(px+w*.68,y-11);ctx.lineTo(px,y-22);ctx.closePath();ctx.fill();}
  ctx.strokeStyle='rgba(241,217,168,.31)';for(let k=0;k<31;k++){let y=257+k*4,x=650+Math.sin(k*.9+t*1.7)*20;ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(x-60-k*1.2,y);ctx.lineTo(x+60+k*1.2,y);ctx.stroke();}
  // A walking couple on the foreground embankment.
  ctx.fillStyle='#132c34';ctx.fillRect(0,367,W,43);let baseX=300+t*12;
  for(let [i,c] of [[0,'#e9a4b5'],[1,'#96caa2']]){let x=baseX+i*41,y=335;ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y-24,15,0,Math.PI*2);ctx.fill();ctx.fillRect(x-11,y-13,22,28);ctx.strokeStyle='#172a32';ctx.lineWidth=6;let w=Math.sin(t*4+i)*8;ctx.beginPath();ctx.moveTo(x-5,y+11);ctx.lineTo(x-5+w,365);ctx.moveTo(x+5,y+11);ctx.lineTo(x+5-w,365);ctx.stroke();ctx.fillStyle=c;ctx.beginPath();ctx.arc(x-9,y-36,6,0,Math.PI*2);ctx.arc(x+9,y-36,6,0,Math.PI*2);ctx.fill();}
 }filmFrame(0);
 const lines=['天色渐暗，灯光在湖面醒来。','在熟悉的街角，两个故事相遇。','晚风穿过梧桐，我们并肩向前。','愿每个平凡的日子，都有你。'];let t=0;filmInterval=setInterval(()=>{t+=.25;if($('filmCanvas'))filmFrame(t);if($('filmText')){$('filmText').textContent=lines[Math.min(3,Math.floor(t/3.75))];$('filmProgress').style.width=(t/15*100)+'%';}if(t>=15){clearInterval(filmInterval);filmInterval=null;remember('一起看了《杭州一夜》');state.minutes=(state.minutes+90)%1440;ui();save();if($('filmTitle'))$('filmTitle').textContent='本场放映结束';}},250);
}
async function cityMap(){
 showOverlay(panel('杭州全域地图','行政区采用公开地理边界。当前可探索的街区如下；其他城区将随模型建设逐步开放。','<div class="mapbody"><div class="mapbox" id="bigmap">加载地图...</div><div class="grid" id="destinations"></div></div><button class="primary" id="terrainBtn">查看全杭州 3D 地形</button><p class="source">数据来源：阿里云 DataV 行政区边界；街区轮廓来源 OpenStreetMap / OpenFreeMap。室内场景为可交互原创设计。</p>'));
 $('terrainBtn').onclick=overviewScene;let dest=$('destinations');places.forEach(p=>{const b=document.createElement('button');b.className='placebtn';b.innerHTML='<b>'+p.title+'</b><small>'+p.sub+'</small>';b.onclick=()=>switchScene('outdoor',p.id);dest.appendChild(b);});
 try{
  const d=await fetch('./hangzhou-districts.geojson').then(r=>r.json());if(!$('bigmap'))return;
  let coords=[];for(const f of d.features){const ps=f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates;for(const poly of ps)for(let ring of poly)coords.push(...ring);}
  const minx=Math.min(...coords.map(p=>p[0])),maxx=Math.max(...coords.map(p=>p[0])),miny=Math.min(...coords.map(p=>p[1])),maxy=Math.max(...coords.map(p=>p[1]));const s=Math.min(390/(maxx-minx),275/(maxy-miny));const pr=p=>[24+(p[0]-minx)*s,15+(maxy-p[1])*s];let html='<svg viewBox="0 0 438 310" xmlns="http://www.w3.org/2000/svg">';
  for(let f of d.features){let ps=f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates;
   for(let poly of ps){let q=poly[0].map((p,i)=>(i?'L':'M')+pr(p).map(x=>x.toFixed(1)).join(',')).join(' ')+'Z';html+='<path class="district" d="'+q+'"><title>'+f.properties.name+'</title></path>';}
   let c=f.properties.centroid||f.properties.center;if(c){let a=pr(c);html+='<text class="districtLabel" x="'+a[0]+'" y="'+a[1]+'">'+f.properties.name+'</text>';}}
  places.forEach(p=>{let a=pr([p.lon,p.lat]);html+='<circle cx="'+a[0]+'" cy="'+a[1]+'" r="3.7" fill="#c36e7d" stroke="#fff6e9" stroke-width="1.4"><title>'+p.title+'</title></circle>';});
  html+='</svg>';$('bigmap').innerHTML=html;
 }catch(e){if($('bigmap'))$('bigmap').textContent='行政区地图暂未加载';}
}
function venues(){if(sceneType!=='outdoor'){toast('先返回街道，再选择目的地');return;}showOverlay(panel('附近目的地','选择街区活动，前往门口后按 E 进入。','<div class="grid" id="nearVenues"></div>'));for(let a of world.actions.filter(x=>x.kind==='portal')){let b=document.createElement('button');b.className='placebtn';b.innerHTML='<b>'+a.title+'</b><small>距离 '+Math.round(Math.hypot(a.x-playerPos.x,a.z-playerPos.z))+' 米 · 到门口</small>';b.onclick=()=>{playerPos.set(a.x,world.groundHeight?.(a.x,a.z)||0,a.z);partnerPos.copy(playerPos).add(new T.Vector3(.8,0,.25));partnerPos.y=world.groundHeight?.(partnerPos.x,partnerPos.z)||0;closeOverlay();updateVisuals(true);interaction();toast('已到门口，按 E 进入');};$('nearVenues').appendChild(b);}}
function backpack(){showOverlay(panel('回忆背包','一起度过的日子，会留在这里。','<div class="helpGrid"><div><b>物品 · '+state.items.length+'</b><p>'+(state.items.length?state.items.join('、'):'还没有购买物品')+'</p></div><div><b>共同回忆 · '+state.memories.length+'</b><p>'+(state.memories.length?state.memories.join('<br>'):'从今天开始记录')+'</p></div></div>'));}
function help(){showOverlay(panel('游戏操作','电脑：键盘移动、鼠标拖动视角。手机：左侧方向键移动，拖动画面转动视角，右侧按钮互动与缩放。','<div class="helpGrid"><div><b>W A S D / 方向键</b><br>前进、后退、横向移动</div><div><b>Shift</b><br>加速跑步</div><div><b>E</b><br>靠近提示后进入建筑、购买、观看电影、入住</div><div><b>C / Tab</b><br>切换猪猪与蛙蛙，另一人会跟随</div><div><b>M</b><br>查看杭州全域地图与可探索地点</div><div><b>楼梯</b><br>沿一层楼梯前进，自动逐阶增高，反向可返回</div></div><p>室内按键 E 可离开。角色展厅可旋转欣赏角色。当前版本的室内是原创示范设计。</p>'));}
function swap(){let p=active;active=partner;partner=p;let a=playerPos.clone();playerPos.copy(partnerPos);partnerPos.copy(a);toast('切换到'+(active===pig?'猪猪':'蛙蛙'));ui();}
function weatherToggle(){weather=1-weather;applyLighting();toast(weather?'杭州 · 小雨天气':'杭州 · 晴天');}
const drops=new Float32Array(450*3);for(let i=0;i<450;i++){drops[i*3]=(Math.random()-.5)*40;drops[i*3+1]=Math.random()*9;drops[i*3+2]=(Math.random()-.5)*40;}const rainGeo=new T.BufferGeometry();rainGeo.setAttribute('position',new T.BufferAttribute(drops,3));const rain=new T.Points(rainGeo,new T.PointsMaterial({color:0xd6e1eb,size:.052,transparent:true,opacity:.65}));scene.add(rain);rain.visible=false;
async function overviewScene(){
 if(worldSwitch)return;worldSwitch=true;closeOverlay();paused=true;$('loading').classList.remove('hide');
 clearWorld();showcase=false;overview=true;sceneType='overview';active.visible=partner.visible=false;
 try{world=await makeCityOverview();scene.add(world.group);yaw=.07;pitch=.91;camDistance=86;scene.background=new T.Color(0xe2e8dc);scene.fog=null;ambient.intensity=2.1;sun.intensity=2.3;sun.color.set(0xfff0d8);$('place').textContent='杭州全域 · 三维地形';$('source').textContent=world.source;$('task').textContent='鼠标拖动可旋转地图，滚轮缩放；点击地图选择街区。';$('showtag').textContent='杭州全域 3D 地形总览 · 真实高程/行政区轮廓';$('showtag').classList.add('show');ui();updateVisuals(true);toast('杭州全域三维地图');}
 catch(e){console.error(e);overview=false;worldSwitch=false;await switchScene('outdoor',area);}
 finally{worldSwitch=false;paused=false;$('loading').classList.add('hide');}
}
function showroom(){
 clearWorld();showcase=true;overview=false;active.visible=partner.visible=true;sceneType='showroom';world={group:new T.Group(),colliders:[],actions:[],source:'可旋转 3D 角色 · 独立帽兜与服装建模'};scene.add(world.group);
 let p=new T.Mesh(new T.CircleGeometry(3.4,64),new T.MeshStandardMaterial({color:0xddd5c4,roughness:.9}));p.rotation.x=-Math.PI/2;p.receiveShadow=true;world.group.add(p);
 for(let [x,c] of [[-.42,0xf1bfc8],[.42,0xc7dbb9]]){let ped=new T.Mesh(new T.CylinderGeometry(.35,.37,.10,48),new T.MeshStandardMaterial({color:c,roughness:.78}));ped.position.set(x,.05,0);ped.receiveShadow=true;world.group.add(ped)}
 pig.position.set(-.42,.1,0);frog.position.set(.42,.1,0);pig.rotation.y=frog.rotation.y=0;yaw=0;pitch=.14;camDistance=2.85;$('showtag').textContent='双人角色展厅 · 小猪卫衣 × 小青蛙卫衣';$('showtag').classList.add('show');$('place').textContent='双人角色展厅';$('source').textContent=world.source;$('task').textContent='拖动鼠标旋转，查看小猪与青蛙连帽卫衣细节。';applyLighting();ui();updateVisuals(true);toast('角色展厅');
}
function updateVisuals(snap=false){
 if(overview){let target=new T.Vector3(0,1,0),off=new T.Vector3(Math.sin(yaw)*camDistance*Math.cos(pitch),Math.sin(pitch)*camDistance,Math.cos(yaw)*camDistance*Math.cos(pitch));camera.position.lerp(target.clone().add(off),snap?1:.12);camera.lookAt(target);sun.position.set(40,90,35);sun.target.position.set(0,0,0);rain.visible=false;return;}
 if(showcase){let target=new T.Vector3(0,1.0,0),off=new T.Vector3(Math.sin(yaw)*camDistance*Math.cos(pitch),Math.sin(pitch)*camDistance,Math.cos(yaw)*camDistance*Math.cos(pitch));camera.position.lerp(target.clone().add(off),snap?1:.13);camera.lookAt(target);sun.position.set(3,7,5);sun.target.position.set(0,0,0);rain.visible=false;return;}
 active.position.copy(playerPos);partner.position.copy(partnerPos);active.position.y+=.045;partner.position.y+=.045;
 let look=playerPos.clone().add(new T.Vector3(0,1.14,0));let off=new T.Vector3(Math.sin(yaw)*camDistance*Math.cos(pitch),Math.sin(pitch)*camDistance,Math.cos(yaw)*camDistance*Math.cos(pitch));let target=look.clone().add(off);
 // Keep the camera inside the interior shell.
 if(sceneType==='outdoor'&&world?.map){for(let t=.15;t<=1;t+=.10){let p=look.clone().lerp(target,t);if(world.colliders.some(c=>c.poly&&polygonContains(p,c.poly))){target=look.clone().lerp(target,Math.max(.25,t-.1));break;}}}
 if(sceneType!=='outdoor'){target.x=T.MathUtils.clamp(target.x,-11.2,11.2);target.z=T.MathUtils.clamp(target.z,-10.2,10.2);target.y=T.MathUtils.clamp(target.y,playerPos.y+.55,playerPos.y+3.05);}
 camera.position.lerp(target,snap?1:.15);camera.lookAt(look);
 sun.target.position.copy(playerPos);sun.position.copy(playerPos).add(new T.Vector3(-12,24,10));
 rain.visible=weather===1&&sceneType==='outdoor';rain.position.set(playerPos.x,0,playerPos.z);
}
function move(dt){
 let f=(keys.has('w')||keys.has('arrowup')?1:0)-(keys.has('s')||keys.has('arrowdown')?1:0),r=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0);
 let forward=new T.Vector3(-Math.sin(yaw),0,-Math.cos(yaw)),right=new T.Vector3(Math.cos(yaw),0,-Math.sin(yaw)),d=forward.multiplyScalar(f).add(right.multiplyScalar(r)),speed=0;
 if(d.lengthSq()>0){d.normalize();speed=keys.has('shift')?6.5:3.15;let delta=d.multiplyScalar(speed*dt);let nx=playerPos.clone();nx.x+=delta.x;if(canMove(playerPos,nx))playerPos.copy(nx);let nz=playerPos.clone();nz.z+=delta.z;if(canMove(playerPos,nz))playerPos.copy(nz);direction.copy(delta).normalize();let angle=Math.atan2(direction.x,direction.z);active.rotation.y=angle;}
 let v=playerPos.clone().sub(partnerPos);v.y=0;let l=v.length();let partnerSpeed=0;if(l>1.35){v.normalize();let d2=v.multiplyScalar(Math.min(l-1.20,(speed||2.9)*dt));let p=partnerPos.clone().add(d2);if(canMove(partnerPos,p)){partnerPos.copy(p);partner.rotation.y=Math.atan2(d2.x,d2.z);partnerSpeed=speed||2.8;}else{let x=partnerPos.clone();x.x+=d2.x;if(canMove(partnerPos,x))partnerPos.copy(x);let z=partnerPos.clone();z.z+=d2.z;if(canMove(partnerPos,z))partnerPos.copy(z);}}
 animateAvatar(active,speed,clock);animateAvatar(partner,partnerSpeed,clock);
 if(rain.visible){let a=rainGeo.attributes.position.array;for(let i=1;i<a.length;i+=3){a[i]-=dt*7;if(a[i]<0)a[i]=10;}rainGeo.attributes.position.needsUpdate=true;}
 interaction();
}
function minimap(){let cvs=$('mini'),ctx=cvs.getContext('2d'),w=cvs.width,h=cvs.height;ctx.fillStyle=sceneType==='outdoor'?'#dce4cf':'#e8ddcb';ctx.fillRect(0,0,w,h);if(!world||showcase||overview)return;let scale=sceneType==='outdoor'?1.5:7.0;let project=(x,z)=>[(x-playerPos.x)*scale+w/2,(z-playerPos.z)*scale+h/2];
 if(world.map&&sceneType==='outdoor'){ctx.strokeStyle='#a3aaa0';ctx.lineWidth=3;for(let r of world.map.roads){ctx.beginPath();r.points.forEach((p,i)=>{let q=project(p[0],p[1]);i?ctx.lineTo(...q):ctx.moveTo(...q)});ctx.stroke();}ctx.fillStyle='#aeb5a9';for(let b of world.map.buildings){ctx.beginPath();b.points.forEach((p,i)=>{let q=project(p[0],p[1]);i?ctx.lineTo(...q):ctx.moveTo(...q)});ctx.closePath();ctx.fill();}}
 else{ctx.fillStyle='#b5c3b0';for(let c of world.colliders){if(c.poly||c.level!=null&&c.level!==(playerPos.y>2.9?1:0))continue;let q=project(c.x,c.z);ctx.fillRect(q[0]-c.w*scale/2,q[1]-c.d*scale/2,c.w*scale,c.d*scale);}}
 for(let a of world.actions){if(a.level!=null&&a.level!==(playerPos.y>2.9?1:0))continue;let q=project(a.x,a.z);ctx.fillStyle='#c16d80';ctx.beginPath();ctx.arc(q[0],q[1],5,0,2*Math.PI);ctx.fill();}
 let q=project(partnerPos.x,partnerPos.z);ctx.fillStyle='#87ac80';ctx.beginPath();ctx.arc(q[0],q[1],5,0,2*Math.PI);ctx.fill();ctx.fillStyle='#305a4e';ctx.beginPath();ctx.arc(w/2,h/2,6,0,2*Math.PI);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();
}
addEventListener('keydown',e=>{let k=e.key.toLowerCase();if(['tab','arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();if(e.repeat)return;keys.add(k);if(k==='escape')closeOverlay();if(k==='m')cityMap();if(k==='c'||k==='tab')swap();if(k==='e')doAction();if(k==='h')help();});addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));addEventListener('blur',()=>keys.clear());
renderer.domElement.addEventListener('pointerdown',e=>{dragging=true;lastX=e.clientX;lastY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId);});renderer.domElement.addEventListener('pointerup',()=>dragging=false);renderer.domElement.addEventListener('pointercancel',()=>dragging=false);renderer.domElement.addEventListener('pointermove',e=>{if(!dragging)return;yaw-=(e.clientX-lastX)*.005;pitch=T.MathUtils.clamp(pitch+(e.clientY-lastY)*.004,overview?.35:-.04,overview?1.35:.83);lastX=e.clientX;lastY=e.clientY;});renderer.domElement.addEventListener('wheel',e=>{camDistance=T.MathUtils.clamp(camDistance+e.deltaY*(overview?.09:.004),overview?50:2.0,overview?200:sceneType==='outdoor'?12:6);});
$('mapBtn').onclick=cityMap;$('venueBtn').onclick=venues;$('photoBtn').onclick=takePhoto;$('charBtn').onclick=swap;$('bagBtn').onclick=backpack;$('albumBtn').onclick=album;$('weatherBtn').onclick=weatherToggle;$('showBtn').onclick=()=>(showcase||overview)?switchScene('outdoor',area):showroom();$('helpBtn').onclick=help;
$('mini').onclick=cityMap;
for(const btn of document.querySelectorAll('.touch [data-key]')){
 const key=btn.dataset.key;let pointers=new Set();
 btn.addEventListener('pointerdown',e=>{e.preventDefault();btn.setPointerCapture(e.pointerId);pointers.add(e.pointerId);keys.add(key);btn.classList.add('active');});
 const release=e=>{pointers.delete(e.pointerId);if(!pointers.size){keys.delete(key);btn.classList.remove('active');}};
 for(const event of ['pointerup','pointercancel','lostpointercapture'])btn.addEventListener(event,release);
}
$('touchInteract').onclick=doAction;
function touchZoom(delta){camDistance=T.MathUtils.clamp(camDistance+delta,overview?50:2,overview?200:sceneType==='outdoor'?12:6);}
$('touchZoomOut').onclick=()=>touchZoom(overview?12:1);
$('touchZoomIn').onclick=()=>touchZoom(overview?-12:-1);
addEventListener('resize',()=>{renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()});
let last=performance.now(),nextUI=0,lastHour=-1;
function loop(now){let dt=Math.min(.05,(now-last)/1000);last=now;clock+=dt;if(!paused&&!worldSwitch&&!showcase&&!overview){move(dt);state.minutes=(state.minutes+dt*.20)%1440;}updateVisuals();if(clock>nextUI){ui();minimap();nextUI=clock+.22;let h=Math.floor(state.minutes/60);if(h!==lastHour){lastHour=h;if(!overview&&!showcase)applyLighting();}}renderer.render(scene,camera);requestAnimationFrame(loop);}
requestAnimationFrame(loop);
window.__game={scene,renderer,camera,pig,frog,showroom,overviewScene,switchScene,state,go:async(k,id)=>switchScene(k,id||area),get player(){return playerPos},setPosition(x,y,z){playerPos.set(x,y,z);partnerPos.copy(playerPos).add(new T.Vector3(.75,0,.4));updateVisuals(true);ui();interaction();},get world(){return world},get type(){return sceneType},stairHeight,canMove,doAction,cityMap,exportAvatar(type){return new Promise((resolve,reject)=>{let m=makeAvatar(type);m.userData={};m.traverse(o=>{o.userData={};});new GLTFExporter().parse(m,resolve,reject,{binary:true,onlyVisible:true});})}};
switchScene('outdoor','westlake');

