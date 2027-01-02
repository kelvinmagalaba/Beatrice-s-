import React,{useState,useEffect,useRef,useMemo,lazy,Suspense} from 'react'
import {createRoot} from 'react-dom/client'
import {ShoppingBag,Search,X,Plus,Minus,ChevronDown,Instagram,Check,Rotate3D,SlidersHorizontal,ChevronRight,Heart,Home,Play,ZoomIn,Info} from 'lucide-react'
import {categories,products,money,cartTotal,cartCount,updateCart,orderMessage,filterCatalog} from './catalog.js'
import './store.css'
import './showroom.css'
import {Header,Colophon} from './Navigation'
import {Story,Contact,Edit,Cinema} from './Pages'
import './refresh.css'
import {modelIds,QuickViewButton,QuickView,Reveal} from './Flagship.jsx'
import './flagship.css'
import Showcase from './Showcase.jsx'
import {WhatsApp} from './Studio.jsx'
import './MobileStore.css'
import './atelier.css'
import './features.css'


const ProductModel=lazy(()=>import('./ProductModel.jsx'))
const getSaved=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}}
const readRoute=()=>{const h=location.hash.slice(1);return /^(home|shop|saved|story|contact|studio|edit|product\/[\w-]+)$/.test(h)?h:'home'}
const labels=(lang)=>({
 shop:lang==='sw'?'Duka':'Shop',home:lang==='sw'?'Mwanzo':'Home',saved:lang==='sw'?'Pendwa':'Saved',bag:lang==='sw'?'Kikapu':'Bag',story:lang==='sw'?'Kuhusu':'Our story',contact:lang==='sw'?'Mawasiliano':'Contact',add:lang==='sw'?'Ongeza':'Add to bag',details:lang==='sw'?'Maelezo':'View product',close:lang==='sw'?'Funga':'Close',search:lang==='sw'?'Tafuta bidhaa':'Search products',edit:lang==='sw'?'Ulimwengu wa Aloe':'The Aloe Edit',studio:lang==='sw'?'Studio na matukio':'Studio & events'
})
function ProductPhoto({product,className='',eager=false}){return <img className={'product-photo '+className} src={product.image} alt={product.name+' reference packaging'} loading={eager?'eager':'lazy'} draggable="false"/>}
function ProductCard({product,lang,saved,toggleSave,add,onProduct,openQuick}) {
 const l=labels(lang),cat=categories.find(c=>c.id===product.category)
 return <article className={'product-card card-'+product.category}>
  <div className="product-media">
   <button className="product-open" onClick={()=>onProduct(product)} aria-label={l.details+' '+product.name}><img className="product-photo" alt={product.name} loading="lazy" src={modelIds.includes(product.id)?'/assets/turns/'+product.id+'-cover.webp':product.image}/></button>
   <button className={'favorite-circle '+(saved?'is-saved':'')} onClick={()=>toggleSave(product.id)} aria-label={(saved?(lang==='sw'?'Ondoa kwenye pendwa ':'Remove from saved '):(lang==='sw'?'Hifadhi ':'Save '))+product.name} aria-pressed={saved}><Heart size={19} fill={saved?'currentColor':'none'} strokeWidth={1.7}/></button>
   {openQuick&&<QuickViewButton product={product} lang={lang} onClick={openQuick}/>}
  </div>
  <div className="product-copy"><div className="product-category">{cat[lang]} · {product.variant.split('·').at(-1)}</div><button className="product-name" onClick={()=>onProduct(product)}>{product.name}</button><div className="price-row"><strong>{money(product.price)}</strong><button className="quick-add" onClick={e=>add(product,1,e.currentTarget)} aria-label={l.add+' '+product.name}><Plus size={20} strokeWidth={1.9}/></button></div></div>
 </article>
}
function ProductGrid({items,...props}){return <div className="product-grid">{items.map(p=><ProductCard key={p.id} product={p} lang={props.lang} saved={props.saved.includes(p.id)} toggleSave={props.toggleSave} add={props.add} onProduct={props.onProduct} openQuick={props.openQuick}/>)}</div>}

function SectionHead({title,sub,action}){return <div className="section-head"><div><h2>{title}</h2>{sub&&<p>{sub}</p>}</div>{action}</div>}
function HomePage(props){
 const {lang,goShop}=props,sw=lang==='sw'
 const [category,choose]=useState('all')
 const list=category==='all'?products.filter(p=>p.featured):products.filter(p=>p.category===category)
 return <main className="front-page">
  <Showcase {...props}/>
  <section className="shop-window">
   <div className="window-head"><h2>{sw?'Bidhaa':'Daily'} <em>{sw?'teule':'essentials'}</em></h2><button className="under" onClick={()=>goShop()}>{sw?'Duka lote':'Shop all'}</button></div>
   <div className="aisles">{categories.map(c=><button key={c.id} aria-pressed={category===c.id} onClick={()=>choose(c.id)}>{c.id==='all'?(sw?'Teule':'Featured'):c[lang]}</button>)}</div>
   <ProductGrid key={category} items={list} {...props}/>
  </section>
  <Reveal className="edit-promo">
   <div><span className="rubric">Beatrice Wellness</span><h2>The Aloe <em>Edit</em></h2>
    <p>{sw?'Kutoka kwenye jani hadi kwenye bidhaa tatu za kila siku.':'Discover three ways aloe fits into your day.'}</p>
    <a className="solid milk" href="#edit">{sw?'Gundua aloe':'Explore the edit'}</a>
   </div>
  </Reveal>
  <section className="shop-window second-window">
   <div className="window-head"><h2>{sw?'Bidhaa':'More to'} <em>{sw?'zaidi':'discover'}</em></h2><button className="under" onClick={()=>goShop()}>{sw?'Duka lote':'Shop all'}</button></div>
   <ProductGrid items={products.filter(p=>!p.featured)} {...props}/>
  </section>
  <Reveal className="gateways">
   <a href="#studio"><img src="/assets/hero.webp" loading="lazy" alt=""/><Play size={31}/><span>{sw?'Studio na matukio':'Studio & events'}</span></a>
   <a href="#story"><img src="/assets/harvest.webp" loading="lazy" alt=""/><span>{sw?'Hadithi yetu':'Our story'}</span></a>
   <a href="#contact"><img src="/assets/desk.webp" loading="lazy" alt=""/><span>{sw?'Mawasiliano':'Contact'}</span></a>
  </Reveal>
 </main>
}
function ShopPage({lang,filter,setFilter,query,setQuery,sort,setSort,price,setPrice,searchRef,...props}){
 const sw=lang==='sw',[filtersOpen,setFiltersOpen]=useState(false);const list=useMemo(()=>filterCatalog({category:filter,query,sort,price}),[filter,query,sort,price])
 return <main className="page shop-page">
 <div className="collection-mural"><h1>{sw?'Duka':'The'} <em>{sw?'letu':'shop'}</em></h1></div>
 <div className="shop-toolbar"><div className="shop-search"><Search size={21}/><input ref={searchRef} value={query} onChange={e=>setQuery(e.target.value)} placeholder={sw?'Tafuta bidhaa':'Search products'} aria-label={labels(lang).search}/>{query&&<button aria-label={sw?'Futa utafutaji':'Clear search'} onClick={()=>setQuery('')}><X size={18}/></button>}<button className={'mobile-filter-toggle '+(filtersOpen?'active':'')} aria-expanded={filtersOpen} aria-label={sw?'Chuja bidhaa':'Product filters'} onClick={()=>setFiltersOpen(v=>!v)}><SlidersHorizontal size={20}/><span>{sw?'Chuja':'Filter'}</span></button></div>
 <div className={'filter-row '+(filtersOpen?'filters-open':'')}><div className="filter-chips">{categories.map(c=><button key={c.id} className={filter===c.id?'active':''} onClick={()=>setFilter(c.id)}>{c[lang]}</button>)}</div><div className="selects"><label><SlidersHorizontal size={16}/><select value={price} onChange={e=>setPrice(e.target.value)} aria-label={sw?'Bei':'Price range'}><option value="any">{sw?'Bei zote':'All prices'}</option><option value="under">{sw?'Chini ya 50,000':'Under 50,000'}</option><option value="middle">50,000 – 90,000</option><option value="over">{sw?'Zaidi ya 90,000':'Over 90,000'}</option></select><ChevronDown size={15}/></label><label><select value={sort} onChange={e=>setSort(e.target.value)} aria-label={sw?'Panga':'Sort'}><option value="default">{sw?'Zilizochaguliwa':'Featured'}</option><option value="low">{sw?'Bei: chini hadi juu':'Price: low to high'}</option><option value="high">{sw?'Bei: juu hadi chini':'Price: high to low'}</option><option value="name">A–Z</option></select><ChevronDown size={15}/></label></div></div>
 <div className="results-line"><span>{list.length} {sw?'bidhaa':list.length===1?'product':'products'}</span><span>{sw?'Bei za mfano':'Sample prices'}</span></div></div>
 {list.length?<ProductGrid items={list} lang={lang} {...props}/>:<div className="empty-state"><Search size={40}/><h2>{sw?'Hakuna bidhaa':'No matching products'}</h2><p>{sw?'Badilisha utafutaji au vichujio.':'Try a different search or category.'}</p><button className="btn btn-dark" onClick={()=>{setFilter('all');setQuery('');setPrice('any');setSort('default')}}>{sw?'Ondoa vichujio':'Reset filters'}</button></div>}
 </main>
}
function SavedPage(props){const sw=props.lang==='sw',items=products.filter(p=>props.saved.includes(p.id));return <main className="page saved-page"><div className="crumb"><a href="#home">{sw?'Mwanzo':'Home'}</a><ChevronRight size={15}/><span>{sw?'Zilizohifadhiwa':'Saved'}</span></div><div className="collection-mural"><h1>{sw?'Bidhaa':'Your'} <em>{sw?'pendwa':'favourites'}</em></h1></div>{items.length?<ProductGrid items={items} {...props}/>:<div className="empty-state"><Heart size={48}/><h2>{sw?'Hifadhi unachopenda':'Save something you love'}</h2><p>{sw?'Gusa moyo kwenye bidhaa.':'Tap the heart on any product to save it for later.'}</p><button className="btn btn-dark" onClick={()=>props.goShop('all')}>{sw?'Gundua bidhaa':'Explore products'}</button></div>}</main>}
function ProductPage({product,lang,saved,toggleSave,add,goShop,onProduct,openBag,initialView='photo',...props}){
 const sw=lang==='sw',l=labels(lang),[qty,setQty]=useState(1),[zoom,setZoom]=useState(false),[view,setView]=useState(initialView),progressRef=useRef(0)
 useEffect(()=>{setQty(1);setZoom(false);setView(initialView)},[product.id,initialView])
 const cat=categories.find(c=>c.id===product.category),related=products.filter(p=>p.id!==product.id).sort((a,b)=>Number(b.category===product.category)-Number(a.category===product.category)).slice(0,4)
 return <main className="page detail-page">
 <div className="crumb"><a href="#home">{l.home}</a><ChevronRight size={15}/><button onClick={()=>goShop(product.category)}>{cat[lang]}</button><ChevronRight size={15}/><span>{product.name}</span></div>
 <div className={'pdp-grid pack-'+product.category}>
 <div className="pdp-media"><div className={'pdp-photo '+(zoom?'zoomed':'')+' '+(view!=='photo'?'pdp-model':'')}>{view==='photo'?<><ProductPhoto product={product} eager/><button className="zoom-button" onClick={()=>setZoom(!zoom)} aria-label={zoom?'Zoom out':'Zoom product photo'}>{zoom?<X size={21}/>:<ZoomIn size={21}/>}</button></>:view==='angle'||view==='front'?<img className="pdp-render-photo" src={'/assets/3d/'+product.id+(view==='front'?'-front.png':'-turn.png')} alt={product.name+' 3D render'}/>:<><Suspense fallback={<ProductPhoto product={product}/>}><ProductModel productId={product.id} progressRef={progressRef} interactive/></Suspense><span className="model-caption">{sw?'Buruta kuzungusha bidhaa':'Drag to rotate'}</span></>}</div><div className="pdp-thumbs"><button className={view==='photo'?'active':''} onClick={()=>{setView('photo');setZoom(false)}}><img className="product-photo" alt={product.name} loading="lazy" src={modelIds.includes(product.id)?'/assets/turns/'+product.id+'-cover.webp':product.image}/></button>{modelIds.includes(product.id)&&<><button className={view==='front'?'active':''} onClick={()=>setView('front')} aria-label="Front 3D render"><img src={'/assets/3d/'+product.id+'-front.png'} alt=""/></button><button className={view==='angle'?'active':''} onClick={()=>setView('angle')} aria-label="Angled 3D render"><img src={'/assets/3d/'+product.id+'-turn.png'} alt=""/></button><button className={'pdp-3d-tab '+(view==='3d'?'active':'')} onClick={()=>setView('3d')}><Rotate3D size={27}/> 3D</button></>}</div></div>
 <div className="pdp-content"><span className="product-brand">{product.brand} · {cat[lang]}</span><h1>{product.name}</h1><p className="pdp-variant">{product.variant}</p><div className="pdp-price">{money(product.price)}</div><div className="availability"><Info size={15}/>{sw?'Thibitisha stock na bei kwa Beatrice':'Confirm availability & price with Beatrice'}</div><p className="pdp-description">{sw?product.descSw:product.desc}</p><div className="quantity-label">{sw?'Idadi':'Quantity'}</div><div className="purchase-row"><div className="stepper"><button onClick={()=>setQty(v=>Math.max(1,v-1))} aria-label={sw?'Punguza idadi':'Decrease quantity'} disabled={qty<=1}><Minus size={17}/></button><span>{qty}</span><button onClick={()=>setQty(v=>Math.min(99,v+1))} disabled={qty>=99} aria-label={sw?'Ongeza idadi':'Increase quantity'}><Plus size={17}/></button></div><button className="btn btn-dark" onClick={e=>add(product,qty,e.currentTarget)}><ShoppingBag size={19}/>{l.add}</button><button className={'pdp-save '+(saved.includes(product.id)?'is-saved':'')} onClick={()=>toggleSave(product.id)} aria-label={(saved.includes(product.id)?'Remove from saved ':'Save ')+product.name}><Heart size={22} fill={saved.includes(product.id)?'currentColor':'none'}/></button></div>
 <button className="btn whatsapp-buy" onClick={()=>{add(product,qty);openBag(true)}}><WhatsApp size={20}/>{sw?'Agiza kupitia WhatsApp':'Order via WhatsApp'}</button>
 <div className="pdp-facts"><details open><summary>{sw?'Maelezo ya bidhaa':'Product details'}<ChevronDown size={17}/></summary><dl><div><dt>{sw?'Chapa':'Brand'}</dt><dd>{product.brand}</dd></div><div><dt>{sw?'Kundi':'Category'}</dt><dd>{cat[lang]}</dd></div><div><dt>SKU</dt><dd>{product.sku}</dd></div><div><dt>{sw?'Kifurushi':'Pack'}</dt><dd>{product.variant}</dd></div></dl></details><details><summary>{sw?'Delivery na malipo':'Delivery & ordering'}<ChevronDown size={17}/></summary><p>{sw?'Tuma oda yako kupitia WhatsApp ili Beatrice athibitishe stock, bei na delivery.':'Orders are reviewed with Beatrice via WhatsApp. Final availability, product packaging, payment and delivery costs must be confirmed before purchase.'}</p></details></div>
 </div></div>
 <div className="mobile-pdp-actions"><button className="pdp-sticky-add" onClick={e=>add(product,qty,e.currentTarget)}><ShoppingBag size={19}/><span>{sw?'Ongeza':'Add to bag'}<strong>{money(product.price*qty)}</strong></span></button><button className="pdp-sticky-wa" onClick={()=>{add(product,qty);openBag(true)}}><WhatsApp size={19}/><span>WhatsApp</span></button></div>
 <section className="related"><SectionHead title={sw?'Bidhaa zinazohusiana':'You may also like'}/><ProductGrid items={related} lang={lang} saved={saved} toggleSave={toggleSave} add={add} onProduct={onProduct} openQuick={props.openQuick}/></section>
 </main>
}
function CartDrawer({lang,cart,setCart,checkout,setCheckout,close,goShop,notify}){
 const sw=lang==='sw',l=labels(lang),[buyer,setBuyer]=useState({name:'',location:'',phone:''}),[copied,setCopied]=useState(false),count=cartCount(cart),total=cartTotal(cart),msg=orderMessage(cart,buyer,lang)
 const copy=async()=>{try{await navigator.clipboard.writeText(msg);setCopied(true);setTimeout(()=>setCopied(false),1700)}catch{notify(sw?'Nakili ujumbe moja kwa moja.':'Select and copy the order text.')}}
 return <div className="overlay" onClick={close}><aside className="cart-drawer" role="dialog" aria-modal="true" aria-label={checkout?(sw?'Oda yako':'Your order'):(sw?'Kikapu':'Shopping bag')} onClick={e=>e.stopPropagation()}>
 <div className="drawer-head"><div><span>{checkout?(sw?'HAKIKI ODA':'REVIEW ORDER'):(sw?'KIKAPU CHAKO':'YOUR SHOPPING BAG')}</span><h2>{checkout?(sw?'Tayari kuagiza?':'Ready to order?'):(sw?'Kikapu':'Your bag')} {!checkout&&<small>({count})</small>}</h2></div><button aria-label={l.close} onClick={close}><X size={25}/></button></div>
 {!checkout?(count>0?<><div className="cart-list">{products.filter(p=>cart[p.id]).map(p=><div className="cart-item" key={p.id}><div className="cart-photo"><ProductPhoto product={p}/></div><div className="cart-product-info"><strong>{p.name}</strong><small>{p.variant}</small><span>{money(p.price)}</span><div className="stepper"><button onClick={()=>setCart(c=>updateCart(c,p.id,-1))} aria-label={'Decrease '+p.name}><Minus size={15}/></button><span>{cart[p.id]}</span><button onClick={()=>setCart(c=>updateCart(c,p.id,1))} aria-label={'Increase '+p.name}><Plus size={15}/></button></div></div><div className="cart-item-total"><strong>{money(p.price*cart[p.id])}</strong><button onClick={()=>setCart(c=>updateCart(c,p.id,-c[p.id]))} aria-label={'Remove '+p.name}><X size={18}/></button></div></div>)}</div>
 <div className="cart-summary"><div><span>{sw?'Jumla ya bidhaa':'Subtotal'}</span><strong>{money(total)}</strong></div><p>{sw?'Delivery, stock na bei ya mwisho zitathibitishwa na Beatrice.':'Delivery, stock and final pricing confirmed with Beatrice.'}</p><button className="btn btn-dark full" onClick={()=>setCheckout(true)}><WhatsApp size={20}/>{sw?'Endelea na oda':'Proceed to WhatsApp order'}</button><button className="btn btn-outline full" onClick={close}>{sw?'Endelea kununua':'Continue shopping'}</button></div></>:<div className="empty-bag"><ShoppingBag size={54} strokeWidth={1.25}/><h3>{sw?'Kikapu chako ni tupu':'Your bag is empty'}</h3><p>{sw?'Gundua bidhaa unazopenda.':'Discover something you love.'}</p><button className="btn btn-dark" onClick={()=>{close();goShop('all')}}>{sw?'Tazama duka':'Shop the collection'}</button></div>):<div className="checkout-container"><div className="checkout-panel">
 <button className="back-link" onClick={()=>setCheckout(false)}>{sw?'Rudi kwenye kikapu':'Back to bag'}</button><div className="checkout-notice"><Info size={19}/><p>{sw?'Hii ni demo. Namba ya Beatrice bado haijawekwa. Unaweza kunakili oda au kuchagua mpokeaji WhatsApp.':'This is a demo. Beatrice’s WhatsApp number is not configured. Copy the order or open WhatsApp to choose a recipient.'}</p></div>
 <div className="order-review-list"><strong>{sw?'Bidhaa kwenye oda':'Your order'} · {count}</strong>{products.filter(p=>cart[p.id]).map(p=><div key={p.id}><span>{p.name} × {cart[p.id]}</span><b>{money(p.price*cart[p.id])}</b></div>)}</div>
 <label>{sw?'Jina lako':'Your name'}<input value={buyer.name} onChange={e=>setBuyer(b=>({...b,name:e.target.value}))} autoComplete="name" placeholder={sw?'Jina kamili':'Full name'} maxLength={100}/></label><label>{sw?'Eneo la delivery':'Delivery area'}<input value={buyer.location} onChange={e=>setBuyer(b=>({...b,location:e.target.value}))} placeholder={sw?'Mfano: Dar es Salaam':'e.g. Dar es Salaam'} maxLength={160}/></label><label>{sw?'Simu (hiari)':'Phone (optional)'}<input type="tel" value={buyer.phone} onChange={e=>setBuyer(b=>({...b,phone:e.target.value}))} placeholder="+255" maxLength={30}/></label>
 <div className="checkout-total"><span>{sw?'Jumla ya bidhaa':'Products subtotal'}</span><strong>{money(total)}</strong></div><label>{sw?'Ujumbe wa oda':'Order message'}<textarea readOnly rows="8" value={msg} aria-label="Order preview"/></label></div><div className="checkout-actions"><button className="btn btn-outline full" onClick={copy}>{copied?(sw?'Imenakiliwa':'Copied'):(sw?'Nakili oda':'Copy order')}{copied&&<Check size={16}/>}</button><a className="btn btn-dark full" href={'https://wa.me/?text='+encodeURIComponent(msg)} target="_blank" rel="noopener noreferrer"><WhatsApp size={19}/>{sw?'Fungua WhatsApp':'Open WhatsApp'}</a>
 </div></div>}
 </aside></div>
}
function App(){
 const [lang,setLang]=useState(()=>getSaved('bw:lang','en')==='sw'?'sw':'en'),[route,setRoute]=useState(readRoute),[cart,setCart]=useState(()=>{const old=getSaved('bw:cart',{});return Object.fromEntries(products.flatMap(p=>Number.isInteger(old?.[p.id])&&old[p.id]>0?[[p.id,Math.min(99,old[p.id])]]:[]))}),[saved,setSaved]=useState(()=>{const s=getSaved('bw:saved',[]);return Array.isArray(s)?s.filter(id=>products.some(p=>p.id===id)):[]})
 const [filter,setFilter]=useState('all'),[query,setQuery]=useState(''),[sort,setSort]=useState('default'),[price,setPrice]=useState('any'),[bag,setBag]=useState(false),[checkout,setCheckout]=useState(false),[menu,setMenu]=useState(false),[toast,setToast]=useState(''),[searchRequest,setSearchRequest]=useState(0),[initialView,setInitialView]=useState('photo'),[support,setSupport]=useState(false),[quick,setQuick]=useState(null)
 const barRef=useRef(null)
 const searchRef=useRef(null),toastTimer=useRef(null),l=labels(lang),sw=lang==='sw',count=cartCount(cart)
 useEffect(()=>{
  const bar=barRef.current
  const sync=()=>bar?.classList.toggle('over-content',window.scrollY>16)
  sync();window.addEventListener('scroll',sync,{passive:true})
  return()=>window.removeEventListener('scroll',sync)
 },[route])
 useEffect(()=>{const onHash=()=>{setRoute(readRoute());setMenu(false);setQuick(null);setSupport(false);setBag(false);setToast('')};window.addEventListener('hashchange',onHash);return()=>window.removeEventListener('hashchange',onHash)},[])
 React.useLayoutEffect(()=>{
 window.scrollTo({top:0,behavior:'instant'});const p=route.startsWith('product/')?products.find(item=>item.id===route.split('/')[1]):null;document.title=(p?.name||({shop:'Shop the collection',studio:'Studio & events',saved:'Saved products',edit:'The Aloe Edit',story:'Our story',contact:'Contact'}[route])||'Aloe care and wellness in Tanzania')+' — Beatrice Wellness'},[route])
 useEffect(()=>{if(route==='shop'&&searchRequest){searchRef.current?.focus({preventScroll:true});setSearchRequest(0)}},[route,searchRequest])
 useEffect(()=>{localStorage.setItem('bw:cart',JSON.stringify(cart))},[cart])
 useEffect(()=>{localStorage.setItem('bw:saved',JSON.stringify(saved))},[saved])
 useEffect(()=>{localStorage.setItem('bw:lang',JSON.stringify(lang));document.documentElement.lang=lang},[lang])
 useEffect(()=>{
 const visible=bag||menu||support||quick;document.body.style.overflow=visible?'hidden':'';
 if(!visible)return
 const previous=document.activeElement,dialog=document.querySelector(bag?'.cart-drawer':support?'.support-sheet':quick?'.quick-view':'.mobile-menu-drawer')
 const focusables=()=>Array.from(dialog?.querySelectorAll('button:not([disabled]), a[href], input:not([disabled]), textarea, select, [tabindex="0"]')||[]).filter(el=>el.getClientRects().length)
 const first=dialog?.querySelector('.drawer-head > button,.support-close,.quick-close');first?.focus({preventScroll:true})
 const trap=e=>{if(e.key!=='Tab')return;const nodes=focusables();const start=nodes[0],end=nodes[nodes.length-1];if(e.shiftKey&&(document.activeElement===start||!dialog?.contains(document.activeElement))){e.preventDefault();end?.focus()}else if(!e.shiftKey&&(document.activeElement===end||!dialog?.contains(document.activeElement))){e.preventDefault();start?.focus()}}
 document.addEventListener('keydown',trap)
 return()=>{document.body.style.overflow='';document.removeEventListener('keydown',trap);if(previous?.isConnected)previous.focus({preventScroll:true})}
 },[bag,menu,support,quick])
 useEffect(()=>{const key=e=>{if(e.key==='Escape'){setBag(false);setMenu(false);setSupport(false);setQuick(null)}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[])
 const navigate=r=>{setMenu(false);setQuick(null);if(readRoute()===r){setRoute(r);window.scrollTo({top:0,behavior:!matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'instant'})}else location.hash=r}
 const notify=m=>{clearTimeout(toastTimer.current);setToast(m);toastTimer.current=setTimeout(()=>setToast(''),3000)}
 const goShop=(cat='all')=>{setFilter(cat);setQuery('');setPrice('any');setSort('default');navigate('shop')}
 const onProduct=(p,view='photo')=>{setInitialView(view);navigate('product/'+p.id)}
 const toggleSave=id=>{const exists=saved.includes(id);setSaved(s=>s.includes(id)?s.filter(x=>x!==id):[...s,id]);notify(exists?(sw?'Imeondolewa':'Removed from saved'):(sw?'Imehifadhiwa':'Saved for later'))}
 const openBag=(direct=false)=>{setCheckout(direct);setBag(true);setMenu(false);setSupport(false);setQuick(null)}
 const openSupport=(topic)=>{setSupport(topic==='event'?'event':'order');setMenu(false);setBag(false);setQuick(null)}
 const openWhatsApp=()=>{setMenu(false);if(count)openBag(true);else openSupport()}
 const openQuick=p=>{setQuick(p);setMenu(false);setBag(false);setSupport(false)}
 const add=(p,qty=1,origin=null)=>{
  setCart(c=>updateCart(c,p.id,qty));notify((sw?'Imeongezwa kwenye kikapu':'Added to bag')+' · '+p.name)
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
  const target=Array.from(document.querySelectorAll('.bag-counter')).find(el=>el.getBoundingClientRect().width>0)
  target?.animate?.([{transform:'scale(1)'},{transform:'scale(1.4)'},{transform:'scale(1)'}],{duration:500})
  if(!origin||!target||matchMedia('(prefers-reduced-motion: reduce)').matches)return
  const a=origin.getBoundingClientRect(),b=target.getBoundingClientRect(),fly=document.createElement('img')
  fly.src=p.image;fly.className='bag-flight';document.body.appendChild(fly)
  const x=a.left+a.width/2-36,y=a.top+a.height/2-36,dx=b.left+b.width/2-36-x,dy=b.top+b.height/2-36-y
  Object.assign(fly.style,{left:x+'px',top:y+'px'})
  fly.animate([{transform:'scale(1)',opacity:1},{transform:'translate('+dx*.42+'px,'+(dy*.42-65)+'px) scale(.85)',opacity:1},{transform:'translate('+dx+'px,'+dy+'px) scale(.1)',opacity:0}],{duration:650,easing:'cubic-bezier(.2,.8,.25,1)'}).finished.catch(()=>{}).finally(()=>fly.remove())
 }
 const product=route.startsWith('product/')?products.find(p=>p.id===route.split('/')[1]):null
 const props={lang,goShop,onProduct,add,saved,toggleSave,openBag,initialView,openQuick,openSupport}
 return <>
 <Header {...{barRef,lang,setLang,route,l,count,saved,openBag,openWhatsApp,menu,setMenu,goShop,navigate}}
  search={()=>{goShop();setSearchRequest(x=>x+1)}}/>
 <div className="route-view" key={route}>
  {route==='home'?<HomePage {...props}/>:route==='studio'?<Cinema {...props}/>:
   route==='shop'?<ShopPage {...props} {...{filter,setFilter,query,setQuery,sort,setSort,price,setPrice,searchRef}}/>:
   route==='saved'?<SavedPage {...props}/>:route==='edit'?<Edit {...props}/>:
   route==='story'?<Story {...props}/>:route==='contact'?<Contact {...props}/>:
   product?<ProductPage key={product.id} product={product} {...props}/>:<main className="page"><div className="empty-state"><h1>{sw?'Bidhaa haipo':'Product not found'}</h1><button className="solid" onClick={()=>goShop()}>{l.shop}</button></div></main>}
 </div>
 <Colophon {...{lang,goShop,l,navigate,openSupport}}/>
 {support&&<div className="whatsapp-support" onClick={()=>setSupport(false)}><section className="support-sheet" role="dialog" aria-modal="true" aria-label="WhatsApp customer care" onClick={e=>e.stopPropagation()}><button className="support-close" aria-label={l.close} onClick={()=>setSupport(false)}><X size={20}/></button><div className="support-icon"><WhatsApp size={30}/></div><h2>{support==='event'?(sw?'Matukio yajayo':'Upcoming events'):(sw?'Tuzungumze!':'Let’s connect.')}</h2><p>{support==='event'?(sw?'Uliza tarehe, mahali na jinsi ya kujiandikisha.':'Contact Beatrice for dates, venues and registration.'):sw?'Una swali kuhusu bidhaa au oda? Tuma ujumbe WhatsApp au Instagram.':'Need help choosing a product or placing an order? Contact Beatrice on WhatsApp or Instagram.'}</p><a className="btn support-whatsapp full" href={'https://wa.me/?text='+encodeURIComponent(support==='event'?(sw?'Habari Beatrice, naomba tarehe, mahali na jinsi ya kushiriki tukio lako lijalo.':'Hi Beatrice, could you share the date, venue and registration details for your next event?'):sw?'Habari Beatrice, ningependa kujua kuhusu bidhaa zako.':'Hello Beatrice, I would like to ask about your products.')} target="_blank" rel="noopener noreferrer"><WhatsApp size={20}/>{sw?'Fungua WhatsApp':'Open WhatsApp'}</a><a className="btn btn-outline full" href="https://www.instagram.com/beatrice_herman_/" target="_blank" rel="noopener noreferrer"><Instagram size={19}/>Instagram</a><small>{sw?'Chagua namba ya Beatrice kwenye WhatsApp ili kutuma ujumbe.':'Choose Beatrice’s contact in WhatsApp to send your message.'}</small></section></div>}
 {toast&&<div className="toast" role="status"><Check size={19}/><span>{toast}</span><button aria-label={l.bag} onClick={()=>openBag()}><ShoppingBag size={19}/></button><button aria-label={l.close} onClick={()=>setToast('')}><X size={17}/></button></div>}
 {quick&&<QuickView key={quick.id} product={quick} lang={lang} close={()=>setQuick(null)} onProduct={onProduct} add={add} saved={saved.includes(quick.id)} toggleSave={toggleSave}/>}
 {bag&&<CartDrawer {...{lang,cart,setCart,checkout,setCheckout,goShop,notify}} close={()=>setBag(false)}/>}
 </>
}
createRoot(document.getElementById('root')).render(<App/>)
