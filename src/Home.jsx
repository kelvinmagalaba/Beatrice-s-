import {Orbit,EditTeaser} from './Kinetic'
import React,{lazy,Suspense,useState,useRef} from 'react'
import {Box,Leaf,ArrowRight,ShoppingBag,ChevronDown,Plus,ChevronRight,Rotate3D} from 'lucide-react'
import {products,money,sizeOf,chat} from './catalog'
import {useMarket,Pricing,DownloadList,GoalPicker,Bundle,Authenticity} from './Market'
import {ViewSwitch,ProductList,PairStudio,WhyBeatrice,ClientVoices} from './Shopping'
import {modelIds,Reveal} from './Flagship'

const Model=lazy(()=>import('./ProductModel.jsx'))
const pack=p=>'/assets/turns/'+p.id+'-cover.webp'
const scenes=modelIds.map(id=>products.find(p=>p.id===id))
function Scene({lang,goShop,openQuick,explore}){
 const sw=lang==='sw',{setMember}=useMarket()
 return <section className="garden">
 <div className="garden-layout">
  <div className="garden-copy">
   <span className="garden-label"><Leaf size={14}/>Forever Living</span>
   <h1>{sw?'Aloe vera,':'Aloe care,'}<br/><em>{sw?'kila siku.':'every day.'}<svg aria-hidden="true" viewBox="0 0 240 12"><path d="M1 10Q92 -9 239 8Q100 2 1 12Z"/></svg></em></h1>
   <p>{sw?'Matunzo na lishe kwa kila siku.':'Daily care and nutrition in Tanzania.'}</p>
   <div className="garden-actions"><button className="solid" onClick={()=>{setMember(false);goShop()}}>{sw?'Nunua rejareja':'Shop retail'}<ArrowRight size={16}/></button>
   <a className="solid ask" href="#partner">{sw?'Jiunge':'Join'} · −5%<ArrowRight size={15}/></a></div>
  </div>
  <Orbit {...{lang,openQuick,explore}}/>
 </div></section>
}
function Viewer({lang,add,onProduct,initial}){
 const sw=lang==='sw',[p,pick]=useState(initial),progressRef=useRef(0),{price}=useMarket()
 return <div className="model-shelf">
  <div className={"shelf-stage shelf-"+p.id}>
   <Suspense fallback={<img src={pack(p)} alt={p.name}/>}>
    <Model key={p.id} productId={p.id} progressRef={progressRef}/>
   </Suspense>
   <span><Rotate3D size={17}/>{sw?'Buruta kuzungusha':'Drag to rotate'}</span>
  </div>
  <div className="shelf-info">
   <div className="shelf-items">{scenes.map(item=><button key={item.id} aria-label={item.name} aria-pressed={p.id===item.id} onClick={()=>pick(item)}><img src={pack(item)} alt=""/></button>)}</div>
   <div aria-live="polite"><h2>{p.name}</h2><p>{sizeOf(p,lang)} · #{p.sku}</p><strong>{money(price(p))}</strong></div>
   <button className="solid" onClick={e=>add(p,1,e.currentTarget)}><ShoppingBag size={17}/>{sw?'Ongeza':'Add to bag'}</button>
   <button className="under" onClick={()=>onProduct(p)}>{sw?'Maelezo':'View details'}<ArrowRight size={15}/></button>
  </div>
 </div>
}
function Guide({lang,cart,openBag,goShop}){
 const sw=lang==='sw',has=Object.keys(cart).length>0
 const steps=sw?[
  ['Chagua bidhaa','Kagua ukubwa na bei. Gusa + kuongeza bidhaa kwenye kikapu.'],
  ['Kagua kikapu','Chagua idadi na eneo la kupokea oda ili kuona jumla na nauli.'],
  ['Tuma kwa WhatsApp','Tuma oda kwa Beatrice. Thibitisha bei, upatikanaji na usafirishaji kabla ya kulipa.']
 ]:[
  ['Choose products','Check the pack size and price. Tap + to add an item.'],
  ['Review your bag','Adjust quantities and choose a delivery option to see the estimate.'],
  ['Send via WhatsApp','Send your list to Beatrice. Confirm prices, availability and delivery before payment.']
 ]
 return <div className="order-guide"><h2>{sw?'Agiza kwa hatua tatu':'Three steps to order'}</h2>
  <ol>{steps.map(([title,note],i)=><li key={title}><span>{i+1}</span><div><h3>{title}</h3><p>{note}</p></div></li>)}</ol>
  <button className="solid" onClick={()=>has?openBag():goShop()}>{has?(sw?'Kikapu':'View bag'):(sw?'Chagua bidhaa':'Choose products')}<ArrowRight size={16}/></button>
 </div>
}
const cost=sku=>money(products.find(p=>p.sku===sku).price)
export function FAQ({lang}){
 const sw=lang==='sw'
 const items=sw?[
  ['Bei ya Aloe Vera Gel Tanzania ni kiasi gani?',cost('015')+' kwa lita moja. Tri-Pak ya lita tatu ni TZS 261,949.'],
  ['Dawa ya meno ya Forever Living bei gani?', 'Forever Bright Toothgel ya gramu 130 ni '+cost('028')+'.'],
  ['C9 Tanzania bei gani?','Bei ya rejea ya C9 Vanilla ya siku tisa ni '+cost('475')+'. Thibitisha kilichomo kwenye seti.'],
  ['Ninaweza kuagiza bila akaunti?', 'Ndiyo. Weka bidhaa kwenye kikapu na utume oda ya rejareja kwa Beatrice kupitia WhatsApp.'],
  ['Bei ya mwanachama inahesabiwaje?', 'Makadirio ni punguzo la 5% kwa kila bidhaa, yakizungushwa hadi shilingi iliyo karibu. Hayachanganywi na ofa ya Tri-Pak. Bei zinajumuisha VAT 18%. Thibitisha bei ya sasa kabla ya kulipa.'],
  ['Nauli ni kiasi gani?', 'Makadirio ya mikoani ni TZS 8,000. Dar es Salaam unaweza kuomba boda au courier ya siku hiyo kwa bei inayothibitishwa na Beatrice, au kuulizia kuchukua ofisini.'],
  ['Nitalipaje?', 'Thibitisha oda, kiasi na njia rasmi ya malipo kwanza. Ulizia M-Pesa, Mixx by Yas, Airtel Money au kadi. Hapa hatukusanyi malipo, PIN au OTP.']
 ]:[
  ['How much is Aloe Vera Gel in Tanzania?',cost('015')+' per litre. A three-litre Tri-Pak is TZS 261,949.'],
  ['How much is Forever Living toothpaste?', 'Forever Bright Toothgel is '+cost('028')+' for 130 g.'],
  ['What is the C9 price in Tanzania?', 'The reference price for the nine-day C9 Vanilla kit is '+cost('475')+'. Confirm the kit contents.'],
  ['Can I order without an account?', 'Yes. Add products to your bag and send your retail request to Beatrice on WhatsApp.'],
  ['How are member prices calculated?', 'The estimate takes 5% off each item, rounded to the nearest shilling. It cannot be combined with the Tri-Pak offer here. Reference prices include 18% VAT. Confirm before paying.'],
  ['What does delivery cost?', 'Regional shipping is estimated at TZS 8,000. In Dar es Salaam, request a same-day courier quote or confirm office collection with Beatrice.'],
  ['How do I pay?', 'Confirm your order, amount and authorised payment channel. Ask about M-Pesa, Mixx by Yas, Airtel Money or card. We do not collect payments, PINs or OTPs here.']
 ]
 const data={'@context':'https://schema.org','@type':'FAQPage',inLanguage:lang+'-TZ',mainEntity:items.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))}
 return <div className="shop-answers"><script type="application/ld+json">{JSON.stringify(data)}</script><h2>{sw?'Maswali ya kawaida':'Common questions'}</h2>
 {items.map(([q,a])=><details name="faq" key={q}><summary>{q}<Plus size={18}/></summary><p>{a}</p></details>)}
 <DownloadList lang={lang}/></div>
}
export default function Home(props){
 const {lang,Grid,layout,goShop}=props,sw=lang==='sw'
 const [selected,setSelected]=useState(scenes[1])
 const [tab,setTab]=useState(0),root=useRef(null),tabs=useRef([])
 const labels=sw?['Bidhaa','3D','Kuagiza','Maswali']:['Products','3D view','How to order','FAQ']
 const list=products.filter(p=>p.featured)
 function select(i,focus=false){
  setTab(i)
  if(focus)tabs.current[i].focus({preventScroll:true})
  if(i||focus)root.current.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 }
 function keys(e,i){
  const next={ArrowRight:(i+1)%4,ArrowLeft:(i+3)%4,Home:0,End:3}[e.key]
  if(next!==undefined){e.preventDefault();select(next,true)}
 }
 return <main className="front-page">
  <Scene {...props} explore={p=>{setSelected(p);select(1,true)}}/>
  <section className="browse" ref={root}>
   <div className="browse-tabs" role="tablist" aria-label={sw?'Duka na msaada':'Shopping and help'}>
    {labels.map((name,i)=><button role="tab" key={i} ref={n=>tabs.current[i]=n} aria-selected={tab===i} id={'store-tab-'+i} aria-controls={'store-panel-'+i} tabIndex={i===tab?0:-1} onKeyDown={e=>keys(e,i)} onClick={()=>select(i)}>{i===1&&<Box size={16}/>}{name}</button>)}
   </div>
   {labels.map((_,i)=><div key={i} role="tabpanel" hidden={tab!==i} id={'store-panel-'+i} aria-labelledby={'store-tab-'+i} className="browse-panel">
   {tab===i&&(i===0?<><div className="picks-head"><h2>{sw?'Zinazopendwa':'Top picks'}</h2><ViewSwitch {...layout} lang={lang}/></div>
    <Pricing lang={lang}/>
    {layout.view==='list'?<ProductList items={list} {...props}/>:<Grid items={list} {...props}/>}
    <div className="catalog-note"><DownloadList lang={lang}/><button onClick={()=>goShop()}>{sw?'Tazama bidhaa zote':'View all products'} {products.length}<ChevronRight size={15}/></button></div>
    </>:i===1?<Viewer key={selected.id} initial={selected} {...props}/>:i===2?<Guide {...props}/>:<FAQ lang={lang}/>)}
   </div>)}
  </section>
  <GoalPicker {...props}/><Bundle {...props}/><WhyBeatrice {...props}/><PairStudio {...props}/>
  <Authenticity lang={lang}/><ClientVoices {...props}/>
  <EditTeaser lang={lang}/>
  <Reveal className="story-links">
   {['studio','story','contact'].map((key,i)=><a key={key} href={'#'+key}>
    <img src={'/assets/'+['hero','harvest','desk'][i]+'.webp'} loading="lazy" alt=""/>
    <span>{props.l[key]}<ChevronRight size={18}/></span>
   </a>)}
  </Reveal>
 </main>
}
