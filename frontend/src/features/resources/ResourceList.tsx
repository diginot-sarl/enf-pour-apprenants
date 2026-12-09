import { useState } from 'react'
import { Library, ChevronLeft, ChevronRight } from '@/components/shared/icons'
import { useResourcesQuery } from './api'
import { ResourceCard } from './ResourceCard'
import { EmptyState,ErrorState,LoadingState } from '@/components/shared/states'
import { Button } from '@/components/ui/button'
import type { Category } from './types'
type Props={promotion:string;course?:string;category?:Category|'';search?:string;compact?:boolean;display?:'list'|'grid'}
export function ResourceList(props:Props){
 const [page,setPage]=useState(1)
 const q=useResourcesQuery({promotion:props.promotion,course:props.course,category:props.category,search:props.search,page,perPage:props.compact?5:20},{refetchOnMountOrArgChange:30,refetchOnFocus:true,refetchOnReconnect:true})
 const result=q.currentData
 if(q.isError)return <ErrorState message="Impossible de charger les supports." retry={()=>void q.refetch()}/>
 if(q.isFetching&&!result)return <LoadingState/>
 if(!result?.items.length)return <div className="space-y-2"><EmptyState title="Aucun support disponible" description="Aucun document publié ne correspond à cette sélection." icon={Library}/>{page>1&&<Button variant="outline" onClick={()=>setPage(1)}>Revenir à la première page</Button>}</div>
 return <div className="space-y-3">{!props.compact&&<p className="text-sm text-muted-foreground">{result.totalItems} support{result.totalItems!==1?'s':''}</p>}<div className={props.display==='grid'?'grid gap-3 sm:grid-cols-2 lg:grid-cols-3':'space-y-3'}>{result.items.map(r=><ResourceCard key={r.id} resource={r} showCourse={!props.course}/>)}</div>{!props.compact&&result.totalPages>1&&<div className="flex items-center justify-between gap-2"><Button variant="outline" disabled={page<=1||q.isFetching} onClick={()=>setPage(p=>p-1)}><ChevronLeft size={16}/> Précédent</Button><span className="text-sm">Page {page}/{result.totalPages}</span><Button variant="outline" disabled={page>=result.totalPages||q.isFetching} onClick={()=>setPage(p=>p+1)}>Suivant <ChevronRight size={16}/></Button></div>}</div>
}
