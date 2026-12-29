import React,{useEffect,useRef,useState} from 'react'
import {ArrowDown,ShoppingBag,Rotate3D,Plus,ChevronDown} from 'lucide-react'
import {products,money} from './catalog.js'
import './showroom.css'
export const modelIds=['aloe-gel','ever-shield','propolis','bee-honey']
const featured=products.find(p=>p.id==='ever-shield')
const framePath=i=>'/assets/film/'+String(i).padStart(2,'0')+'.webp'
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
export default function Showroom({lang,onProduct,add,goShop,standalone=false}){
 const sw=lang==='sw',root=useRef(null),stage=useRef(null),frame=useRef(null),lastFrame=useRef(0),lastScene=useRef(0),loaded=useRef([]),[scene,setScene]=useState(0)
 const copy=sw?[{eyebrow:'BEATRICE WELLNESS',title:'Utunzaji wa asili.',body:'Bidhaa za aloe na utunzaji wa kila siku.'},{eyebrow:'ALOE EVER-SHIELD',title:'Angalia kwa undani.',body:'Deodorant stick · 92.1 g'}]:[{eyebrow:'BEATRICE WELLNESS',title:'Care, naturally.',body:'Everyday care, inspired by nature.'},{eyebrow:'ALOE EVER-SHIELD',title:'The closer look.',body:'Deodorant stick · 92.1 g'}]
 useEffect(()=>{
  const el=stage.current,w=root.current;if(!el||!w)return
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches
  let raf=0,disposed=false
  // Decoded, compact ray-traced 3D turn frames (all under 16 KB each).
  loaded.current=Array.from({length:15},(_,i)=>{const img=new Image();img.src=framePath(i);return img})
  const paint=()=>{
   raf=0;if(disposed)return
   const h=el.offsetHeight,top=parseFloat(getComputedStyle(el).top)||0
   const p=Math.max(0,Math.min(1,(top-w.getBoundingClientRect().top)/Math.max(1,w.offsetHeight-h)))
   const f=smooth((p-.20)/.42)
   el.style.setProperty('--film-progress',p.toFixed(4));el.style.setProperty('--detail',f.toFixed(4));el.style.setProperty('--photo-zoom',(1+(reduced?0:.15*p)).toFixed(4))
   el.style.setProperty('--pack-turn',reduced?'0deg':(-7+10*f)+'deg');el.style.setProperty('--pack-scale',(1+.07*f).toFixed(3))
   const next=p<.45?0:1
   if(lastScene.current!==next){lastScene.current=next;setScene(next)}
   const i=reduced?7:Math.round(p*14)
   if(frame.current&&i!==lastFrame.current&&loaded.current[i]?.complete&&loaded.current[i].naturalWidth){frame.current.src=framePath(i);lastFrame.current=i}
  }
  const queue=()=>{if(!raf)raf=requestAnimationFrame(paint)}
  window.addEventListener('scroll',queue,{passive:true});window.addEventListener('resize',queue);paint()
  return()=>{disposed=true;cancelAnimationFrame(raf);window.removeEventListener('scroll',queue);window.removeEventListener('resize',queue)}
 },[])
 const showDetails=()=>{const s=stage.current,w=root.current;if(!s||!w)return;const y=w.getBoundingClientRect().top+window.scrollY-(parseFloat(getComputedStyle(s).top)||0);window.scrollTo({top:y+(w.offsetHeight-s.offsetHeight)*.94,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}
 return <section ref={root} className={'film-story '+(standalone?'film-standalone':'')}>
  <div className={'film-stage film-scene-'+scene} ref={stage}>
   <div className="film-photo"/><div className="film-botanical"/><div className="film-vignette"/>
   <div className="film-product-frame" aria-hidden="true"><img ref={frame} src={framePath(0)} alt="" draggable="false"/><div className="film-ring"/></div>
   <div className="film-inner">
    <div className="film-copy" key={scene}>
     <span className="film-eyebrow">{copy[scene].eyebrow}</span>
     <h1>{copy[scene].title}</h1>
     <p>{copy[scene].body}</p>
     <div className="film-desktop-actions">
      <button className="film-main-button" onClick={()=>scene?onProduct(featured):goShop('all')}><ShoppingBag size={19}/>{scene?(sw?'Maelezo ya bidhaa':'View product'):(sw?'Nunua bidhaa':'Shop collection')}</button>
      <button className="film-text-button" onClick={()=>scene?onProduct(featured,'3d'):showDetails()}>{scene?<Rotate3D size={19}/>:<ArrowDown size={18}/>} {scene?(sw?'Zungusha 3D':'Interactive 3D'):(sw?'Gundua 3D':'Explore the film')}</button>
     </div>
    </div>
    <div className="film-product-card">
     <button className="film-product-link" onClick={()=>onProduct(featured)}><img src={featured.image} alt=""/><span><strong>Aloe Ever-Shield</strong><small>{money(featured.price)}</small></span></button>
     <button className="film-add-button" onClick={e=>add(featured,1,e.currentTarget)} aria-label={(sw?'Ongeza ':'Add ')+featured.name}><Plus size={22}/></button>
    </div>
    <div className="film-mobile-actions"><button className="film-main-button" onClick={()=>scene?onProduct(featured):goShop('all')}><ShoppingBag size={19}/>{scene?(sw?'Maelezo':'View product'):(sw?'Nunua bidhaa':'Shop collection')}</button><button className="film-second-button" onClick={()=>scene?onProduct(featured,'3d'):showDetails()}>{scene?<Rotate3D size={19}/>:<ArrowDown size={18}/>} {scene?(sw?'3D View':'3D view'):(sw?'Gundua 3D':'Explore 3D')}</button></div>
    <div className="film-progress-row"><span>{sw?'Sogeza chini':'Scroll to explore'}</span><div className="film-progress-track"><i/></div><button onClick={()=>goShop('all')}>{sw?'Duka':'Shop'} <ChevronDown size={15}/></button></div>
   </div>
  </div>
 </section>
}
