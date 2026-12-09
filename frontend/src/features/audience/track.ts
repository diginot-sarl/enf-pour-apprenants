import {CONSENT_EVENT} from './googleAnalytics'
import {pb} from '@/lib/pocketbase'
const OPT='enf.audience.optout',SESSION='enf.audience.session'
let last=''
export function optedOut(){try{return localStorage.getItem(OPT)==='1'}catch{return true}}
export function setOptOut(value:boolean){try{if(value){localStorage.setItem(OPT,'1');sessionStorage.removeItem(SESSION)}else localStorage.removeItem(OPT);window.dispatchEvent(new Event(CONSENT_EVENT))}catch{}}
function section(path:string){
 if(path==='/')return 'accueil'
 if(path==='/bienvenue'||path==='/promotions')return 'bienvenue'
 if(/^\/supports\/[a-zA-Z0-9]+\/lire$/.test(path))return 'lecture-pdf'
 if(/^\/(cours|supports|travaux-pratiques|communiques)(\/[a-zA-Z0-9]+)?$/.test(path))return path.split('/')[1]
 if(['/horaires','/recherche','/contribuer','/a-propos'].includes(path))return path.slice(1)
 return ''
}
export function trackPage(path:string,waiting:boolean,welcome:boolean){
 if(path==='/confidentialite'){last='';return}
 if(waiting)return
 const page=section(welcome&&!path.startsWith('/admin')?'/bienvenue':path)
 const key=page==='bienvenue'?'bienvenue':path
 if(!page){last='';return}
 if(key===last)return
 last=key
 try{
  if(optedOut()||navigator.doNotTrack==='1'||(navigator as Navigator&{globalPrivacyControl?:boolean}).globalPrivacyControl===true)return
  const now=Date.now(),previous=JSON.parse(sessionStorage.getItem(SESSION)||'null') as {id:string;at:number}|null
  const id=previous&&/^[a-f0-9]{32}$/.test(previous.id)&&now-previous.at>=0&&now-previous.at<1800000?previous.id:Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('')
  sessionStorage.setItem(SESSION,JSON.stringify({id,at:now}))
  void pb.send('/api/enf/audience/view',{method:'POST',body:{session:id,section:page},requestKey:null}).catch(()=>{})
 }catch{/* Privacy settings or unavailable storage must never block consultation. */}
}
