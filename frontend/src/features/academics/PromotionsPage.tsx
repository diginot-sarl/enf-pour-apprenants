import {FormSelect,SelectOption} from '@/components/ui/select'
import { useState } from 'react'
import { GraduationCap, ArrowRight } from '@/components/shared/icons'
import { usePromotion } from './promotion-context'
import { useAcademicYearsQuery,useCyclesQuery } from './api'
import { promotionLabel } from './types'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { LoadingState, ErrorState, EmptyState } from '@/components/shared/states'
export function PromotionsPage(){
 const p=usePromotion();const years=useAcademicYearsQuery();const cycles=useCyclesQuery()
 const [year,setYear]=useState('');const [cycle,setCycle]=useState('')
 const filtered=p.promotions.filter(x=>(!year||x.academic_year===year)&&(!cycle||x.cycle===cycle))
 return <div className="space-y-5"><div><h1 className="text-3xl font-bold">Promotions</h1><p className="mt-2 text-muted-foreground">Choisissez votre promotion pour retrouver vos cours.</p></div>
 <Card className="grid gap-3 p-4 sm:grid-cols-2">
 <label className="space-y-1 text-sm"><span>Année de formation</span><FormSelect className="block min-h-11 w-full rounded-md border border-input bg-card px-3" value={year} onChange={e=>setYear(e.target.value)}><SelectOption value="">Toutes les années</SelectOption>{years.data?.map(x=><SelectOption key={x.id} value={x.id}>{x.name}</SelectOption>)}</FormSelect></label>
 <label className="space-y-1 text-sm"><span>Cycle</span><FormSelect className="block min-h-11 w-full rounded-md border border-input bg-card px-3" value={cycle} onChange={e=>setCycle(e.target.value)}><SelectOption value="">Tous les cycles</SelectOption>{cycles.data?.map(x=><SelectOption key={x.id} value={x.id}>{x.name}</SelectOption>)}</FormSelect></label></Card>
 {p.isLoading||years.isLoading||cycles.isLoading?<LoadingState/>:p.isError||years.isError||cycles.isError?<ErrorState message="Les promotions sont indisponibles." retry={()=>{p.retry();void years.refetch();void cycles.refetch()}}/>:!filtered.length?<EmptyState title="Aucune promotion" description="Aucune promotion ne correspond aux filtres sélectionnés." icon={GraduationCap}/>:<div className="grid gap-3 sm:grid-cols-2">{filtered.map(x=><Card key={x.id} className="space-y-3 p-5"><GraduationCap className="text-link"/><h2 className="text-lg font-semibold">{x.name}</h2><p className="text-sm text-muted-foreground">{promotionLabel(x)} · {x.is_active?'Active':'Archivée'}</p>{x.description&&<p className="text-sm">{x.description}</p>}<Button variant={p.selected?.id===x.id?'default':'outline'} asChild><a href="#/cours" onClick={()=>p.select(x.id)}>{p.selected?.id===x.id?'Voir mes cours':'Choisir cette promotion'} <ArrowRight size={16}/></a></Button></Card>)}</div>}</div>
}
