import {ScheduleContent} from '@/features/information/SchedulePage'
import {AssignmentList} from '@/features/information/AssignmentsPage'
import {AnnouncementList} from '@/features/information/AnnouncementsPage'
import {ResourceList} from '@/features/resources/ResourceList'
import {usePromotion} from '@/features/academics/promotion-context'
import {ArrowRight,Search} from 'lucide-react'
import {publicNav} from '@/app/navigation'
import {Card} from '@/components/ui/card'
export function HomePage(){
 const {selected}=usePromotion()
 if(!selected)return null
 const shortcuts=['/cours','/supports','/horaires','/travaux-pratiques','/communiques','/contribuer'].map(path=>publicNav.find(x=>x.path===path)!)
 const title=(name:string,href:string,link='Voir tout')=><div className="mb-3 flex items-center justify-between gap-2"><h2 className="text-lg font-semibold">{name}</h2><a href={'#'+href} className="shrink-0 text-sm font-medium text-link">{link} <ArrowRight className="inline" size={16}/></a></div>
 return <div className="space-y-7"><section className="space-y-3"><h1 className="text-3xl font-bold tracking-tight">Bienvenue dans votre promotion</h1><a href="#/recherche" className="flex min-h-12 items-center gap-3 rounded-lg border border-input bg-white px-4 text-sm text-muted-foreground"><Search size={20}/> Rechercher un cours, un support, un enseignant…</a><div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">{shortcuts.map(({path,label,icon:Icon})=><a key={path} href={'#'+path} className="group rounded-lg"><Card className="flex h-full flex-col items-center justify-center gap-3 p-4 text-center hover:border-ring"><Icon size={25} className="text-link"/><span className="text-sm font-semibold">{label}</span></Card></a>)}</div></section>
 <section>{title('Derniers supports de cours','/supports')}<ResourceList promotion={selected.id} compact/></section>
 <div className="grid items-start gap-6 lg:grid-cols-2"><section>{title('Au programme aujourd’hui','/horaires','Horaire complet')}<ScheduleContent promotion={selected.id} compact/></section><div className="space-y-6"><section>{title('Prochains travaux pratiques','/travaux-pratiques')}<AssignmentList promotion={selected.id} compact/></section><section>{title('Derniers communiqués','/communiques')}<AnnouncementList promotion={selected.id} compact/></section></div></div></div>
}
