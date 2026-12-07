import { ReportButton } from '@/features/contributions/ReportButton'
import { useState } from 'react'
import { Download,ExternalLink,Share2,FileText,CheckCircle2 } from 'lucide-react'
import { useResourceQuery } from './api'
import { pb } from '@/lib/pocketbase'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ErrorState,LoadingState } from '@/components/shared/states'
import { categories,formatSize,formatPublication } from './types'
export function ResourcePage({id}:{id:string}){
 const q=useResourceQuery(id,{refetchOnMountOrArgChange:true})
 const [notice,setNotice]=useState(''),[preview,setPreview]=useState(false)
 const r=q.currentData
 if(q.isError)return <div className="space-y-4"><a href="#/supports" className="text-link underline">Retour aux supports</a><ErrorState message="Ce support est indisponible ou a été retiré." retry={()=>void q.refetch()}/></div>
 if(!r||q.isFetching&&!q.currentData)return <LoadingState/>
 const file=pb.files.getURL(r,r.document),download=pb.files.getURL(r,r.document,{download:true})
 const shareUrl=new URL('#/supports/'+r.id,window.location.href).href
 const pdf=r.mime_type==='application/pdf'&&r.original_name.toLowerCase().endsWith('.pdf')
 const share=async()=>{try{if(navigator.share){await navigator.share({title:r.title,url:shareUrl});return}await navigator.clipboard.writeText(shareUrl);setNotice('Lien copié.')}catch(e){if(e instanceof Error&&e.name==='AbortError')return;setNotice('Copiez le lien affiché ci-dessous.')}} 
 return <div className="space-y-5"><a href="#/supports" className="text-sm text-link underline">Retour à la bibliothèque</a><Card className="space-y-4 p-5"><div className="flex items-start gap-3"><span className="rounded-lg bg-muted p-3 text-link"><FileText size={26}/></span><div className="min-w-0"><p className="text-sm text-muted-foreground">{r.expand?.course?.expand?.promotion?.name} · <a className="underline" href={'#/cours/'+r.course}>{r.expand?.course?.title??'Cours'}</a></p><h1 className="mt-1 break-words text-2xl font-bold">{r.title}</h1><p className="mt-2 break-words text-sm text-muted-foreground">{r.original_name} · {formatSize(r.size_bytes)} · {categories[r.category]}</p></div></div>{r.is_verified&&<p className="flex items-center gap-2 text-sm text-success"><CheckCircle2 size={16}/> Vérifié par la modération (sans attestation institutionnelle)</p>}{r.description&&<p className="whitespace-pre-wrap text-sm">{r.description}</p>}<p className="text-sm text-muted-foreground">{[r.source&&'Source : '+r.source,formatPublication(r.published_at)].filter(Boolean).join(' · ')}</p><div className="flex flex-wrap gap-2"><Button asChild><a href={download}><Download size={17}/> Télécharger</a></Button>{pdf&&<Button asChild variant="outline"><a href={file} target="_blank" rel="noreferrer"><ExternalLink size={16}/> Ouvrir le PDF</a></Button>}<Button variant="outline" onClick={()=>void share()}><Share2 size={16}/> Partager</Button><Button variant="outline" asChild><a href={'https://wa.me/?text='+encodeURIComponent(r.title+' — '+shareUrl)} target="_blank" rel="noreferrer">WhatsApp</a></Button></div><p className="text-sm" role="status">{notice}</p>{notice&&<input readOnly value={shareUrl} aria-label="Lien de partage" onFocus={e=>e.target.select()} className="w-full rounded-md border border-input bg-card p-2 text-sm"/>}</Card>{pdf?<Card className="space-y-3 p-4"><h2 className="font-semibold">Aperçu PDF</h2>{preview?<iframe src={file} title={'Aperçu de '+r.title} className="h-[70vh] w-full rounded-md border border-border" referrerPolicy="no-referrer"/>:<Button variant="outline" onClick={()=>setPreview(true)}>Afficher le document</Button>}<p className="text-sm text-muted-foreground">Si votre navigateur ne permet pas la lecture intégrée, ouvrez le PDF dans un nouvel onglet ou téléchargez-le.</p></Card>:<p className="text-sm text-muted-foreground">Téléchargez ce document pour le consulter dans une application compatible.</p>}<ReportButton type="resources" id={r.id}/></div>
}
