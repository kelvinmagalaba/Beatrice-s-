import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {categories,products,cartCount,cartTotal,updateCart,orderMessage,filterCatalog,goals,unit,suggest,chat,deliveryFee,sizeOf} from './catalog.js'
test('41 distinct items, codes, images and eight category counts',()=>{
 assert.deepEqual(categories.map(c=>c.count),[41,4,16,5,4,3,3,4,2])
 for(const field of ['id','sku','image'])assert.equal(new Set(products.map(p=>p[field])).size,41)
 for(const p of products){
  assert.equal(readFileSync('public'+p.image).toString('ascii',8,12),'WEBP')
  assert.ok(p.descSw&&p.desc&&sizeOf(p,'sw')&&sizeOf(p,'en'))
  assert.equal(filterCatalog({query:'#'+p.sku})[0].id,p.id)
 }
 assert.equal(products.filter(p=>p.featured).length,4)
})
test('bounded cart preserves valid IDs and removes zero lines',()=>{
 let cart=updateCart({},'aloe-lips',2)
 cart=updateCart(cart,'toothgel',1)
 assert.equal(cartTotal(cart),53503)
 assert.equal(cartCount(cart),3)
 assert.deepEqual(updateCart(cart,'unknown',4),cart)
 assert.equal(updateCart(cart,'aloe-lips',120)['aloe-lips'],99)
 assert.deepEqual(updateCart(cart,'aloe-lips',-2),{toothgel:1})
})
test('retail packs apply in threes, members see rounded singles',()=>{
 assert.equal(cartTotal({'aloe-gel':2}),177426)
 assert.equal(cartTotal({'aloe-gel':3}),261949)
 assert.equal(cartTotal({'aloe-gel':7}),612611)
 assert.equal(cartTotal({'aloe-gel':3},true),84277*3)
 assert.equal(cartTotal({'aloe-lips':1},true),11467)
})
test('direct order has SKU, shipping, payment preference, customer details and total',()=>{
 const msg=orderMessage({'aloe-lips':1},{name:'Sample Buyer',zone:'Arusha',method:'regions',payment:'M-Pesa'})
 for(const part of ['Habari Beatrice','#022','Arusha','M-Pesa','Sample Buyer','20,070','8,000'])assert.ok(msg.includes(part))
 const url=new URL(chat(msg))
 assert.equal(url.pathname,'/255650469749')
 assert.equal(url.searchParams.get('text'),msg)
 const en=orderMessage({toothgel:1},{method:'dar',zone:'Temeke'},'en')
 assert.match(en,/Please quote/)
 assert.ok(!en.includes('Total with delivery'))
 assert.equal(deliveryFee('pickup'),0)
})
test('bilingual name, code and goal filters match displayed rates',()=>{
 assert.equal(filterCatalog({query:'dawa ya meno'}).length,1)
 assert.equal(filterCatalog({query:'28'})[0].id,'toothgel')
 assert.ok(filterCatalog({price:'under',member:true}).every(p=>unit(p,true)<50000))
 assert.equal(filterCatalog({sort:'low'})[0].id,'aloe-lips')
 for(const c of categories)assert.equal(filterCatalog({category:c.id}).length,c.count)
 assert.deepEqual(filterCatalog({saved:['propolis']}).map(p=>p.id),['propolis'])
 assert.equal(filterCatalog({query:'unknown product'}).length,0)
})
test('finder returns up to two choices respecting format and budget',()=>{
 for(const [id] of goals){
  const list=suggest(id,Infinity,'any')
  assert.ok(list.length>0&&list.length<=2&&list.every(p=>p.goal===id))
 }
 assert.deepEqual(suggest('care',13000,'topical').map(p=>p.id),['aloe-lips'])
 assert.deepEqual(suggest('skin',30000,'drink'),[])
})
