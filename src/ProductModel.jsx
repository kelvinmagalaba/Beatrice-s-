import React,{useState,useCallback} from 'react'
import Canvas from './ShowroomCanvas.jsx'
import {Turn} from './Showcase.jsx'

export default function ProductModel({productId='ever-shield',progressRef}){
 const [ready,setReady]=useState(false),[gpu,setGpu]=useState(true)
 const loaded=useCallback(()=>setReady(true),[])
 const failed=useCallback(()=>{setReady(false);setGpu(false)},[])
 return <div className={'pdp-3d-view '+(ready?'live-ready':'')}>
  {gpu?<>{!ready&&<img className="detail-render" src={'/assets/turns/'+productId+'-cover.webp'} alt="3D product preview"/>}
  <Canvas singleId={productId} progressRef={progressRef} onReady={loaded} onFail={failed}/></>:<Turn product={{id:productId,name:productId}} interactive/>}
 </div>
}
