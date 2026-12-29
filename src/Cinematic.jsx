import React,{useEffect,useRef,useState,lazy,Suspense} from 'react'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {ShoppingBag,Rotate3D,Plus,ArrowDown} from 'lucide-react'
import {products} from './catalog.js'
const ProductModel=lazy(()=>import('./ProductModel.jsx'))
gsap.registerPlugin(ScrollTrigger)
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
const ease=x=>{x=clamp(x);return x*x*(3-2*x)}
const ramp=(t,a,b)=>ease((t-a)/(b-a))
const copy={
 en:[
  {tag:'EVERYDAY WELLNESS, REIMAGINED',title:['Feel better.','Live better.'],body:'A thoughtfully selected world of personal care, beauty and everyday wellness.',tab:'Discover'},
  {tag:'A CLOSER LOOK',title:['Care in','every detail.'],body:'Meet Aloe Ever-Shield, a deodorant stick designed for everyday personal care. Explore its packaging from every angle.',tab:'Explore'},
  {tag:'YOUR DAILY RITUAL',title:['Make care','feel natural.'],body:'Find the small essentials that fit your everyday routine. Discover the complete collection, at your own pace.',tab:'Shop'}
 ],
 sw:[
  {tag:'USTAWI KILA SIKU',title:['Jisikie vizuri.','Ishi vizuri.'],body:'Bidhaa zilizochaguliwa kwa uangalifu kwa utunzaji binafsi, urembo na ustawi wako kila siku.',tab:'Gundua'},
  {tag:'ANGALIA KWA UKARIBU',title:['Utunzaji katika','kila undani.'],body:'Fahamu Aloe Ever-Shield, deodorant kwa utunzaji wa kila siku. Chunguza kifurushi chake kutoka kila upande.',tab:'Chunguza'},
  {tag:'RATIBA YAKO YA KILA SIKU',title:['Jitunze','kwa asili.'],body:'Pata bidhaa muhimu zinazolingana na utaratibu wako wa kila siku. Gundua mkusanyiko kwa muda wako.',tab:'Nunua'}
 ]
}
export default function Cinematic({lang,t,onProduct,onAdd}){
 const root=useRef(null),stage=useRef(null),forest=useRef(null),macro=useRef(null),floor=useRef(null),product=useRef(null),chapters=useRef([]),bar=useRef(null),target=useRef(0),progress=useRef(0),current=useRef(0),mainScene=useRef(0),[active,setActive]=useState(0)
 const c=copy[lang]
 useEffect(()=>{
  let raf=0,visible=true,last=performance.now(),pointer={x:0,y:0},smoothed={x:0,y:0}
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
  const obs=new IntersectionObserver(([e])=>{visible=e.isIntersecting},{threshold:0});obs.observe(root.current)
  const trigger=ScrollTrigger.create({trigger:root.current,start:'top top',end:'bottom bottom',onUpdate:s=>{target.current=s.progress},onRefresh:s=>{target.current=s.progress}})
  target.current=trigger.progress;current.current=target.current
  const onMove=e=>{const r=stage.current.getBoundingClientRect();pointer.x=clamp((e.clientX-r.left)/r.width,-.1,1.1)-.5;pointer.y=clamp((e.clientY-r.top)/r.height,-.1,1.1)-.5}
  const onLeave=()=>{pointer.x=0;pointer.y=0}
  stage.current.addEventListener('pointermove',onMove);stage.current.addEventListener('pointerleave',onLeave)
  function draw(now){
    raf=requestAnimationFrame(draw)
    const dt=Math.min(.045,(now-last)/1000);last=now
    if(!visible && Math.abs(current.current-target.current)<.002)return
    const p0=target.current
    current.current=reduce?p0:current.current+(p0-current.current)*(1-Math.exp(-9*dt))
    if(Math.abs(current.current-p0)<.0002)current.current=p0
    const p=reduce?(p0<.25?0:p0<.68?.50:1):current.current
    progress.current=p
    const mobile=window.innerWidth<=780,sh=stage.current.clientHeight,w=stage.current.clientWidth
    smoothed.x+=(pointer.x-smoothed.x)*.045;smoothed.y+=(pointer.y-smoothed.y)*.045
    const px=reduce?0:smoothed.x*15,py=reduce?0:smoothed.y*11
    const fIn=ramp(p,.17,.32),fOut=ramp(p,.60,.76),colorMix=fIn*(1-fOut)
    gsap.set(forest.current,{opacity:1-fIn,scale:1+p*.11,x:px,y:py})
    gsap.set(macro.current,{opacity:fOut,scale:1.10-p*.08,x:-px*.7,y:-py*.7})
    gsap.set(floor.current,{opacity:colorMix,y:(1-colorMix)*20})
    // One continuous product path: forest -> ivory studio -> macro finish.
    const x=(mobile?0:(-.03*fIn-.89*fOut)*w*.48)+px
    const y=(mobile?(-7*fIn+9*fOut):(2*fIn+12*fOut))+py
    const scale=1+.06*fIn-.06*fOut
    gsap.set(product.current,{x,y,scale})
    gsap.set(stage.current,{'--stage-ink':colorMix>.55?'#18382b':'#f0f3e9'})
    const alphas=[1-ramp(p,.16,.29),ramp(p,.25,.39)*(1-ramp(p,.53,.66)),ramp(p,.64,.79)]
    chapters.current.forEach((el,i)=>{
      if(!el)return
      const a=alphas[i],y=i===0?-24*(1-a):24*(1-a)
      gsap.set(el,{autoAlpha:a,yPercent:mobile?0:-50,y:reduce?0:y,pointerEvents:a>.65?'auto':'none'})
      el.inert=a<.65
    })
    gsap.set(bar.current,{scaleX:Math.max(.018,p)})
    const scene=p<.29?0:p<.67?1:2
    if(scene!==mainScene.current){mainScene.current=scene;setActive(scene)}
  }
  raf=requestAnimationFrame(draw)
  const node=stage.current
  return()=>{cancelAnimationFrame(raf);trigger.kill();obs.disconnect();node?.removeEventListener('pointermove',onMove);node?.removeEventListener('pointerleave',onLeave)}
 },[])
 const go=i=>{
  const el=root.current;if(!el)return
  const p=[0,.46,.86][i]
  const top=el.getBoundingClientRect().top+window.scrollY
  window.scrollTo({top:Math.max(0,top+(el.offsetHeight-stage.current.clientHeight)*p),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 }
 return <section id="home" className="cinematic" ref={root}>
  <div className="cine-stage" ref={stage}>
   <div className="cine-plate forest-plate" ref={forest}/>
   <div className="cine-plate macro-plate" ref={macro}/>
   <div className="cine-floor" ref={floor}><div className="studio-ring ring-a"/><div className="studio-ring ring-b"/><div className="studio-shadow"/></div>
   <div className="cine-product" ref={product}>
    <div className="cine-product-glow"/>
    <Suspense fallback={<div className="cine-loading"/>}><ProductModel progressRef={progress} interactive /></Suspense>
   </div>
   <div className="cine-scenes">
    {c.map((chapter,i)=><article key={i} ref={el=>chapters.current[i]=el} className={'cine-chapter chapter-'+i} style={i?{visibility:'hidden',opacity:0,pointerEvents:'none'}:undefined}>
      <p className="cine-kicker"><span/>{chapter.tag}</p>
      {i===0?<h1 className="cine-title">{chapter.title[0]}<br/><em>{chapter.title[1]}</em></h1>:<h2 className="cine-title chapter-title">{chapter.title[0]}<br/><em>{chapter.title[1]}</em></h2>}
      <p className="cine-desc">{chapter.body}</p>
      {i===0?<div className="cine-actions"><a href="#shop" className="btn lime">{t.explore}<ShoppingBag size={17}/></a><button className="cine-link" onClick={()=>go(1)}>{lang==='sw'?'Tazama 3D':'Experience 3D'}<Rotate3D size={17}/></button></div>:i===1?<><div className="cine-specs"><div><span>{lang==='sw'?'AINA':'FORMAT'}</span><strong>{lang==='sw'?'Deodorant stick':'Deodorant stick'}</strong></div><div><span>{lang==='sw'?'UZITO':'NET WEIGHT'}</span><strong>92.1 g</strong></div></div><button className="btn dark" onClick={()=>onProduct(products[0])}>{t.details}</button></>:<div className="cine-actions"><button onClick={e=>onAdd(products[0],1,e.currentTarget)} className="btn lime">{t.add}<Plus size={18}/></button><a href="#shop" className="cine-link">{t.explore}</a></div>}
    </article>)}
   </div>
   <button className="cine-product-label" onClick={()=>onProduct(products[0])} style={{color:'var(--stage-ink)'}}><span className="cine-label-line"/>ALOE EVER-SHIELD <span className="label-weight">92.1 g</span></button>
   <div className="cine-bottom">
    <span className="cine-cue"><ArrowDown size={16}/>{t.scroll}</span>
    <div className="cine-tabs" aria-label={lang==='sw'?'Hatua za 3D':'Story chapters'}>{c.map((chapter,i)=><button key={i} className={active===i?'current':''} aria-current={active===i?'step':undefined} onClick={()=>go(i)}>{chapter.tab}</button>)}<div className="cine-track"><i ref={bar}/></div></div>
    <span className="cine-drag"><Rotate3D size={15}/>{lang==='sw'?'Buruta bidhaa':'Drag product'}</span>
   </div>
  </div>
 </section>
}
