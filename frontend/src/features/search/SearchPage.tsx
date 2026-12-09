import {FormSelect,SelectOption} from '@/components/ui/select'
import {useEffect,useState} from 'react'
import {skipToken} from '@reduxjs/toolkit/query'
import {Search,BookOpen,FileText,ClipboardList,Megaphone} from '@/components/shared/icons'
import {usePromotion} from '@/features/academics/promotion-context'
import {useCoursesQuery} from '@/features/academics/api'
import {useResourcesQuery} from '@/features/resources/api'
import {useAssignmentsQuery,useAnnouncementsQuery} from '@/features/information/api'
import {Card} from '@/components/ui/card'
import {Input} from '@/components/ui/input'
import {LoadingState,EmptyState} from '@/components/shared/states'
const normal=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('fr')
export function SearchPage(){
 const p=usePromotion(),promotion=p.selected?.id
 const [input,setInput]=useState(''),[term,setTerm]=useState(''),[type,setType]=useState('all')
 useEffect(()=>{const t=window.setTimeout(()=>setTerm(input.trim()),350);return()=>window.clearTimeout(t)},[input])
 const active=term.length>=2
 const enabled=(key:string)=>active&&(type==='all'||type===key)
 const courses=useCoursesQuery(enabled('courses')&&promotion?promotion:skipToken),resources=useResourcesQuery(enabled('resources')&&promotion?{promotion,search:term,perPage:12}:skipToken)
 const assignments=useAssignmentsQuery(enabled('assignments')&&promotion?{promotion}:skipToken),announcements=useAnnouncementsQuery(enabled('announcements')?promotion||'':skipToken)
 const match=(...s:(string|undefined)[])=>normal(s.filter(Boolean).join(' ')).includes(normal(term))
 const groups=[
 {key:'courses',label:'Cours',icon:BookOpen,query:courses,items:(courses.currentData||[]).filter(c=>match(c.title,...(c.expand?.teachers||[]).map(t=>t.name))).slice(0,12).map(c=>({id:c.id,title:c.title,detail:c.expand?.teachers?.map(t=>t.name).join(', '),url:'#/cours/'+c.id}))},
 {key:'resources',label:'Supports',icon:FileText,query:resources,items:(resources.currentData?.items||[]).map(r=>({id:r.id,title:r.title,detail:r.expand?.course?.title,url:'#/supports/'+r.id}))},
 {key:'assignments',label:'Travaux pratiques',icon:ClipboardList,query:assignments,items:(assignments.currentData||[]).filter(a=>match(a.title,a.instructions,a.expand?.course?.title)).slice(0,12).map(a=>({id:a.id,title:a.title,detail:a.expand?.course?.title,url:'#/travaux-pratiques/'+a.id}))},
 {key:'announcements',label:'Communiqués',icon:Megaphone,query:announcements,items:(announcements.currentData||[]).filter(a=>match(a.title,a.content)).slice(0,12).map(a=>({id:a.id,title:a.title,detail:undefined,url:'#/communiques/'+a.id}))}
 ].filter(g=>(promotion||g.key==='announcements')&&(type==='all'||type===g.key))
 return <div className="space-y-5"><h1 className="text-3xl font-bold">Rechercher</h1><Card className="space-y-3 p-4"><label htmlFor="global-search" className="block text-sm font-medium">Cours, enseignant, document ou information</label><div className="relative"><Search size={18} className="absolute left-3 top-3.5 text-muted-foreground"/><Input id="global-search" type="search" className="pl-10" maxLength={120} value={input} onChange={e=>setInput(e.target.value)} placeholder="Ex. statistique"/></div><label className="block text-sm">Type de résultat<FormSelect className="ml-2 min-h-11 rounded-md border border-input bg-card px-2" value={type} onChange={e=>setType(e.target.value)}>{[['all','Tous'],['courses','Cours'],['resources','Supports'],['assignments','TP'],['announcements','Communiqués']].map(([k,v])=><SelectOption key={k} value={k}>{v}</SelectOption>)}</FormSelect></label></Card>{!promotion&&<p className="text-sm text-muted-foreground">Sans promotion, seuls les communiqués généraux sont recherchés.</p>}{!active?<EmptyState title="Que recherchez-vous ?" description="Saisissez au moins deux caractères." icon={Search}/>:input.trim()!==term?<LoadingState/>:groups.length===0?<EmptyState title="Sélectionnez une promotion" description="Ce type de résultat nécessite une promotion."/>:groups.map(g=><section key={g.key} className="space-y-2"><h2 className="font-semibold">{g.label}</h2>{g.query.isError?<p className="text-sm text-destructive">Recherche indisponible pour cette catégorie. <button className="underline" onClick={()=>void g.query.refetch()}>Réessayer</button></p>:g.query.isFetching&&!g.query.currentData?<LoadingState/>:!g.items.length?<p className="text-sm text-muted-foreground">Aucun résultat.</p>:g.items.map(r=><a className="block rounded-lg" key={r.id} href={r.url}><Card className="flex items-center gap-3 p-3 hover:border-ring"><g.icon colored size={23} className="shrink-0"/><div><p className="font-medium">{r.title}</p>{r.detail&&<p className="text-sm text-muted-foreground">{r.detail}</p>}</div></Card></a>)}{g.items.length===12&&<p className="text-xs text-muted-foreground">12 premiers résultats. Affinez votre recherche.</p>}</section>)}</div>
}
