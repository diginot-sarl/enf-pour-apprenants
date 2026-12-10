import {googleEvent} from '@/features/audience/googleAnalytics'
import {useState} from 'react'
import {Share2,Copy} from '@/components/shared/icons'
import {WhatsAppIcon} from './WhatsAppIcon'
import {Button} from '@/components/ui/button'
export function ShareActions({title,path}:{title:string;path:string}){
 const [message,setMessage]=useState('')
 const url=new URL('#'+path,window.location.href).href
 async function copy(){try{await navigator.clipboard.writeText(url);setMessage('Lien copié.')}catch{setMessage('Copiez le lien ci-dessous.')}}
 async function share(){try{if(navigator.share){await navigator.share({title,url});return}await copy()}catch(e){if(e instanceof Error&&e.name==='AbortError')return;setMessage('Copiez le lien ci-dessous.')}}
 return <div className="space-y-2"><div className="flex flex-wrap gap-2"><Button variant="outline" size="sm" onClick={()=>void share()}><Share2 size={14}/> Partager</Button><Button variant="outline" size="sm" onClick={()=>void copy()}><Copy size={14}/> Copier le lien</Button><Button variant="outline" size="sm" asChild><a onClick={()=>googleEvent('whatsapp_share_clicked')} href={'https://wa.me/?text='+encodeURIComponent(title+' — '+url)} target="_blank" rel="noreferrer"><WhatsAppIcon size={14} className="text-emerald-700"/> WhatsApp</a></Button></div>{message&&<><p role="status" className="text-sm text-muted-foreground">{message}</p><input readOnly value={url} aria-label="Lien de partage" onFocus={e=>e.target.select()} className="w-full rounded-md border border-input bg-card p-2 text-sm"/></>}</div>
}
