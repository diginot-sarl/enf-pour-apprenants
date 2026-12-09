import { useState } from 'react'
import { BookOpen, ChevronRight, Search } from '@/components/shared/icons'
import { skipToken } from '@reduxjs/toolkit/query'
import { usePromotion } from './promotion-context'
import { useCoursesQuery } from './api'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { EmptyState, LoadingState, ErrorState } from '@/components/shared/states'
const normalize=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('fr')
export function CoursesPage(){
 const p=usePromotion();const q=useCoursesQuery(p.selected?.id??skipToken);const [search,setSearch]=useState('')
 const courses=(q.currentData??[]).filter(c=>c.promotion===p.selected?.id&&normalize([c.title,...(c.expand?.teachers??[]).map(t=>t.name)].join(' ')).includes(normalize(search.trim())))
 return <div className="space-y-5"><div><h1 className="text-3xl font-bold">Mes cours</h1><p className="mt-2 text-muted-foreground">Les matières et les enseignants de votre promotion.</p></div><Card className="grid gap-3 p-4 "><div className="space-y-1"><label htmlFor="course-search" className="text-sm font-medium">Recherche</label><div className="relative"><Search className="absolute left-3 top-3.5 text-muted-foreground" size={16}/><Input id="course-search" className="pl-9" placeholder="Cours ou enseignant" value={search} onChange={e=>setSearch(e.target.value)}/></div></div></Card>
 {p.isLoading?<LoadingState/>:p.isError?<ErrorState message="Impossible de charger les promotions." retry={p.retry}/>:!p.selected?<EmptyState title="Choisissez votre promotion" description="Le catalogue est propre à chaque promotion." icon={BookOpen}/>:q.isFetching&&!q.currentData?<LoadingState/>:q.isError?<ErrorState message="Impossible de charger les cours." retry={()=>void q.refetch()}/>:!courses.length?<EmptyState title="Aucun cours trouvé" description="Le catalogue est vide ou aucun cours ne correspond à votre recherche." icon={BookOpen}/>:<><p className="text-sm text-muted-foreground">{courses.length} cours · {p.selected.name}</p><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{courses.map(c=><a key={c.id} href={'#/cours/'+c.id} className="rounded-lg"><Card className="flex h-full flex-col gap-3 p-4 hover:border-ring"><span className="inline-flex h-11 w-11 shrink-0 self-start items-center justify-center rounded-lg bg-accent text-link" data-testid="course-icon"><BookOpen size={24} colored/></span><div className="min-w-0 flex-1"><h2 className="font-semibold">{c.title}</h2><p className="mt-1 text-sm text-muted-foreground">{c.expand?.teachers?.map(t=>t.name).join(', ')||'Enseignant non renseigné'}</p></div><span className="mt-auto flex items-center gap-2 text-sm text-link">Consulter le cours <ChevronRight size={16}/></span></Card></a>)}</div></>}</div>
}
