import React from 'react'
import {Search, Heart, Menu, X, ShoppingBag, Globe2, House, Store, Instagram, PanelsTopLeft} from 'lucide-react'
import {WhatsApp} from './Studio'
import {categories} from './catalog'

export const instagram='https://www.instagram.com/beatrice_herman_/'
export function Mark(){
 return <svg viewBox="0 0 58 52" width="44" height="40" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
  <path d="M29 49Q12 29 29 3Q46 29 29 49ZM29 49Q7 44 8 12Q21 19 24 29M29 49Q51 44 50 12Q37 19 34 29"/>
  <path d="M29 49Q8 51 1 28Q7 30 11 33M29 49Q50 51 57 28Q51 30 47 33"/>
 </svg>
}
const destinations=['home','shop','edit','studio','story','contact']
const artwork={home:'lagoon',shop:'studio',edit:'botanical',studio:'hero',story:'harvest',contact:'desk'}
export function Header({barRef,lang,setLang,route,l,count,saved,openBag,openWhatsApp,search,menu,setMenu,goShop,navigate}){
 const sw=lang==='sw'
 const goto=(e,key)=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
  e.preventDefault()
  if(key==='shop')goShop()
  else navigate(key)
 }
 const brand=<a className="signature" href="#home" onClick={e=>goto(e,'home')} aria-label="Beatrice Wellness"><Mark/><span>beatrice<small>wellness</small></span></a>
 const navLink=k=><a key={k} href={'#'+k} aria-current={route===k||k==='shop'&&route.startsWith('product/')?'page':undefined} onClick={e=>goto(e,k)}>{l[k]}</a>
 const toggle=<button onClick={()=>setLang(sw?'en':'sw')} aria-label={sw?'Switch to English':'Badili Kiswahili'} className="change-lang"><Globe2 size={18}/>{sw?'EN':'SW'}</button>
 return <>
  <header className="mast" ref={barRef}>
   <button className="open-index" aria-label="Menu" aria-expanded={menu} onClick={()=>setMenu(true)}><Menu/></button>
   {brand}
   <nav aria-label={sw?'Kurasa':'Main navigation'}>{destinations.map(navLink)}</nav>
   <div className="tools">
    {toggle}
    <button aria-label={l.search} onClick={search}><Search/></button>
    <button className="head-saved" aria-label={l.saved} onClick={()=>navigate('saved')}><Heart fill={saved.length?'currentColor':'none'}/></button>
    <button className="head-bag" aria-label={l.bag+' '+count} onClick={()=>openBag()}><ShoppingBag/><span>{l.bag}</span><b className="bag-counter">{count}</b></button>
   </div>
  </header>
  {!route.startsWith('product/')&&<nav className="dock" aria-label={sw?'Menyu ya simu':'Mobile navigation'}>
   <button className={route==='home'?'chosen':''} onClick={()=>navigate('home')}><House/>{l.home}</button>
   <button className={route==='shop'?'chosen':''} onClick={()=>goShop()}><Store/>{l.shop}</button>
   <button className="direct" onClick={openWhatsApp}><WhatsApp/>WhatsApp</button>
   <button className={route==='saved'?'chosen':''} onClick={()=>navigate('saved')}><Heart fill={saved.length?'currentColor':'none'}/>{l.saved}</button>
   <button className={destinations.slice(2).includes(route)?'chosen':''} onClick={()=>setMenu(true)}><PanelsTopLeft/>{sw?'Zaidi':'Explore'}</button>
  </nav>}
  {menu&&<div className="overlay" onClick={()=>setMenu(false)}>
   <aside className="mobile-menu-drawer index-panel" role="dialog" aria-modal="true" aria-label="Menu" onClick={e=>e.stopPropagation()}>
    <div className="drawer-head">{brand}<button onClick={()=>setMenu(false)} aria-label={l.close}><X/></button></div>
    <nav>{destinations.map(k=><div key={k}><img src={'/assets/'+artwork[k]+'.webp'} alt=""/>{navLink(k)}</div>)}</nav>
    <div className="index-tail">{toggle}<button onClick={()=>navigate('saved')}><Heart size={19}/>{l.saved} ({saved.length})</button></div>
   </aside>
  </div>}
 </>
}

export function Colophon({lang,goShop,l,navigate,openSupport}){
 const sw=lang==='sw'
 return <footer className="colophon"><div className="end-menu">
  <div><a className="signature" href="#home" onClick={e=>{e.preventDefault();navigate('home')}}><Mark/><span>beatrice<small>wellness</small></span></a>
   <p>Tanzania &nbsp; / &nbsp; TZS</p>
   <button className="end-wa" onClick={()=>openSupport()}><WhatsApp size={20}/>WhatsApp</button>
  </div>
  <div><h3>{l.shop}</h3>{categories.slice(1).map(c=><button key={c.id} onClick={()=>goShop(c.id)}>{c[lang]}</button>)}</div>
  <div><h3>{sw?'Gundua':'Explore'}</h3>{destinations.slice(2).map(k=><a key={k} href={'#'+k} onClick={e=>{e.preventDefault();navigate(k)}}>{l[k]}</a>)}</div>
 </div>
 <div className="credits"><span>© {new Date().getFullYear()} Beatrice Wellness</span><span>{sw?'Bei za mfano. Thibitisha bei, vifungashio na upatikanaji.':'Preview store. Confirm prices, packaging and availability.'}</span><a href={instagram} target="_blank" rel="noopener noreferrer"><Instagram size={17}/> @beatrice_herman_</a></div>
 </footer>
}
