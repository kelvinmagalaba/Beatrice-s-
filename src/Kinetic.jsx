import React,{useEffect,useRef,useState} from 'react'
import {ChevronLeft, ChevronRight, Rotate3D} from 'lucide-react'
import {camera, paint, wrap} from './orbit'
import {products} from './catalog'

const sequence=['ever-shield','aloe-gel','propolis'].map(id=>products.find(p=>p.id===id))
const backdrops=['botanical','forest','aloe-light']
const clamp=n=>Math.max(0,Math.min(1,n))
const reduced='(prefers-reduced-motion: reduce)'

// Cache the three Cycles camera sheets only while a visible scene needs them.
const sheets=new Map()
function subscribe(id,cb) {
  if(!sheets.has(id)){
    const image=new Image(), users=new Set()
    image.decoding='async'
    image.fetchPriority='low'
    image.onload=()=>users.forEach(fn=>fn(image))
    image.src='/assets/turns/'+id+'.webp'
    sheets.set(id,{image,users})
  }
  const {image,users}=sheets.get(id)
  users.add(cb)
  if(image.complete && image.naturalWidth)cb(image)
  return ()=>{
    users.delete(cb)
    if(!users.size)sheets.delete(id)
  }
}

// One clock per stage. No polling after the camera settles or off screen.
function useStage(ref,hero=false) {
  const control=useRef({dial:1,drag:0,pointer:0})
  useEffect(()=>{
    const node=ref.current, target=control.current, motion=matchMedia(reduced)
    const root=hero?node.closest('.garden'):node
    const layers=[...node.querySelectorAll('[data-orbit]')].map(el=>{
      const canvas=el.querySelector('canvas')
      return {el,ctx:canvas.getContext('2d'),id:el.dataset.orbit,prev:-1}
    })
    let onscreen=false, raf=0, last=0, intro=hero?1:0, dial=target.dial, pointer=0
    let progress=0, goal=0, first=true
    const wake=()=>{
      if(!raf && onscreen && !document.hidden)raf=requestAnimationFrame(update)
    }
    function update(now){
      raf=0
      const dt=Math.min(now-last,50)
      last=now
      const ease=(a,b,t)=>motion.matches||Math.abs(a-b)<.0006 ? b : b+(a-b)*Math.exp(-dt/t)
      dial=ease(dial,target.dial+target.drag,target.drag?48:142)
      pointer=ease(pointer,target.pointer,110)
      progress=ease(progress,goal,65)
      intro=ease(intro,0,230)
      const p=motion.matches?0:progress
      if(hero){
        root.style.setProperty('--pan',(p*.85+pointer*.17).toFixed(4))
        root.style.setProperty('--pointer',pointer.toFixed(4))
      }else node.style.setProperty('--pass',p.toFixed(4))
      layers.forEach(({el,ctx,image,prev},i)=>{
        let frame=.15+.8*(i%2?1-p:p)
        if(hero){
          const c=camera(i,dial,p,motion.matches?0:pointer,intro)
          el.style.left=c.x+'%'
          el.style.bottom=c.base+'%'
          el.style.height=c.height+'%'
          el.style.zIndex=c.z
          el.style.setProperty('--depth',c.z/100)
          el.style.setProperty('--tilt',c.tilt+'deg')
          el.style.setProperty('--light',(.85+.002*c.z).toFixed(3))
          frame=c.frame
        }
        if(!image || Math.abs(prev-frame)<.002)return
        paint(ctx,image,frame)
        el.classList.add('in-focus')
        layers[i].prev=frame
      })
      if(intro||pointer!==target.pointer||dial!==target.dial+target.drag||progress!==goal)wake()
    }
    function measure(){
      if(!onscreen || document.hidden)return
      const {top,height}=root.getBoundingClientRect()
      const nav=document.querySelector('.mast')?.offsetHeight || 0
      goal=motion.matches?0:hero?clamp((nav-top)/height):clamp((innerHeight-top)/(innerHeight+height-nav))
      if(first){progress=goal;first=false}
      wake()
    }
    function sync(){
      layers.forEach(layer=>{
        if(!onscreen||motion.matches||navigator.connection?.saveData||document.hidden){
          layer.off?.()
          layer.off=null
          layer.image=null
          if(motion.matches)layer.el.classList.remove('in-focus')
        }else if(layer.ctx && !layer.off){
          layer.off=subscribe(layer.id,image=>{
            layer.image=image;layer.prev=-1;wake()
          })
        }
      })
      if(motion.matches)intro=0
      measure()
    }
    target.wake=wake
    const observer=new IntersectionObserver(entries=>{
      onscreen=entries[0].isIntersecting
      if(!onscreen){cancelAnimationFrame(raf);raf=0}
      sync()
    },{rootMargin:'100px'})
    observer.observe(root)
    const resize=new ResizeObserver(measure)
    resize.observe(root)
    document.addEventListener('visibilitychange',sync)
    motion.addEventListener('change',sync)
    window.addEventListener('scroll',measure,{passive:true})
    return ()=>{
      target.wake=null
      cancelAnimationFrame(raf)
      observer.disconnect();resize.disconnect()
      layers.forEach(layer=>layer.off?.())
      document.removeEventListener('visibilitychange',sync)
      motion.removeEventListener('change',sync)
      window.removeEventListener('scroll',measure)
    }
  },[ref,hero])
  return control
}

function Print({id,hero=false}){
  return <span className="pack-print" aria-hidden="true">
    <img alt="" draggable="false" loading={hero?'eager':'lazy'} fetchPriority={hero?'high':'auto'} src={'/assets/turns/'+id+'-cover.webp'}/>
    <canvas width={hero?400:200} height={hero?600:300}/>
  </span>
}
export function Orbit({lang,openQuick,explore}){
  const sw=lang==='sw', ref=useRef(null), gesture=useRef(null), moved=useRef(false)
  const control=useStage(ref,true), [focus,setFocus]=useState(1)
  const product=sequence[focus]
  function advance(by){
    const c=control.current
    c.dial+=by;c.drag=0
    setFocus(wrap(c.dial));c.wake?.()
  }
  function down(e){
    if(!e.isPrimary||e.button!==0)return
    moved.current=false
    control.current.pointer=0
    gesture.current={x:e.clientX,width:ref.current.clientWidth}
    e.target.setPointerCapture?.(e.pointerId)
  }
  function move(e){
    const c=control.current
    if(gesture.current&&e.isPrimary){
      const {x,width}=gesture.current,delta=x-e.clientX
      if(Math.abs(delta)>6)moved.current=true
      if(moved.current && !matchMedia(reduced).matches)c.drag=Math.max(-1,Math.min(1,delta/(width*.53)))
    }else if(e.pointerType==='mouse'){
      const r=ref.current.getBoundingClientRect()
      c.pointer=clamp((e.clientX-r.left)/r.width)*2-1
    }
    c.wake?.()
  }
  function end(e){
    if(!gesture.current||!e.isPrimary)return
    const {x,width}=gesture.current
    gesture.current=null
    const delta=x-e.clientX
    advance(e.type==='pointerup'&&Math.abs(delta)>Math.min(36,width*.14)?Math.sign(delta):0)
  }
  function open(e,p){
    if(e.detail&&moved.current)return
    openQuick(p)
  }
  return <>
   <div className="garden-world" aria-hidden="true">
    {backdrops.map((name,i)=><div className={'light-plate '+name+(i===focus?' current':'')} key={name}/>)}
   </div>
   <div className="garden-scene" role="group" aria-label={sw?'Bidhaa za 3D':'3D collection'}
     onKeyDown={e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();advance(e.key==='ArrowLeft'?-1:1)}}}>
    <div className="pack-track" ref={ref} onPointerDown={down} onPointerMove={move}
      onPointerUp={end} onPointerCancel={end} onPointerLeave={()=>{control.current.pointer=0;control.current.wake?.()}}>
     {sequence.map(p=><button className="orbit-item" key={p.id} data-orbit={p.id}
        aria-label={(sw?'Angalia kwa haraka ':'Quick view ')+p.name} onClick={e=>open(e,p)}>
       <Print id={p.id} hero/>
     </button>)}
    </div>
    <div className="lens-controls">
     <button onClick={()=>advance(-1)} aria-label={sw?'Bidhaa iliyotangulia':'Previous product'}><ChevronLeft size={18}/></button>
     <button className="lens-name" onClick={()=>explore(product)} aria-live="polite"
       aria-label={(sw?'Zungusha ':'Rotate ')+product.name+' · 3D'}>
       <Rotate3D size={16}/><span key={product.id}>{['Ever-Shield','Aloe Vera Gel','Propolis'][focus]}</span><b>3D</b>
     </button>
     <button onClick={()=>advance(1)} aria-label={sw?'Bidhaa inayofuata':'Next product'}><ChevronRight size={18}/></button>
    </div>
   </div>
  </>
}

export function Trio(){
  const ref=useRef(null)
  useStage(ref)
  return <div className="trio" ref={ref} aria-hidden="true">
   {[0,1,2].map(i=><div key={i} data-orbit="aloe-gel"><Print id="aloe-gel"/></div>)}
  </div>
}

export function AnimatedPack({id}){
  const ref=useRef(null)
  useStage(ref)
  return <span ref={ref} className="animated-pack"><span data-orbit={id}><Print id={id}/></span></span>
}

const film=[
  {id:'ever-shield',still:'forest'},
  {id:'propolis',still:'botanical'},
  {id:'aloe-gel',still:'aloe-light'}
]
export function EditTeaser({lang}){
  const ref=useRef(null)
  useStage(ref)
  const sw=lang==='sw'
  return <a href="#edit" className="short-film" ref={ref}>
    <div className="film-environment" aria-hidden="true">
      {film.map(({id,still},i)=><div key={id} className={'exposure shot-'+i}>
        <img src={'/assets/'+still+'.webp'} loading="lazy" alt=""/>
      </div>)}
    </div>
    <div className="teaser-copy">
      <small>{sw?'Ulimwengu wa Aloe':'The Aloe Edit'}</small>
      <h2>{sw?'Jani moja,':'One leaf,'}<br/><em>{sw?'bidhaa tatu.':'three rituals.'}</em></h2>
      <span>{sw?'Anza safari':'Explore the edit'}<ChevronRight size={17}/></span>
    </div>
    <div className="film-window" aria-hidden="true">
      {film.map(({id},i)=><div key={id} className={'shot-'+i} data-orbit={id}>
        <Print id={id}/>
      </div>)}
    </div>
  </a>
}
