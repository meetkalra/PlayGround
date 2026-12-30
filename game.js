import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.164.1/build/three.module.js';

const canvas=document.querySelector('#view'), mapCanvas=document.querySelector('#map'), mapCtx=mapCanvas.getContext('2d');
const scene=new THREE.Scene(); scene.background=new THREE.Color(0x9bc7d0); scene.fog=new THREE.Fog(0x9bc7d0,150,500);
const camera=new THREE.PerspectiveCamera(63,innerWidth/innerHeight,.1,1200);
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'}); renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
const hemi=new THREE.HemisphereLight(0xc9f0ff,0x59604a,2.1);scene.add(hemi);const sun=new THREE.DirectionalLight(0xffe6bc,3.2);sun.position.set(-180,260,90);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-230;sun.shadow.camera.right=230;sun.shadow.camera.top=230;sun.shadow.camera.bottom=-230;scene.add(sun);
const mat=(color,roughness=.8,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const mats={ground:mat(0xb9b59a),road:mat(0x333b3d),side:mat(0x9b9b8c),line:mat(0xe4d8ad),water:mat(0x3e9ba7,.35,.15),grass:mat(0x648367),palm:mat(0x6e5940),leaf:mat(0x507d57),glass:mat(0x416b76,.25,.25),dark:mat(0x222b30),gold:mat(0xe0b35d,.38,.55)};
function box(parent,x,y,z,w,h,d,material,cast=true){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=true;parent.add(o);return o}
function cyl(parent,x,y,z,r,h,material,seg=8){const o=new THREE.Mesh(new THREE.CylinderGeometry(r*.78,r,h,seg),material);o.position.set(x,y,z);o.castShadow=true;parent.add(o);return o}
// broad coastal map and street grid
box(scene,0,-1.1,0,1000,2,1000,mat(0x758266));box(scene,0,-.02,0,720,.16,720,mats.ground,false);
const water=new THREE.Mesh(new THREE.PlaneGeometry(600,360),mats.water);water.rotation.x=-Math.PI/2;water.position.set(420,.025,535);scene.add(water);
// waterfront promenade and beach
box(scene,0,.03,320,720,.2,18,mat(0xc7b887),false);box(scene,0,.02,339,720,.15,26,mat(0xdacb9e),false);
// city blocks and roads on regular grid
for(let i=-4;i<=4;i++){
 let q=i*80;box(scene,q,.03,0,15,.18,720,mats.road,false);box(scene,0,.03,q,720,.18,15,mats.road,false);
 // sidewalks both sides
 box(scene,q-9,.05,0,3,.2,720,mats.side,false);box(scene,q+9,.05,0,3,.2,720,mats.side,false);box(scene,0,.05,q-9,720,.2,3,mats.side,false);box(scene,0,.05,q+9,720,.2,3,mats.side,false);
 for(let t=-340;t<=340;t+=16){box(scene,q,.14,t,1.2,.02,.22,mats.line,false);box(scene,t,.14,q,.22,.02,1.2,mats.line,false)}
}
// city blocks: varied architecture with window grids and rooftop details
const facades=[0xb7a58d,0xc0b9a9,0x929e9d,0xd1c1a7,0x858f91,0xbaa890,0x757f82];const winMats=[mat(0x426575,.28,.25),mat(0x6b8990,.3,.2),mat(0x293f4c,.3,.25)];
let seed=81731;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}function choose(a){return a[Math.floor(rand()*a.length)]}
for(let gx=-4;gx<4;gx++)for(let gz=-4;gz<4;gz++){
 const bx=gx*80,bz=gz*80;
 // three buildings on each block, leaving central courtyards
 for(let n=0;n<3;n++){
  const w=19+rand()*22,d=18+rand()*24,h= n===0&&rand()>.52?75+rand()*110:17+rand()*49;
  let x=bx+(n===0?-23:n===1?22:0)+(rand()-.5)*8,z=bz+(n===2?23:(rand()-.5)*30);
  if(z>270)continue;
  const building=new THREE.Group();building.position.set(x,0,z);scene.add(building);
  const base=choose(facades);box(building,0,h/2,0,w,h,d,mat(base),true);
  // central towers get setbacks and crowns
  if(h>95){box(building,0,h+5,0,w*.73,10,d*.73,mat(0x69787b));box(building,0,h+11,0,w*.42,3,d*.42,mats.dark);}
  else box(building,0,h+1,0,w+1,1,d+1,mat(0x5c6460));
  // geometric window strips, intermittent for visually legible facades
  const cols=Math.floor(w/4),rows=Math.min(14,Math.floor(h/5));
  if(w>16)for(let r=1;r<rows;r++)for(let c=0;c<cols;c++){
   if(rand()<.18)continue;const wx=-w/2+2+c*4,wy=2.2+r*4.8;
   box(building,wx,wy,d/2+.055,2.05,2.35,.09,choose(winMats),false);
   if(c%2===0)box(building,w/2+.055,wy,-d/2+2+c*(d-4)/Math.max(cols-1,1),.09,2.3,2.15,choose(winMats),false);
  }
  // storefronts and awnings on first floors
  if(rand()>.36){box(building,0,2.2,d/2+.16,w*.78,3.6,.18,mat(0x2d4649,.35,.1),false);box(building,0,4.35,d/2+.4,w*.9,.45,.8,choose([mat(0xd48c56),mat(0x477f83),mat(0xc9ac68)]),false)}
 }
}
// recognizable downtown towers
for(const [x,z,h,w,color] of [[-45,-48,190,30,0x70858a],[36,-130,155,27,0xa9b8b2],[120,44,138,25,0x879a9b],[-122,116,124,23,0xc1b69f]]){
 const tower=new THREE.Group();tower.position.set(x,0,z);scene.add(tower);box(tower,0,h/2,0,w,h,w*.78,mat(color,.55,.16));
 for(let y=8;y<h-5;y+=7){box(tower,0,y,w*.4+.1,w*.68,.5,.18,mat(0x456672,.22,.25),false);box(tower,w*.5+.1,y,0,.18,.5,w*.55,mat(0x456672,.22,.25),false)}
 box(tower,0,h+2,0,w*.35,4,w*.35,mats.dark);
}
// avenue lamps, palms, parks and street furniture
for(let t=-340;t<=250;t+=48){for(const x of [-10,10]){cyl(scene,x,4.1,t,.15,8,mat(0x394345),8);box(scene,x+.75,7.8,t,.16,.18,1.8,mat(0xd5cc9a),false)} }
function makePalm(x,z,s=1){cyl(scene,x,2.6*s,z,.32*s,5.2*s,mats.palm,7);for(let i=0;i<7;i++){const a=i*Math.PI*2/7;const leaf=box(scene,x+Math.cos(a)*1.5*s,5.15*s,z+Math.sin(a)*1.5*s,3.5*s,.16*s,.65*s,mats.leaf,false);leaf.rotation.y=-a;leaf.rotation.z=-.22*Math.cos(a)} }
for(let z=276;z<375;z+=19){makePalm(-325,z,1.1);makePalm(280,z,1)}
for(const [cx,cz] of [[-235,-230],[210,-230],[-240,115]]){box(scene,cx,.06,cz,47,.16,44,mats.grass,false);for(let i=0;i<9;i++)makePalm(cx+(rand()-.5)*40,cz+(rand()-.5)*35,.6+rand()*.3)}
// small roadside props: bins and benches
for(let x=-300;x<300;x+=80)for(const z of [-18,18]){box(scene,x,.65,z,1.15,1.3,1.05,mat(0x477a73));box(scene,x,1.36,z,1.25,.18,1.15,mat(0x273c3e))}
// landmark waterfront pavilion
box(scene,180,4,270,42,8,20,mat(0xe9d9b3));for(let x=162;x<=198;x+=9)cyl(scene,x,4,260,.55,8,mat(0xeee0bf));box(scene,180,8.4,260,46,.7,24,mat(0xc77f56));

// player rig — readable, animated low-poly streetwear silhouette
const player=new THREE.Group();scene.add(player);const body=new THREE.Group();player.add(body);
const skin=mat(0xb77a58),shirt=mat(0x334f50),pants=mat(0x25313c),shoe=mat(0xd0c8b1),hair=mat(0x1d2625);
const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.43,.72,4,8),shirt);torso.position.y=1.35;torso.castShadow=true;body.add(torso);
const head=new THREE.Mesh(new THREE.SphereGeometry(.28,12,10),skin);head.position.y=2.12;head.castShadow=true;body.add(head);const haircap=new THREE.Mesh(new THREE.SphereGeometry(.285,10,7,0,Math.PI*2,0,Math.PI*.48),hair);haircap.position.y=2.2;body.add(haircap);
const limbs=[];function limb(x,y,z,r,len,material){const pivot=new THREE.Group();pivot.position.set(x,y,z);body.add(pivot);const mesh=new THREE.Mesh(new THREE.CapsuleGeometry(r,len,3,7),material);mesh.position.y=-len*.32;mesh.castShadow=true;pivot.add(mesh);limbs.push(pivot);return pivot}
const legL=limb(-.22,.91,0,.16,.7,pants),legR=limb(.22,.91,0,.16,.7,pants),armL=limb(-.54,1.66,0,.12,.65,shirt),armR=limb(.54,1.66,0,.12,.65,shirt);
for(const x of [-.22,.22])box(body,x,.1,.07,.27,.18,.42,shoe);
player.position.set(0,0,0);player.rotation.y=0;
// cars with distinct bodywork, glass, wheel spin and shadow
const carMats=[mat(0xd9573f,.28,.45),mat(0x358c90,.28,.45),mat(0xe1b957,.28,.4),mat(0xeee5d3,.25,.5),mat(0x5464a4,.27,.5),mat(0x292e31,.28,.55),mat(0x829e70,.3,.4)];
function makeCar(color=choose(carMats),scale=1){const g=new THREE.Group();const chassis=box(g,0,.66,0,2.1, .72,4.1,color);chassis.castShadow=true;box(g,0,1.25,-.25,1.66,.72,1.95,mat(0x345563,.2,.4));box(g,0,1.66,-.24,1.42,.09,1.68,mat(0x26373c,.28,.4));
 const wheels=[];for(const x of [-1.03,1.03])for(const z of [-1.3,1.3]){const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.25,12),mat(0x202426,.85));wheel.rotation.z=Math.PI/2;wheel.position.set(x,.43,z);wheel.castShadow=true;g.add(wheel);wheels.push(wheel);const hub=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.27,10),mats.gold);hub.rotation.z=Math.PI/2;hub.position.copy(wheel.position);g.add(hub)}
 for(const x of [-.7,.7]){box(g,x,.78,2.04,.38,.19,.05,mat(0xffe6af,.3));box(g,x,.78,-2.05,.38,.18,.05,mat(0xe34b36,.3))}g.userData={wheels,speed:0,turn:0,scale};g.scale.setScalar(scale);return g}
const car=makeCar(mat(0xd9573f,.25,.5),1);car.position.set(3.2,0,2);scene.add(car);
const traffic=[];function trafficCar(x,z,dir,model=0){const c=makeCar(carMats[(model+2)%carMats.length],.82);c.position.set(x,0,z);c.rotation.y=dir;c.userData.ai={dir,origin:dir===0?z:x,phase:rand()*8};scene.add(c);traffic.push(c)}
for(let i=0;i<11;i++){let lane=choose([-3.7,3.7]),z=-330+rand()*660;trafficCar(lane,z,0,i)}for(let i=0;i<10;i++){let lane=choose([-3.7,3.7]),x=-320+rand()*640;trafficCar(x,lane,Math.PI/2,i+1)}
// pedestrians meander along sidewalks
const peds=[];for(let i=0;i<24;i++){const p=new THREE.Group();const coat=mat(choose([0x6a766d,0xc17b59,0x3e526c,0x9c9b82,0x783f42]));const torso2=new THREE.Mesh(new THREE.CapsuleGeometry(.22,.48,3,6),coat);torso2.position.y=1.1;p.add(torso2);const h=new THREE.Mesh(new THREE.SphereGeometry(.17,8,7),skin);h.position.y=1.73;p.add(h);p.position.set(choose([-12,12])+Math.floor(rand()*7)*80,0,-330+rand()*630);p.userData={phase:rand()*8,dir:rand()*Math.PI*2};scene.add(p);peds.push(p)}
// mission beacons and collectibles
const missionPoints=[new THREE.Vector3(-40,0,250),new THREE.Vector3(168,0,260),new THREE.Vector3(-165,0,-80)];let missionIndex=0,missionDone=false;
const beacon=new THREE.Group();scene.add(beacon);const ring=new THREE.Mesh(new THREE.TorusGeometry(3,.16,8,32),mat(0xd8f36a,.35,.3));ring.rotation.x=Math.PI/2;ring.position.y=.2;beacon.add(ring);const beam=new THREE.Mesh(new THREE.CylinderGeometry(.16,2.6,7,24,true),new THREE.MeshBasicMaterial({color:0xd8f36a,transparent:true,opacity:.12,side:THREE.DoubleSide}));beam.position.y=3.5;beacon.add(beam);beacon.position.copy(missionPoints[0]);
// street signs and mission route guide
const keys={};let inCar=false,started=false,velocity=0,yaw=0,playerY=0,jumpV=0,clock=48,nightBlend=0,weatherMode=0,cash=2450,wanted=0,wantedTimer=0;let cameraYaw=0,camPitch=.22;const clock3=new THREE.Clock();
const ui={hint:document.querySelector('#hint'),speedWrap:document.querySelector('#speedWrap'),speed:document.querySelector('#speed'),missionTitle:document.querySelector('#missionTitle'),missionText:document.querySelector('#missionText'),step:document.querySelector('#missionStep'),progress:document.querySelector('#progress'),toast:document.querySelector('#toast'),cash:document.querySelector('#cash'),wallet:document.querySelector('#wallet'),wanted:document.querySelector('#wanted'),weather:document.querySelector('#weather'),district:document.querySelector('#district'),coords:document.querySelector('#coords')};
function toast(text){ui.toast.textContent=text;ui.toast.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>ui.toast.classList.remove('show'),2300)}
function setMission(){if(missionIndex===0){ui.missionTitle.textContent='A QUICK FAVOR';ui.missionText.textContent='Pick up the package at the waterfront.'}else if(missionIndex===1){ui.missionTitle.textContent='THE LONG WAY';ui.missionText.textContent='Drop the package at the old pavilion.'}else if(missionIndex===2){ui.missionTitle.textContent='HOME STRETCH';ui.missionText.textContent='Meet your contact in the Arts Quarter.'}else{ui.missionTitle.textContent='CITY LIGHTS';ui.missionText.textContent='Contract complete. The city is yours.';ui.progress.style.width='100%'}ui.step.textContent=`0${Math.min(missionIndex+1,3)} / 03`;beacon.position.copy(missionPoints[Math.min(missionIndex,2)]);beacon.visible=missionIndex<3}
setMission();

// rain particles, dynamic sky and ambient city cycle
const rainGeo=new THREE.BufferGeometry(),rainCount=520,rainPos=new Float32Array(rainCount*3);for(let i=0;i<rainCount;i++){rainPos[i*3]=(rand()-.5)*95;rainPos[i*3+1]=rand()*55;rainPos[i*3+2]=(rand()-.5)*95}rainGeo.setAttribute('position',new THREE.BufferAttribute(rainPos,3));const rain=new THREE.Points(rainGeo,new THREE.PointsMaterial({color:0xb8d9e3,size:.14,transparent:true,opacity:.72}));rain.visible=false;scene.add(rain);
function toggleWeather(){weatherMode=(weatherMode+1)%3;ui.weather.textContent=weatherMode===0?'☀ CLEAR':weatherMode===1?'☁ OVERCAST':'☂ RAIN';rain.visible=weatherMode===2;toast(weatherMode===0?'Clear skies ahead.':weatherMode===1?'Clouds rolling over the bay.':'Rain moving through the city.');}
function onKey(e,down){const k=e.key.toLowerCase();if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();keys[k]=down;if(down&&!e.repeat){if(k==='e'||k==='f')useVehicle();if(k==='r')toggleWeather();if(k==='escape'&&document.pointerLockElement)document.exitPointerLock()}}
addEventListener('keydown',e=>onKey(e,true));addEventListener('keyup',e=>onKey(e,false));
function useVehicle(){if(!started)return;if(inCar){inCar=false;player.visible=true;player.position.copy(car.position).add(new THREE.Vector3(2.5,0,0));player.rotation.y=car.rotation.y;car.userData.speed*=.3;toast('On foot. Keep moving.');return}if(player.position.distanceTo(car.position)<5){inCar=true;player.visible=false;car.userData.speed=0;if(wanted===0){wanted=1;wantedTimer=34;ui.wanted.textContent='★☆☆☆☆';toast('Vehicle acquired • Police notified.')}else toast('Back behind the wheel.')}}
document.querySelector('#playBtn').addEventListener('click',()=>{started=true;document.querySelector('#intro').classList.add('hide');toast('Welcome to Port Azure. Find the glowing marker.');});
const touchKeys=document.querySelectorAll('[data-key]');touchKeys.forEach(btn=>{const key=btn.dataset.key==='shift'?'shift':btn.dataset.key;const on=e=>{e.preventDefault();keys[key]=true},off=e=>{e.preventDefault();keys[key]=false};btn.addEventListener('pointerdown',on);btn.addEventListener('pointerup',off);btn.addEventListener('pointercancel',off);btn.addEventListener('pointerleave',off)});document.querySelector('#touchUse').addEventListener('pointerdown',e=>{e.preventDefault();useVehicle()});
let drag=null;canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'){drag={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId)}});canvas.addEventListener('pointermove',e=>{if(drag){cameraYaw-=(e.clientX-drag.x)*.006;camPitch=THREE.MathUtils.clamp(camPitch+(e.clientY-drag.y)*.002,-.05,.65);drag={x:e.clientX,y:e.clientY}}});canvas.addEventListener('pointerup',()=>drag=null);
function drawMap(){const w=mapCanvas.width,h=mapCanvas.height;mapCtx.clearRect(0,0,w,h);mapCtx.fillStyle='#19282b';mapCtx.fillRect(0,0,w,h);mapCtx.fillStyle='#26373a';for(let i=-4;i<=4;i++){let p=90+i*10;mapCtx.fillRect(p,0,3,h);mapCtx.fillRect(0,p,w,3)}mapCtx.fillStyle='#406f75';mapCtx.fillRect(0,146,w,34);mapCtx.fillStyle='#9f8c64';mapCtx.fillRect(0,140,w,6);mapCtx.fillStyle='#d5f16e';missionPoints.slice(missionIndex,missionIndex+1).forEach(pt=>{mapCtx.beginPath();mapCtx.arc(90+pt.x*.19,90+pt.z*.19,3.8,0,Math.PI*2);mapCtx.fill()});const actor=inCar?car:player;mapCtx.save();mapCtx.translate(90+actor.position.x*.19,90+actor.position.z*.19);mapCtx.rotate(actor.rotation.y);mapCtx.fillStyle='#fff';mapCtx.beginPath();mapCtx.moveTo(0,-5);mapCtx.lineTo(3.2,4);mapCtx.lineTo(-3.2,4);mapCtx.closePath();mapCtx.fill();mapCtx.restore()}
let mapTimer=0,ambientTime=0;function frame(){requestAnimationFrame(frame);const dt=Math.min(clock3.getDelta(),.04);clock+=dt;ambientTime+=dt;
 // player and vehicle handling
 const actor=inCar?car:player;let forward=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0),turn=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),sprint=keys.shift;
 if(inCar){const data=car.userData;data.speed+=forward*(forward>0?20:27)*dt;data.speed*=Math.pow(.985,dt*60);data.speed=THREE.MathUtils.clamp(data.speed,-12,35);data.turn=turn;car.rotation.y-=turn*dt*(.75+Math.min(Math.abs(data.speed)/24,.65))*Math.sign(data.speed||1);car.position.x-=Math.sin(car.rotation.y)*data.speed*dt;car.position.z-=Math.cos(car.rotation.y)*data.speed*dt;data.wheels.forEach(w=>w.rotation.x+=data.speed*dt*1.7);ui.speed.textContent=String(Math.round(Math.abs(data.speed)*4)).padStart(2,'0');}
 else {if(Math.abs(turn)>.01)player.rotation.y-=turn*dt*(sprint?2.45:2.05);const swimming=player.position.z>326;const pace=swimming?2.1:(sprint?8.2:4.7);let mx=-Math.sin(player.rotation.y)*forward*pace*dt,mz=-Math.cos(player.rotation.y)*forward*pace*dt;if(forward){player.position.x+=mx;player.position.z+=mz}if((keys[' ']||keys.space)&&player.position.y<=.01&&!swimming)jumpV=6.7;if(player.position.y>.001||jumpV>0){player.position.y+=jumpV*dt;jumpV-=18*dt;if(player.position.y<0){player.position.y=0;jumpV=0}}const walking=Math.abs(forward)>0;body.position.y=walking?Math.abs(Math.sin(clock*(sprint?13:9)))*.07:0;limbs[0].rotation.x=walking?Math.sin(clock*9)*.55:0;limbs[1].rotation.x=-limbs[0].rotation.x;limbs[2].rotation.x=walking?-limbs[0].rotation.x*.65:Math.sin(clock*1.4)*.04;limbs[3].rotation.x=-limbs[2].rotation.x;}
 // traffic runs safely around neighborhood loops
 traffic.forEach((c,i)=>{let a=c.userData.ai;if(a.dir===0){if(!a.dirSign)a.dirSign=i%2?1:-1;c.position.z+=a.dirSign*4.4*dt;if(c.position.z>355)c.position.z=-355;if(c.position.z< -355)c.position.z=355}else{if(!a.dirSign)a.dirSign=i%2?1:-1;c.position.x+=a.dirSign*4.4*dt;if(c.position.x>355)c.position.x=-355;if(c.position.x< -355)c.position.x=355}});
 peds.forEach(p=>{p.userData.phase+=dt;const d=p.userData.dir;p.position.x+=Math.cos(d)*.48*dt;p.position.z+=Math.sin(d)*.48*dt;if(Math.abs(p.position.x)>330||Math.abs(p.position.z)>320)p.userData.dir+=Math.PI*.73;p.rotation.y=-d+Math.PI/2});
 const dest=missionPoints[Math.min(missionIndex,2)];const dist=actor.position.distanceTo(dest);ring.rotation.z+=dt*.4;ring.scale.setScalar(1+Math.sin(clock*3)*.06);beacon.position.y=.2+Math.sin(clock*2)*.15;
 if(missionIndex<3&&dist<7){missionIndex++;setMission();if(missionIndex===3){cash+=1200;ui.cash.textContent='$ '+cash.toLocaleString();ui.wallet.textContent=cash.toLocaleString();toast('Contract complete • $1,200 added to your wallet.')}else{cash+=250;ui.cash.textContent='$ '+cash.toLocaleString();ui.wallet.textContent=cash.toLocaleString();toast(missionIndex===1?'Package secured • +$250':'Delivery made • +$250')}}
 const carDist=player.position.distanceTo(car.position);ui.hint.classList.toggle('show',started&&!inCar&&carDist<6);ui.hint.innerHTML=inCar?'<span class="key">E</span> EXIT VEHICLE':'<span class="key">E</span> ENTER VEHICLE';ui.speedWrap.classList.toggle('show',inCar);
 // simple wanted level pursuit: patrol cars seek the stolen car; lose them by leaving district
 if(wanted>0){wantedTimer-=dt;if(wantedTimer<=0){wanted=0;ui.wanted.textContent='☆☆☆☆☆';toast('Heat lost. Keep your head down.')}else if(ambientTime>12){const patrol=traffic[0];const target=inCar?car.position:player.position;const dx=target.x-patrol.position.x,dz=target.z-patrol.position.z;if(Math.hypot(dx,dz)>28){patrol.position.x+=Math.sign(dx)*dt*3;patrol.position.z+=Math.sign(dz)*dt*3}}}
 // relaxed dynamic camera follow, touch drag changes orbit
 const focus=inCar?car.position:player.position;const followYaw=cameraYaw+(inCar?car.rotation.y:player.rotation.y)-Math.PI;const distance=inCar?12:9.5;const lift=inCar?5.8:5.2;const desired=new THREE.Vector3(focus.x+Math.sin(followYaw)*distance,focus.y+lift+camPitch*4,focus.z+Math.cos(followYaw)*distance);camera.position.lerp(desired,1-Math.exp(-dt*5));camera.lookAt(focus.x,focus.y+(inCar?1.2:1.55),focus.z);
 // day-night progression and weather
 const day=(clock/240)%1,solar=Math.max(0,Math.sin(day*Math.PI*2-.5));sun.position.set(-180+Math.cos(day*6.28)*80,40+solar*230,90);sun.intensity=.35+solar*3;hemi.intensity=.55+solar*1.6;scene.background.setHSL(.54,.32,.13+solar*.43);scene.fog.color.copy(scene.background);renderer.toneMappingExposure=.78+solar*.42;
 if(rain.visible){rain.position.copy(focus);const a=rainGeo.attributes.position;for(let i=0;i<rainCount;i++){let y=a.array[i*3+1]-.65;if(y<0)y=35;a.array[i*3+1]=y}a.needsUpdate=true;sun.intensity*=.55;}
 // district, date-like clock and minimap
 const x=focus.x,z=focus.z;ui.district.textContent=z>250?'SOUTH QUAY':(x>85&&z<90?'OLD TOWN':(x< -100?'ARTS QUARTER':z< -190?'HILL DISTRICT':'CENTRAL PORT'));const hour=(16+Math.floor(clock/30))%24;ui.coords.textContent=`${String(hour).padStart(2,'0')}:${String(Math.floor(clock*2)%60).padStart(2,'0')} • PORT AZURE`;mapTimer+=dt;if(mapTimer>.18){drawMap();mapTimer=0}
 renderer.render(scene,camera)}
frame();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.8))});
