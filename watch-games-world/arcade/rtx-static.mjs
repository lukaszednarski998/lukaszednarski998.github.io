import { MeshoptDecoder } from './meshopt_decoder.module.js';
import * as THREE from './three.module.min.js';
import { GLTFLoader } from './GLTFLoader.js';

const base='https://lukaszednarski998.github.io/';
const media= [
 'privacy-policy.html/assets/november-20261104/arvion-darts-3d/image-03.webp',
 'watch-games-world/media-20261219/world-tennis-3d/df663113f09e0f.webp',
 'watch-games-world/media-20261219/world-ping-pong-3d/a56e88b444d74b.webp',
 'watch-games-world/media-20261219/run-in-city-3d/272d5aabeb252a.webp'
];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const axisY=new THREE.Vector3(0,1,0);

function screen(mesh,watch){
 const canvas=document.createElement('canvas');
 canvas.width=384;canvas.height=watch?384:768;
 const ctx=canvas.getContext('2d');
 const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
 const geo=watch?new THREE.CircleGeometry(.159,64):new THREE.PlaneGeometry(.397,.805);
 const p=geo.attributes.position;
 // Screen planes measured from original GLB surface vertices, in the mesh's local coordinates.
 for(let i=0;i<p.count;i++){
   const y=(watch?.093:.063)+p.getY(i),z=(watch?.769:.715)-p.getX(i);
   const x=(watch?-.385*y-.0301*z-.09796:-.228*y-.00753*z+.00252)+.009;
   p.setXYZ(i,x,y,z);
 }
 p.needsUpdate=true;geo.computeBoundingSphere();
 const display=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:texture,transparent:true,side:THREE.DoubleSide,depthWrite:true,toneMapped:false}));
 mesh.add(display);display.visible=false;
 let count=0,current=0;const images=[];
 const draw=()=>{
   if(!images.length)return;
   const im=images[current%images.length];current++;
   const w=canvas.width,h=canvas.height;ctx.clearRect(0,0,w,h);
   ctx.save();ctx.beginPath();
   if(watch)ctx.arc(w/2,h/2,w/2,0,Math.PI*2);
   else ctx.roundRect(0,0,w,h,34);
   ctx.clip();ctx.fillStyle='#061017';ctx.fillRect(0,0,w,h);
   const s=Math.min(w/im.naturalWidth,h/im.naturalHeight);
   const iw=im.naturalWidth*s,ih=im.naturalHeight*s;
   ctx.drawImage(im,(w-iw)/2,(h-ih)/2,iw,ih);
   ctx.restore();texture.needsUpdate=true;display.visible=true;
 };
 for(const path of (watch?media:[...media].reverse())){
   const im=new Image();im.onload=()=>{images.push(im);if(!count++){draw();}};
   im.src=base+path;
 }
 return draw;
}
function makeRotorTexture(){
 const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');const r=128;
 x.translate(r,r);x.beginPath();x.arc(0,0,126,0,Math.PI*2);x.clip();
 const bg=x.createRadialGradient(0,0,25,0,0,128);bg.addColorStop(0,'#1c323b');bg.addColorStop(.8,'#12171c');bg.addColorStop(1,'#080b0f');x.fillStyle=bg;x.fillRect(-r,-r,256,256);
 for(let i=0;i<9;i++){
   x.save();x.rotate(i*2*Math.PI/9);
   const blade=x.createLinearGradient(0,-95,95,24);blade.addColorStop(0,'#33444d');blade.addColorStop(.5,'#91a7af');blade.addColorStop(1,'#253039');
   x.fillStyle=blade;x.beginPath();x.moveTo(20,-12);x.bezierCurveTo(37,-60,19,-102,-8,-115);x.bezierCurveTo(31,-120,73,-98,83,-70);x.bezierCurveTo(83,-33,55,-10,28,5);x.closePath();x.fill();x.restore();
 }
 x.beginPath();x.arc(0,0,32,0,2*Math.PI);x.fillStyle='#18252d';x.fill();x.strokeStyle='#5de8ff';x.lineWidth=3;x.stroke();
 x.beginPath();x.arc(0,0,119,0,2*Math.PI);x.strokeStyle='#556c75';x.lineWidth=3;x.stroke();
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
}
const rotorTexture=makeRotorTexture();
function addFan(mesh,position,radius,phone){
 const pivot=new THREE.Group();pivot.position.set(...position);if(phone)pivot.rotation.x=-Math.PI/2;mesh.add(pivot);
 const rotor=new THREE.Mesh(new THREE.CircleGeometry(radius,64),new THREE.MeshBasicMaterial({map:rotorTexture,toneMapped:false}));
 pivot.add(rotor);
 const rimMaterial=new THREE.MeshBasicMaterial({color:0x36dcff,transparent:true,opacity:.8,toneMapped:false,depthWrite:false,side:THREE.DoubleSide});
 const rim=new THREE.Mesh(new THREE.RingGeometry(radius*.945,radius*.987,64),rimMaterial);rim.position.z=.0008;pivot.add(rim);
 return {rotor,rimMaterial};
}
for(const slot of document.querySelectorAll('[data-rtx-model]')){
 const watch=slot.dataset.rtxModel.includes('watch');
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(32,1,.01,100);
 scene.add(new THREE.HemisphereLight(0xffffff,0x555566,2.4));
 const light=new THREE.DirectionalLight(0xffffff,3);light.position.set(3,5,7);scene.add(light);
 const rim=new THREE.DirectionalLight(0xff3333,1.4);rim.position.set(-4,2,-3);scene.add(rim);
 const glow=new THREE.PointLight(0x20caff,2.3,4);glow.position.set(1,1,1);scene.add(glow);
 try{
 const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.35));renderer.outputColorSpace=THREE.SRGBColorSpace;
 slot.append(renderer.domElement);
 loader.load(new URL(slot.dataset.rtxModel,import.meta.url).href,g=>{
   const model=g.scene;scene.add(model);
   const box=new THREE.Box3().setFromObject(model),center=box.getCenter(new THREE.Vector3());
   model.position.sub(center);
   const size=box.getSize(new THREE.Vector3());
   const direction=new THREE.Vector3(1,watch?.36:.92,watch?.85:1.04).normalize();
   const right=new THREE.Vector3().crossVectors(axisY,direction).normalize(),up=new THREE.Vector3().crossVectors(direction,right).normalize();
   let source;model.traverse(o=>{if(o.isMesh&&!source)source=o;});
   const fans=[];let nextScreen=()=>{};
   if(source){
     nextScreen=screen(source,watch);
     if(watch)fans.push(addFan(source,[-.444,.014,-.414],.279,false));
     else for(const x of [-.511,-.025,.455]) fans.push(addFan(source,[x,.016,-.655],.204,true));
   }
   let visible=true,last=0,screenAt=0,raf=0;
   const draw=()=>renderer.render(scene,camera);
   const resize=()=>{
     const w=slot.clientWidth,h=slot.clientHeight;if(!w||!h)return;
     camera.aspect=w/h;
     const tan=Math.tan(camera.fov*Math.PI/360);
     let distance=0;
     for(const x of [-size.x/2,size.x/2])for(const y of [-size.y/2,size.y/2])for(const z of [-size.z/2,size.z/2]){
       const v=new THREE.Vector3(x,y,z);
       distance=Math.max(distance,v.dot(direction)+Math.abs(v.dot(up))/tan,v.dot(direction)+Math.abs(v.dot(right))/(tan*camera.aspect));
     }
     camera.position.copy(direction).multiplyScalar(distance*1.065);
     camera.lookAt(0,0,0);camera.updateProjectionMatrix();renderer.setSize(w,h,false);draw();
   };
   const loop=time=>{
     raf=0;if(!visible||document.hidden||reduce)return;
     if(time-last>=45){
       last=time;
       fans.forEach((f,i)=>{f.rotor.rotation.z=-time*.009*(1+i*.12);f.rimMaterial.opacity=.64+.28*Math.sin(time*.003+i);});
       glow.intensity=2.2+.65*Math.sin(time*.002);
       rim.intensity=1.1+.65*Math.sin(time*.0015+1);
       if(time-screenAt>5000){nextScreen();screenAt=time;}
       draw();
     }
     raf=requestAnimationFrame(loop);
   };
   const start=()=>{if(!raf&&visible&&!document.hidden&&!reduce)raf=requestAnimationFrame(loop);};
   new ResizeObserver(resize).observe(slot);
   new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible){resize();start();}}).observe(slot);
   document.addEventListener('visibilitychange',start);
   resize();start();
   if(reduce){setTimeout(draw,1500);}
 },undefined,()=>slot.hidden=true);
 }catch(e){slot.hidden=true;}
}
