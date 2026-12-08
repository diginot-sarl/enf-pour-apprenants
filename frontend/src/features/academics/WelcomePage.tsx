import {useEffect,useState} from 'react'
import {ArrowRight} from '@/components/shared/icons'
import {Brand} from '@/components/shared/brand'
import {Button} from '@/components/ui/button'
import {Card} from '@/components/ui/card'
import {ErrorState,LoadingState,EmptyState} from '@/components/shared/states'
import {usePromotion} from './promotion-context'
import {PwaControls} from '@/features/pwa/PwaControls'
const cls='block min-h-11 w-full rounded-md border border-input bg-white px-3 text-sm'
export function WelcomePage({destination='/'}:{destination?:string}){
 const p=usePromotion(),[year,setYear]=useState<string|null>(null),[cycle,setCycle]=useState<string|null>(null),[promotion,setPromotion]=useState<string|null>(null)
 useEffect(()=>{p.retry()},[])
 const years=[...new Map(p.promotions.map(x=>[x.academic_year,x.expand?.academic_year?.name||x.academic_year])).entries()].sort((a,b)=>b[1].localeCompare(a[1]))
 const y=year??(p.selected?.academic_year|| (years.length===1?years[0][0]:''))
 const cycles=[...new Map(p.promotions.filter(x=>x.academic_year===y).map(x=>[x.cycle,x.expand?.cycle?.name||x.cycle])).entries()]
 const c=cycle!==null&&cycles.some(x=>x[0]===cycle)?cycle:cycles.length===1?cycles[0][0]:cycle===null&&cycles.some(x=>x[0]===p.selected?.cycle)?p.selected!.cycle:''
 const choices=p.promotions.filter(x=>x.academic_year===y&&x.cycle===c)
 const id=promotion!==null&&choices.some(x=>x.id===promotion)?promotion:choices.length===1?choices[0].id:promotion===null&&choices.some(x=>x.id===p.selected?.id)?p.selected!.id:''
 return <main className="flex min-h-dvh flex-col items-center justify-center gap-5 px-4 py-8"><Card className="w-full max-w-md space-y-6 p-5 sm:p-8"><Brand centered/><div className="space-y-2 text-center"><h1 className="text-2xl font-bold">Choisissez votre promotion</h1><p className="text-sm text-muted-foreground">Retrouvez les supports de cours et les informations de votre promotion.</p></div><PwaControls/>{p.isLoading?<LoadingState/>:p.isError?<ErrorState message="Impossible de charger les promotions." retry={p.retry}/>:!years.length?<EmptyState title="Aucune promotion disponible" description="Réessayez lorsque le référentiel sera disponible."/>:<form className="space-y-4" onSubmit={e=>{e.preventDefault();if(id){p.select(id);window.location.hash='#'+destination}}}><label className="block space-y-1 text-sm font-medium">Année de formation<select aria-label="Année de formation" className={cls} required value={y} onChange={e=>{setYear(e.target.value);setCycle(null);setPromotion(null)}}><option value="">Choisir une année</option>{years.map(([id,name])=><option key={id} value={id}>{name}</option>)}</select></label><label className="block space-y-1 text-sm font-medium">Cycle<select aria-label="Cycle" className={cls} required value={c} disabled={!y} onChange={e=>{setCycle(e.target.value);setPromotion(null)}}><option value="">Choisir un cycle</option>{cycles.map(([id,name])=><option key={id} value={id}>{name}</option>)}</select></label><label className="block space-y-1 text-sm font-medium">Promotion<select aria-label="Promotion" className={cls} required value={id} disabled={!c} onChange={e=>setPromotion(e.target.value)}><option value="">Choisir une promotion</option>{choices.map(x=><option key={x.id} value={x.id}>{x.name}{x.is_active?'':' (archivée)'}</option>)}</select></label><Button className="w-full" disabled={!id}>Accéder à ma promotion <ArrowRight size={18}/></Button><p className="text-center text-xs text-muted-foreground">Votre choix sera mémorisé sur cet appareil.</p></form>}</Card><a href="#/admin" className="text-xs text-muted-foreground underline">Administration</a></main>
}
