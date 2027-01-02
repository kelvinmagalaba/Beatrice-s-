import React,{useEffect,useRef,useState} from 'react'
import {ShoppingBag,Box,ChevronLeft,ChevronRight,Mouse} from 'lucide-react'
import {products,money,categories} from './catalog.js'

// The cover is useful before a GPU, a sprite sheet or even JavaScript motion is ready.
const picks=[
 ['ever-shield','Aloe','Ever-Shield','Aloe vera deodorant stick','Deodorant yenye aloe vera'],
 ['aloe-gel','Aloe Vera','Gel','Aloe vera drink','Kinywaji cha aloe vera'],
 ['propolis','Aloe','Propolis Creme','Aloe and bee propolis cream','Krimu ya aloe na propolis'],
 ['bee-honey','Forever','Bee Honey','Honey for food and drinks','Asali kwa chakula na vinywaji']
].map(([id,first,last,en,sw])=>({p:products.find(p=>p.id===id),first,last,en,sw}))
const cover=id=>'/assets/turns/'+id+'-cover.webp'
const clamp=n=>Math.max(0,Math.min(1,n))


// Root scroll stays native. Blend the two closest ray-traced frames, repaint only
// while the camera is moving, and release the sheet when another item is picked.
export function Turn({product,root,stage,interactive=false,chapter=false}){
 const canvas=useRef(null),poster=useRef(null)
 useEffect(()=>{
  const c=canvas.current,node=c.parentElement,w=root?.current,s=stage?.current
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  let sheet=null,dead=false,request=0,prev=-1,value=0,target=0,stamp=0,started=false
  const ctx=c.getContext('2d')
  // Measure the sticky offset once per size, not for each scroll event.
  let startAt=0
  const measure=()=>{if(s)startAt=Number.parseFloat(getComputedStyle(s).top)||0;scroll()}
  if(!ctx)return
  const draw=()=>{
   if(!sheet||!sheet.naturalWidth||prev===value)return
   const v=value*24,a=Math.floor(v),b=Math.min(a+1,24)
   const fw=sheet.naturalWidth/5,fh=sheet.naturalHeight/5
   const frame=i=>ctx.drawImage(sheet,(i%5)*fw,Math.floor(i/5)*fh,fw,fh,0,0,400,600)
   ctx.clearRect(0,0,400,600)
   ctx.globalCompositeOperation='source-over'
   ctx.globalAlpha=1-(v-a);frame(a)
   if(b!==a&&v>a){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=v-a;frame(b)}
   ctx.globalAlpha=1;prev=value
   c.style.opacity=1;poster.current.style.opacity=0
  }
  const start=()=>{
   if(started||dead)return
   started=true
   const img=new Image()
   img.decoding='async'
   img.onload=()=>{if(!dead){sheet=img;draw()}}
   img.src='/assets/turns/'+product.id+'.webp'
  }
  function tick(now){
   request=0
   const dt=Math.min(60,now-stamp||16)
   stamp=now
   value+= (target-value)*(motion.matches?1:1-Math.exp(-dt/68))
   if(Math.abs(target-value)<.001)value=target
   draw()
   if(s)s.style.setProperty('--turn',value.toFixed(4))
   if(target!==value)request=requestAnimationFrame(tick)
  }
  function queue(){if(!request)request=requestAnimationFrame(tick)}
  function scroll(){
   if(!w||!s)return
   const top=w.getBoundingClientRect().top
   const span=chapter?innerHeight+w.offsetHeight:w.offsetHeight-s.offsetHeight+s.offsetHeight*.08
   target=motion.matches?0:clamp(((chapter?innerHeight:startAt)-top)/Math.max(1,span))
   if(target>0&&target<1)start()
   if(value!==target)queue()
  }
  let origin=0,base=0,drag=false
  const down=e=>{if(!e.isPrimary)return;origin=e.clientX;base=target;drag=true;node.setPointerCapture?.(e.pointerId)}
  const move=e=>{if(drag){target=clamp(base+(e.clientX-origin)/(node.clientWidth*.65));queue()}}
  const up=()=>drag=false
  const key=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();target=clamp(target+(e.key==='ArrowLeft'?-.17:.17));queue()}}
  if(interactive){
   start();target=.43;queue()
   node.addEventListener('pointerdown',down);node.addEventListener('pointermove',move);node.addEventListener('pointerup',up);node.addEventListener('pointercancel',up);node.addEventListener('keydown',key)
  }else{
   s?.style.setProperty('--turn','0')
   if(!chapter&&!motion.matches&&!navigator.connection?.saveData)start()
   window.addEventListener('scroll',scroll,{passive:true});window.addEventListener('resize',measure);motion.addEventListener('change',measure);measure()
  }
  return()=>{
   dead=true;cancelAnimationFrame(request);sheet=null
   window.removeEventListener('scroll',scroll);window.removeEventListener('resize',measure);motion.removeEventListener('change',measure)
   node.removeEventListener('pointerdown',down);node.removeEventListener('pointermove',move);node.removeEventListener('pointerup',up);node.removeEventListener('pointercancel',up);node.removeEventListener('keydown',key)
  }
 },[product.id,interactive,root,stage,chapter])
 return <div className={'orbit-render'+(interactive?' manual-turn':'')} tabIndex={interactive?0:undefined} aria-label={interactive?product.name+' • drag or use arrow keys':undefined}>
 <img ref={poster} draggable="false" src={cover(product.id)} alt={product.name} fetchPriority="high"/>
 <canvas ref={canvas} width="400" height="600" aria-hidden="true"/>
 </div>
}

// Each pack gets its own split title and an independent orbit sequence.
const collection=[picks[1],picks[0],picks[2],picks[3]]
const display=[['Aloe','Vera'],['Ever','Shield'],['Aloe','Propolis'],['Bee','Honey']]
export default function Showcase({lang,add,onProduct,openQuick}){
 const [index,setIndex]=useState(0)
 const root=useRef(null),stage=useRef(null),gesture=useRef(null),suppress=useRef(false)
 const slide=collection[index],p=slide.p,sw=lang==='sw',cat=categories.find(c=>c.id===p.category)
 const change=dir=>setIndex(v=>(v+dir+collection.length)%collection.length)
 const down=e=>{if(e.isPrimary){gesture.current=[e.clientX,e.clientY];suppress.current=false}}
 const up=e=>{
  if(!gesture.current)return
  const [x,y]=gesture.current;gesture.current=null
  const dx=e.clientX-x,dy=e.clientY-y
  if(Math.abs(dx)>36&&Math.abs(dx)>Math.abs(dy)*1.4){suppress.current=true;change(dx<0?1:-1)}
 }
 const nextSection=()=>root.current.nextElementSibling?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 return <section className="tide" ref={root} aria-label={sw?'Bidhaa teule':'Featured products'} aria-roledescription="carousel">
  <div className={'pool pool-'+p.id} ref={stage}>
   <div className="pool-image"/>
   <div className="pool-label"><span/>Forever Living &nbsp; / &nbsp; {cat[lang]}<span/></div>
   <div className="kinetic-type" aria-hidden="true" key={index}><span>{display[index][0]}</span> <em>{display[index][1]}</em></div>
   <div className="show-pack" onPointerDown={down} onPointerUp={up} onPointerCancel={()=>gesture.current=null} onClickCapture={e=>{if(suppress.current&&e.detail){e.stopPropagation();suppress.current=false}}}>
    <div className="caustics"></div>
    <button aria-label={(sw?'Angalia ':'Preview ')+p.name} onClick={()=>openQuick(p)} className="pool-product">
     <div className="sway"><div key={index} className="soar"><Turn product={p} stage={stage} root={root}/></div></div>
    </button>
   </div>
   <div className="pool-arrows">
    <button aria-label={sw?'Bidhaa iliyopita':'Previous featured product'} onClick={()=>change(-1)}><ChevronLeft/></button>
    <button aria-label={sw?'Bidhaa inayofuata':'Next featured product'} onClick={()=>change(1)}><ChevronRight/></button>
   </div>
   <div className="tide-bottom">
    <button onClick={nextSection} className="down-link"><Mouse size={19}/>{sw?'Gundua bidhaa':'Explore the shop'}</button>
    <div className="pack-info">
     <div aria-live="polite" aria-atomic="true"><h1 className="pool-name"><button onClick={()=>onProduct(p)}>{p.name}</button></h1><p>{slide[lang]} · {p.variant.split('·').at(-1)}</p></div>
     <div className="buy-pair">
      <button className="solid" onClick={e=>add(p,1,e.currentTarget)}><ShoppingBag size={19}/>{sw?'Ongeza':'Add to bag'} <i/> {money(p.price)}</button>
      <button className="rotate-pack" onClick={()=>onProduct(p,'3d')}><Box size={19}/> 3D</button>
     </div>
    </div>
    <div className="samples">{collection.map(({p:item},n)=><button key={item.id} aria-label={(sw?'Onyesha ':'Show ')+item.name} aria-pressed={index===n} onClick={()=>setIndex(n)}><img src={cover(item.id)} alt=""/></button>)}</div>
   </div>
  </div>
 </section>
}
