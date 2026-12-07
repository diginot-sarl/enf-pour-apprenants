import {useState} from 'react'
import type {RecordModel} from 'pocketbase'
import {useListQuery} from './api'
import {schemas,labels} from './schema'
import {Editor} from './Editor'
import {Card} from '@/components/ui/card'
import {Button} from '@/components/ui/button'
import {Input} from '@/components/ui/input'
import {ErrorState,LoadingState,EmptyState} from '@/components/shared/states'
export function ManagePage({collection,canEdit}:{collection:string;canEdit:boolean}){
 const [page,setPage]=useState(1),[search,setSearch]=useState(''),[edit,setEdit]=useState<RecordModel|'new'|null>(null)
 const schema=schemas[collection],q=useListQuery({collection,page})
 const rows=(q.currentData?.items||[]).filter(x=>String(x.title||x.name||x.id).toLowerCase().includes(search.toLowerCase()))
 return <div className="space-y-4"><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-xl font-semibold">{schema.label}</h2>{canEdit&&(schema.create!==false?<Button onClick={()=>setEdit('new')}>Ajouter</Button>:<Button asChild><a href="#/contribuer">Importer via contribution</a></Button>)}</div>{edit&&<Editor key={edit==='new'?'new':edit.id} collection={collection} record={edit==='new'?undefined:edit} onClose={()=>{setEdit(null);void q.refetch()}}/>}<Input aria-label="Rechercher sur la page" placeholder="Rechercher sur la page" value={search} onChange={e=>setSearch(e.target.value)}/>{q.isError?<ErrorState message="Liste indisponible." retry={()=>void q.refetch()}/>:q.isFetching&&!q.currentData?<LoadingState/>:!rows.length?<EmptyState title="Aucun enregistrement" description="Aucun résultat sur cette page."/>:<Card className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="border-b border-border"><tr><th className="p-3">Intitulé</th><th className="p-3">État</th><th className="p-3">Actions</th></tr></thead><tbody>{rows.map(r=><tr className="border-b border-border last:border-0" key={r.id}><td className="p-3"><p className="font-medium">{r.title||r.name||r.id}</p><p className="text-xs text-muted-foreground">{r.id}</p></td><td className="p-3">{labels[r.status]||r.status||(typeof r.is_active==='boolean'?(r.is_active?'Actif':'Archivé'):'—')}</td><td className="p-3">{canEdit?<Button variant="outline" onClick={()=>setEdit(r)}>Modifier</Button>:<span className="text-muted-foreground">Lecture</span>}</td></tr>)}</tbody></table></Card>}<div className="flex items-center justify-between"><Button variant="outline" disabled={page<=1} onClick={()=>setPage(p=>p-1)}>Précédent</Button><span className="text-sm">Page {page} / {Math.max(1,q.currentData?.totalPages||1)}</span><Button variant="outline" disabled={page>=(q.currentData?.totalPages||1)} onClick={()=>setPage(p=>p+1)}>Suivant</Button></div></div>
}
