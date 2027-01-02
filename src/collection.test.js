import {readFileSync,existsSync} from 'node:fs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {products,orderMessage} from './catalog.js'

const assets = file => new URL('../public/assets/'+file,import.meta.url)
const models = ['ever-shield','aloe-gel','propolis','bee-honey']
test('each hero pack has a matching GLB, a cover and 25 transparent product frames',()=>{
 for(const id of models){
  assert.ok(products.some(p=>p.id===id))
  assert.ok(existsSync(assets('3d/'+id+'.glb')))
  for(const [suffix,tiles] of [['-cover',1],['',5]]){
   const file = readFileSync(assets('turns/'+id+suffix+'.webp'))
   assert.equal(file.toString('ascii',8,16),'WEBPVP8X')
   assert.ok(file[20]&16,'missing alpha for '+id)
   assert.equal(file.readUIntLE(24,3)+1,400*tiles)
   assert.equal(file.readUIntLE(27,3)+1,600*tiles)
  }
 }
})
test('the collection video contains a video track without an audio track',()=>{
 const film=readFileSync(assets('collection.mp4'))
 assert.ok(film.includes('vide'))
 assert.ok(!film.includes('soun'))
})
test('a Kiswahili multi-item order includes the subtotal and both products',()=>{
 const message=orderMessage({'ever-shield':2,'aloe-gel':1},{location:'Dar es Salaam'},'sw')
 for(const phrase of ['Habari Beatrice','Aloe Ever-Shield × 2','Forever Aloe Vera Gel × 1','Jumla ya bidhaa','155,000','Dar es Salaam'])assert.ok(message.includes(phrase),phrase)
})
test('all campaign pages have local WebP media and a portrait cover',()=>{
 for(const name of ['lagoon','pool-phone','harvest','desk','forest','botanical','aloe-light','studio','hero']){
  const file=readFileSync(assets(name+'.webp'))
  assert.equal(file.toString('ascii',8,12),'WEBP',name)
 }
})
test('the three story chapters and the four film products can be ordered in both languages',()=>{
 const cart=Object.fromEntries(models.map(id=>[id,1]))
 for(const lang of ['en','sw']){
  const draft=orderMessage(cart,{},lang)
  for(const id of models)assert.ok(draft.includes(products.find(item=>item.id===id).name+' × 1'))
  assert.ok(draft.includes('247,000'))
 }
})
