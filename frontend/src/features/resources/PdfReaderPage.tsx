import {googleEvent} from '@/features/audience/googleAnalytics'
import {useResourceQuery} from './api'
import {usePromotion} from '@/features/academics/promotion-context'
import {PromotionMismatch} from '@/features/academics/PromotionMismatch'
import {ArrowLeft,Download,ExternalLink} from '@/components/shared/icons'
import {LoadingState,ErrorState} from '@/components/shared/states'
import {Button} from '@/components/ui/button'
import {pb} from '@/lib/pocketbase'
import {isPdfResource,formatSize} from './types'
export function PdfReaderPage({id}:{id:string}){
 const q=useResourceQuery(id,{refetchOnMountOrArgChange:true})
 const promotion=usePromotion().selected,r=q.currentData
 const back='#/supports/'+id
 const backLink=<a href={back} className="inline-flex min-h-11 items-center gap-2 rounded-md px-2 text-sm font-medium text-link"><ArrowLeft size={18}/> Retour au support</a>
 if(q.isFetching&&!r)return <div className="space-y-3 p-4">{backLink}<LoadingState/></div>
 if(q.isError||!r||r.status!=='published')return <div className="space-y-3 p-4">{backLink}<ErrorState message="Ce support est indisponible ou a été retiré." retry={()=>void q.refetch()}/></div>
 if(r.expand?.course?.promotion!==promotion?.id)return <div className="mx-auto max-w-xl space-y-3 p-4">{backLink}<PromotionMismatch/></div>
 const file=pb.files.getURL(r,r.document),download=pb.files.getURL(r,r.document,{download:true})
 if(!isPdfResource(r))return <div className="space-y-3 p-4">{backLink}<h1 className="text-xl font-semibold">{r.title}</h1><p>Ce document n’est pas un PDF.</p><Button asChild><a onClick={()=>googleEvent('resource_download_clicked')} href={download}><Download size={17}/> Télécharger</a></Button></div>
 return <div className="flex h-dvh min-h-0 flex-col overflow-hidden bg-slate-100" data-testid="pdf-reader"><header className="shrink-0 border-b border-border bg-white px-3 py-2 sm:px-5"><div className="flex flex-wrap items-center justify-between gap-2">{backLink}<div className="flex flex-wrap gap-2"><Button asChild variant="outline" className="px-3"><a href={file} target="_blank" rel="noreferrer"><ExternalLink size={16}/> <span>Ouvrir dans un onglet</span></a></Button><Button asChild className="px-3"><a onClick={()=>googleEvent('resource_download_clicked')} href={download}><Download size={16}/> Télécharger</a></Button></div></div><h1 className="mt-1 truncate text-base font-bold sm:text-lg" title={r.title}>{r.title}</h1><p className="truncate text-xs text-muted-foreground">{r.original_name} · {formatSize(r.size_bytes)}</p><p className="mt-1 text-xs text-muted-foreground">Si le lecteur ne s’affiche pas sur votre appareil, ouvrez le PDF dans un onglet ou téléchargez-le.</p></header><main className="min-h-0 flex-1"><iframe src={file+'#view=FitH'} title={'Lecture PDF : '+r.title} className="block h-full w-full border-0 bg-white" referrerPolicy="no-referrer"/></main></div>
}
