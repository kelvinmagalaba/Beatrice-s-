import {AnimatedPack} from './Kinetic'
import {useMarket} from './Market.jsx'
import {sizeOf} from './catalog.js'
import {chat} from './catalog.js'
import React,{useRef,useState,useEffect} from 'react'
import {Check,Heart,LayoutGrid,List,Minus,Plus,ShoppingBag,MessageCircle,Truck,Wallet,MessagesSquare,PenLine,X,ChevronLeft,ChevronRight,Eye} from 'lucide-react'
import {categories,products,money,cartTotal} from './catalog.js'
import {pairings,publishedReviews,reviewMessage} from './shopping.js'
import {modelIds,Reveal} from './Flagship'
import {WhatsApp} from './Studio'

const cover=p=>modelIds.includes(p.id)?'/assets/turns/'+p.id+'-cover.webp':p.image
export function ViewSwitch({view,change,lang}){
 const sw=lang==='sw'
 return <div className="view-switch" role="group" aria-label={sw?'Mwonekano':'Product layout'}>
  <button aria-label={sw?'Gridi':'Grid view'} aria-pressed={view==='grid'} onClick={()=>change('grid')}><LayoutGrid size={18}/></button>
  <button aria-label={sw?'Orodha':'List view'} aria-pressed={view==='list'} onClick={()=>change('list')}><List size={21}/></button>
 </div>
}

export function ProductList({items,lang,cart,add,removeOne,toggleSave,saved,onProduct,openQuick}){
 const {price}=useMarket()
 const sw=lang==='sw'
 return <div className="catalog-list">
 {items.map(p=>{
   const qty=cart[p.id]||0,fav=saved.includes(p.id)
   return <article key={p.id} className={'catalog-row card-'+p.category}>
    <button className="row-image" aria-label={(sw?'Angalia kwa haraka ':'Quick view ')+p.name} onClick={()=>openQuick(p)}>
     {modelIds.includes(p.id)?<AnimatedPack id={p.id}/>:<img src={cover(p)} alt="" loading="lazy"/>}<Eye size={16}/>
    </button>
    <div className="row-body">
     <a className="row-title" href={'/?item='+p.sku} onClick={e=>{if(!e.metaKey&&!e.ctrlKey){e.preventDefault();onProduct(p)}}}>{p.name}</a>
     <span>{sizeOf(p,lang)} · {sw?'Namba':'Item'} {p.sku}</span>
     <p className="benefit">{sw?p.descSw:p.desc}</p><div className="row-price">
      <strong>{money(price(p))}</strong>
      {qty?<div className="row-counter">
       <button aria-label={(sw?'Punguza ':'Decrease ')+p.name} onClick={()=>removeOne(p)}><Minus size={16}/></button>
       <output>{qty}</output>
       <button aria-label={(sw?'Ongeza ':'Increase ')+p.name} disabled={qty>=99} onClick={()=>add(p)}><Plus size={16}/></button>
      </div>:<button className="row-add" aria-label={(sw?'Ongeza ':'Add to bag ')+p.name} onClick={e=>add(p,1,e.currentTarget)}><Plus size={16}/>{sw?'Ongeza':'Add'}</button>}
     </div>
    </div>
    <button className="row-save" aria-pressed={fav} aria-label={(fav?(sw?'Ondoa kwenye pendwa ':'Remove from saved '):(sw?'Hifadhi ':'Save '))+p.name} onClick={()=>toggleSave(p.id)}><Heart size={19} fill={fav?'currentColor':'none'}/></button>
   </article>
 })}
 </div>
}

export function PairStudio({lang,openQuick,addPair,cart}){
 const {price,member}=useMarket()
 const sw=lang==='sw',[current,setCurrent]=useState(0),[omitted,omit]=useState([])
 const pair=pairings[current],included=pair.packs.filter(p=>!omitted.includes(p.id))
 const total=cartTotal(Object.fromEntries(included.map(p=>[p.id,1])),member)
 const atLimit=included.some(p=>cart[p.id]>=99)
 return <Reveal id="pairs" className="pair-studio" aria-labelledby="pair-title">
  <div className={'still-life set-'+pair.id}>
   <div className="still-scene" key={pair.id}>
    <img className="studio-back" loading="lazy" src="/assets/studio.webp" alt=""/>
    {pair.packs.map((p,i)=><button className={'studio-pack position-'+i} key={p.id}
      aria-label={(sw?'Angalia kwa haraka ':'Quick view ')+p.name} onClick={()=>openQuick(p)}>
       {modelIds.includes(p.id)?<AnimatedPack id={p.id}/>:<img src={cover(p)} alt={p.name} loading="lazy"/>}<span><Plus size={19}/></span>
    </button>)}
   </div>
  </div>
  <div className="pair-copy">
   <p className="rubric">{sw?'Chaguo la Beatrice':'Beatrice’s picks'}</p>
   <h2 id="pair-title">{sw?'Chagua':'Shop the'} <em>{sw?'pamoja':'pair'}</em></h2>
   <div className="pair-options" role="group" aria-label={sw?'Chagua seti':'Choose a pair'}>
    {pairings.map((item,i)=><button key={item.id} aria-pressed={i===current} onClick={()=>{setCurrent(i);omit([])}}>{item[lang]}</button>)}
   </div>
   <div className="pair-products">
    {pair.packs.map(p=><label key={p.id}>
     <input type="checkbox" checked={!omitted.includes(p.id)} onChange={e=>omit(e.target.checked?omitted.filter(id=>id!==p.id):[...omitted,p.id])}/>
     <span className="pair-tick"><Check size={15}/></span>
     <span className="pair-name">{p.name}<small>{sizeOf(p,lang)}</small></span>
     <span>{money(price(p))}</span>
    </label>)}
   </div>
   <button className="solid pair-action" disabled={!included.length||atLimit} onClick={()=>addPair(included.map(p=>p.id))}>
    <ShoppingBag size={18}/>{atLimit?(sw?'Umefikia kikomo':'Bag limit reached'):!included.length?(sw?'Chagua bidhaa':'Select a product'):included.length===2?(sw?'Ongeza zote':'Add both'):(sw?'Ongeza':'Add to bag')}
    {!!included.length&&!atLimit&&<><i/><span aria-live="polite">{money(total)}</span></>}
   </button>
  </div>
 </Reveal>
}

export function WhyBeatrice({lang}){
 const sw=lang==='sw'
 const points=sw?[
  [MessageCircle,'Ushauri','Kiswahili au Kiingereza.'],[Wallet,'Bei za TZS','VAT 18% imo.'],
  [MessagesSquare,'WhatsApp','Oda kwa ujumbe mmoja.'],[Truck,'Mikoani','Nauli ya TZS 8,000.']
 ]:[
  [MessageCircle,'Personal help','English or Kiswahili.'],[Wallet,'Prices in TZS','18% VAT included.'],
  [MessagesSquare,'WhatsApp','Order in one message.'],[Truck,'Regional delivery','TZS 8,000 shipping.']
 ]
 return <Reveal className="garden-perks" id="why" aria-labelledby="why-title">
  <h2 id="why-title">{sw?'Kwa nini umchague':'Why choose'} <em>Beatrice?</em></h2>
  <div className="garden-benefits">{points.map(([Icon,title,body])=>
    <div key={title}>
     <Icon size={31} strokeWidth={1.65} aria-hidden="true"/>
     <div><h3>{title}</h3><p>{body}</p></div>
    </div>)}
  </div>
 </Reveal>
}

function Feedback({lang,close}){
 const sw=lang==='sw',ref=useRef(null)
 const [item,setItem]=useState(''),[comment,setComment]=useState(''),[permission,allow]=useState(false),[credit,setCredit]=useState('')
 const msg=reviewMessage({product:products.find(p=>p.id===item),comment,credit,permission},lang)
 useEffect(()=>{
  const el=ref.current,overflow=document.body.style.overflow,trigger=document.activeElement
  el.showModal(); document.body.style.overflow='hidden'
  return ()=>{el.close();document.body.style.overflow=overflow;trigger?.focus({preventScroll:true})}
 },[])
 return <dialog ref={ref} className="feedback" aria-labelledby="feedback-title" onCancel={close} onClick={e=>{if(e.target===ref.current)close()}}>
  <form onSubmit={e=>{e.preventDefault();if(comment.trim())window.open(chat(msg),'_blank','noopener,noreferrer')}}>
   <div className="feedback-head"><h3 id="feedback-title">{sw?'Tuma maoni':'Share your experience'}</h3><button type="button" onClick={close} aria-label={sw?'Funga':'Close'}><X size={22}/></button></div>
   <label>{sw?'Bidhaa':'Product'}<select value={item} onChange={e=>setItem(e.target.value)}><option value="">{sw?'Huduma kwa ujumla':'Overall service'}</option>{products.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
   <label>{sw?'Maoni yako':'Your feedback'}<textarea required value={comment} onChange={e=>setComment(e.target.value)} placeholder={sw?'Ulipenda nini? Tuboreshe nini?':'What worked well? What could be better?'} maxLength={500} rows={4}/></label>
   <label className="feedback-consent"><input type="checkbox" checked={permission} onChange={e=>allow(e.target.checked)}/>{sw?'Ninaruhusu Beatrice kuchapisha maoni haya kwenye website.':'Beatrice may publish this feedback on the website.'}</label>
   {permission&&<label>{sw?'Jina la kuonyesha (hiari)':'Display name (optional)'}<input maxLength={45} value={credit} onChange={e=>setCredit(e.target.value)} placeholder={sw?'Mteja':'Anonymous'}/></label>}
   <button className="solid" type="submit" disabled={!comment.trim()}><WhatsApp/>{sw?'Fungua WhatsApp':'Open WhatsApp'}</button>
   <small>{sw?'Maoni haya hayatachapishwa moja kwa moja.':'Your message won’t appear on this site automatically.'}</small>
  </form>
 </dialog>
}

export function ClientVoices({lang,onProduct}){
 const sw=lang==='sw',[index,setIndex]=useState(0),[writing,write]=useState(false)
 const items=publishedReviews
 const touch=useRef(null)
 if(!items.length)return <Reveal className="voices" id="reviews"><h2>{sw?'Maoni ya wateja':'Customer feedback'}</h2><p>{sw?'Umenunua kwa Beatrice? Simulia uzoefu wako.':'Shopped with Beatrice? Tell us about your experience.'}</p>
 <button className="write-feedback" onClick={()=>write(true)}><PenLine size={17}/>{sw?'Andika maoni':'Write a review'}</button>
 {writing&&<Feedback lang={lang} close={()=>write(false)}/>}</Reveal>
 const review=items[index],p=products.find(product=>product.id===review.product)
 const move=by=>setIndex(i=>(i+by+items.length)%items.length)
 return <Reveal className="voices" aria-labelledby="voices-title" id="reviews">
   <h2 id="voices-title">{sw?'Wateja wetu':'What our clients'} <em>{sw?'wanasema nini?':'say'}</em></h2>
   <div className="voice-stage" aria-live="polite" aria-atomic="true"
    onTouchStart={e=>{touch.current=e.touches[0]}} onTouchEnd={e=>{
      const start=touch.current,end=e.changedTouches[0]
      if(!start||!end)return
      const x=end.clientX-start.clientX
      if(Math.abs(x)>48&&Math.abs(x)>Math.abs(end.clientY-start.clientY)*1.5)move(x<0?1:-1)
    }}>
    <figure key={index}>
     <blockquote>“{review[lang]}”</blockquote>
     <figcaption>{review.credit&&<span>{review.credit}</span>}
      {p&&<button onClick={()=>onProduct(p)}><img src={cover(p)} alt="" loading="lazy"/>{p.name}</button>}
     </figcaption>
    </figure>
   </div>
   {items.length>1&&<div className="voice-nav">
     <button aria-label={sw?'Maoni yaliyopita':'Previous review'} onClick={()=>move(-1)}><ChevronLeft size={20}/></button>
     {items.map((_,i)=><button key={i} aria-label={(sw?'Maoni ':'Review ')+(i+1)} aria-pressed={i===index} onClick={()=>setIndex(i)}><i/></button>)}
     <button aria-label={sw?'Maoni yanayofuata':'Next review'} onClick={()=>move(1)}><ChevronRight size={20}/></button>
   </div>}
   <button className="write-feedback" onClick={()=>write(true)}><PenLine size={17}/>{sw?'Andika maoni yako':'Share your experience'}</button>
   {writing&&<Feedback lang={lang} close={()=>write(false)}/>}
 </Reveal>
}
