import React,{useEffect,useRef,useState} from 'react'
import {ArrowUpRight,ArrowRight,ChevronLeft,ChevronRight,Eye,Heart,Instagram,Leaf,MessageCircle,Minus,Plus,Rotate3D,ShoppingBag,X,Info} from 'lucide-react'
import {categories,products,money} from './catalog.js'
const byId=id=>products.find(p=>p.id===id)
const modelIds=['ever-shield','aloe-gel','propolis','bee-honey']
const modelImage=(id,angle='front')=>'/assets/3d/'+id+'-'+angle+'.png'
const categoriesDesign=[
 {id:'personal',product:'ever-shield',desc:'Everyday essentials',sw:'Mahitaji ya kila siku'},
 {id:'skincare',product:'propolis',desc:'Your skin ritual',sw:'Utunzaji wa ngozi'},
 {id:'wellness',product:'aloe-gel',desc:'Daily routines',sw:'Utaratibu wa kila siku'},
 {id:'nutrition',product:'bee-honey',desc:'From the pantry',sw:'Mahitaji ya lishe'},
]
export function Reveal({children,className='',...props}){
 const ref=useRef(null)
 useEffect(()=>{
  const node=ref.current;if(!node||!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return
  const ob=new IntersectionObserver(entries=>{if(entries[0].isIntersecting){node.classList.add('is-revealed');ob.disconnect()}},{threshold:.07})
  node.classList.add('reveal-ready');ob.observe(node)
  return()=>ob.disconnect()
 },[])
 return <section ref={ref} className={'reveal-section '+className} {...props}>{children}</section>
}
export function NeedsGallery({lang,goShop}){
 const sw=lang==='sw'
 return <Reveal className="needs-gallery" id="collections">
  <div className="flagship-section-head"><div><h2>{sw?'Chagua utunzaji wako.':'Care for every day.'}</h2><p>{sw?'Gundua bidhaa kwa makundi.':'Find the essentials that fit your routine.'}</p></div><button className="text-action" onClick={()=>goShop('all')}>{sw?'Bidhaa zote':'Shop all'}<ArrowRight size={18}/></button></div>
  <div className="needs-grid">{categoriesDesign.map((c,i)=>{
    const cat=categories.find(x=>x.id===c.id)
    return <button style={{'--index':i}} className={'needs-tile needs-'+c.id} key={c.id} onClick={()=>goShop(c.id)}>
      <div className="needs-art"><span className="needs-orb"/><img src={modelImage(c.product)} alt={byId(c.product).name} loading="lazy"/><span className="needs-shadow"/></div>
      <div className="needs-caption"><div><h3>{cat[lang]}</h3><p>{sw?c.sw:c.desc}</p></div><span className="needs-arrow"><ArrowUpRight size={19}/></span></div>
    </button>
  })}</div>
 </Reveal>
}
export function FeaturedBrowse({children,lang,title,sub,goShop}){
 const ref=useRef(null),sw=lang==='sw'
 const scroll=dir=>ref.current?.querySelector('.product-grid')?.scrollBy({left:dir*(ref.current.clientWidth*.9),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})
 return <Reveal className="featured-section featured-carousel">
 <div className="flagship-section-head"><div><h2>{title}</h2><p>{sub}</p></div><button onClick={()=>goShop('all')} className="text-action">{sw?'Bidhaa zote':'View all'}<ArrowRight size={18}/></button></div>
 <div ref={ref}>{children}</div>
 <div className="browse-controls"><span>{sw?'Telezesha kuona zaidi':'Swipe to discover more'}</span><div><button onClick={()=>scroll(-1)} aria-label={sw?'Bidhaa zilizopita':'Previous products'}><ChevronLeft size={20}/></button><button onClick={()=>scroll(1)} aria-label={sw?'Bidhaa zinazofuata':'Next products'}><ChevronRight size={20}/></button></div></div>
 </Reveal>
}
export function Spotlight({lang,onProduct,openQuick}){
 const sw=lang==='sw',p=byId('propolis'),stage=useRef(null)
 useEffect(()=>{
  const el=stage.current
  if(!el||matchMedia('(prefers-reduced-motion: reduce)').matches)return
  let frame=0
  const update=()=>{const r=el.getBoundingClientRect();const progress=Math.max(0,Math.min(1,(innerHeight-r.top)/(innerHeight+r.height)));el.style.setProperty('--p',progress.toFixed(3));frame=0}
  const listener=()=>{if(!frame)frame=requestAnimationFrame(update)}
  update();window.addEventListener('scroll',listener,{passive:true});window.addEventListener('resize',listener)
  return()=>{cancelAnimationFrame(frame);window.removeEventListener('scroll',listener);window.removeEventListener('resize',listener)}
 },[])
 return <Reveal className="flagship-spotlight">
  <div className="spotlight-stage" ref={stage}>
   <div className="spotlight-bg"/><div className="spotlight-line"/><div className="spotlight-word" aria-hidden="true">ALOE</div>
   <div className="spotlight-object"><img className="spotlight-front" src={modelImage(p.id)} alt={p.name+' illustrative 3D packaging'} loading="lazy"/><img className="spotlight-turn" src={modelImage(p.id,'turn')} alt="" loading="lazy"/></div>
   <div className="spotlight-floor"/>
   <button className="spotlight-3d" onClick={()=>onProduct(p,'3d')}><Rotate3D size={20}/>{sw?'Tazama kwa 3D':'Explore in 3D'}</button>
  </div>
  <div className="spotlight-copy">
   <span className="flagship-kicker"><Leaf size={16}/>{sw?'UTUNZAJI WA NGOZI':'THE SKINCARE EDIT'}</span>
   <h2>{sw?'Utunzaji,':'A moment'}<em>{sw?'kwa upole.':'of care.'}</em></h2>
   <p>{sw?'Gundua Aloe Propolis Creme, krimu yenye aloe na propolis kwa utunzaji wa ngozi wa kila siku.':'Discover Aloe Propolis Creme, a cream with aloe and bee propolis for everyday skin care.'}</p>
   <div className="spotlight-item"><div><strong>{p.name}</strong><small>{p.variant}</small></div><span>{money(p.price)}</span></div>
   <button className="btn btn-lime" onClick={()=>openQuick(p)}>{sw?'Angalia bidhaa':'Discover product'}<ArrowUpRight size={18}/></button>
   <a className="spotlight-link" href="#edit">{sw?'Gundua uzoefu wa Aloe':'Discover the Aloe experience'}<ArrowRight size={16}/></a>
  </div>
 </Reveal>
}
export function FounderSection({lang,openSupport}){
 const sw=lang==='sw'
 return <Reveal className="founder-section">
  <div className="founder-art"><div className="founder-art-shade"/><div className="founder-emblem"><Leaf size={46} strokeWidth={1.15}/><span>beatrice<em>.</em></span><small>WELLNESS</small></div></div>
  <div className="founder-content"><span className="flagship-kicker"><span/> {sw?'KUHUSU BIASHARA':'OUR STORY'}</span>
   <h2>{sw?'Fahamu':'Meet'}<em>Beatrice Herman.</em></h2><p className="founder-role">{sw?'Mjasiriamali · Business Coach & Health Consultant':'Entrepreneur · Business Coach & Health Consultant'}</p>
   <p>{sw?'Beatrice anaunganisha utunzaji binafsi, ustawi na ushauri wa biashara. Zungumza naye kuhusu bidhaa na oda unayotaka.':'Beatrice brings personal care, wellness and business coaching together. Connect with her directly to learn about the collection and your order.'}</p>
   <div className="founder-actions"><button className="btn btn-dark" onClick={openSupport}><MessageCircle size={19}/>{sw?'Wasiliana':'Connect with Beatrice'}</button><a className="founder-insta" href="https://www.instagram.com/beatrice_herman_/" target="_blank" rel="noopener noreferrer"><Instagram size={19}/><span>Instagram</span><ArrowUpRight size={15}/></a></div>
  </div>
 </Reveal>
}
export function QuickViewButton({product,lang,onClick}){
 return <button className="quick-view-button" aria-label={(lang==='sw'?'Angalia kwa haraka ':'Quick view ')+product.name} onClick={()=>onClick(product)}><Eye size={15}/><span>{lang==='sw'?'Angalia':'Quick view'}</span></button>
}
export function QuickView({product,lang,close,onProduct,add,saved,toggleSave}){
 const sw=lang==='sw',[quantity,setQuantity]=useState(1),[image,setImage]=useState('photo'),isModel=modelIds.includes(product.id),cat=categories.find(c=>c.id===product.category)
 const imageSrc=image==='photo'?product.image:modelImage(product.id,image)
 return <div className="quick-view-backdrop" onClick={close}>
  <section className="quick-view" role="dialog" aria-modal="true" aria-labelledby="quick-view-title" onClick={e=>e.stopPropagation()}>
   <div className="quick-view-head"><span>{sw?'ANGALIA BIDHAA':'QUICK VIEW'}</span><button className="quick-close" aria-label={sw?'Funga':'Close'} onClick={close}><X size={24}/></button></div>
   <div className="quick-view-body">
    <div className="quick-gallery"><div className={'quick-image '+(image==='photo'?'is-photo':'')}><img key={imageSrc} src={imageSrc} alt={product.name+(image==='photo'?' packaging':' illustrative 3D render')}/><button className={'quick-heart '+(saved?'is-saved':'')} aria-label={(saved?'Remove from saved ':'Save ')+product.name} onClick={()=>toggleSave(product.id)} aria-pressed={saved}><Heart size={21} fill={saved?'currentColor':'none'}/></button></div>
     {isModel&&<div className="quick-thumbs">{['photo','front','turn'].map((angle,i)=><button key={angle} className={image===angle?'selected':''} onClick={()=>setImage(angle)} aria-label={['Product photo','Front 3D render','Angled 3D render'][i]} aria-pressed={image===angle}><img src={angle==='photo'?product.image:modelImage(product.id,angle)} alt=""/></button>)}<button className="quick-3d-link" onClick={()=>onProduct(product,'3d')}><Rotate3D size={24}/><span>3D</span></button></div>}
    </div>
    <div className="quick-information"><span className="product-category">{cat[lang]} · Forever Living</span><h2 id="quick-view-title">{product.name}</h2><p className="quick-variant">{product.variant}</p><strong className="quick-price">{money(product.price)}</strong><p className="quick-description">{sw?product.descSw:product.desc}</p><div className="quick-note"><Info size={15}/>{sw?'Bei ya mfano · Thibitisha stock':'Sample price · Confirm availability'}</div><button className="quick-full-link" onClick={()=>onProduct(product)}>{sw?'Maelezo kamili':'View full product details'}<ArrowRight size={17}/></button></div>
   </div>
   <div className="quick-view-footer"><div className="stepper"><button disabled={quantity<=1} onClick={()=>setQuantity(q=>Math.max(1,q-1))} aria-label={sw?'Punguza idadi':'Decrease quantity'}><Minus size={17}/></button><span aria-live="polite">{quantity}</span><button disabled={quantity>=99} onClick={()=>setQuantity(q=>Math.min(99,q+1))} aria-label={sw?'Ongeza idadi':'Increase quantity'}><Plus size={17}/></button></div><button className="btn btn-dark" onClick={e=>{add(product,quantity,e.currentTarget);close()}}><ShoppingBag size={19}/><span>{sw?'Ongeza':'Add to bag'}</span><span className="quick-add-total">{money(product.price*quantity)}</span></button></div>
  </section>
 </div>
}
