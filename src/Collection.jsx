import React,{useState} from 'react'
import {ShoppingBag,Plus,ChevronLeft,ChevronRight} from 'lucide-react'
import {products,categories,money} from './catalog.js'

export default function Collection({lang,t,onProduct,onCategory,onAdd}){
 const [active,setActive]=useState(0)
 const p=products[active],name=categories.find(c=>c.id===p.category)[lang]
 return <section className="collection-v2 section-pad" id="collections">
  <div className="collection-heading reveal"><div><p className="eyebrow"><span/>{t.collection}</p><h2>{lang==='sw'?'Tambua unachopenda.':'The everyday edit.'}</h2></div><p>{lang==='sw'?'Chagua bidhaa ili kuiona kwa karibu, au gundua kundi zima.':'Select a product to explore the details, or discover the collection by category.'}</p></div>
  <div className="collection-stage">
   <div className="collection-lights"/>
   <div role="group" aria-label={t.categories} className="lineup">
    {products.map((product,i)=><button key={product.id} className={'lineup-product '+(i===active?'lineup-active':'')} aria-pressed={i===active} onMouseEnter={()=>setActive(i)} onFocus={()=>setActive(i)} onClick={()=>setActive(i)}>
     <div className="lineup-image"><div className={'product-photo photo-'+product.photo}/><span className="lineup-hotspot"><Plus size={19}/></span></div>
     <span className="lineup-category">{categories.find(c=>c.id===product.category)[lang]}</span>
    </button>)}
   </div>
   <div className="lineup-info">
     <div className="lineup-caption" key={p.id}><span>{name}</span><h3>{p.name}</h3><p>{money(p.price)}</p></div>
     <div className="lineup-actions"><button className="btn outline" onClick={()=>onProduct(p)}>{t.details}</button><button className="btn dark" onClick={e=>onAdd(p,1,e.currentTarget)}>{t.add}<ShoppingBag size={17}/></button></div>
   </div>
  </div>
  <div className="category-links" aria-label={t.categories}>{categories.filter(c=>c.id!=='all').map(c=><button key={c.id} onClick={()=>onCategory(c.id)}>{c[lang]}</button>)}</div>
 </section>
}
