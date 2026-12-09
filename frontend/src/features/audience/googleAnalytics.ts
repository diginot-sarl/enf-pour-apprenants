// Google tag for the Firebase-linked GA4 web stream. No other Firebase service is used.
export const MEASUREMENT_ID='G-JEYMXPZLQH'
const ORIGIN='https://enf-apprenants.com',CHOICE='enf.analytics.google.consent',OPT='enf.audience.optout'
export const CONSENT_EVENT='enf:analytics-consent'
type GoogleWindow=Window & {dataLayer?:unknown[];gtag?:(...args:unknown[])=>void;[key:string]:unknown}
const w=()=>window as unknown as GoogleWindow
export function googleChoice(): 'yes'|'no'|null {try{const v=localStorage.getItem(CHOICE);return v==='yes'||v==='no'?v:null}catch{return 'no'}}
export function googleAvailable(){
 try{return window.location.protocol==='https:'&&['enf-apprenants.com','www.enf-apprenants.com'].includes(window.location.hostname)&&localStorage.getItem(OPT)!=='1'&&navigator.doNotTrack!=='1'&&(navigator as Navigator&{globalPrivacyControl?:boolean}).globalPrivacyControl!==true}catch{return false}
}
export function canTrackGoogle(){return googleAvailable()&&googleChoice()==='yes'}
let started=false,active=false,last='',previous='',currentLocation=''
const disableKey='ga-disable-'+MEASUREMENT_ID
const privacy={ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'}
function halt(){
 w()[disableKey]=true;active=false;last='';previous='';currentLocation=''
}
export function setGoogleChoice(value:'yes'|'no'){
 try{localStorage.setItem(CHOICE,value)}catch{return}
 if(value==='no'){
  halt()
  w().gtag?.('consent','update',{...privacy,analytics_storage:'denied'})
  for(const entry of document.cookie.split(';')){
   const name=entry.split('=')[0].trim()
   if(name==='_ga'||name.startsWith('_ga_')){
    document.cookie=name+'=; Max-Age=0; Path=/; SameSite=Lax; Secure'
    document.cookie=name+'=; Max-Age=0; Path=/; Domain=enf-apprenants.com; SameSite=Lax; Secure'
   }
  }
 }
 window.dispatchEvent(new Event(CONSENT_EVENT))
}
export function normalizedPage(path:string,welcome=false){
 if(path==='/confidentialite'||path==='/admin'||path.startsWith('/admin/'))return ''
 if(welcome||path==='/bienvenue'||path==='/promotions')return '/bienvenue'
 if(path==='/')return '/'
 if(/^\/supports\/[a-zA-Z0-9]+\/lire$/.test(path))return '/supports/lire'
 if(/^\/(cours|supports|travaux-pratiques|communiques)\/[a-zA-Z0-9]+$/.test(path))return '/'+path.split('/')[1]+'/detail'
 return ['/cours','/supports','/horaires','/travaux-pratiques','/communiques','/recherche','/contribuer','/a-propos'].includes(path)?path:''
}
const titles:Record<string,string>={'/':'Accueil','/bienvenue':'Sélection de promotion','/cours':'Cours','/cours/detail':'Fiche de cours','/supports':'Supports','/supports/detail':'Fiche de support','/supports/lire':'Lecture PDF','/horaires':'Horaires','/travaux-pratiques':'Travaux pratiques','/travaux-pratiques/detail':'Fiche TP','/communiques':'Communiqués','/communiques/detail':'Fiche communiqué','/recherche':'Recherche','/contribuer':'Contribution','/a-propos':'À propos'}
function rawPath(){return window.location.hash.slice(1).split('?')[0]||'/'}
function allowedNow(){return canTrackGoogle()&&!!normalizedPage(rawPath())}
function start(location:string,title:string){
 const target=w()
 if(started)return
 if(target.gtag)return
 target[disableKey]=false
 target.dataLayer=target.dataLayer||[]
 target.gtag=function(){target.dataLayer!.push(arguments)}
 target.gtag('consent','default',{...privacy,analytics_storage:'granted'})
 target.gtag('js',new Date())
 target.gtag('config',MEASUREMENT_ID,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,page_location:location,page_title:title,page_referrer:''})
 started=true
 const script=document.createElement('script')
 script.async=true;script.src='https://www.googletagmanager.com/gtag/js?id='+MEASUREMENT_ID
 script.referrerPolicy='no-referrer'
 script.onerror=()=>{halt();started=false;delete target.gtag;delete target.dataLayer;script.remove()}
 document.head.appendChild(script)
}
if(typeof window!=='undefined'){
 window.addEventListener('hashchange',()=>{if(!allowedNow())halt()})
 window.addEventListener('storage',()=>{if(!allowedNow())halt()})
}
export function syncGooglePage(path:string,waiting:boolean,welcome:boolean){
 try{
  if(!allowedNow()||!normalizedPage(path)){halt();return}
  if(waiting)return
  const page=normalizedPage(path,welcome),key=page==='/bienvenue'?page:path
  if(!page){halt();return}
  if(active&&last===key)return
  const location=ORIGIN+page,title=titles[page]+' | ENF'
  start(location,title)
  if(!started)return
  w()[disableKey]=false
  w().gtag?.('consent','update',{...privacy,analytics_storage:'granted'})
  w().gtag?.('set',{page_location:location,page_title:title,page_referrer:previous})
  w().gtag?.('event','page_view',{send_to:MEASUREMENT_ID,page_location:location,page_title:title,page_referrer:previous})
  last=key;previous=location;currentLocation=location;active=true
 }catch{/* Analytics must never break the portal. */}
}
type Metric='resource_download_clicked'|'whatsapp_share_clicked'|'contribution_received'
export function googleEvent(name:Metric){
 try{if(!active||!allowedNow()||!currentLocation)return
  w().gtag?.('event',name,{send_to:MEASUREMENT_ID,page_location:currentLocation,page_title:titles[new URL(currentLocation).pathname]+' | ENF'})
 }catch{}
}
