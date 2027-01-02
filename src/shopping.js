import {products,updateCart} from './catalog.js'

export const pairings = [
  {id:'care',en:'Daily care',sw:'Matunzo',packs:['propolis','ever-shield']},
  {id:'pantry',en:'At the table',sw:'Mezani',packs:['aloe-gel','aloe-berry-nectar']}
].map(pair=>({...pair,packs:pair.packs.map(id=>products.find(p=>p.id===id))}))

// Add each selected pack once, or keep the original bag when a pack is already at the limit.
export function addSelection(cart,ids){
  const items=[...new Set(ids)]
  if(items.some(id=>cart[id]>=99||!products.some(p=>p.id===id)))return cart
  return items.reduce((bag,id)=>updateCart(bag,id,1),cart)
}

export function reviewMessage({product,comment,credit,permission},lang){
  const sw=lang==='sw'
  return [
    sw?'Habari Beatrice, haya ni maoni yangu.':'Hi Beatrice, here’s my feedback.',
    product?.name,
    comment.trim(),
    permission
      ? (sw?'Ninakubali maoni haya yawekwe kwenye website kwa jina ':'I agree to this feedback being published on the website as ')+(credit.trim()||(sw?'Mteja':'Anonymous'))+'.'
      : (sw?'Maoni haya ni ya faragha. Tafadhali usiyachapishe.':'Please keep my feedback private.')
  ].filter(Boolean).join('\n\n')
}

// Add only verified, permission-cleared bilingual feedback.
export const publishedReviews=[]
