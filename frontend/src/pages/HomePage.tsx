import { ScheduleContent } from '@/features/information/SchedulePage'
import { AssignmentList } from '@/features/information/AssignmentsPage'
import { AnnouncementList } from '@/features/information/AnnouncementsPage'
import { ResourceList } from '@/features/resources/ResourceList'
import { usePromotion } from '@/features/academics/promotion-context'
import { promotionLabel } from '@/features/academics/types'
import { ArrowRight, GraduationCap, Library, Plus } from 'lucide-react'
import { publicNav } from '@/app/navigation'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/shared/states'
export function HomePage() {
  const {selected,isLoading,isError}=usePromotion()
  const shortcuts = publicNav.filter(item=>['/supports','/cours','/horaires','/travaux-pratiques','/communiques'].includes(item.path))
  return <div className="space-y-7">
    <section><p className="mb-2 text-xs font-semibold uppercase tracking-widest text-link">Espace académique</p><h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Toute votre formation, au même endroit.</h1><p className="mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">Retrouvez les supports de cours, horaires, travaux pratiques et communiqués de votre promotion.</p></section>
    <section className="flex flex-col justify-between gap-4 rounded-xl bg-[#172d40] p-5 text-white sm:flex-row sm:items-center sm:p-7"><div className="flex items-center gap-4"><span className="rounded-lg bg-white/10 p-3"><GraduationCap size={29}/></span><div><p className="text-xs font-medium text-slate-300">Votre promotion</p><h2 className="mt-1 text-xl font-semibold">{selected?.name??'Sélectionner une promotion'}</h2><p className="mt-1 text-sm text-slate-300">{isLoading?'Chargement…':isError?'Promotions indisponibles':selected?promotionLabel(selected):'Choisissez votre promotion pour accéder à vos cours.'}</p></div></div><Button asChild variant="outline" className="border-white/30 bg-white text-[#172d40] hover:bg-slate-100"><a href="#/promotions">{selected?'Changer de promotion':'Voir les promotions'} <ArrowRight size={17}/></a></Button></section>
    <section aria-labelledby="quick-title"><h2 id="quick-title" className="mb-3 text-lg font-semibold">Accès rapide</h2><div className="grid grid-cols-2 gap-3 xl:grid-cols-4">{shortcuts.map(({path,label,description,icon:Icon})=><a key={path} href={'#'+path} className="group rounded-lg"><Card className="flex h-full flex-col gap-2 p-4 transition-colors group-hover:border-ring"><span className="w-fit rounded-md bg-accent p-2 text-link"><Icon size={22}/></span><span className="font-semibold">{label}</span><span className="text-xs text-muted-foreground">{description}</span></Card></a>)}</div></section>
    <section aria-labelledby="recent-title"><div className="mb-3 flex items-center justify-between gap-2"><h2 id="recent-title" className="text-lg font-semibold">Supports récents</h2><a href="#/supports" className="text-sm font-medium text-link">Voir tout <ArrowRight className="inline" size={16}/></a></div>{selected?<ResourceList key={selected.id} promotion={selected.id} compact/>:<EmptyState title="Choisissez votre promotion" description="Les supports récents de votre promotion apparaîtront ici." icon={Library}/>}</section>
    {selected&&<section className="space-y-3"><h2 className="text-lg font-semibold">Au programme aujourd’hui</h2><ScheduleContent key={selected.id} promotion={selected.id} compact/></section>}
    {selected&&<section className="space-y-3"><h2 className="text-lg font-semibold">Prochains travaux pratiques</h2><AssignmentList key={selected.id} promotion={selected.id} compact/></section>}
    <section className="space-y-3"><h2 className="text-lg font-semibold">Derniers communiqués</h2><AnnouncementList key={selected?.id||'all'} promotion={selected?.id||''} compact/></section>
    <Card className="flex flex-wrap items-center justify-between gap-3 p-5"><div><h2 className="font-semibold">Enrichir les ressources de votre promotion</h2><p className="mt-1 text-sm text-muted-foreground">La contribution publique sera activée après mise en place de la modération.</p></div><Button asChild><a href="#/contribuer"><Plus size={18}/> Contribuer</a></Button></Card>
  </div>
}
