import {createContext,useContext,useEffect,useState,type ReactNode} from 'react'
import {usePromotionsQuery} from './api'
import type {Promotion} from './types'
// A new key requires explicit confirmation even for users of the old automatic selection.
const KEY='enf.promotion.confirmed'
function initial(){try{return localStorage.getItem(KEY)||''}catch{return ''}}
type Context={promotions:Promotion[];selected:Promotion|undefined;select:(id:string)=>void;isLoading:boolean;isError:boolean;retry:()=>void}
const PromotionContext=createContext<Context|null>(null)
export function PromotionProvider({children}:{children:ReactNode}){
 const q=usePromotionsQuery(undefined,{refetchOnMountOrArgChange:true,refetchOnFocus:true})
 const [id,setId]=useState(initial)
 const promotions=q.data??[]
 const selected=promotions.find(p=>p.id===id)
 useEffect(()=>{if(q.data&&!q.isError&&id&&!q.data.some(p=>p.id===id)){setId('');try{localStorage.removeItem(KEY);localStorage.removeItem('enf.promotion')}catch{}}},[q.data,q.isError,id])
 const select=(value:string)=>{if(!promotions.some(p=>p.id===value))return;setId(value);try{localStorage.setItem(KEY,value);localStorage.setItem('enf.promotion',value)}catch{}}
 return <PromotionContext.Provider value={{promotions,selected,select,isLoading:q.isLoading,isError:q.isError,retry:()=>void q.refetch()}}>{children}</PromotionContext.Provider>
}
export function usePromotion(){const value=useContext(PromotionContext);if(!value)throw new Error('PromotionProvider manquant');return value}
