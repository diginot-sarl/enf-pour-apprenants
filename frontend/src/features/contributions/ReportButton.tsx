import {useState,type FormEvent} from 'react'
import {Flag} from '@/components/shared/icons'
import {Button} from '@/components/ui/button'
import {Card} from '@/components/ui/card'
import {useReportMutation} from './api'
export function ReportButton({type,id}:{type:'resources'|'assignments'|'schedules'|'announcements'|'courses';id:string}){
 const [open,setOpen]=useState(false),[reason,setReason]=useState(''),[message,setMessage]=useState('')
 const [report,state]=useReportMutation()
 async function submit(e:FormEvent){e.preventDefault();setMessage('');try{await report({target_type:type,target_id:id,reason:reason.trim()}).unwrap();setOpen(false);setReason('');setMessage('Signalement transmis.')}catch(err){setMessage((err as {message?:string})?.message||'Envoi impossible.')}}
 return <div className="space-y-2"><Button type="button" variant="outline" onClick={()=>setOpen(v=>!v)} aria-expanded={open}><Flag size={16}/> Signaler une erreur</Button>{open&&<Card className="p-3"><form className="space-y-2" onSubmit={submit}><label className="block text-sm">Motif<textarea required maxLength={2000} rows={3} value={reason} onChange={e=>setReason(e.target.value)} className="mt-1 block w-full rounded-md border border-input bg-card p-2"/></label><Button disabled={state.isLoading||!reason.trim()} type="submit">Envoyer</Button></form></Card>}{message&&<p role="status" className="text-sm">{message}</p>}</div>
}
