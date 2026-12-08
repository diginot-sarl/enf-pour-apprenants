import {PromotionMismatch} from '@/features/academics/PromotionMismatch'
import {usePromotion} from '@/features/academics/promotion-context'
import {ShareActions} from '@/components/shared/ShareActions'
import { ReportButton } from '@/features/contributions/ReportButton'
import { ScheduleContent } from '@/features/information/SchedulePage'
import { AssignmentList } from '@/features/information/AssignmentsPage'
import { ResourceList } from '@/features/resources/ResourceList'
import { useState } from 'react'
import { BookOpen, UserRound } from '@/components/shared/icons'
import { useCourseQuery } from './api'
import { promotionLabel } from './types'
import { Card } from '@/components/ui/card'
import { ErrorState, LoadingState } from '@/components/shared/states'
const tabs=[{key:'supports',label:'Supports'},{key:'tp',label:'Travaux pratiques'},{key:'horaires',label:'Horaires'}] as const
export function CoursePage({id}:{id:string}){
 const q=useCourseQuery(id);const [tab,setTab]=useState<(typeof tabs)[number]['key']>('supports')
 const c=q.currentData;const p=c?.expand?.promotion
 const promotion=usePromotion().selected
 if(c&&c.promotion!==promotion?.id)return <PromotionMismatch/>
 return <div className="space-y-5"><a className="text-sm text-link underline" href="#/cours">Retour au catalogue</a>{q.isFetching&&!c?<LoadingState/>:q.isError?<ErrorState message="Cours introuvable ou indisponible." retry={()=>void q.refetch()}/>:!c?<LoadingState/>:<><Card className="space-y-3 p-6"><BookOpen size={27} className="text-link"/><p className="text-sm text-muted-foreground">{p?.name} {p&&'· '+promotionLabel(p)}</p><h1 className="text-3xl font-bold">{c.title}</h1>{(c.expand?.teachers??[]).length?<div className="space-y-2">{c.expand!.teachers!.map(t=><p key={t.id} className="flex items-center gap-2 text-sm"><UserRound size={16}/>{[t.academic_title,t.name].filter(Boolean).join(' ')}</p>)}</div>:<p className="text-sm text-muted-foreground">Enseignant non renseigné</p>}{c.description&&<p className="whitespace-pre-wrap text-sm">{c.description}</p>}</Card><div className="flex flex-wrap gap-2" role="group" aria-label="Informations du cours">{tabs.map(t=><button key={t.key} type="button" aria-pressed={tab===t.key} className={'min-h-11 rounded-md px-4 text-sm font-medium '+(tab===t.key?'bg-primary text-primary-foreground':'border border-border bg-card')} onClick={()=>setTab(t.key)}>{t.label}</button>)}</div>{tab==='supports'?<ResourceList key={c.id} promotion={c.promotion} course={c.id}/>:tab==='tp'?<AssignmentList key={c.id} promotion={c.promotion} course={c.id}/>:<ScheduleContent key={c.id} promotion={c.promotion} course={c.id}/>}<ShareActions title={c.title} path={'/cours/'+c.id}/><ReportButton type="courses" id={c.id}/></>}</div>
}
