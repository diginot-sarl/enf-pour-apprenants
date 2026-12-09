// Capture the native browser install event once, before the React layout mounts.
type InstallEvent=Event&{prompt:()=>Promise<void>;userChoice:Promise<{outcome:'accepted'|'dismissed'}>}
let pending:InstallEvent|null=null
let installed=typeof window!=='undefined'&& (window.matchMedia('(display-mode: standalone)').matches||(navigator as Navigator&{standalone?:boolean}).standalone===true)
const listeners=new Set<()=>void>()
const notify=()=>listeners.forEach(fn=>fn())
if(typeof window!=='undefined'){
 window.addEventListener('beforeinstallprompt',e=>{if(installed)return;e.preventDefault();pending=e as InstallEvent;notify()})
 window.addEventListener('appinstalled',()=>{installed=true;pending=null;notify()})
}
export const subscribeInstall=(fn:()=>void)=>{listeners.add(fn);return()=>{listeners.delete(fn)}}
export const canInstall=()=>!!pending&&!installed
export async function requestInstall(){
 const event=pending;if(!event||installed)return
 pending=null;notify()
 try{await event.prompt();const choice=await event.userChoice;if(choice.outcome==='accepted')installed=true}catch{/* Browser remains in control. */}finally{notify()}
}
