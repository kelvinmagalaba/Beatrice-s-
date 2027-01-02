import {paint} from './orbit.js'
import React,{useEffect,useRef} from 'react'

import './showcase.css'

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
  const measure=()=>{if(s)startAt=Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav-h"))||0;scroll()}
  if(!ctx)return
  const draw=()=>{
   if(!sheet||!sheet.naturalWidth||prev===value)return
   paint(ctx,sheet,value);prev=value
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
   const span=chapter?innerHeight+w.offsetHeight:w.offsetHeight*.85
   target=motion.matches?0:clamp(((chapter?innerHeight:startAt)-top)/Math.max(1,span))
   if(target>0&&target<1&&!navigator.connection?.saveData)start()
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
