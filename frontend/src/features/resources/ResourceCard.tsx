import {googleEvent} from '@/features/audience/googleAnalytics'
import { Download, FileText, ChevronRight, CheckCircle2 } from '@/components/shared/icons'
import { Card } from '@/components/ui/card'
import { pb } from '@/lib/pocketbase'
import { categories,formatSize,formatPublication,type Resource } from './types'
export function ResourceCard({resource:r,showCourse=true}:{resource:Resource;showCourse?:boolean}){
 const date=formatPublication(r.published_at)
 return <Card className="flex items-start gap-3 p-4"><span className="rounded-lg bg-muted p-2.5 text-link"><FileText size={24} colored aria-hidden="true"/></span><div className="min-w-0 flex-1"><a className="break-words font-semibold hover:underline" href={'#/supports/'+r.id}>{r.title}</a>{showCourse&&<p className="mt-1 text-sm text-muted-foreground">{r.expand?.course?.title}</p>}<p className="mt-1 text-xs text-muted-foreground">{[r.original_name.split('.').pop()?.toUpperCase(),formatSize(r.size_bytes),categories[r.category],date].filter(Boolean).join(' · ')}</p>{r.is_verified&&<p className="mt-1 flex items-center gap-1 text-xs text-success"><CheckCircle2 size={13}/> Vérifié par la modération</p>}</div><div className="flex shrink-0 flex-col gap-1 sm:flex-row"><a onClick={()=>googleEvent('resource_download_clicked')} href={pb.files.getURL(r,r.document,{download:true})} className="flex min-h-11 min-w-11 items-center justify-center rounded-md border border-border hover:bg-muted" title="Télécharger" aria-label={'Télécharger '+r.title}><Download size={18}/></a><a href={'#/supports/'+r.id} className="flex min-h-11 min-w-11 items-center justify-center rounded-md hover:bg-muted" aria-label={'Consulter '+r.title}><ChevronRight size={18}/></a></div></Card>
}
