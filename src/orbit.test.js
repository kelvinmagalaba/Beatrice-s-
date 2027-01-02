import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {camera,wrap,exposure} from './orbit.js'

test('the focused item stays centred and in front when cycling in either direction',()=>{
 for(let dial=-5;dial<=5;dial++){
  const views=[0,1,2].map(i=>camera(i,dial,0,0,0))
  const front=views[wrap(dial)]
  assert.ok(Math.abs(front.x-50)<.001)
  for(const side of views.filter(p=>p!==front)){
   assert.ok(side.z<front.z && side.height<front.height)
   assert.ok(Math.abs(side.x-front.x)>27)
  }
 }
})
test('scrubbing and dragging stay within each 25-frame tile set',()=>{
 for(let step=-10;step<=10;step++){
  for(let tick=0;tick<=20;tick++){
   for(let i=0;i<3;i++){
    const p=camera(i,step*.3,tick/20,step/10,1-tick/20)
    const [low,high,blend]=exposure(p.frame)
    assert.ok(0<=low && low<=high && high<=24)
    assert.ok(blend>=0 && blend<1)
    assert.ok(p.x>0 && p.x<100 && p.height>0)
   }
  }
 }
 assert.deepEqual(exposure(1),[24,24,0])
 assert.deepEqual(exposure(-1),[0,1,0])
})
test('scrolling changes both physical camera frame and apparent depth',()=>{
 const top=camera(1,1,0,0,0), end=camera(1,1,1,0,0)
 assert.ok(end.height>top.height && end.frame-top.frame>.4 && end.tilt!==top.tilt)
})
test('rebuilt GLBs contain separate caps and textured, UV-mapped shells',()=>{
 for(const id of ['aloe-gel','propolis','ever-shield']){
  const buf=readFileSync(new URL('../public/assets/3d/'+id+'.glb',import.meta.url))
  const doc=JSON.parse(buf.toString('utf8',20,20+buf.readUInt32LE(12)))
  assert.ok(doc.meshes.length>=3)
  assert.ok(doc.materials.some(m=>m.pbrMetallicRoughness?.baseColorTexture))
  assert.ok(doc.meshes.every(m=>m.primitives.every(p=>p.attributes.TEXCOORD_0!==undefined)))
 }
})
