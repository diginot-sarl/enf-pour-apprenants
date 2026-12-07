import { ReportButton } from '@/features/contributions/ReportButton'
import {useState} from 'react'
import {skipToken} from '@reduxjs/toolkit/query'
import {CalendarDays,ChevronLeft,ChevronRight,MapPin,Download} from 'lucide-react'
import {usePromotion} from '@/features/academics/promotion-context'
import {PromotionPicker} from '@/features/academics/PromotionPicker'
import {Card} from '@/components/ui/card'
import {Button} from '@/components/ui/button'
import {EmptyState,ErrorState,LoadingState} from '@/components/shared/states'
import {pb} from '@/lib/pocketbase'
import {useSchedulesQuery,useSessionsQuery} from './api'
import {dayKey,dayLabel,hourLabel,shiftDay,monday,dateLabel} from './dates'
export function ScheduleContent({promotion,course,compact=false}:{promotion:string;course?:string;compact?:boolean}){
 const [anchor,setAnchor]=useState(()=>dayKey(new Date()))
 const [mode,setMode]=useState<'day'|'week'>(compact?'day':'week')
 const start=mode==='day'?anchor:monday(anchor),end=mode==='day'?start:shiftDay(start,6)
 const args={promotion,start,end}
 const q=useSessionsQuery({...args,course}),s=useSchedulesQuery(args)
 const sessions=q.currentData??[]
 const days=[...new Set(sessions.map(x=>dayKey(x.starts_at)))]
 return <div className="space-y-4">
 <Card className="space-y-3 p-4"><div className="flex flex-wrap items-center justify-between gap-2"><div className="flex gap-1" role="group" aria-label="Affichage de l’horaire">{(['day','week'] as const).map(v=><Button key={v} variant={mode===v?'default':'outline'} aria-pressed={mode===v} onClick={()=>setMode(v)}>{v==='day'?'Jour':'Semaine'}</Button>)}</div><Button variant="outline" onClick={()=>setAnchor(dayKey(new Date()))}>Aujourd’hui</Button></div><div className="flex items-center justify-between gap-1"><Button variant="outline" aria-label="Période précédente" onClick={()=>setAnchor(a=>shiftDay(a,mode==='day'?-1:-7))}><ChevronLeft size={18}/></Button><p className="text-center text-sm font-semibold">{dateLabel(start+'T12:00:00+01:00')}{mode==='week'?' – '+dateLabel(end+'T12:00:00+01:00'):''}</p><Button variant="outline" aria-label="Période suivante" onClick={()=>setAnchor(a=>shiftDay(a,mode==='day'?1:7))}><ChevronRight size={18}/></Button></div><label className="block text-sm">Aller à une date<input type="date" value={anchor} onChange={e=>{if(e.target.value)setAnchor(e.target.value)}} className="ml-2 rounded-md border border-input bg-card p-2"/></label></Card>
 {q.isError||s.isError?<ErrorState message="Impossible de charger l’horaire." retry={()=>{void q.refetch();void s.refetch()}}/>:q.isFetching&&!q.currentData?<LoadingState/>:!sessions.length?<EmptyState title="Aucune séance programmée" description="Aucune séance publiée pour cette période." icon={CalendarDays}/>:days.map(day=><section key={day} className="space-y-2"><h2 className="font-semibold capitalize">{dayLabel(day+'T12:00:00+01:00')}</h2>{sessions.filter(x=>dayKey(x.starts_at)===day).map(x=><Card key={x.id} className="flex gap-3 p-3 sm:p-4"><div className="w-16 shrink-0 border-r border-border pr-2 text-xs"><p className="font-semibold">{hourLabel(x.starts_at)}</p><p className="mt-1 text-muted-foreground">{hourLabel(x.ends_at)}</p></div><div className="min-w-0 flex-1"><p className="font-semibold">{x.course?<a className="hover:underline" href={'#/cours/'+x.course}>{x.title}</a>:x.title}</p><p className="mt-1 text-sm text-muted-foreground">{x.expand?.teachers?.map(t=>t.name).join(', ')||'Enseignant non renseigné'}</p>{x.location&&<p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground"><MapPin size={13}/>{x.location}</p>}{x.status!=='scheduled'&&<p className="mt-1 text-sm font-medium text-warning">{x.status==='cancelled'?'Annulée':'Reportée'}</p>}{x.notes&&<p className="mt-1 text-sm">{x.notes}</p>}</div></Card>)}</section>)}
 {s.currentData?.map(x=><Card key={x.id} className="space-y-2 p-3"><p className="text-xs text-muted-foreground">{x.source||x.title}{x.is_verified?' · Vérifié par la modération':''}</p>{x.original_file&&<Button variant="outline" asChild><a href={pb.files.getURL(x,x.original_file,{download:true})}><Download size={16}/> Horaire original</a></Button>}<ReportButton type="schedules" id={x.id}/></Card>)}
 <p className="text-xs text-muted-foreground">Heures locales de Kinshasa (UTC+1). Les intervalles entre séances correspondent aux pauses.</p></div>
}
export function SchedulePage(){const p=usePromotion();return <div className="space-y-5"><div><h1 className="text-3xl font-bold">Horaires des cours</h1><p className="mt-2 text-muted-foreground">Consultez le programme du jour ou de la semaine.</p></div><Card className="p-4"><PromotionPicker/></Card>{p.isLoading?<LoadingState/>:p.isError?<ErrorState message="Promotions indisponibles." retry={p.retry}/>:p.selected?<ScheduleContent key={p.selected.id} promotion={p.selected.id}/>:<EmptyState title="Choisissez votre promotion" description="Les horaires sont propres à chaque promotion."/>}</div>}
