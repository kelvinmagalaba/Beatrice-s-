import assert from 'node:assert/strict'
import test from 'node:test'
import {cartTotal,cartCount,products,orderMessage} from './catalog.js'
import {addSelection,pairings,reviewMessage,publishedReviews} from './shopping.js'

test('a chosen pair updates the bag together and preserves other items',()=>{
 for(const {packs} of pairings){
  assert.equal(packs.length,2)
  const ids=packs.map(p=>p.id)
  const original={toothgel:1,[ids[0]]:1}
  const next=addSelection(original,ids)
  assert.equal(cartCount(next),4)
  assert.equal(cartCount(original),2)
  assert.equal(cartTotal(next)-cartTotal(original),packs[0].price+packs[1].price)
  const msg=orderMessage(next,{},'sw')
  assert.ok(packs.every(p=>msg.includes(p.name)))
 }
})

test('only selected packs are added and a pair cannot exceed the quantity limit',()=>{
 const id='propolis'
 assert.deepEqual(addSelection({},[id,id]),{propolis:1})
 assert.deepEqual(addSelection({},[]),{})
 const limit={propolis:99}
 assert.equal(addSelection(limit,[id,'ever-shield']),limit)
 assert.deepEqual(addSelection({},['ever-shield','not-a-product']),{})
})

test('feedback remains private unless consent is explicit, even after editing the name',()=>{
 for(const lang of ['sw','en']){
  const draft={product:products[0],comment:'  Test message  ',credit:'Private test name',permission:false}
  const privateMsg=reviewMessage(draft,lang)
  assert.ok(!privateMsg.includes(draft.credit))
  assert.ok(privateMsg.includes(draft.product.name))
  assert.match(privateMsg,/faragha|private/)
  assert.ok(reviewMessage({...draft,permission:true},lang).includes(draft.credit))
  assert.match(reviewMessage({...draft,permission:true,credit:' '},lang),/Anonymous|Mteja/)
 }
})

test('no unverified quotes are displayed',()=>assert.deepEqual(publishedReviews,[]))
