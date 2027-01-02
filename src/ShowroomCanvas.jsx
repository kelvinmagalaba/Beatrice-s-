import React,{useEffect,useRef} from 'react'
import * as THREE from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'

const ids=['aloe-gel','ever-shield','propolis','bee-honey']
const smooth=t=>{t=THREE.MathUtils.clamp(t,0,1);return t*t*(3-2*t)}
// Tiled, mipmapped mould grain. Keep the printed colour artwork unchanged.
function polymerGrain(){
 const data=new Uint8Array(128*128)
 let state=17
 for(let i=0;i<data.length;i++){
  state=(Math.imul(state,1664525)+1013904223)>>>0
  data[i]=state>>>24
 }
 const map=new THREE.DataTexture(data,128,128,THREE.RedFormat)
 map.wrapS=map.wrapT=THREE.RepeatWrapping
 map.repeat.set(3,3)
 map.magFilter=THREE.LinearFilter
 map.minFilter=THREE.LinearMipmapLinearFilter
 map.generateMipmaps=true
 map.needsUpdate=true
 return map
}

export default function ShowroomCanvas({progressRef,selectedRef,onPick,onReady,onFail,singleId}){
 const mount=useRef(null)
 useEffect(()=>{
  const host=mount.current;if(!host)return
  let renderer,disposed=false,raf=0,observer,env,pmrem,room
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(34,1,.1,100),objects=[],loader=new GLTFLoader(),ray=new THREE.Raycaster()
  try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power',failIfMajorPerformanceCaveat:false})}catch{onFail?.();return}
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.86;renderer.setClearColor(0,0)
  renderer.domElement.setAttribute('aria-hidden','true');host.appendChild(renderer.domElement)
  try{pmrem=new THREE.PMREMGenerator(renderer);room=new RoomEnvironment();env=pmrem.fromScene(room,.045);scene.environment=env.texture;scene.environmentIntensity=.48}catch{}
  scene.add(new THREE.HemisphereLight(0xfffff3,0x273c26,1.12))
  const key=new THREE.DirectionalLight(0xfff4de,1.65);key.position.set(-4,5,6);scene.add(key)
  const rim=new THREE.DirectionalLight(0xe2ffd4,1.65);rim.position.set(4,4,-5);scene.add(rim)
  const fill=new THREE.DirectionalLight(0xd8eeff,.32);fill.position.set(5,2,5);scene.add(fill)
  const podium=new THREE.Mesh(new THREE.CylinderGeometry(2.83,2.96,.34,80),new THREE.MeshStandardMaterial({color:0x405633,roughness:.78,metalness:.08}));podium.scale.z=.57;podium.position.y=-.14;if(!singleId)scene.add(podium)
  const top=new THREE.Mesh(new THREE.CircleGeometry(2.80,80),new THREE.MeshStandardMaterial({color:0x708258,roughness:.86}));top.rotation.x=-Math.PI/2;top.position.y=.035;top.scale.y=.57;if(!singleId)scene.add(top)
  let singleHeight=2.6, singleCenter=1.3
  let pointerX=0,pointerY=0,drag=0,dragging=false,lastX=0,pressX=0,pressY=0,visible=true,loaded=false,p=0
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const list=singleId?[singleId]:ids
  let cameraTurn=0, lastFrame=0
  function request(){
   if(!raf && visible && loaded && !disposed)raf=requestAnimationFrame(tick)
  }
  function track(){
   if(!singleId||!visible||reduce)return
   const r=host.getBoundingClientRect()
   cameraTurn=THREE.MathUtils.clamp((innerHeight*.5-r.top-r.height*.5)/innerHeight,-.5,.5)
   request()
  }
  function keys(e){
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault()
    drag+=e.key==='ArrowRight' ? .32 : -.32
    request()
   }
  }
  if(singleId){
   window.addEventListener('scroll',track,{passive:true})
   host.addEventListener('keydown',keys)
  }
  const resize=()=>{const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();track();request()}
  observer=new ResizeObserver(resize);observer.observe(host);resize()
  const intersection=new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting??true;track();request()},{rootMargin:'100px'});intersection.observe(host)
  const cleanupGroup=g=>g.traverse(o=>{if(o.isMesh){o.geometry?.dispose();for(const m of Array.isArray(o.material)?o.material:[o.material]){if(m){for(const k in m)if(m[k]?.isTexture)m[k].dispose();m.dispose()}}}})
  Promise.all(list.map(id=>loader.loadAsync('/assets/3d/'+id+'.glb'))).then(gltfs=>{
   if(disposed){gltfs.forEach(g=>cleanupGroup(g.scene));return}
   gltfs.forEach((g,i)=>{const model=new THREE.Group();model.add(g.scene);model.userData.index=i;scene.add(model);objects.push(model)})
   if(singleId){
    const box=new THREE.Box3().setFromObject(objects[0])
    singleHeight=box.max.y-box.min.y
    singleCenter=(box.max.y+box.min.y)/2
    const grain=polymerGrain()
    objects[0].traverse(mesh=>{
     if(!mesh.isMesh||!mesh.geometry.attributes.uv)return
     const material=mesh.material
     material.bumpMap=grain
     material.bumpScale=material.map ? .0006 : .002
     if(material.map)material.map.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),4)
    })
    objects[0].rotation.y=reduce?0:-.48
   }
   loaded=true;track();draw();request();onReady?.()
  }).catch(()=>{if(!disposed)onFail?.()})
  const move=e=>{const r=host.getBoundingClientRect();pointerX=(e.clientX-r.left)/r.width-.5;pointerY=(e.clientY-r.top)/r.height-.5;if(dragging){drag+=(e.clientX-lastX)*(singleId?4.1/r.width:.009);lastX=e.clientX}request()}
  const down=e=>{dragging=true;lastX=pressX=e.clientX;pressY=e.clientY;host.setPointerCapture?.(e.pointerId)}
  const up=e=>{if(!dragging)return;dragging=false;if(!singleId&&Math.hypot(e.clientX-pressX,e.clientY-pressY)<6&&loaded){const r=host.getBoundingClientRect();ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},camera);const hits=ray.intersectObjects(objects,true);if(hits.length){let o=hits[0].object;while(o.parent&&!objects.includes(o))o=o.parent;if(objects.includes(o))onPick?.(o.userData.index)}}}
  const leave=()=>{pointerX=pointerY=0;dragging=false;request()}
  host.addEventListener('pointermove',move);host.addEventListener('pointerdown',down);host.addEventListener('pointerup',up);host.addEventListener('pointercancel',leave);host.addEventListener('pointerleave',leave)
  const v=new THREE.Vector3(),clock=new THREE.Clock()
  function draw(now=performance.now()){
   if(disposed)return
   if(!visible||!loaded)return
   if(singleId){
    const obj=objects[0]
    const dt=Math.min(50,Math.max(1,now-lastFrame))
    lastFrame=now
    const yaw=drag+(reduce?0:cameraTurn*.85+pointerX*.32)
    const step=reduce?1:1-Math.exp(-dt/(dragging?45:115))
    obj.rotation.y=THREE.MathUtils.lerp(obj.rotation.y,yaw,step)
    const pitch=reduce?0:cameraTurn*.15-pointerY*.19
    obj.rotation.x=THREE.MathUtils.lerp(obj.rotation.x,pitch,step)
    obj.position.z=-Math.sin(obj.rotation.x)*singleCenter
    const distance=Math.max(singleHeight*2.14,(singleId==='aloe-gel'?3.86:2.42)/Math.max(.2,camera.aspect))
    camera.position.set(0,singleCenter+.38,distance)
    camera.lookAt(0,singleCenter,0)
    key.position.x=-4+2*Math.sin(obj.rotation.y)
    renderer.render(scene,camera)
    if(Math.abs(obj.rotation.y-yaw)+Math.abs(obj.rotation.x-pitch)>.0009)request()
    return
   }
   const t=clock.getElapsedTime(),target=progressRef?.current||0
   p=reduce?target:THREE.MathUtils.lerp(p,target,.085)
   const focused=smooth((p-.15)/.24)*(1-smooth((p-.61)/.24)),selected=selectedRef?.current??1
   const aspect=Math.max(.5,camera.aspect),dist=Math.max(7.5,9.8/aspect)
   // A real camera dolly: push into the chosen pack, then reveal the family again.
   camera.position.set(pointerX*.28*(reduce?0:1),2.95-focused*.6,dist-focused*.15);camera.lookAt(0,1.60,0)
   const xs=[-2.0,-.57,.76,1.96],zs=[-.28,.30,.33,-.13],scales=[.96,1.14,.97,.90]
   objects.forEach((obj,i)=>{
    const chosen=i===selected, f=focused*(chosen?1:0),hide=chosen?0:focused,
    bx=xs[i],scale=scales[i],angle=[-.15,.18,-.12,.2][i]
    v.set(bx*(1-f)+Math.sign(bx||1)*hide*1.8,(.04+f*.18-hide*.7)+(reduce?0:Math.sin(t*.95+i)*.035),zs[i]+f*.25)
    obj.position.lerp(v,.09);const s=scale*(1-hide*.89)+f*.16;obj.scale.setScalar(THREE.MathUtils.lerp(obj.scale.x,s,.10));obj.visible=hide<.98
    const r=angle+(reduce?0:Math.sin(t*.5+i)*.06)+f*0.25*Math.sin(p*9)+(chosen?drag:0)
    obj.rotation.y=THREE.MathUtils.lerp(obj.rotation.y,r,.1);obj.rotation.z=reduce?0:(chosen?Math.sin(t*.6)*.012:0)
   })
   if(!singleId){podium.scale.x=1-focused*.41;top.scale.x=podium.scale.x;podium.position.y=-.14-focused*.06;top.position.y=.035-focused*.06;podium.visible=focused<.55;top.visible=focused<.55}
   renderer.render(scene,camera)
  }
  function tick(now){
   raf=0
   draw(now)
   if(!singleId)request()
  }
  const lost=e=>{e.preventDefault();onFail?.()};renderer.domElement.addEventListener('webglcontextlost',lost)
  return()=>{disposed=true;cancelAnimationFrame(raf);window.removeEventListener('scroll',track);host.removeEventListener('keydown',keys);observer?.disconnect();intersection.disconnect();host.removeEventListener('pointermove',move);host.removeEventListener('pointerdown',down);host.removeEventListener('pointerup',up);host.removeEventListener('pointercancel',leave);host.removeEventListener('pointerleave',leave);renderer.domElement.removeEventListener('webglcontextlost',lost);objects.forEach(cleanupGroup);podium.geometry.dispose();podium.material.dispose();top.geometry.dispose();top.material.dispose();env?.dispose();pmrem?.dispose();room?.dispose();renderer.dispose();renderer.domElement.remove()}
 },[singleId])
 return <div className="live-product-canvas" tabIndex={singleId?0:undefined} aria-label={singleId?'3D · '+singleId+' · ← →':undefined} ref={mount}/>
}
