export const categories=[
  {id:"all",en:"All products",sw:"Bidhaa zote"},
  {id:"personal",en:"Personal care",sw:"Utunzaji binafsi"},
  {id:"skincare",en:"Skincare",sw:"Utunzaji wa ngozi"},
  {id:"wellness",en:"Wellness",sw:"Ustawi"},
  {id:"nutrition",en:"Nutrition",sw:"Lishe"}
];
const product=(id,category,name,variant,price,photo,sku,desc,descSw,featured=false)=>({id,category,name,variant,price,photo,sku,brand:"Forever Living",desc,descSw,featured,image:'/assets/products/'+id+'.png'})
export const products=[
  product("ever-shield","personal","Aloe Ever-Shield","Deodorant stick · 92.1 g",35000,0,"067","An aloe-based deodorant stick for your everyday personal care routine. Refer to the original product label for directions and ingredients.","Deodorant yenye aloe kwa utunzaji wa kila siku. Soma lebo halisi kwa maelekezo na viambato.",true),
  product("aloe-gel","wellness","Forever Aloe Vera Gel","Aloe beverage · 1 L",85000,1,"015","An aloe vera beverage from Forever Living. Check the packaging and serving directions before purchasing.","Kinywaji cha aloe vera kutoka Forever Living. Angalia kifurushi na maelekezo kabla ya kununua.",true),
  product("propolis","skincare","Aloe Propolis Creme","Skin care cream · 113 g",65000,2,"051","A cream for everyday skin care, with aloe and bee propolis. Check the product label for ingredients, directions and precautions.","Krimu ya aloe na propolis kwa utunzaji wa ngozi kila siku. Soma lebo kwa viambato, maelekezo na tahadhari.",true),
  product("toothgel","personal","Forever Bright Toothgel","Toothgel · 130 g",32000,3,"028","A mint-flavoured toothgel with aloe vera and bee propolis, for your oral care routine.","Jeli ya meno yenye ladha ya mint, aloe vera na propolis kwa utunzaji wa kinywa.",true),
  product("aloe-lips","personal","Forever Aloe Lips","Lip balm · 4.25 g",18000,4,"022","A portable lip balm with aloe vera and jojoba oil, for everyday lip care.","Lip balm yenye aloe vera na mafuta ya jojoba kwa utunzaji wa midomo kila siku."),
  product("moisturizing-lotion","skincare","Aloe Moisturizing Lotion","Body lotion · 118 ml",58000,5,"063","A moisturizing lotion for skin care with aloe, collagen and elastin. See the original packaging for directions.","Losheni ya ngozi yenye aloe, collagen na elastin. Angalia maelekezo kwenye kifurushi."),
  product("bee-honey","nutrition","Forever Bee Honey","Honey · 500 g",62000,6,"207","A bottle of honey for everyday food and beverages. Check the label for ingredients and usage.","Asali kwa matumizi ya kila siku kwenye chakula na vinywaji. Angalia lebo kwa maelekezo."),
  product("arctic-sea","nutrition","Forever Arctic Sea","Dietary supplement · 120 softgels",125000,7,"376","An omega-3 dietary supplement. Check the label and consult a qualified health professional if you are unsure whether it is appropriate for you.","Kirutubisho cha omega-3. Soma lebo na zungumza na mtaalamu wa afya ikiwa huna uhakika kama kinakufaa.")
];
export const money=n=>"TZS "+n.toLocaleString("en-TZ");
export function cartTotal(cart){return products.reduce((sum,p)=>sum+p.price*(cart[p.id]||0),0)}
export function cartCount(cart){return products.reduce((s,p)=>s+(cart[p.id]||0),0)}
export function updateCart(cart,id,delta){if(!products.some(p=>p.id===id))return cart;const next={...cart};const q=Math.min(99,Math.max(0,(next[id]||0)+delta));if(q)next[id]=q;else delete next[id];return next}
export function orderMessage(cart,{name="",location="",phone=""},lang="en"){
 const isSw=lang==="sw"; const lines=products.filter(p=>cart[p.id]>0).map(p=>p.name+" × "+cart[p.id]+" — "+money(p.price*cart[p.id])+" ("+money(p.price)+(isSw?" kila moja)":" each)"));
 return [isSw?"Habari Beatrice, ningependa kuagiza:":"Hello Beatrice, I'd like to order:", "",...lines,"", (isSw?"Jumla ya bidhaa: ":"Products subtotal: ")+money(cartTotal(cart)),(isSw?"Jina: ":"Name: ")+(name.trim()||"—"),(isSw?"Eneo la delivery: ":"Delivery area: ")+(location.trim()||"—"),(isSw?"Simu: ":"Phone: ")+(phone.trim()||"—"),"",isSw?"Tafadhali thibitisha bei, upatikanaji na gharama za delivery.":"Please confirm prices, availability and delivery charges.",isSw?"Oda ya mfano kutoka demo ya website.":"Sample order from the website demo."].join("\n")
}
export function filterCatalog({category="all",query="",sort="default",price="any",saved=null}={}){
 const q=query.toLowerCase().trim()
 const list=products.filter(p=>(category==="all"||p.category===category)&&(!saved||saved.includes(p.id))&&(price==="any"||(price==="under"&&p.price<50000)||(price==="middle"&&p.price>=50000&&p.price<=90000)||(price==="over"&&p.price>90000))&&[p.name,p.variant,p.brand,p.sku,p.desc,p.descSw,categories.find(c=>c.id===p.category)?.en,categories.find(c=>c.id===p.category)?.sw].join(" ").toLowerCase().includes(q))
 if(sort==="low")list.sort((a,b)=>a.price-b.price);if(sort==="high")list.sort((a,b)=>b.price-a.price);if(sort==="name")list.sort((a,b)=>a.name.localeCompare(b.name));return list
}
