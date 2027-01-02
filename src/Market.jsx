import {Trio} from './Kinetic'
import React,{createContext,useContext,useState,useEffect} from 'react'
import {ArrowRight,Check,Download,Leaf,MapPin,Plus,ShieldCheck,ShoppingBag,Sparkles,Sun,Dumbbell,Droplets,ChevronRight,HeartPulse} from 'lucide-react'
import {money,unit,amount,goals,suggest,chat,products,bundlePrice,deliveryFee} from './catalog.js'
import {WhatsApp} from './Studio'
const Market=createContext()
export function MarketProvider({children}){
 const [member,setMember]=useState(false)
 return <Market.Provider value={{member,setMember,price:(p,n=1)=>amount(p,n,member)}}>{children}</Market.Provider>
}
export const useMarket=()=>useContext(Market)
export function Pricing({lang}){
 const sw=lang==='sw',{member,setMember}=useMarket()
 return <div className="pricing">
  <div role="group" aria-label={sw?'Chagua bei':'Price preview'}>
   <button aria-pressed={!member} onClick={()=>setMember(false)}>{sw?'Kawaida':'Retail'}</button>
   <button aria-pressed={member} onClick={()=>setMember(true)}>{sw?'Mwanachama':'Member'} −5%</button>
  </div>
  <small>{member?(sw?'Makadirio · ':'Estimate · '):''}VAT 18%</small>
 </div>
}
export function DownloadList({lang}){
 return <a className="pdf-link" href={'/beatrice-'+lang+'.pdf'} download><Download size={16}/>{lang==='sw'?'Bei zote':'Price list'} · PDF</a>
}
const guides={
 drink:['Wanaopenda vinywaji vya aloe','People who enjoy aloe drinks','Tikisa na upime kulingana na lebo. Fuata maelekezo ya kuhifadhi.','Shake, measure and store as directed on the bottle.'],
 pill:['Watu wazima wanaolinganisha virutubisho','Adults comparing supplements','Soma kiasi na tahadhari kwenye lebo. Ukiwa na maswali, muulize mtaalamu wa afya.','Follow serving directions and warnings on the label. Ask a health professional if unsure.'],
 kids:['Mzazi anayechagua vitamini za mtoto','Parents choosing vitamins for children','Hakiki umri na kiasi kwenye lebo na mtaalamu wa afya. Simamia matumizi.','Check age and serving instructions with a clinician. Supervise use.'],
 bee:['Watu wazima wasio na mzio wa bidhaa za nyuki','Adults without bee product allergies','Fuata lebo. Epuka ikiwa una mzio wa bidhaa za nyuki.','Follow label directions. Avoid if allergic to bee products.'],
 mix:['Watu wazima wanaopendelea unga wa kuchanganya','Adults who prefer drink mixes','Changanya na kioevu kwa kiasi kilichoelekezwa kwenye pakiti.','Use the serving size and liquid listed on the pack.'],
 skin:['Anayetafuta bidhaa ya kutunza ngozi','People looking for skincare','Paka kiasi kidogo kwenye ngozi safi kama lebo inavyoelekeza. Jaribu sehemu ndogo kwanza.','Apply to clean skin as directed. Patch test first.'],
 heat:['Watu wazima wanaotaka losheni ya masaji','Adults looking for a massage lotion','Paka kiasi kidogo kwa nje. Epuka macho na vidonda.','Massage onto intact skin. Avoid eyes.'],
 teeth:['Kwa usafi wa meno wa kila siku','Daily toothbrushing','Tumia kwa mswaki kama ilivyoelekezwa. Usimeze.','Brush as directed on the tube. Do not swallow.'],
 lips:['Mwenye midomo mikavu','People with dry lips','Paka tabaka jepesi kwenye midomo inapohitajika.','Glide a thin layer over lips as needed.'],
 deo:['Anayetaka utunzaji wa kwapa','Daily underarm care','Paka kwapani baada ya kuoga na kujikausha.','Glide over clean, dry underarms.'],
 wash:['Kwa usafi wa ngozi','A daily cleansing routine','Paka kwenye ngozi yenye maji, sugua kwa upole na usuuze.','Lather on damp skin and rinse.'],
 kit:['Watu wazima wanaotafuta seti yenye maelekezo','Adults who prefer a guided kit','Soma kijitabu na lebo zote kabla ya kuanza. Jadili ufaafu na mtaalamu wa afya.','Read the kit guide and each label. Discuss suitability with a health professional.']
}
export function UseGuide({p,lang}){
 const sw=lang==='sw',g=guides[p.format]
 return <dl className="use-guide"><dt>{sw?'Inamfaa nani?':'Who is it for?'}</dt><dd>{g[sw?0:1]}</dd>
 <dt>{sw?'Matumizi':'How to use'}</dt><dd>{g[sw?2:3]}</dd></dl>
}
export function Bundle({lang,add,openBag,cart}){
 const sw=lang==='sw',p=products.find(item=>item.id==='aloe-gel'),{member}=useMarket()
 return <div className="offer">
  <Trio/>
  <div><small>{member?(sw?'Makadirio ya mwanachama':'Member estimate'):(sw?'Ofa ya rejareja':'Retail offer')} · 3 × 1 L</small>
   <h2>Aloe Vera Gel {member?'':'Tri-Pak'}</h2>
   <span><s>{money(p.price*3)}</s> <strong>{money(amount(p,3,member))}</strong></span>
   <b>{sw?'Okoa':'Save'} {money(p.price*3-amount(p,3,member))}</b>
  </div>
  <button className="solid" disabled={cart[p.id]>96} onClick={()=>{add(p,3);openBag()}}><Plus size={16}/>{sw?'Ongeza tatu':'Add three'}</button>
 </div>
}
export function GoalPicker({lang,onGoal,openQuick,add,openBag}){
 const sw=lang==='sw',[step,setStep]=useState(-1),[goal,setGoal]=useState(''),[budget,setBudget]=useState(0),[format,setFormat]=useState('')
 const {member,price}=useMarket()
 const icons=[Sun,Leaf,HeartPulse,Dumbbell,Droplets]
 const titles=sw?['Lengo lako ni lipi?','Bajeti kwa bidhaa moja?','Unapendelea aina gani?','Chaguo lako']:['What’s your goal?','Budget per product?','Which format do you prefer?','Your matches']
 const formats=[['any','Yoyote','Any'],['topical','Matunzo binafsi','Personal care'],['drink','Vinywaji','Drinks'],['supplement','Virutubisho na seti','Supplements & kits']]
 const options=step===0?goals:step===1?[30000,60000,120000,300000,Infinity].map(v=>[v,v===Infinity?'Yoyote':'Hadi '+money(v),v===Infinity?'Any':'Up to '+money(v)]):formats
 const matches=step===3?suggest(goal,budget,format,member):[]
 const choose=id=>{
  if(step===0)setGoal(id)
  if(step===1)setBudget(id)
  if(step===2)setFormat(id)
  setStep(step+1)
 }
 return <section className="goals">
  <div className="goals-title"><h2>{sw?'Nunua kwa lengo':'Shop by goal'}</h2>
   <button aria-expanded={step>=0} onClick={()=>setStep(step<0?0:-1)}><Sparkles size={16}/>{step<0?(sw?'Nisaidie kuchagua':'Wellness finder'):(sw?'Funga':'Close')}</button>
  </div>
  {step<0?<div className="goal-options">{goals.map(([id,s,e],i)=>{
   const Icon=icons[i]
   return <button key={id} onClick={()=>onGoal(id)}><Icon size={21}/>{sw?s:e}<ChevronRight size={14}/></button>
  })}</div>:
  <div className="finder" aria-live="polite">
   <small>{sw?'Msaidizi wa uchaguzi':'Wellness finder'} · {Math.min(step+1,3)} / 3</small>
   <h3>{titles[step]}</h3>
   {step<3?<div className="answers">{options.map(([id,s,e])=><button key={id} onClick={()=>choose(id)}>{sw?s:e}</button>)}</div>:
   <div className="matches">
    {matches.map(p=><article key={p.id}><button onClick={()=>openQuick(p)}><img src={p.image} alt=""/><span>{p.name}<strong>{money(price(p))}</strong></span></button>
    <button onClick={()=>{add(p);openBag(true)}}><WhatsApp size={16}/>{sw?'Agiza':'Order'}</button></article>)}
    {!matches.length&&<p>{sw?'Hakuna chaguo linalolingana. Jaribu aina nyingine au badilisha bajeti.':'No matches. Try another format or change the budget.'}</p>}
   </div>}
   <div className="find-nav">{step>0&&<button onClick={()=>setStep(step-1)}>{sw?'Rudi':'Back'}</button>}
   {step===3&&<button onClick={()=>setStep(0)}>{sw?'Anza tena':'Start over'}</button>}</div>
  </div>}
 </section>
}
export function Partner({lang,goShop}){
 const sw=lang==='sw',{setMember}=useMarket()
 const items=sw?[
  ['Chagua akaunti','Preferred Customer hununua kwa matumizi binafsi kwa punguzo la 5%. Kwa biashara, uliza masharti tofauti ya Forever Business Owner.'],
  ['Sajili kwa njia rasmi','Andaa kitambulisho cha taifa (NIDA). Omba kiungo cha usajili na taarifa za mdhamini kutoka kwa Beatrice. Weka taarifa zako za utambulisho kwenye mfumo rasmi wa Forever pekee.'],
  ['Panga oda ya kwanza','Hakiki kiwango cha kuanzia cha TZS 240,000 na Forever Tanzania. Kiwango hiki hakihusiki na maombi ya rejareja kupitia Beatrice.'],
  ['Tumia Biashara Plus','Baada ya usajili, tumia namba ya Forever kwenye app ya Biashara Plus. Hakiki bei na masharti ya malipo kabla ya kuagiza.']
 ]:[
  ['Choose an account','Preferred Customers buy for personal use with a 5% discount. If you plan to sell, ask about the separate Forever Business Owner terms.'],
  ['Register securely','Have your national ID (NIDA) ready. Ask Beatrice for sponsor details and an enrolment link. Enter ID details only on the official Forever system.'],
  ['Plan your first order','Confirm the TZS 240,000 opening order threshold with Forever Tanzania. It does not apply to retail requests through Beatrice.'],
  ['Use Biashara Plus','After enrolment, use your Forever number in the Biashara Plus app. Check prices and payment instructions before ordering.']
 ]
 return <main className="partner-page">
  <div><small>FOREVER TANZANIA</small><h1>Preferred Customer <em>−5%</em></h1>
   <a className="solid" target="_blank" rel="noopener noreferrer" href={chat(sw?'Habari Beatrice, naomba maelekezo ya kujiunga kama Preferred Customer Tanzania.':'Hi Beatrice, how can I join as a Preferred Customer in Tanzania?')}><WhatsApp/>{sw?'Uliza kuhusu usajili':'Ask about registration'}</a>
   <button onClick={()=>{setMember(false);goShop()}}>{sw?'Nunua rejareja':'Shop retail'} <ArrowRight size={16}/></button></div>
  <ol>{items.map(([heading,body])=><li key={heading}><h2>{heading}</h2><p>{body}</p></li>)}</ol>
  <a href="https://foreverliving.com/tza/en-tz/compare-fbo-pc" target="_blank" rel="noopener noreferrer">{sw?'Linganisha akaunti kwenye Forever Tanzania':'Compare accounts at Forever Tanzania'} ↗</a>
 </main>
}
export function Authenticity({lang}){
 const sw=lang==='sw'
 return <section className="trust">
  <h2><ShieldCheck size={24}/>{sw?'Jinsi ya kutambua bidhaa halisi':'How to check your purchase'}</h2>
  <ol>
   <li>{sw?'Kagua muhuri, lebo, namba ya kundi na tarehe kabla ya kutumia.':'Check the seal, label, batch number and dates before use.'}</li>
   <li>{sw?'Omba risiti rasmi. Ukiwa na shaka, thibitisha bidhaa kwa Forever Tanzania.':'Request an official receipt. If in doubt, verify the product with Forever Tanzania.'}</li>
   <li>{sw?'Uliza kuhusu dhamana ya siku 30 kutoka tarehe ya ununuzi. Nauli haijumuishwi. Masharti ya FBO hutofautiana.':'Ask about the 30-day customer guarantee from purchase. Shipping is excluded and FBO terms differ.'}</li>
  </ol>
  <a href="https://foreverliving.com/tza/en-tz/forever-living-faq" target="_blank" rel="noopener noreferrer">{sw?'Masharti ya Forever':'Forever customer policy'} ↗</a>
 </section>
}
export function Delivery({buyer,setBuyer,lang,total}){
 const sw=lang==='sw',fee=deliveryFee(buyer.method)
 function change(key,value){setBuyer(prev=>({...prev,[key]:value,...(key==='method'?{zone:'',location:''}:{})}))}
 const list=buyer.method==='dar'?['Ilala','Kinondoni','Temeke','Ubungo','Kigamboni']:['Arusha','Dodoma','Geita','Iringa','Kagera','Katavi','Kigoma','Kilimanjaro','Lindi','Manyara','Mara','Mbeya','Morogoro','Mtwara','Mwanza','Njombe','Pwani','Rukwa','Ruvuma','Shinyanga','Simiyu','Singida','Songwe','Tabora','Tanga','Zanzibar']
 return <div className="shipping">
  <label>{sw?'Pokea oda':'Delivery option'}<select value={buyer.method} onChange={e=>change('method',e.target.value)}>
   <option value="pickup">{sw?'Nitachukua Dar':'Dar pickup'}</option>
   <option value="dar">{sw?'Dar · Omba boda au courier leo':'Dar · Request same-day courier'}</option>
   <option value="regions">{sw?'Mkoani · TZS 8,000':'Regional delivery · TZS 8,000'}</option>
  </select></label>
  {buyer.method==='pickup'?<a href="https://www.google.com/maps/search/?api=1&query=Forever+Living+Products+Tan+House+New+Bagamoyo+Road+Dar+es+Salaam" target="_blank" rel="noopener noreferrer"><MapPin size={15}/>{sw?'Ofisi ya Forever, Tan House · thibitisha kabla ya kwenda':'Forever office, Tan House · confirm before visiting'} ↗</a>:<>
   <label>{buyer.method==='dar'?(sw?'Wilaya':'District'):(sw?'Mkoa':'Region')}<select value={buyer.zone} onChange={e=>change('zone',e.target.value)}>
    <option value="">{sw?'Chagua eneo':'Choose area'}</option>{list.map(z=><option key={z}>{z}</option>)}
   </select></label>
   <label>{sw?'Mtaa au kituo':'Street or collection point'}<input value={buyer.location} onChange={e=>change('location',e.target.value)} maxLength={160}/></label>
  </>}
  <div><span>{sw?'Bidhaa · VAT 18% imo':'Items · VAT 18% incl.'}</span><b>{money(total)}</b></div>
  <div><span>{sw?'Nauli':'Delivery'}</span><b>{fee===null?(sw?'Omba bei':'Request quote'):money(fee)}</b></div>
  {fee!==null&&<div><strong>{sw?'Jumla na nauli':'Total with delivery'}</strong><strong>{money(total+fee)}</strong></div>}
  <p>{fee===null?(sw?'Beatrice atathibitisha nauli na kama oda inaweza kufika leo.':'Beatrice will confirm the fare and same-day availability.'):(sw?'Thibitisha nauli na mahali pa kupokea kabla ya malipo.':'Confirm the fee and collection point before payment.')}</p>
  <label>{sw?'Njia ya malipo unayopendelea':'Preferred payment method'}<select value={buyer.payment} onChange={e=>change('payment',e.target.value)}>
   <option value="">{sw?'Nitauliza Beatrice':'Ask Beatrice'}</option>
   {['M-Pesa','Mixx by Yas','Airtel Money',sw?'Kadi':'Card'].map(v=><option key={v}>{v}</option>)}
  </select></label>
  <p>{sw?'Thibitisha namba ya oda na njia rasmi ya malipo. Kagua jina la mpokeaji na omba risiti. Usitume PIN au OTP.':'Confirm the order number and authorised payment channel. Verify the recipient and ask for a receipt. Never share a PIN or OTP.'}</p>
 </div>
}
