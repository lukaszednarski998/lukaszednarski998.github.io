import { MeshoptDecoder } from './meshopt_decoder.module.js';
import * as THREE from './three.module.min.js';
import { GLTFLoader } from './GLTFLoader.js';
for(const slot of document.querySelectorAll('[data-rtx-model]')){
 const scene=new THREE.Scene();
 const camera=new THREE.PerspectiveCamera(32,1,.01,100);
 scene.add(new THREE.HemisphereLight(0xffffff,0x555566,2.4));
 const light=new THREE.DirectionalLight(0xffffff,3);light.position.set(3,5,7);scene.add(light);
 const rim=new THREE.DirectionalLight(0xff3333,1.5);rim.position.set(-4,2,-3);scene.add(rim);
 try{
 const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.outputColorSpace=THREE.SRGBColorSpace;
 slot.append(renderer.domElement);
 new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load(new URL(slot.dataset.rtxModel,import.meta.url).href,g=>{
 const model=g.scene;scene.add(model);
 const box=new THREE.Box3().setFromObject(model),center=box.getCenter(new THREE.Vector3()),size=box.getSize(new THREE.Vector3());
 model.position.sub(center);const radius=size.length()/2;
 camera.position.set(0,radius*.12,radius*2.7);camera.lookAt(0,0,0);
 const draw=()=>{const w=slot.clientWidth,h=slot.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.position.z=Math.max(size.y,size.x/camera.aspect)*1.95;camera.lookAt(0,0,0);camera.updateProjectionMatrix();renderer.setSize(w,h,false);renderer.render(scene,camera);};
 new ResizeObserver(draw).observe(slot);draw();
 },undefined,()=>slot.hidden=true);
 }catch(e){slot.hidden=true;}
}