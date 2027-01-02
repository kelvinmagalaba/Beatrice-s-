import React,{useEffect,useRef} from 'react'
import * as THREE from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'

const ids=['aloe-gel','ever-shield','propolis','bee-honey']
const smooth=t=>{t=THREE.MathUtils.clamp(t,0,1);return t*t*(3-2*t)}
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
  const resize=()=>{const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
  observer=new ResizeObserver(resize);observer.observe(host);resize()
  const intersection=new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting??true},{rootMargin:'100px'});intersection.observe(host)
  const cleanupGroup=g=>g.traverse(o=>{if(o.isMesh){o.geometry?.dispose();for(const m of Array.isArray(o.material)?o.material:[o.material]){if(m){for(const k in m)if(m[k]?.isTexture)m[k].dispose();m.dispose()}}}})
  Promise.all(list.map(id=>loader.loadAsync('/assets/3d/'+id+'.glb'))).then(gltfs=>{
   if(disposed){gltfs.forEach(g=>cleanupGroup(g.scene));return}
   gltfs.forEach((g,i)=>{const model=new THREE.Group();model.add(g.scene);model.userData.index=i;scene.add(model);objects.push(model)})
   if(singleId){
    const box=new THREE.Box3().setFromObject(objects[0])
    singleHeight=box.max.y-box.min.y
    singleCenter=(box.max.y+box.min.y)/2
   }
   loaded=true;draw();onReady?.()
  }).catch(()=>{if(!disposed)onFail?.()})
  const move=e=>{const r=host.getBoundingClientRect();pointerX=(e.clientX-r.left)/r.width-.5;pointerY=(e.clientY-r.top)/r.height-.5;if(dragging){drag+=(e.clientX-lastX)*.009;lastX=e.clientX}}
  const down=e=>{dragging=true;lastX=pressX=e.clientX;pressY=e.clientY;host.setPointerCapture?.(e.pointerId)}
  const up=e=>{if(!dragging)return;dragging=false;if(!singleId&&Math.hypot(e.clientX-pressX,e.clientY-pressY)<6&&loaded){const r=host.getBoundingClientRect();ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},camera);const hits=ray.intersectObjects(objects,true);if(hits.length){let o=hits[0].object;while(o.parent&&!objects.includes(o))o=o.parent;if(objects.includes(o))onPick?.(o.userData.index)}}}
  const leave=()=>{pointerX=pointerY=0;dragging=false}
  host.addEventListener('pointermove',move);host.addEventListener('pointerdown',down);host.addEventListener('pointerup',up);host.addEventListener('pointercancel',leave);host.addEventListener('pointerleave',leave)
  const v=new THREE.Vector3(),clock=new THREE.Clock()
  function draw(){
   if(disposed)return
   if(!visible||!loaded)return
   const t=clock.getElapsedTime(),target=progressRef?.current||0
   p=reduce?target:THREE.MathUtils.lerp(p,target,.085)
   const focused=singleId?1:smooth((p-.15)/.24)*(1-smooth((p-.61)/.24)),selected=singleId?0:selectedRef?.current??1
   const aspect=Math.max(.5,camera.aspect),dist=Math.max(7.5,9.8/aspect)
   // A real camera dolly: push into the chosen pack, then reveal the family again.
   const cameraZ=singleId?Math.max(singleHeight*2.25,3.9/aspect):dist
   camera.position.set(pointerX*.28*(reduce?0:1),singleId?singleCenter+.38:2.95-focused*.6,cameraZ-focused*(singleId?0:.15));camera.lookAt(0,singleId?singleCenter:1.60,0)
   const xs=[-2.0,-.57,.76,1.96],zs=[-.28,.30,.33,-.13],scales=[.96,1.14,.97,.90]
   objects.forEach((obj,i)=>{
    const chosen=i===selected, f=focused*(chosen?1:0),hide=chosen?0:focused,
    bx=singleId?0:xs[i],scale=singleId?1:scales[i],angle=singleId?0:[-.15,.18,-.12,.2][i]
    v.set(bx*(1-f)+Math.sign(bx||1)*hide*1.8,(singleId ? .105 : .04+f*.18-hide*.7)+(reduce?0:Math.sin(t*.95+i)*.035),singleId?0:zs[i]+f*.25)
    obj.position.lerp(v,.09);const s=singleId?1:scale*(1-hide*.89)+f*.16;obj.scale.setScalar(THREE.MathUtils.lerp(obj.scale.x,s,.10));obj.visible=hide<.98
    const r=angle+(reduce?0:Math.sin(t*.5+i)*.06)+f*0.25*Math.sin(p*9)+(chosen?drag:0)
    obj.rotation.y=THREE.MathUtils.lerp(obj.rotation.y,r,.1);obj.rotation.z=reduce?0:(chosen?Math.sin(t*.6)*.012:0)
   })
   if(!singleId){podium.scale.x=1-focused*.41;top.scale.x=podium.scale.x;podium.position.y=-.14-focused*.06;top.position.y=.035-focused*.06;podium.visible=focused<.55;top.visible=focused<.55}
   renderer.render(scene,camera)
  }
  const tick=()=>{raf=requestAnimationFrame(tick);draw()};tick()
  const lost=e=>{e.preventDefault();onFail?.()};renderer.domElement.addEventListener('webglcontextlost',lost)
  return()=>{disposed=true;cancelAnimationFrame(raf);observer?.disconnect();intersection.disconnect();host.removeEventListener('pointermove',move);host.removeEventListener('pointerdown',down);host.removeEventListener('pointerup',up);host.removeEventListener('pointercancel',leave);host.removeEventListener('pointerleave',leave);renderer.domElement.removeEventListener('webglcontextlost',lost);objects.forEach(cleanupGroup);podium.geometry.dispose();podium.material.dispose();top.geometry.dispose();top.material.dispose();env?.dispose();pmrem?.dispose();room?.dispose();renderer.dispose();renderer.domElement.remove()}
 },[singleId])
 return <div className="live-product-canvas" ref={mount}/>
}
