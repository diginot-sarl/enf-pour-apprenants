import {useId,useLayoutEffect,useRef,useState,type ReactNode} from 'react'
import {X} from '@/components/shared/icons'
import {SelectPortalContext} from '@/components/ui/select'

export function AdminDrawer({title,description,busy=false,onClose,children}:{title:string;description:string;busy?:boolean;onClose:()=>void;children:ReactNode}){
 const titleId=useId(),descriptionId=useId()
 const ref=useRef<HTMLDialogElement>(null),[portal,setPortal]=useState<HTMLDialogElement|null>(null)
 useLayoutEffect(()=>{
  const dialog=ref.current
  if(!dialog)return
  const previous=document.body.style.overflow
  const trigger=document.activeElement instanceof HTMLElement?document.activeElement:null
  dialog.showModal()
  setPortal(dialog)
  document.body.style.overflow='hidden'
  return ()=>{if(dialog.open)dialog.close();document.body.style.overflow=previous;if(trigger?.isConnected)trigger.focus({preventScroll:true})}
 },[])
 return <dialog ref={ref} data-testid="admin-form-drawer" aria-labelledby={titleId} aria-describedby={descriptionId} onCancel={e=>{e.preventDefault();if(!busy)onClose()}} className="fixed inset-y-0 left-auto right-0 m-0 h-dvh max-h-none w-full max-w-none overflow-visible border-0 bg-card p-0 text-foreground shadow-2xl backdrop:bg-slate-950/45 sm:w-[min(640px,100vw)]">
  <SelectPortalContext.Provider value={portal}>
   <div className="flex h-full min-h-0 flex-col">
    <header className="flex shrink-0 items-start justify-between gap-3 border-b border-border px-5 py-4 sm:px-6 sm:py-5">
     <div className="min-w-0 space-y-1"><h2 id={titleId} className="break-words text-xl font-bold tracking-tight">{title}</h2><p id={descriptionId} className="text-sm text-muted-foreground">{description}</p></div>
     <button type="button" autoFocus aria-label="Fermer le formulaire" disabled={busy} onClick={onClose} className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md hover:bg-muted disabled:opacity-50"><X size={22}/></button>
    </header>
    {children}
   </div>
  </SelectPortalContext.Provider>
 </dialog>
}
