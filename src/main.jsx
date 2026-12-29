import React,{useState,useEffect,useRef,useMemo,lazy,Suspense} from 'react'
import {createRoot} from 'react-dom/client'
import {Leaf,ShoppingBag,Search,Menu,X,Plus,Minus,ChevronDown,Instagram,MessageCircle,Check,Rotate3D,SlidersHorizontal,Globe,Truck,ChevronRight,Heart,Home,Grid2X2,ArrowLeft,ArrowRight,Headphones,Sparkles,Droplets,PackageCheck,Play,ZoomIn,Clock,MapPin,Info,Send} from 'lucide-react'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {categories,products,money,cartTotal,cartCount,updateCart,orderMessage,filterCatalog} from './catalog.js'
import './store.css'
import Showroom,{modelIds} from './Showroom.jsx'
import './refresh.css'
import {NeedsGallery,FeaturedBrowse,Spotlight,FounderSection,QuickViewButton,QuickView,Reveal} from './Flagship.jsx'
import './flagship.css'

gsap.registerPlugin(ScrollTrigger)
const ProductModel=lazy(()=>import('./ProductModel.jsx'))
const getSaved=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}}
const readRoute=()=>{const h=location.hash.slice(1);return /^(home|shop|saved|story|contact|edit|product\/[\w-]+)$/.test(h)?h:'home'}
const heroProducts=[products[1],products[0],products[2]]
const categoryPicks={personal:products[0],skincare:products[2],wellness:products[1],nutrition:products[6]}
const labels=(lang)=>({
 shop:lang==='sw'?'Duka':'Shop',home:lang==='sw'?'Mwanzo':'Home',saved:lang==='sw'?'Zilizohifadhiwa':'Saved',bag:lang==='sw'?'Kikapu':'Bag',story:lang==='sw'?'Kuhusu':'Our story',contact:lang==='sw'?'Mawasiliano':'Contact',add:lang==='sw'?'Ongeza':'Add to bag',details:lang==='sw'?'Maelezo':'View product',close:lang==='sw'?'Funga':'Close',search:lang==='sw'?'Tafuta bidhaa':'Search products',edit:lang==='sw'?'Uzoefu wa Aloe':'The Aloe Edit'
})
function Logo({onClick}){return <a className="brand" href="#home" onClick={onClick} aria-label="Beatrice Wellness home"><span className="brand-mark"><Leaf strokeWidth={1.75} size={27}/></span><span className="wordmark">beatrice<span>.</span><small>WELLNESS</small></span></a>}
function ProductPhoto({product,className='',eager=false}){return <img className={'product-photo '+className} src={product.image} alt={product.name+' reference packaging'} loading={eager?'eager':'lazy'} draggable="false"/>}
function PackShot({product,className=''}){return <img className={'cutout cutout-'+product.id+' '+className} src={product.image} alt={product.name+' reference packaging'} draggable="false"/>}
function ProductCard({product,lang,saved,toggleSave,add,onProduct,openQuick}) {
 const l=labels(lang),cat=categories.find(c=>c.id===product.category)
 return <article className="product-card">
  <div className="product-media">
   <button className="product-open" onClick={()=>onProduct(product)} aria-label={l.details+' '+product.name}><ProductPhoto product={product}/></button>
   <button className={'favorite-circle '+(saved?'is-saved':'')} onClick={()=>toggleSave(product.id)} aria-label={(saved?'Remove from saved ':'Save ')+product.name} aria-pressed={saved}><Heart size={19} fill={saved?'currentColor':'none'} strokeWidth={1.7}/></button>
   {openQuick&&<QuickViewButton product={product} lang={lang} onClick={openQuick}/>}
  </div>
  <div className="product-copy"><div className="product-category">{cat[lang]}</div><button className="product-name" onClick={()=>onProduct(product)}>{product.name}</button><p className="product-variant">{product.variant}</p><div className="price-row"><strong>{money(product.price)}</strong><button className="quick-add" onClick={e=>add(product,1,e.currentTarget)} aria-label={l.add+' '+product.name}><Plus size={20} strokeWidth={1.9}/></button></div></div>
 </article>
}
function ProductGrid({items,...props}){return <div className="product-grid">{items.map(p=><ProductCard key={p.id} product={p} lang={props.lang} saved={props.saved.includes(p.id)} toggleSave={props.toggleSave} add={props.add} onProduct={props.onProduct} openQuick={props.openQuick}/>)}</div>}

function Hero({lang,onProduct,add,goShop}) {
 const sw=lang==='sw',scene=useRef(null),wrap=useRef(null),[active,setActive]=useState(1)
 const p=heroProducts[active]
 useEffect(()=>{
  const el=scene.current;if(!el||matchMedia('(prefers-reduced-motion: reduce)').matches)return
  const ctx=gsap.context(()=>{
    gsap.fromTo('.hero-pack',{y:35,opacity:0},{y:0,opacity:1,duration:1.15,delay:.1,stagger:.14,ease:'power3.out'})
    gsap.to('.hero-photo-plate',{scale:1.10,yPercent:5,ease:'none',scrollTrigger:{trigger:wrap.current,start:'top top',end:'bottom top',scrub:1}})
    gsap.to('.hero-products',{yPercent:11,scale:1.045,ease:'none',scrollTrigger:{trigger:wrap.current,start:'top top',end:'bottom top',scrub:1}})
  },el)
  let raf=0
  const move=e=>{const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{el.style.setProperty('--mx',(x*18)+'px');el.style.setProperty('--my',(y*12)+'px')})}
  const reset=()=>{el.style.setProperty('--mx','0px');el.style.setProperty('--my','0px')}
  el.addEventListener('pointermove',move);el.addEventListener('pointerleave',reset)
  return()=>{cancelAnimationFrame(raf);ctx.revert();el.removeEventListener('pointermove',move);el.removeEventListener('pointerleave',reset)}
 },[])
 return <section className="home-hero" ref={wrap}>
   <div className="hero-left">
    <div className="hero-kicker"><span/> {sw?'BIDHAA ZA ALOE':'THE ALOE COLLECTION'}</div>
    <h1>{sw?'Utunzaji bora.':'Wellness for'}<em>{sw?'Kila siku.':'every day.'}</em></h1>
    <p>{sw?'Gundua bidhaa za utunzaji binafsi, ngozi na ustawi zilizochaguliwa kwa maisha yako.':'Discover aloe-based personal care, skincare and wellness essentials, thoughtfully selected for your daily routine.'}</p>
    <div className="hero-actions"><button className="btn btn-lime" onClick={()=>goShop('all')}>{sw?'Nunua bidhaa':'Shop collection'}<ShoppingBag size={18}/></button><a className="hero-link" href="#edit"><Play size={15} fill="currentColor"/>{sw?'Tazama experience':'Explore the experience'}</a></div>
    <div className="hero-meta"><span><MapPin size={15}/> Tanzania</span><i/><span>{sw?'Oda kwa WhatsApp':'Order via WhatsApp'}</span></div>
   </div>
   <div className="hero-visual" ref={scene}>
    <div className="hero-photo-plate"/>
    <div className="hero-stage-orbit"/>
    <div className="hero-products">
      {heroProducts.map((item,i)=><button key={item.id} onMouseEnter={()=>setActive(i)} onFocus={()=>setActive(i)} onClick={()=>onProduct(item)} className={'hero-pack hp-'+i+' '+(active===i?'active':'')} aria-label={'View '+item.name}>
       <div className="pack-cast-shadow"/><PackShot product={item}/><span className="pack-hotspot"><Plus size={16}/></span>
      </button>)}
    </div>
    <div className="hero-shopcard" key={p.id}><div><span>{sw?'BIDHAA ILIYOCHAGULIWA':'SELECTED PRODUCT'}</span><strong>{p.name}</strong><small>{money(p.price)}</small></div><button onClick={e=>add(p,1,e.currentTarget)} aria-label={labels(lang).add+' '+p.name}><Plus size={22}/></button></div>
    <div className="hero-indicators" aria-label="Featured products">{heroProducts.map((p,i)=><button key={p.id} className={active===i?'active':''} onClick={()=>setActive(i)} aria-label={'Highlight '+p.name}/>)}</div>
   </div>
 </section>
}
function CategoryStrip({lang,goShop}){return <section className="categories-strip" id="collections"><div className="category-label"><h2>{lang==='sw'?'Nunua kwa makundi':'Shop by category'}</h2><p>{lang==='sw'?'Chagua unachohitaji.':'Find your everyday essentials.'}</p></div><div className="category-buttons">{categories.slice(1).map(c=><button className={'category-item cat-'+c.id} key={c.id} onClick={()=>goShop(c.id)}><div className="category-pic"><ProductPhoto product={categoryPicks[c.id]}/></div><span>{c[lang]}</span><ChevronRight size={18}/></button>)}</div></section>}
function SectionHead({title,sub,action}){return <div className="section-head"><div><h2>{title}</h2>{sub&&<p>{sub}</p>}</div>{action}</div>}
function HomePage(props){
 const {lang,goShop,onProduct,add}=props,sw=lang==='sw'
 return <main className="home-page page">
  <Showroom lang={lang} goShop={goShop} onProduct={onProduct} add={add}/>
  <NeedsGallery lang={lang} goShop={goShop}/>
  <FeaturedBrowse lang={lang} goShop={goShop} title={sw?'Bidhaa zilizochaguliwa':'Handpicked for you.'} sub={sw?'Chagua bidhaa unazopenda.':'Everyday essentials from the collection.'}><ProductGrid items={products.filter(p=>p.featured)} {...props}/></FeaturedBrowse>
  <Spotlight {...props}/>
  <Reveal className="featured-section"><SectionHead title={sw?'Bidhaa zaidi':'More to discover'} sub={sw?'Ongeza kwenye utaratibu wako wa kila siku.':'Complete your daily wellness routine.'} action={<button onClick={()=>goShop('all')} className="text-action">{sw?'Duka':'Shop all'}<ChevronRight size={18}/></button>}/><ProductGrid items={products.filter(p=>!p.featured)} {...props}/></Reveal>
  <div className="service-row"><div><PackageCheck/><span><strong>{sw?'Chagua bidhaa':'Curated collection'}</strong><small>{sw?'Zungumza na Beatrice kuhusu stock.':'Ask Beatrice about availability.'}</small></span></div><div><Truck/><span><strong>{sw?'Delivery Tanzania':'Delivery in Tanzania'}</strong><small>{sw?'Thibitisha eneo na gharama.':'Confirm your area and delivery cost.'}</small></span></div><div><Headphones/><span><strong>{sw?'Huduma ya binafsi':'Personal customer care'}</strong><small>{sw?'Msaada kabla na baada ya oda.':'Connect directly with Beatrice.'}</small></span></div></div>
  <FounderSection {...props}/>
 </main>
}
function ShopPage({lang,filter,setFilter,query,setQuery,sort,setSort,price,setPrice,searchRef,...props}){
 const sw=lang==='sw',[filtersOpen,setFiltersOpen]=useState(false);const list=useMemo(()=>filterCatalog({category:filter,query,sort,price}),[filter,query,sort,price])
 return <main className="page shop-page">
 <div className="crumb"><a href="#home">{sw?'Mwanzo':'Home'}</a><ChevronRight size={15}/><span>{sw?'Duka':'Shop'}</span></div>
 <div className="shop-intro"><div><h1>{sw?'Duka la bidhaa':'Shop products'}</h1><p>{sw?'Gundua bidhaa za Forever Living zilizochaguliwa.':'Discover the Forever Living essentials in our curated collection.'}</p></div><div className="shop-intro-image"><PackShot product={products[1]}/><PackShot product={products[2]}/></div></div>
 <div className="shop-toolbar"><div className="shop-search"><Search size={21}/><input ref={searchRef} value={query} onChange={e=>setQuery(e.target.value)} placeholder={sw?'Tafuta bidhaa':'Search products'} aria-label={labels(lang).search}/>{query&&<button aria-label="Clear search" onClick={()=>setQuery('')}><X size={18}/></button>}<button className={'mobile-filter-toggle '+(filtersOpen?'active':'')} aria-expanded={filtersOpen} aria-label={sw?'Chuja bidhaa':'Product filters'} onClick={()=>setFiltersOpen(v=>!v)}><SlidersHorizontal size={20}/><span>{sw?'Chuja':'Filter'}</span></button></div>
 <div className={'filter-row '+(filtersOpen?'filters-open':'')}><div className="filter-chips">{categories.map(c=><button key={c.id} className={filter===c.id?'active':''} onClick={()=>setFilter(c.id)}>{c[lang]}</button>)}</div><div className="selects"><label><SlidersHorizontal size={16}/><select value={price} onChange={e=>setPrice(e.target.value)} aria-label={sw?'Bei':'Price range'}><option value="any">{sw?'Bei zote':'All prices'}</option><option value="under">Under 50,000</option><option value="middle">50,000 – 90,000</option><option value="over">Over 90,000</option></select><ChevronDown size={15}/></label><label><select value={sort} onChange={e=>setSort(e.target.value)} aria-label={sw?'Panga':'Sort'}><option value="default">{sw?'Zilizochaguliwa':'Featured'}</option><option value="low">{sw?'Bei: chini hadi juu':'Price: low to high'}</option><option value="high">{sw?'Bei: juu hadi chini':'Price: high to low'}</option><option value="name">A–Z</option></select><ChevronDown size={15}/></label></div></div>
 <div className="results-line"><span>{list.length} {sw?'bidhaa':list.length===1?'product':'products'}</span><span>{sw?'Bei za mfano · Thibitisha stock na kifurushi':'Sample prices · Confirm stock and packaging'}</span></div></div>
 {list.length?<ProductGrid items={list} lang={lang} {...props}/>:<div className="empty-state"><Search size={40}/><h2>{sw?'Hakuna bidhaa':'No matching products'}</h2><p>{sw?'Badilisha utafutaji au vichujio.':'Try a different search or category.'}</p><button className="btn btn-dark" onClick={()=>{setFilter('all');setQuery('');setPrice('any');setSort('default')}}>{sw?'Ondoa vichujio':'Reset filters'}</button></div>}
 </main>
}
function SavedPage(props){const sw=props.lang==='sw',items=products.filter(p=>props.saved.includes(p.id));return <main className="page saved-page"><div className="crumb"><a href="#home">{sw?'Mwanzo':'Home'}</a><ChevronRight size={15}/><span>{sw?'Zilizohifadhiwa':'Saved'}</span></div><SectionHead title={sw?'Bidhaa ulizohifadhi':'Your saved products'} sub={sw?'Bidhaa zako unazopenda sehemu moja.':'Keep your favourites in one place.'}/>{items.length?<ProductGrid items={items} {...props}/>:<div className="empty-state"><Heart size={48}/><h2>{sw?'Hifadhi unachopenda':'Save something you love'}</h2><p>{sw?'Gusa moyo kwenye bidhaa.':'Tap the heart on any product to save it for later.'}</p><button className="btn btn-dark" onClick={()=>props.goShop('all')}>{sw?'Gundua bidhaa':'Explore products'}</button></div>}</main>}
function ProductPage({product,lang,saved,toggleSave,add,goShop,onProduct,openBag,initialView='photo',...props}){
 const sw=lang==='sw',l=labels(lang),[qty,setQty]=useState(1),[zoom,setZoom]=useState(false),[view,setView]=useState(initialView),progressRef=useRef(0)
 useEffect(()=>{setQty(1);setZoom(false);setView(initialView)},[product.id,initialView])
 const cat=categories.find(c=>c.id===product.category),related=products.filter(p=>p.id!==product.id).sort((a,b)=>Number(b.category===product.category)-Number(a.category===product.category)).slice(0,4)
 return <main className="page detail-page">
 <div className="crumb"><a href="#home">{l.home}</a><ChevronRight size={15}/><button onClick={()=>goShop(product.category)}>{cat[lang]}</button><ChevronRight size={15}/><span>{product.name}</span></div>
 <div className="pdp-grid">
 <div className="pdp-media"><div className={'pdp-photo '+(zoom?'zoomed':'')+' '+(view!=='photo'?'pdp-model':'')}>{view==='photo'?<><ProductPhoto product={product} eager/><button className="zoom-button" onClick={()=>setZoom(!zoom)} aria-label={zoom?'Zoom out':'Zoom product photo'}>{zoom?<X size={21}/>:<ZoomIn size={21}/>}</button></>:view==='angle'||view==='front'?<img className="pdp-render-photo" src={'/assets/3d/'+product.id+(view==='front'?'-front.png':'-turn.png')} alt={product.name+' 3D render'}/>:<><Suspense fallback={<ProductPhoto product={product}/>}><ProductModel productId={product.id} progressRef={progressRef} interactive/></Suspense><span className="model-caption">{sw?'Muonekano wa 3D wa mfano · buruta':'Illustrative 3D packaging · drag to change view'}</span></>}</div><div className="pdp-thumbs"><button className={view==='photo'?'active':''} onClick={()=>{setView('photo');setZoom(false)}}><ProductPhoto product={product}/></button>{modelIds.includes(product.id)&&<><button className={view==='front'?'active':''} onClick={()=>setView('front')} aria-label="Front 3D render"><img src={'/assets/3d/'+product.id+'-front.png'} alt=""/></button><button className={view==='angle'?'active':''} onClick={()=>setView('angle')} aria-label="Angled 3D render"><img src={'/assets/3d/'+product.id+'-turn.png'} alt=""/></button><button className={'pdp-3d-tab '+(view==='3d'?'active':'')} onClick={()=>setView('3d')}><Rotate3D size={27}/> 3D</button></>}</div></div>
 <div className="pdp-content"><span className="product-brand">{product.brand} · {cat[lang]}</span><h1>{product.name}</h1><p className="pdp-variant">{product.variant}</p><div className="pdp-price">{money(product.price)}</div><div className="availability"><Info size={15}/>{sw?'Thibitisha stock na bei kwa Beatrice':'Confirm availability & price with Beatrice'}</div><p className="pdp-description">{sw?product.descSw:product.desc}</p><div className="quantity-label">{sw?'Idadi':'Quantity'}</div><div className="purchase-row"><div className="stepper"><button onClick={()=>setQty(v=>Math.max(1,v-1))} aria-label="Decrease quantity" disabled={qty<=1}><Minus size={17}/></button><span>{qty}</span><button onClick={()=>setQty(v=>Math.min(99,v+1))} aria-label="Increase quantity"><Plus size={17}/></button></div><button className="btn btn-dark" onClick={e=>add(product,qty,e.currentTarget)}><ShoppingBag size={19}/>{l.add}</button><button className={'pdp-save '+(saved.includes(product.id)?'is-saved':'')} onClick={()=>toggleSave(product.id)} aria-label={(saved.includes(product.id)?'Remove from saved ':'Save ')+product.name}><Heart size={22} fill={saved.includes(product.id)?'currentColor':'none'}/></button></div>
 <button className="btn whatsapp-buy" onClick={()=>{add(product,qty);openBag(true)}}><MessageCircle size={20}/>{sw?'Agiza kupitia WhatsApp':'Order via WhatsApp'}</button>
 <div className="pdp-facts"><details open><summary>{sw?'Maelezo ya bidhaa':'Product details'}<ChevronDown size={17}/></summary><dl><div><dt>{sw?'Chapa':'Brand'}</dt><dd>{product.brand}</dd></div><div><dt>{sw?'Kundi':'Category'}</dt><dd>{cat[lang]}</dd></div><div><dt>SKU</dt><dd>{product.sku}</dd></div><div><dt>{sw?'Kifurushi':'Pack'}</dt><dd>{product.variant}</dd></div></dl></details><details><summary>{sw?'Delivery na malipo':'Delivery & ordering'}<ChevronDown size={17}/></summary><p>{sw?'Tuma oda yako kupitia WhatsApp ili Beatrice athibitishe stock, bei na delivery.':'Orders are reviewed with Beatrice via WhatsApp. Final availability, product packaging, payment and delivery costs must be confirmed before purchase.'}</p></details></div>
 </div></div>
 <div className="mobile-pdp-actions"><button className="pdp-sticky-add" onClick={e=>add(product,qty,e.currentTarget)}><ShoppingBag size={19}/>{sw?'Ongeza':'Add to bag'} · {money(product.price*qty)}</button><button className="pdp-sticky-wa" onClick={()=>{add(product,qty);openBag(true)}}><MessageCircle size={19}/><span>WhatsApp</span></button></div>
 <section className="related"><SectionHead title={sw?'Bidhaa zinazohusiana':'You may also like'}/><ProductGrid items={related} lang={lang} saved={saved} toggleSave={toggleSave} add={add} onProduct={onProduct} openQuick={props.openQuick}/></section>
 </main>
}
function AloeEdit({lang,onProduct,add,goShop}){
 const sw=lang==='sw',root=useRef(null),pin=useRef(null),pack=useRef(null),bg=useRef(null),macro=useRef(null),fill=useRef(null),progress=useRef(0),[chapter,setChapter]=useState(0),previous=useRef(0)
 const script=sw?[
  {title:'Utunzaji wa kila siku.',sub:'Aloe Ever-Shield',body:'Gundua bidhaa iliyo kwenye utaratibu wa utunzaji binafsi.'},
  {title:'Angalia kwa ukaribu.',sub:'92.1 g · Deodorant stick',body:'Sogeza chini kuona kifurushi, umbo na lebo ya bidhaa.'},
  {title:'Chagua unachopenda.',sub:'Forever Living',body:'Ongeza kwenye kikapu au endelea kugundua bidhaa nyingine.'}
 ]:[
  {title:'Everyday care, elevated.',sub:'Aloe Ever-Shield',body:'Discover a familiar personal care essential through a different lens.'},
  {title:'Beauty is in the details.',sub:'92.1 g · Deodorant stick',body:'A close-up look at the shape, packaging and familiar Forever label.'},
  {title:'Make it your daily ritual.',sub:'Forever Living',body:'Add it to your bag, or discover more from the collection.'}
 ]
 useEffect(()=>{
  const el=root.current;if(!el)return
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  const update=p=>{
   progress.current=p
   const phase=p<.32?0:p<.68?1:2;
   if(previous.current!==phase){previous.current=phase;setChapter(phase)}
   const mid=Math.sin(Math.PI*p)
   const mobile=window.innerWidth<800
   const x=mobile?0:(p*2-1)*-el.clientWidth*.055
   const rot=reduced?0:-8+14*Math.sin(p*Math.PI*1.5)
   gsap.set(pack.current,{x:reduced?0:x,y:reduced?0:mid*-5,scale:1+(reduced?0:mid*(mobile?.08:.10)),rotate:rot})
   const smooth=(n)=>{n=Math.max(0,Math.min(1,n));return n*n*(3-2*n)};const first=1-smooth((p-.17)/.23),last=smooth((p-.64)/.25);gsap.set(bg.current,{opacity:first,scale:1+p*.09});gsap.set(macro.current,{opacity:last,scale:1.09-p*.05})
   gsap.set(pin.current,{'--tone':phase===1?'#214631':'#f2f4e8'})
   gsap.set(fill.current,{scaleX:Math.max(.015,p)})
  }
  const st=ScrollTrigger.create({trigger:el,start:()=> 'top '+(window.innerWidth<=800?62:72)+'px',end:'bottom bottom',onUpdate:st=>update(st.progress),onRefresh:st=>update(st.progress)})
  update(0)
  return()=>st.kill()
 },[])
 const jump=i=>{const el=root.current;if(!el)return;const top=window.innerWidth<=800?62:72;const y=el.getBoundingClientRect().top+window.scrollY-top;window.scrollTo({top:y+(el.offsetHeight-window.innerHeight+top)*[0,.5,.97][i],behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}
 return <main className="experience-page"><div className="experience-scroll" ref={root}><section className={'experience-stage scene-'+chapter} ref={pin}><div className="experience-bg" ref={bg}/><div className="experience-macro" ref={macro}/><div className="edit-ring"/><div className="edit-word">ALOE</div><div className="edit-pack" ref={pack}><div className="edit-shadow"/><PackShot product={products[0]}/></div><div className="edit-content" key={chapter}><span>{script[chapter].sub}</span><h1>{script[chapter].title}</h1><p>{script[chapter].body}</p>{chapter===2?<button className="btn btn-dark" onClick={e=>add(products[0],1,e.currentTarget)}>{labels(lang).add} · {money(products[0].price)}</button>:<button className="btn btn-outline" onClick={()=>onProduct(products[0])}>{labels(lang).details}</button>}</div><div className="experience-bottom"><span>{sw?'Sogeza chini':'Scroll to explore'}</span><div className="experience-tabs">{(sw?['Gundua','Undani','Nunua']:['Discover','Details','Shop']).map((t,i)=><button onClick={()=>jump(i)} className={chapter===i?'active':''} key={t}>{t}</button>)}<div className="edit-progress"><i ref={fill}/></div></div><button onClick={()=>goShop('all')}>{sw?'Rudi dukani':'Back to shop'}</button></div></section></div><div className="experience-end page"><h2>{sw?'Gundua bidhaa zaidi.':'Discover the whole collection.'}</h2><button className="btn btn-dark" onClick={()=>goShop('all')}>{sw?'Nunua bidhaa':'Shop all products'}</button></div></main>
}
function StoryPage({lang,contact=false,goShop}){
 const sw=lang==='sw'
 return <main className="page story-page"><div className="crumb"><a href="#home">{labels(lang).home}</a><ChevronRight size={15}/><span>{contact?labels(lang).contact:labels(lang).story}</span></div><div className="story-hero"><div className="story-plate"/><div className="story-message"><span><Leaf size={18}/> Beatrice Wellness</span><h1>{contact?(sw?'Tuwasiliane.':'Let’s connect.'):(sw?'Utunzaji wenye moyo.':'Thoughtful care. Real connection.')}</h1><p>{contact?(sw?'Una swali kuhusu bidhaa, bei au delivery? Wasiliana na Beatrice Herman.':'Have a question about products, pricing or delivery? Talk to Beatrice Herman.'):(sw?'Beatrice Herman huleta pamoja bidhaa za ustawi na utunzaji binafsi kwa uzoefu wa ununuzi wenye mwongozo.':'Beatrice Herman brings together a thoughtful selection of wellness and personal care products through a personal, guided shopping experience.')}</p><a className="btn btn-lime" href="https://www.instagram.com/beatrice_herman_/" target="_blank" rel="noopener noreferrer"><Instagram size={20}/>{sw?'Ujumbe Instagram':'Message on Instagram'}</a><button className="story-link" onClick={()=>goShop('all')}>{sw?'Gundua bidhaa':'Explore products'}</button></div></div><div className="service-row story-services"><div><MessageCircle/><span><strong>{sw?'Usaidizi':'Customer care'}</strong><small>@beatrice_herman_</small></span></div><div><MapPin/><span><strong>Tanzania</strong><small>{sw?'Thibitisha eneo la delivery':'Confirm delivery area'}</small></span></div><div><Info/><span><strong>{sw?'WhatsApp':'WhatsApp orders'}</strong><small>{sw?'Namba bado haijathibitishwa':'Direct number not yet configured'}</small></span></div></div></main>
}
function CartDrawer({lang,cart,setCart,checkout,setCheckout,close,goShop,notify}){
 const sw=lang==='sw',l=labels(lang),[buyer,setBuyer]=useState({name:'',location:'',phone:''}),[copied,setCopied]=useState(false),count=cartCount(cart),total=cartTotal(cart),msg=orderMessage(cart,buyer,lang)
 const copy=async()=>{try{await navigator.clipboard.writeText(msg);setCopied(true);setTimeout(()=>setCopied(false),1700)}catch{notify(sw?'Nakili ujumbe moja kwa moja.':'Select and copy the order text.')}}
 return <div className="overlay" onClick={close}><aside className="cart-drawer" role="dialog" aria-modal="true" aria-label={checkout?(sw?'Oda yako':'Your order'):(sw?'Kikapu':'Shopping bag')} onClick={e=>e.stopPropagation()}>
 <div className="drawer-head"><div><span>{checkout?(sw?'HAKIKI ODA':'REVIEW ORDER'):(sw?'KIKAPU CHAKO':'YOUR SHOPPING BAG')}</span><h2>{checkout?(sw?'Tayari kuagiza?':'Ready to order?'):(sw?'Kikapu':'Your bag')} {!checkout&&<small>({count})</small>}</h2></div><button aria-label={l.close} onClick={close}><X size={25}/></button></div>
 {!checkout?(count>0?<><div className="cart-list">{products.filter(p=>cart[p.id]).map(p=><div className="cart-item" key={p.id}><div className="cart-photo"><ProductPhoto product={p}/></div><div className="cart-product-info"><strong>{p.name}</strong><small>{p.variant}</small><span>{money(p.price)}</span><div className="stepper"><button onClick={()=>setCart(c=>updateCart(c,p.id,-1))} aria-label={'Decrease '+p.name}><Minus size={15}/></button><span>{cart[p.id]}</span><button onClick={()=>setCart(c=>updateCart(c,p.id,1))} aria-label={'Increase '+p.name}><Plus size={15}/></button></div></div><div className="cart-item-total"><strong>{money(p.price*cart[p.id])}</strong><button onClick={()=>setCart(c=>updateCart(c,p.id,-c[p.id]))} aria-label={'Remove '+p.name}><X size={18}/></button></div></div>)}</div>
 <div className="cart-summary"><div><span>{sw?'Jumla ya bidhaa':'Subtotal'}</span><strong>{money(total)}</strong></div><p>{sw?'Delivery, stock na bei ya mwisho zitathibitishwa na Beatrice.':'Delivery, stock and final pricing confirmed with Beatrice.'}</p><button className="btn btn-dark full" onClick={()=>setCheckout(true)}><MessageCircle size={20}/>{sw?'Endelea na oda':'Proceed to WhatsApp order'}</button><button className="btn btn-outline full" onClick={close}>{sw?'Endelea kununua':'Continue shopping'}</button></div></>:<div className="empty-bag"><ShoppingBag size={54} strokeWidth={1.25}/><h3>{sw?'Kikapu chako ni tupu':'Your bag is empty'}</h3><p>{sw?'Gundua bidhaa unazopenda.':'Discover something you love.'}</p><button className="btn btn-dark" onClick={()=>{close();goShop('all')}}>{sw?'Tazama duka':'Shop the collection'}</button></div>):<div className="checkout-container"><div className="checkout-panel">
 <button className="back-link" onClick={()=>setCheckout(false)}><ArrowLeft size={15}/>{sw?'Rudi kwenye kikapu':'Back to bag'}</button><div className="checkout-notice"><Info size={19}/><p>{sw?'Hii ni demo. Namba ya Beatrice bado haijawekwa. Unaweza kunakili oda au kuchagua mpokeaji WhatsApp.':'This is a demo. Beatrice’s WhatsApp number is not configured. Copy the order or open WhatsApp to choose a recipient.'}</p></div>
 <div className="order-review-list"><strong>{sw?'Bidhaa kwenye oda':'Your order'} · {count}</strong>{products.filter(p=>cart[p.id]).map(p=><div key={p.id}><span>{p.name} × {cart[p.id]}</span><b>{money(p.price*cart[p.id])}</b></div>)}</div>
 <label>{sw?'Jina lako':'Your name'}<input value={buyer.name} onChange={e=>setBuyer(b=>({...b,name:e.target.value}))} placeholder={sw?'Jina kamili':'Full name'} maxLength={100}/></label><label>{sw?'Eneo la delivery':'Delivery area'}<input value={buyer.location} onChange={e=>setBuyer(b=>({...b,location:e.target.value}))} placeholder={sw?'Mfano: Dar es Salaam':'e.g. Dar es Salaam'} maxLength={160}/></label><label>{sw?'Simu (hiari)':'Phone (optional)'}<input type="tel" value={buyer.phone} onChange={e=>setBuyer(b=>({...b,phone:e.target.value}))} placeholder="+255" maxLength={30}/></label>
 <div className="checkout-total"><span>{sw?'Jumla ya bidhaa':'Products subtotal'}</span><strong>{money(total)}</strong></div><label>{sw?'Ujumbe wa oda':'Order message'}<textarea readOnly rows="8" value={msg} aria-label="Order preview"/></label></div><div className="checkout-actions"><button className="btn btn-outline full" onClick={copy}>{copied?(sw?'Imenakiliwa':'Copied'):(sw?'Nakili oda':'Copy order')}{copied&&<Check size={16}/>}</button><a className="btn btn-dark full" href={'https://wa.me/?text='+encodeURIComponent(msg)} target="_blank" rel="noopener noreferrer"><MessageCircle size={19}/>{sw?'Fungua WhatsApp':'Open WhatsApp'}</a>
 </div></div>}
 </aside></div>
}
function Footer({lang,goShop}){const sw=lang==='sw',l=labels(lang);return <footer className="store-footer"><div className="footer-content"><div><Logo/><p>{sw?'Utunzaji bora, kila siku.':'Thoughtful wellness for everyday life.'}</p><small>Tanzania · TZS</small></div><div><h3>{sw?'Duka':'Shop'}</h3>{categories.slice(1).map(c=><button key={c.id} onClick={()=>goShop(c.id)}>{c[lang]}</button>)}</div><div><h3>{sw?'Taarifa':'Discover'}</h3><a href="#story">{l.story}</a><a href="#edit">{l.edit}</a><a href="#contact">{l.contact}</a></div><div><h3>{sw?'Wasiliana':'Get in touch'}</h3><a href="https://www.instagram.com/beatrice_herman_/" target="_blank" rel="noopener noreferrer"><Instagram size={16}/> @beatrice_herman_</a><p>{sw?'Thibitisha bei, upatikanaji na delivery.':'Confirm stock, prices and delivery.'}</p></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} Beatrice Wellness</span><span>{sw?'Duka la mfano · Bei na stock zitathibitishwa':'Store preview · Prices, packaging and availability to be confirmed'}</span></div></footer>}
function App(){
 const [lang,setLang]=useState(()=>getSaved('bw:lang','en')==='sw'?'sw':'en'),[route,setRoute]=useState(readRoute),[cart,setCart]=useState(()=>{const old=getSaved('bw:cart',{});return Object.fromEntries(products.flatMap(p=>Number.isInteger(old?.[p.id])&&old[p.id]>0?[[p.id,Math.min(99,old[p.id])]]:[]))}),[saved,setSaved]=useState(()=>{const s=getSaved('bw:saved',[]);return Array.isArray(s)?s.filter(id=>products.some(p=>p.id===id)):[]})
 const [filter,setFilter]=useState('all'),[query,setQuery]=useState(''),[sort,setSort]=useState('default'),[price,setPrice]=useState('any'),[bag,setBag]=useState(false),[checkout,setCheckout]=useState(false),[menu,setMenu]=useState(false),[toast,setToast]=useState(''),[searchRequest,setSearchRequest]=useState(0),[initialView,setInitialView]=useState('photo'),[support,setSupport]=useState(false),[quick,setQuick]=useState(null)
 const searchRef=useRef(null),toastTimer=useRef(null),l=labels(lang),sw=lang==='sw',count=cartCount(cart)
 useEffect(()=>{const onHash=()=>{setRoute(readRoute());setMenu(false);setQuick(null)};window.addEventListener('hashchange',onHash);return()=>window.removeEventListener('hashchange',onHash)},[])
 useEffect(()=>{window.scrollTo({top:0,behavior:'instant'});const p=route.startsWith('product/')?products.find(item=>item.id===route.split('/')[1]):null;document.title=(p?.name||({shop:'Shop the collection',saved:'Saved products',edit:'The Aloe Edit',story:'Our story',contact:'Contact'}[route])||'Care, naturally.')+' — Beatrice Wellness';requestAnimationFrame(()=>ScrollTrigger.refresh())},[route])
 useEffect(()=>{if(route==='shop'&&searchRequest)searchRef.current?.focus()},[route,searchRequest])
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
 const navigate=r=>{setMenu(false);setQuick(null);if(readRoute()===r){setRoute(r);window.scrollTo({top:0,behavior:'auto'})}else location.hash=r}
 const notify=m=>{clearTimeout(toastTimer.current);setToast(m);toastTimer.current=setTimeout(()=>setToast(''),3000)}
 const goShop=(cat='all')=>{setFilter(cat);setQuery('');setPrice('any');setSort('default');navigate('shop')}
 const onProduct=(p,view='photo')=>{setInitialView(view);navigate('product/'+p.id)}
 const toggleSave=id=>{const exists=saved.includes(id);setSaved(s=>s.includes(id)?s.filter(x=>x!==id):[...s,id]);notify(exists?(sw?'Imeondolewa':'Removed from saved'):(sw?'Imehifadhiwa':'Saved for later'))}
 const openBag=(direct=false)=>{setCheckout(direct);setBag(true);setMenu(false);setSupport(false);setQuick(null)}
 const openSupport=()=>{setSupport(true);setMenu(false);setBag(false);setQuick(null)}
 const openWhatsApp=()=>{if(count)openBag(true);else openSupport()}
 const openQuick=p=>{setQuick(p);setMenu(false);setBag(false);setSupport(false)}
 const add=(p,qty=1,origin=null)=>{
  setCart(c=>updateCart(c,p.id,qty));notify((sw?'Imeongezwa kwenye kikapu':'Added to bag')+' · '+p.name)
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
 <div className="topbar"><span><MessageCircle size={14}/>{sw?'Nunua bidhaa · Oda kupitia WhatsApp':'Shop wellness · Order through WhatsApp'}</span><button onClick={()=>setLang(v=>v==='sw'?'en':'sw')}><Globe size={14}/>{lang==='sw'?'Kiswahili':'English'}<ChevronDown size={12}/></button></div>
 <header className={"store-nav "+((route==='home'||route==='edit')?'cinema-nav':'')}><Logo onClick={()=>setMenu(false)}/><nav className="nav-links" aria-label="Main navigation"><a href="#home" className={route==='home'?'active':''}>{l.home}</a><button className={route==='shop'||route.startsWith('product/')?'active':''} onClick={()=>goShop('all')}>{l.shop}</button><a href="#edit" className={route==='edit'?'active':''}>{l.edit}</a><a href="#story" className={route==='story'?'active':''}>{l.story}</a><a href="#contact" className={'contact-nav '+(route==='contact'?'active':'')}>{l.contact}</a></nav><div className="nav-actions"><button className="lang-toggle" aria-label={sw?'Switch to English':'Badili Kiswahili'} onClick={()=>setLang(v=>v==='sw'?'en':'sw')}><Globe size={18}/><span>{sw?'SW':'EN'}</span></button><button className="nav-search" onClick={()=>{goShop('all');setSearchRequest(x=>x+1)}} aria-label={l.search}><Search size={20}/><span>{l.search}</span></button><button className="nav-icon saved-icon" aria-label={l.saved+' '+saved.length} onClick={()=>navigate('saved')}><Heart size={23}/>{saved.length>0&&<span className="saved-counter">{saved.length}</span>}</button><button className="nav-icon nav-bag" onClick={()=>openBag()} aria-label={l.bag+' '+count}><ShoppingBag size={23}/><span className="bag-counter">{count}</span></button><button className="nav-whatsapp" onClick={openWhatsApp}><MessageCircle size={19}/><span>WhatsApp</span></button><button className="nav-icon menu-toggle" aria-label="Menu" onClick={()=>setMenu(true)}><Menu size={24}/></button></div></header>
 {route==='home'?<HomePage {...props}/>:route==='shop'?<ShopPage {...props} {...{filter,setFilter,query,setQuery,sort,setSort,price,setPrice,searchRef}}/>:route==='saved'?<SavedPage {...props}/>:route==='edit'?<main className="experience-page"><Showroom {...props} standalone/><div className="experience-end page"><h2>{sw?'Gundua bidhaa zaidi.':'Discover the whole collection.'}</h2><button className="btn btn-dark" onClick={()=>goShop('all')}>{sw?'Nunua bidhaa':'Shop all products'}</button></div></main>:route==='story'||route==='contact'?<StoryPage {...props} contact={route==='contact'}/>:product?<ProductPage key={product.id} product={product} {...props}/>:<main className="page"><div className="empty-state"><h1>{sw?'Bidhaa haipo':'Product not found'}</h1><button className="btn btn-dark" onClick={()=>goShop('all')}>{l.shop}</button></div></main>}
 <Footer lang={lang} goShop={goShop}/>
 <nav className={"mobile-bottom "+(product?'product-route':'')} aria-label="Mobile navigation"><a href="#home" className={route==='home'?'active':''}><Home size={22}/><span>{l.home}</span></a><button onClick={()=>goShop('all')} className={route==='shop'||route.startsWith('product/')?'active':''}><Grid2X2 size={22}/><span>{l.shop}</span></button><button className="wa-tab" onClick={openWhatsApp}><div className="wa-tab-icon"><MessageCircle size={22}/></div><span>WhatsApp</span></button><button onClick={()=>navigate('saved')} className={route==='saved'?'active':''}><Heart size={22}/>{saved.length>0&&<i>{saved.length}</i>}<span>{l.saved}</span></button><button onClick={()=>openBag()}><ShoppingBag size={22}/><i className="bag-counter">{count}</i><span>{l.bag}</span></button></nav>
 {support&&<div className="whatsapp-support" onClick={()=>setSupport(false)}><section className="support-sheet" role="dialog" aria-modal="true" aria-label="WhatsApp customer care" onClick={e=>e.stopPropagation()}><button className="support-close" aria-label={l.close} onClick={()=>setSupport(false)}><X size={20}/></button><div className="support-icon"><MessageCircle size={30}/></div><h2>{sw?'Tuzungumze!':'Let’s connect.'}</h2><p>{sw?'Una swali kuhusu bidhaa au oda? Tuma ujumbe WhatsApp au Instagram.':'Need help choosing a product or placing an order? Contact Beatrice on WhatsApp or Instagram.'}</p><a className="btn support-whatsapp full" href={'https://wa.me/?text='+encodeURIComponent(sw?'Habari Beatrice, ningependa kujua kuhusu bidhaa zako.':'Hello Beatrice, I would like to ask about your products.')} target="_blank" rel="noopener noreferrer"><MessageCircle size={20}/>{sw?'Fungua WhatsApp':'Open WhatsApp'}</a><a className="btn btn-outline full" href="https://www.instagram.com/beatrice_herman_/" target="_blank" rel="noopener noreferrer"><Instagram size={19}/>Instagram</a><small>{sw?'Namba ya Beatrice bado haijawekwa. Chagua mpokeaji kwenye WhatsApp.':'Beatrice’s direct number is not configured yet. Choose her contact in WhatsApp.'}</small></section></div>}
 {toast&&<div className="toast" role="status"><Check size={19}/><span>{toast}</span><button aria-label={l.bag} onClick={()=>openBag()}><ShoppingBag size={19}/></button><button aria-label={l.close} onClick={()=>setToast('')}><X size={17}/></button></div>}
 {quick&&<QuickView key={quick.id} product={quick} lang={lang} close={()=>setQuick(null)} onProduct={onProduct} add={add} saved={saved.includes(quick.id)} toggleSave={toggleSave}/>}
 {bag&&<CartDrawer {...{lang,cart,setCart,checkout,setCheckout,goShop,notify}} close={()=>setBag(false)}/>}
 {menu&&<div className="overlay" onClick={()=>setMenu(false)}><aside className="mobile-menu-drawer" role="dialog" aria-modal="true" aria-label="Menu" onClick={e=>e.stopPropagation()}><div className="drawer-head"><Logo onClick={()=>setMenu(false)}/><button onClick={()=>setMenu(false)} aria-label={l.close}><X size={24}/></button></div>{[['home',l.home],['shop',l.shop],['saved',l.saved],['edit',l.edit],['story',l.story],['contact',l.contact]].map(([r,t])=><button key={r} onClick={()=>r==='shop'?goShop('all'):navigate(r)}>{t}<ChevronRight size={19}/></button>)}<button onClick={()=>setLang(v=>v==='sw'?'en':'sw')}><Globe size={18}/>{sw?'English':'Kiswahili'}</button></aside></div>}
 </>
}
createRoot(document.getElementById('root')).render(<App/>)
