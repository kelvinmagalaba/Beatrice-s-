import {useMarket} from './Market.jsx'
import {chat} from './catalog.js'
import React,{useRef,useEffect,useState} from 'react'
import {Box,Instagram,ShoppingBag,Play,CalendarDays,Plus,MessageCircle,Check,Clapperboard,MapPin} from 'lucide-react'
import {money,products} from './catalog'
import {Mark,instagram} from './Navigation'
import {Turn} from './Showcase'
import {Reveal} from './Flagship'
import {WhatsApp} from './Studio'

const find=id=>products.find(item=>item.id===id)
const smooth=()=>matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'
const chapters=[
 {id:'ever-shield',scene:'forest',en:['Personal care','A fresh','start.','Aloe Ever-Shield brings aloe vera to a familiar part of your morning routine.'],
 sw:['Utunzaji binafsi','Mwanzo','mpya.','Aloe Ever-Shield ni deodorant yenye aloe vera kwa matumizi ya kila siku.']},
 {id:'propolis',scene:'studio',en:['Skincare','A softer','touch.','Aloe and bee propolis come together in a cream for everyday skin care.'],
 sw:['Utunzaji wa ngozi','Mguso','laini.','Krimu yenye aloe na propolis kwa utunzaji wa ngozi kila siku.']},
 {id:'aloe-gel',scene:'aloe-light',en:['Wellness','Aloe by','the glass.','A one-litre aloe vera drink. Check the bottle for serving and storage instructions.'],
 sw:['Ustawi','Aloe','glasini.','Kinywaji cha aloe vera cha lita moja. Angalia maelekezo ya kutumia na kuhifadhi kwenye chupa.']}
]
function Chapter({item,lang,add,onProduct,register}){
 const {price}=useMarket()
 const ref=useRef(null),stage=useRef(null)
 const sw=lang==='sw',p=find(item.id),[tag,a,b,copy]=item[lang]
 useEffect(()=>register(ref.current,item.id),[item.id,register])
 return <section className={'chapter read-'+item.id} ref={ref}>
  <div ref={stage} className="chapter-inside">
   <div className="chapter-scene" style={{backgroundImage:'url(/assets/'+item.scene+'.webp)'}}/>
   <div className="chapter-info">
    <div className="rubric">{tag}</div>
    <h2>{a} <em>{b}</em></h2><p>{copy}</p>
   </div>
   <button className="chapter-orbit" onClick={()=>onProduct(p,'3d')} aria-label={'3D '+p.name}>
    <Turn chapter product={p} root={ref} stage={stage}/>
    <span><Box size={17}/> {sw?'Tazama 3D':'View in 3D'}</span>
   </button>
   <div className="chapter-sale">
    <button className="under" onClick={()=>onProduct(p)}>{p.name}</button>
    <button className="solid milk" onClick={e=>add(p,1,e.currentTarget)}><ShoppingBag size={18}/>{sw?'Ongeza':'Add to bag'} <i/> {money(price(p))}</button>
   </div>
  </div>
 </section>
}
export function Edit(props){
 const sw=props.lang==='sw', refs=useRef({}),[active,setActive]=useState(null)
 const register=React.useCallback((element,key)=>{
  refs.current[key]=element
  if(!('IntersectionObserver' in window))return
  const observer=new IntersectionObserver(([entry])=>{
   if(entry.isIntersecting)setActive(key)
   else setActive(prev=>prev===key?null:prev)
  },{rootMargin:'-39% 0px -39% 0px'})
  observer.observe(element)
  return ()=>observer.disconnect()
 },[])
 const jump=id=>refs.current[id]?.scrollIntoView({behavior:smooth(),block:'start'})
 return <main className="edit-page">
  <section className="leaf-film">
   <div className="leaf-intro"><span className="rubric">{sw?'Ulimwengu wa aloe':'A botanical collection'}</span>
    <h1>The Aloe <em>Edit</em></h1>
    <p>{sw?'Jani moja, bidhaa tatu.':'One leaf, three daily rituals.'}</p>
    <button className="solid milk" onClick={()=>jump('ever-shield')}>{sw?'Anza safari':'Explore the edit'}</button>
   </div>
  </section>
  <div className="chapters">
   <div className="scene-bar"><nav aria-label={sw?'Chagua bidhaa':'Choose a chapter'}>{chapters.map(item=><button key={item.id} aria-pressed={active===item.id} onClick={()=>jump(item.id)}>{item[props.lang][0]}</button>)}</nav></div>
   {chapters.map(item=><Chapter key={item.id} item={item} {...props} register={register}/>)}
  </div>
  <section className="green-end"><Mark/><h2>{sw?'Endelea dukani':'Explore the collection'}</h2><button className="solid" onClick={()=>props.goShop()}>{sw?'Bidhaa zote':'Shop all products'}</button></section>
 </main>
}

const shots=['ever-shield','propolis',null,'aloe-gel'].map(find)
export function Cinema({lang,openQuick,openSupport,goShop}){
 const {price}=useMarket()
 const sw=lang==='sw',player=useRef(null)
 const [shot,setShot]=useState(0),[started,setStarted]=useState(false),[error,setError]=useState(false)
 function play(){
  setStarted(true);setError(false)
  player.current.play().catch(()=>{setError(true);setStarted(false)})
 }
 return <main className="screen-page">
  <section className="screen-hero">
   <div className="marquee-title"><div className="rubric"><Clapperboard size={17}/> Beatrice Wellness</div>
    <h1>Studio <em>{sw?'na matukio':'& events'}</em></h1>
    <button className="under" onClick={()=>document.getElementById('event-section')?.scrollIntoView({behavior:smooth()})}><CalendarDays size={18}/>{sw?'Matukio yajayo':'Upcoming events'}</button>
   </div>
   <div className={'cinemascope '+(started?'lights-out':'')}>
    <div className="wide-film">
     <video ref={player} preload="none" playsInline controls={started} poster="/assets/hero.webp" src="/assets/collection.mp4" aria-label={sw?'Video ya bidhaa nne bila sauti':'Four products in motion, silent film'} onTimeUpdate={e=>setShot(Math.min(3,Math.floor(e.currentTarget.currentTime/2.5)))} onEnded={()=>{setStarted(false);setShot(0);player.current.load()}}/>
     {!started&&<button className="projector" onClick={play} aria-label={sw?'Cheza video':'Play collection film'}><span><Play fill="currentColor" size={26}/></span>
      <b>{sw?'Bidhaa kwa karibu':'The collection film'}</b><small>{error?(sw?'Jaribu tena':'Try again'):'00:10'}</small></button>}
    </div>
    {started?<div className="film-buy">{!shots[shot]?<button onClick={()=>{player.current.pause();openSupport()}}>{sw?'Uliza kuhusu asali':'Ask about honey'}</button>:<button onClick={()=>{player.current.pause();openQuick(shots[shot])}}><ShoppingBag size={19}/> {sw?'Nunua':'Shop'} {shots[shot].name}</button>}</div>:
     <div className="film-buy"><a href={instagram} target="_blank" rel="noopener noreferrer"><Instagram size={20}/>{sw?'Video za Beatrice':'More from Beatrice'}</a></div>}
   </div>
  </section>
  <section className="film-rail"><h2>{sw?'Bidhaa kwenye video':'Shop the film'}</h2>
   <div>{shots.map((p,i)=>p?<button key={p.id} className={shot===i&&started?'on-screen':''} onClick={()=>{player.current.pause();openQuick(p)}}><img src={'/assets/turns/'+p.id+'-cover.webp'} alt=""/><span>{p.name}<small>{money(price(p))}</small></span><Plus size={18}/></button>:<button key="honey" onClick={()=>openSupport()}><img alt="" src="/assets/turns/bee-honey-cover.webp"/><span>Forever Bee Honey<small>{sw?"Uliza Beatrice":"Ask Beatrice"}</small></span></button>)}</div>
  </section>
  <Reveal className="events-panel" id="event-section">
   <div><span className="rubric"><CalendarDays size={20}/> {sw?'Matukio yajayo':'Upcoming events'}</span>
    <h2>{sw?'Kutana na':'Meet'} <em>Beatrice.</em></h2>
    <p>{sw?'Ungependa kushiriki tukio lijalo? Wasiliana na Beatrice kupata tarehe, mahali na maelezo ya kujiandikisha.':'Interested in the next gathering? Ask Beatrice for the date, venue and how to join.'}</p>
    <button className="solid" onClick={()=>openSupport('event')}><WhatsApp/>{sw?'Uliza kuhusu matukio':'Ask about events'}</button>
   </div><div className="event-visual" aria-hidden="true"/>
  </Reveal>
 </main>
}

export function Story({lang,openSupport,goShop,onProduct}){
 const sw=lang==='sw'
 return <main className="story-spread">
  <section className="bio">
   <div className="bio-portrait"><img src="/assets/harvest.webp" alt={sw?'Mikono ikishikilia jani la aloe':'Hands holding a freshly cut aloe leaf'}/></div>
   <div className="bio-text">
    <span className="rubric"><MapPin size={16}/>{sw?'Hadithi yetu':'Our story'} &nbsp; / &nbsp; Tanzania</span>
    <h1>{sw?'Mfahamu':'Meet'} <br/>Beatrice <em>Herman.</em></h1>
    <p>{sw?'Beatrice ni mjasiriamali, mshauri wa biashara na afya. Amechagua bidhaa za Forever Living zinazoweza kuwa sehemu ya maisha yako ya kila siku.':'Beatrice is an entrepreneur, business coach and health consultant in Tanzania. Her shop brings together a selection of everyday care products from Forever Living.'}</p>
    <p>{sw?'Ukiwa na swali, muulize Beatrice kuhusu ukubwa wa kifurushi, bei na upatikanaji kabla ya kuagiza.':'Choosing between two products? You can ask Beatrice about pack sizes, prices and availability before you order.'}</p>
    <div className="row-actions"><button className="solid" onClick={()=>openSupport()}><WhatsApp/>{sw?'Ongea na Beatrice':'Talk to Beatrice'}</button><a className="under" href={instagram} target="_blank" rel="noopener noreferrer"><Instagram size={18}/>Instagram</a></div>
   </div>
  </section>
  <Reveal className="manifesto"><Mark/><blockquote>“Learn. Build. Grow. <em>Live Better.”</em></blockquote><p>Beatrice Herman</p></Reveal>
  <Reveal className="story-coda"><img src="/assets/turns/propolis-cover.webp" loading="lazy" alt="Aloe Propolis Creme"/>
   <div><h2>{sw?'Uanze wapi?':'Where to start?'}</h2><p>{sw?'Gundua bidhaa za kutunza ngozi au tembelea duka zima.':'Start with skincare or take a look through the whole shop.'}</p>
    <div className="row-actions"><button className="solid" onClick={()=>goShop('skincare')}>{sw?'Utunzaji wa ngozi':'Shop skincare'}</button><button className="under" onClick={()=>goShop()}>{sw?'Duka lote':'All products'}</button></div>
   </div></Reveal>
 </main>
}

const topics=[
 ['products','Products','Bidhaa','I have a question about a product','Naomba maelezo ya bidhaa'],
 ['delivery','Delivery','Ufikishaji','Could you confirm the delivery fee and timing for my area?','Naomba gharama na muda wa kufikisha oda eneo langu.'],
 ['order','Orders','Oda','I have a question about an order','Nina swali kuhusu oda yangu'],
 ['event','Events','Matukio','May I have the date, venue and registration details of your next event?','Naomba tarehe, mahali na jinsi ya kushiriki tukio lako lijalo.']
]
export function Contact({lang,goShop}){
 const sw=lang==='sw',[topic,setTopic]=useState(0),[note,setNote]=useState('')
 const msg=(sw?'Habari Beatrice! ':'Hello Beatrice! ')+topics[topic][sw?4:3]+(note.trim()?'\n'+note.trim():'')
 const questions=sw?[
  ['Ninawezaje kuagiza?','Weka bidhaa kwenye kikapu, hakiki idadi na jumla, kisha fungua WhatsApp utume oda kwa Beatrice.'],
  ['Bei na upatikanaji vinathibitishwaje?','Bei hizi ni za rejea na zinajumuisha VAT 18%. Wasiliana na Beatrice akupe bei ya sasa na kuthibitisha bidhaa iliyopo.'],
  ['Gharama ya kufikisha oda ni kiasi gani?','Tuma eneo lako kwa Beatrice. Atathibitisha gharama za kufikisha oda na muda kabla ya malipo.']
 ]:[
  ['How do I place an order?','Add products to your bag, review the quantities and subtotal, then open WhatsApp and send the message to Beatrice.'],
  ['Are the prices and stock confirmed?','Reference prices include 18% VAT. Ask Beatrice for current prices and availability before you place an order.'],
  ['How much is delivery?','Share your area with Beatrice so she can confirm the delivery fee and timing before payment.']
 ]
 return <main className="care-page">
  <section className="concierge">
   <div className="care-form">
    <div className="rubric"><MessageCircle size={18}/>{sw?'Huduma kwa wateja':'Customer care'}</div>
    <h1>{sw?'Tuzungumze':'Let’s'} <em>{sw?'leo.':'talk.'}</em></h1>
    <p>{sw?'Ungependa kumuuliza Beatrice kuhusu nini?':'What would you like to ask Beatrice about?'}</p>
    <div className="topics">{topics.map(([id,en,k],i)=><button key={id} aria-pressed={i===topic} onClick={()=>setTopic(i)}>{i===topic&&<Check size={16}/>}{sw?k:en}</button>)}</div>
    <textarea maxLength={450} rows="3" placeholder={sw?'Andika swali lako…':'Write your question…'} value={note} onChange={e=>setNote(e.target.value)} aria-label={sw?'Swali lako':'Your question'}/>
    <div className="row-actions"><a className="solid" href={chat(msg)} target="_blank" rel="noopener noreferrer"><WhatsApp/>{sw?'Fungua WhatsApp':'Open WhatsApp'}</a>
    <a className="under" href={instagram} target="_blank" rel="noopener noreferrer"><Instagram size={19}/> Instagram</a></div>
    <small>{sw?'Beatrice Herman · +255 650 469 749':'Beatrice Herman · +255 650 469 749'}</small>
   </div>
   <div className="desk"><img alt="" src="/assets/desk.webp"/></div>
  </section>
  <Reveal className="common-queries">
   <div><h2>{sw?'Maswali ya kawaida':'Common questions'}</h2><button className="under" onClick={()=>goShop()}>{sw?'Tembelea duka':'Visit the shop'}</button></div>
   <div>{questions.map(([q,a])=><details key={q}><summary>{q}<Plus/></summary><p>{a}</p></details>)}</div>
  </Reveal>
 </main>
}
