import {useEffect,useState} from 'react'
import {Download,RefreshCw,WifiOff} from 'lucide-react'
import {Button} from '@/components/ui/button'
type InstallEvent=Event&{prompt:()=>Promise<void>;userChoice:Promise<{outcome:string}>}
export function PwaControls(){
 const [online,setOnline]=useState(navigator.onLine),[stale,setStale]=useState<number|null>(null),[prompt,setPrompt]=useState<InstallEvent|null>(null),[waiting,setWaiting]=useState<ServiceWorker|null>(null),[installed,setInstalled]=useState(window.matchMedia('(display-mode: standalone)').matches),[help,setHelp]=useState(false)
 useEffect(()=>{
  const on=()=>setOnline(true),off=()=>setOnline(false)
  const install=(event:Event)=>{event.preventDefault();setPrompt(event as InstallEvent)}
  const done=()=>{setInstalled(true);setPrompt(null)}
  const message=(e:MessageEvent)=>{if(e.data?.type==='ENF_STALE'&&typeof e.data.at==='number')setStale(old=>old===null?e.data.at:Math.min(old,e.data.at))}
  window.addEventListener('online',on);window.addEventListener('offline',off);window.addEventListener('beforeinstallprompt',install);window.addEventListener('appinstalled',done)
  let active=true,registration:ServiceWorkerRegistration|undefined,updating=false
  const controller=()=>{if(updating)location.reload()}
  const updateFound=()=>{const worker=registration?.installing;worker?.addEventListener('statechange',()=>{if(active&&worker.state==='installed'&&navigator.serviceWorker.controller)setWaiting(worker)})}
  const activate=()=>{updating=true;waiting?.postMessage({type:'ENF_ACTIVATE'})}
  // Keep activation tied to explicit user interaction via a local event.
  window.addEventListener('enf-activate-update',activate)
  if(import.meta.env.PROD&&'serviceWorker' in navigator){
   navigator.serviceWorker.addEventListener('message',message);navigator.serviceWorker.addEventListener('controllerchange',controller)
   void navigator.serviceWorker.register('/sw.js',{updateViaCache:'none'}).then(r=>{if(!active)return;registration=r;if(r.waiting)setWaiting(r.waiting);r.addEventListener('updatefound',updateFound);void r.update().catch(()=>{})}).catch(()=>{})
  }
  return()=>{active=false;window.removeEventListener('online',on);window.removeEventListener('offline',off);window.removeEventListener('beforeinstallprompt',install);window.removeEventListener('appinstalled',done);window.removeEventListener('enf-activate-update',activate);registration?.removeEventListener('updatefound',updateFound);if('serviceWorker'in navigator){navigator.serviceWorker.removeEventListener('message',message);navigator.serviceWorker.removeEventListener('controllerchange',controller)}}
 },[waiting])
 const install=async()=>{if(!prompt){setHelp(v=>!v);return}try{await prompt.prompt();await prompt.userChoice}catch{setHelp(true)}finally{setPrompt(null)}}
 return <div className="space-y-2">
 {(!online||stale!==null)&&<div role="status" className="flex flex-wrap items-center gap-2 rounded-md border border-border bg-card p-3 text-sm"><WifiOff size={18} className="text-warning"/><span className="flex-1">{!online?'Hors connexion. ':''}Les données consultées peuvent être anciennes. {stale!==null?'Copie du '+new Intl.DateTimeFormat('fr-FR',{dateStyle:'short',timeStyle:'short',timeZone:'Africa/Kinshasa'}).format(stale)+'. ':''}Vérifiez les horaires et échéances après reconnexion.</span><Button variant="outline" disabled={!online} onClick={()=>location.reload()}><RefreshCw size={16}/> Actualiser</Button></div>}
 {waiting&&<div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border bg-card p-3 text-sm">Nouvelle version disponible.<Button onClick={()=>window.dispatchEvent(new Event('enf-activate-update'))}>Mettre à jour</Button></div>}
 {!installed&&<div><Button type="button" variant="outline" onClick={()=>void install()}><Download size={16}/> Installer l’application</Button>{help&&<p className="mt-2 text-sm text-muted-foreground">Sur Android, utilisez le menu du navigateur puis Installer ou Ajouter à l’écran d’accueil. Sur iPhone, dans Safari, utilisez Partager puis Sur l’écran d’accueil. L’installation nécessite une connexion sécurisée HTTPS.</p>}</div>}
 </div>
}
