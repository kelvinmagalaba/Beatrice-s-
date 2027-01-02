import {useMarket,UseGuide,Pricing} from './Market.jsx'
import {sizeOf} from './catalog.js'
import React,{useEffect,useRef,useState} from 'react'
import {Eye,Heart,Minus,Plus,Rotate3D,ShoppingBag,X,Info} from 'lucide-react'
import {categories,money} from './catalog.js'
export const modelIds=['ever-shield','aloe-gel','propolis']
const modelImage=(id,angle='front')=>'/assets/3d/'+id+'-'+angle+'.png'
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
export function QuickViewButton({product,lang,onClick}){
 return <button className="quick-view-button" aria-label={(lang==='sw'?'Angalia kwa haraka ':'Quick view ')+product.name} onClick={()=>onClick(product)}><Eye size={15}/><span>{lang==='sw'?'Angalia':'Quick view'}</span></button>
}
export function QuickView({product,lang,close,onProduct,add,saved,toggleSave}){
 const {price}=useMarket()
 const sw=lang==='sw',[quantity,setQuantity]=useState(1),[image,setImage]=useState('photo'),isModel=modelIds.includes(product.id),cat=categories.find(c=>c.id===product.category)
 const imageSrc=image==='photo'?product.image:modelImage(product.id,image)
 return <div className="quick-view-backdrop" onClick={close}>
  <section className="quick-view" role="dialog" aria-modal="true" aria-labelledby="quick-view-title" onClick={e=>e.stopPropagation()}>
   <div className="quick-view-head"><span>{sw?'ANGALIA BIDHAA':'QUICK VIEW'}</span><button className="quick-close" aria-label={sw?'Funga':'Close'} onClick={close}><X size={24}/></button></div>
   <div className="quick-view-body">
    <div className="quick-gallery"><div className={'quick-image '+(image==='photo'?'is-photo':'')}><img key={imageSrc} src={imageSrc} alt={product.name+(image==='photo'?' packaging':' illustrative 3D render')}/><button className={'quick-heart '+(saved?'is-saved':'')} aria-label={(saved?'Remove from saved ':'Save ')+product.name} onClick={()=>toggleSave(product.id)} aria-pressed={saved}><Heart size={21} fill={saved?'currentColor':'none'}/></button></div>
     {isModel&&<div className="quick-thumbs">{['photo','front','turn'].map((angle,i)=><button key={angle} className={image===angle?'selected':''} onClick={()=>setImage(angle)} aria-label={(sw?['Picha ya bidhaa','Picha ya mbele','Picha ya upande']:['Product photo','Front 3D render','Angled 3D render'])[i]} aria-pressed={image===angle}><img src={angle==='photo'?product.image:modelImage(product.id,angle)} alt=""/></button>)}<button className="quick-3d-link" onClick={()=>onProduct(product,'3d')}><Rotate3D size={24}/><span>3D</span></button></div>}
    </div>
    <div className="quick-information"><span className="product-category">{cat[lang]} · Forever Living</span><h2 id="quick-view-title">{product.name}</h2><p className="quick-variant">#{product.sku} · {sizeOf(product,lang)}</p><Pricing lang={lang}/><strong className="quick-price">{money(price(product))}</strong><p className="quick-description">{sw?product.descSw:product.desc}</p><UseGuide p={product} lang={lang}/><div className="quick-note"><Info size={15}/>{sw?'Thibitisha bei na upatikanaji':'Confirm price and stock'}</div><button className="quick-full-link" onClick={()=>onProduct(product)}>{sw?'Maelezo kamili':'View full product details'}</button></div>
   </div>
   <div className="quick-view-footer"><div className="stepper"><button disabled={quantity<=1} onClick={()=>setQuantity(q=>Math.max(1,q-1))} aria-label={sw?'Punguza idadi':'Decrease quantity'}><Minus size={17}/></button><span aria-live="polite">{quantity}</span><button disabled={quantity>=99} onClick={()=>setQuantity(q=>Math.min(99,q+1))} aria-label={sw?'Ongeza idadi':'Increase quantity'}><Plus size={17}/></button></div><button className="btn btn-dark" onClick={e=>{add(product,quantity,e.currentTarget);close()}}><ShoppingBag size={19}/><span>{sw?'Ongeza':'Add to bag'}</span><span className="quick-add-total">{money(price(product,quantity))}</span></button></div>
  </section>
 </div>
}
