import {useEffect,useRef,useState,type ReactNode} from 'react'
import {LoadingState} from './states'
// Defer below-fold public queries until the section is near the viewport.
export function DeferredSection({children}:{children:ReactNode}){
 const ref=useRef<HTMLDivElement>(null),[visible,setVisible]=useState(false)
 useEffect(()=>{
  const el=ref.current
  if(!el||typeof IntersectionObserver==='undefined'){setVisible(true);return}
  const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){setVisible(true);observer.disconnect()}},{rootMargin:'250px 0px'})
  observer.observe(el);return()=>observer.disconnect()
 },[])
 return <div ref={ref}>{visible?children:<LoadingState/>}</div>
}
