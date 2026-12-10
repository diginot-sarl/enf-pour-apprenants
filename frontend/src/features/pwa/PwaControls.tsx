import {useEffect,useState,useRef,useSyncExternalStore} from 'react'
import {subscribeInstall,canInstall,requestInstall} from './install'
import {Download,RefreshCw,WifiOff} from '@/components/shared/icons'
import {Button} from '@/components/ui/button'
export function PwaControls(){
 const [online,setOnline]=useState(navigator.onLine),[stale,setStale]=useState<number|null>(null),[waiting,setWaiting]=useState<ServiceWorker|null>(null)
 const updating=useRef(false)
 const installable=useSyncExternalStore(subscribeInstall,canInstall,()=>false)
 useEffect(()=>{
  const on=()=>setOnline(true),off=()=>setOnline(false)
  const message=(e:MessageEvent)=>{if(e.data?.type==='ENF_STALE'&&typeof e.data.at==='number')setStale(old=>old===null?e.data.at:Math.min(old,e.data.at))}
  window.addEventListener('online',on);window.addEventListener('offline',off)
  let active=true,registration:ServiceWorkerRegistration|undefined
  const controller=()=>{if(updating.current)location.reload()}
  const updateFound=()=>{const worker=registration?.installing;worker?.addEventListener('statechange',()=>{if(active&&worker.state==='installed'&&navigator.serviceWorker.controller)setWaiting(worker)})}
  if(import.meta.env.PROD&&'serviceWorker' in navigator){
   navigator.serviceWorker.addEventListener('message',message);navigator.serviceWorker.addEventListener('controllerchange',controller)
   void navigator.serviceWorker.register('/sw.js',{updateViaCache:'none'}).then(r=>{if(!active)return;registration=r;if(r.waiting)setWaiting(r.waiting);r.addEventListener('updatefound',updateFound);void r.update().catch(()=>{})}).catch(()=>{})
  }
  return()=>{active=false;window.removeEventListener('online',on);window.removeEventListener('offline',off);registration?.removeEventListener('updatefound',updateFound);if('serviceWorker'in navigator){navigator.serviceWorker.removeEventListener('message',message);navigator.serviceWorker.removeEventListener('controllerchange',controller)}}
 },[])
 if(online&&stale===null&&!waiting&&!installable)return null
 return <div className="mt-3 space-y-2">
 {installable&&<div className="flex items-center justify-between gap-2 rounded-md border border-border bg-card p-3 text-sm"><span>Accéder rapidement à votre espace</span><Button variant="outline" onClick={()=>void requestInstall()}><Download size={16}/> Installer l’application</Button></div>}
 {(!online||stale!==null)&&<div role="status" className="flex flex-wrap items-center gap-2 rounded-md border border-border bg-card p-3 text-sm"><WifiOff size={18} className="text-warning"/><span className="flex-1">{!online?'Hors connexion. ':''}Les données consultées peuvent être anciennes. {stale!==null?'Copie du '+new Intl.DateTimeFormat('fr-FR',{dateStyle:'short',timeStyle:'short',timeZone:'Africa/Kinshasa'}).format(stale)+'. ':''}Vérifiez les horaires et échéances après reconnexion.</span><Button variant="outline" disabled={!online} onClick={()=>location.reload()}><RefreshCw size={16}/> Actualiser</Button></div>}
 {waiting&&<div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-dashed border-sky-400 bg-sky-50 px-3 py-3 text-sm"><span className="flex items-center gap-2 font-medium text-sky-900"><RefreshCw size={18}/> Nouvelle version disponible.</span><Button onClick={()=>{updating.current=true;waiting.postMessage({type:'ENF_ACTIVATE'})}}>Mettre à jour</Button></div>}
 </div>
}
