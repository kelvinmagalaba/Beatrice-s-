import React,{useRef,useState,useCallback} from 'react'
import Canvas from './ShowroomCanvas.jsx'
export default function ProductModel({productId='ever-shield',progressRef}){
 const [ready,setReady]=useState(false),[gpu,setGpu]=useState(true),[turned,setTurned]=useState(false),start=useRef(0)
 const loaded=useCallback(()=>setReady(true),[]),failed=useCallback(()=>{setReady(false);setGpu(false)},[])
 return <div className={'pdp-3d-view '+(ready?'live-ready':'')}>
  <img draggable="false" className="detail-render" src={'/assets/3d/'+productId+(turned?'-turn.png':'-front.png')} alt="Illustrative product render" onPointerDown={e=>{start.current=e.clientX;e.currentTarget.setPointerCapture?.(e.pointerId)}} onPointerUp={e=>setTurned(v=>!v)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' ')setTurned(v=>!v)}} tabIndex={ready?-1:0}/>
  {gpu&&<Canvas singleId={productId} progressRef={progressRef} onReady={loaded} onFail={failed}/>}
 </div>
}
