import {DeferredSection} from '@/components/shared/DeferredSection'
import {AnalyticsConsent} from '@/features/audience/AnalyticsConsent'
import {ScheduleContent} from '@/features/information/SchedulePage'
import {AssignmentList} from '@/features/information/AssignmentsPage'
import {AnnouncementList} from '@/features/information/AnnouncementsPage'
import {ResourceList} from '@/features/resources/ResourceList'
import {promotionLabel} from '@/features/academics/types'
import {usePromotion} from '@/features/academics/promotion-context'
import {ArrowRight,Search} from '@/components/shared/icons'
import {publicNav} from '@/app/navigation'
import {Card} from '@/components/ui/card'
export function HomePage(){
 const {selected}=usePromotion()
 if(!selected)return null
 const shortcuts=['/cours','/supports','/horaires','/travaux-pratiques','/communiques','/contribuer'].map(path=>publicNav.find(x=>x.path===path)!)
 const tones=['bg-blue-50 border-blue-200 text-blue-800','bg-indigo-50 border-indigo-200 text-indigo-800','bg-cyan-50 border-cyan-200 text-cyan-800','bg-amber-50 border-amber-200 text-amber-900','bg-rose-50 border-rose-200 text-rose-800','bg-emerald-50 border-emerald-200 text-emerald-800']
 const title=(name:string,href:string,link='Voir tout')=><div className="mb-3 flex items-center justify-between gap-2"><h2 className="text-lg font-semibold">{name}</h2><a href={'#'+href} className="shrink-0 text-sm font-medium text-link">{link} <ArrowRight className="inline" size={16}/></a></div>
 return <div className="space-y-7"><section className="space-y-3"><h1 className="text-3xl font-bold tracking-tight">Bienvenue dans votre promotion</h1><p data-testid="home-promotion" className="text-sm font-medium text-muted-foreground sm:text-base">{selected.name} — {promotionLabel(selected)}</p><a href="#/recherche" className="flex min-h-12 items-center gap-3 rounded-lg border border-input bg-white px-4 text-sm text-muted-foreground"><Search size={20}/><span className="min-w-0 flex-1 truncate whitespace-nowrap">Rechercher un cours, un support, un enseignant…</span></a><div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">{shortcuts.map(({path,label,icon:Icon},i)=><a key={path} href={'#'+path} className="group rounded-lg"><Card className={"flex h-full flex-col items-center justify-center gap-3 p-4 text-center transition hover:shadow-sm hover:border-current "+tones[i]}><span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/80"><Icon size={28} colored/></span><span className="text-sm font-semibold">{label}</span></Card></a>)}</div></section>
 <AnalyticsConsent/>
 <section>{title('Derniers supports de cours','/supports')}<DeferredSection><ResourceList promotion={selected.id} compact/></DeferredSection></section>
 <div className="grid items-start gap-6 lg:grid-cols-2"><section>{title('Au programme aujourd’hui','/horaires','Horaire complet')}<DeferredSection><ScheduleContent promotion={selected.id} compact/></DeferredSection></section><div className="space-y-6"><section>{title('Prochains travaux pratiques','/travaux-pratiques')}<DeferredSection><AssignmentList promotion={selected.id} compact/></DeferredSection></section><section>{title('Derniers communiqués','/communiques')}<DeferredSection><AnnouncementList promotion={selected.id} compact/></DeferredSection></section></div></div></div>
}
