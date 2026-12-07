import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { usePromotionsQuery } from './api'
import type { Promotion } from './types'
const KEY='enf.promotion'
function initial(){try{return localStorage.getItem(KEY)||''}catch{return ''}}
type Context={promotions:Promotion[]; selected:Promotion|undefined; select:(id:string)=>void; isLoading:boolean; isError:boolean; retry:()=>void}
const PromotionContext=createContext<Context|null>(null)
export function PromotionProvider({children}:{children:ReactNode}){
  const q=usePromotionsQuery()
  const [id,setId]=useState(initial)
  const promotions=q.data??[]
  const selected=promotions.find(p=>p.id===id)
  useEffect(()=>{
    if(!q.data||q.isError)return
    if(id&&!q.data.some(p=>p.id===id)){setId('');return}
    if(!id&&q.data.filter(p=>p.is_active).length===1)setId(q.data.find(p=>p.is_active)!.id)
  },[q.data,q.isError,id])
  useEffect(()=>{try{if(id)localStorage.setItem(KEY,id);else localStorage.removeItem(KEY)}catch{}},[id])
  return <PromotionContext.Provider value={{promotions,selected,select:setId,isLoading:q.isLoading,isError:q.isError,retry:()=>void q.refetch()}}>{children}</PromotionContext.Provider>
}
export function usePromotion(){const value=useContext(PromotionContext);if(!value)throw new Error('PromotionProvider manquant');return value}
