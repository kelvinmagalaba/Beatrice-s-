import {stock} from './stock.js'
const aliases={'015':'aloe-gel','022':'aloe-lips','051':'propolis','063':'moisturizing-lotion','067':'ever-shield','028':'toothgel','376':'arctic-sea'}
export const products=stock.map(([sku,name,variant,price,category,goal,format,descSw,desc])=>({
 sku,name,variant,price,category,goal,format,descSw,desc,brand:'Forever Living',image:'/assets/tz/'+sku+'.webp',
 id:aliases[sku]||name.toLowerCase().replace(/[^a-z0-9]+/g,'-'),featured:['015','028','061','022'].includes(sku)
}))
export const categories=[
 ['all','Bidhaa zote','All products'],['drinks','Vinywaji vya aloe','Aloe drinks'],['supplements','Virutubisho','Food supplements'],
 ['body','Mwili na nywele','Body & hair'],['hygiene','Usafi binafsi','Hygiene'],['bee','Bidhaa za nyuki','Bee products'],
 ['sport','Michezo na uzito','Sport & weight'],['face','Uso','Face care'],['programmes','Programu','Programmes']
].map(([id,sw,en])=>({id,sw,en,count:products.filter(p=>id==='all'||p.category===id).length}))
export function sizeOf(p,lang){
 if(lang==='en')return p.variant
 return p.variant.replace(/(\d+) tablets/,'vidonge $1').replace(/(\d+) softgels/,'kapsuli $1').replace('30 stick packs','pakiti 30').replace('9-day programme','siku 9').replace('Vital5 set','seti ya Vital5')
}
export const money=n=>'TZS '+n.toLocaleString('en-TZ')
export const chat=msg=>'https://wa.me/255650469749?text='+encodeURIComponent(msg)
export const unit=(p,m=false)=>m?Math.round(p.price*95/100):p.price
export const bundlePrice=261949
export const amount=(p,n=1,m=false)=>!m&&p.id==='aloe-gel'?Math.floor(n/3)*bundlePrice+n%3*p.price:unit(p,m)*n
export const cartTotal=(cart,m=false)=>products.reduce((sum,p)=>sum+amount(p,cart[p.id]||0,m),0)
export const cartCount=cart=>products.reduce((s,p)=>s+(cart[p.id]||0),0)
export function updateCart(cart,id,delta){
 if(!products.some(p=>p.id===id))return cart
 const next={...cart},q=Math.min(99,Math.max(0,(next[id]||0)+delta))
 if(q)next[id]=q;else delete next[id]
 return next
}
export const deliveryFee=method=>method==='regions'?8000:method==='pickup'?0:null
export function orderMessage(cart,{name='',location='',phone='',method='pickup',zone='',payment='',member=false},lang='sw'){
 const sw=lang==='sw',total=cartTotal(cart,member),fee=deliveryFee(method)
 const lines=products.filter(p=>cart[p.id]).map(p=>{
  const n=cart[p.id]
  return '#'+p.sku+' '+p.name+' × '+n+' — '+money(amount(p,n,member))+(!member&&p.id==='aloe-gel'&&n>=3?' (Tri-Pak × '+Math.floor(n/3)+')':'')
 })
 const route=method==='pickup'?(sw?'Kuchukua Dar':'Dar pickup'):method==='regions'?(sw?'Mkoani':'Regional shipping'):(sw?'Dar, ombi la leo':'Dar same-day request')
 return [sw?'Habari Beatrice, naomba kuagiza':'Hi Beatrice, I’d like to order',
 member?(sw?'Makadirio ya mwanachama −5%':'Member estimate −5%'):(sw?'Rejareja':'Retail'),
 ...lines,(sw?'Jumla ya bidhaa':'Subtotal')+' (VAT 18%) · '+money(total),
 [route,zone,location.trim()].filter(Boolean).join(' · '),
 (sw?'Nauli · ':'Delivery · ')+(fee===null?(sw?'Naomba bei':'Please quote'):money(fee)),
 fee===null?'':(sw?'Jumla na nauli · ':'Total with delivery · ')+money(total+fee),
 payment&&(sw?'Ningependa kulipa kwa ':'Preferred payment via ')+payment,
 name.trim()&&(sw?'Jina · ':'Name · ')+name.trim(),phone.trim()&&(sw?'Simu · ':'Phone · ')+phone.trim(),
 sw?'Tafadhali thibitisha bei, upatikanaji, nauli na njia rasmi ya malipo.':'Please confirm prices, stock, delivery and official payment details.'].filter(Boolean).join('\n')
}
export const goals=[
 ['energy','Nishati na lishe','Energy & nutrition'],['skin','Ngozi na urembo','Skin & beauty'],['motion','Mifupa na misuli','Bones & muscles'],['weight','Michezo na uzito','Fitness & weight'],['care','Usafi wa kila siku','Daily hygiene']
]
export function filterCatalog({category='all',goal='all',query='',sort='default',price='any',saved=null,member=false}={}){
 const q=query.toLowerCase().trim().replace(/^#/,'')
 const list=products.filter(p=>{
  const cost=unit(p,member),c=categories.find(c=>c.id===p.category)
  const words=[p.name,p.variant,p.brand,p.desc,p.descSw,c.en,c.sw,sizeOf(p,'sw')].join(' ').toLowerCase()
  return (!q||(/^\d+$/.test(q)?Number(p.sku)===Number(q):words.includes(q)))&&(category==='all'||p.category===category)&&(goal==='all'||p.goal===goal)&&(!saved||saved.includes(p.id))&&
   (price==='any'||(price==='under'&&cost<50000)||(price==='middle'&&cost>=50000&&cost<=90000)||(price==='over'&&cost>90000))
 })
 if(sort==='low')list.sort((a,b)=>a.price-b.price)
 if(sort==='high')list.sort((a,b)=>b.price-a.price)
 if(sort==='name')list.sort((a,b)=>a.name.localeCompare(b.name))
 return list
}
export function suggest(goal,limit,mode,member=false){
 return filterCatalog({goal,sort:'low'}).filter(p=>unit(p,member)<=limit&&
  (mode==='any'||(mode==='topical'?['skin','heat','teeth','soap','deo','lips','wash'].includes(p.format):
  mode==='drink'?['drink','mix'].includes(p.format):['pill','bee','kit'].includes(p.format)))).slice(0,2)
}
