import {FormSelect,SelectOption} from '@/components/ui/select'
import { useState,useEffect } from 'react'
import { skipToken } from '@reduxjs/toolkit/query'
import { Search,LayoutGrid,List } from '@/components/shared/icons'
import { usePromotion } from '@/features/academics/promotion-context'
import { useCoursesQuery } from '@/features/academics/api'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { EmptyState,ErrorState,LoadingState } from '@/components/shared/states'
import { ResourceList } from './ResourceList'
import { categories,type Category } from './types'
export function LibraryPage(){
 const p=usePromotion()
 const q=useCoursesQuery(p.selected?.id??skipToken)
 const [display,setDisplay]=useState<'list'|'grid'>('list')
 const [course,setCourse]=useState(''),[category,setCategory]=useState<Category|''>(''),[input,setInput]=useState(''),[search,setSearch]=useState('')
 useEffect(()=>{setCourse('')},[p.selected?.id])
 useEffect(()=>{const t=window.setTimeout(()=>setSearch(input.trim()),300);return()=>window.clearTimeout(t)},[input])
 const chosen=(q.currentData??[]).some(c=>c.id===course)?course:''
 const selectClass='min-h-11 w-full rounded-md border border-input bg-card px-3 text-sm'
 return <div className="space-y-5"><div><h1 className="text-3xl font-bold">Supports pédagogiques</h1><p className="mt-2 text-muted-foreground">Tous les supports de votre promotion, au même endroit.</p></div><Card className="grid gap-4 p-4 sm:grid-cols-3"><label className="space-y-1 text-sm"><span>Cours</span><FormSelect className={selectClass} value={chosen} disabled={!p.selected||q.isFetching||q.isError} onChange={e=>setCourse(e.target.value)}><SelectOption value="">Tous les cours</SelectOption>{q.currentData?.map(c=><SelectOption key={c.id} value={c.id}>{c.title}</SelectOption>)}</FormSelect></label><label className="space-y-1 text-sm"><span>Catégorie</span><FormSelect className={selectClass} value={category} onChange={e=>setCategory(e.target.value as Category|'')}><SelectOption value="">Toutes les catégories</SelectOption>{Object.entries(categories).map(([key,label])=><SelectOption key={key} value={key}>{label}</SelectOption>)}</FormSelect></label><div className="space-y-1"><label htmlFor="resource-search" className="text-sm">Recherche</label><div className="relative"><Search size={16} className="absolute left-3 top-3.5 text-muted-foreground"/><Input id="resource-search" className="pl-9" placeholder="Titre, cours ou fichier" value={input} onChange={e=>setInput(e.target.value)}/></div></div></Card><div className="flex justify-end gap-1" role="group" aria-label="Affichage des supports">{(['list','grid'] as const).map(v=><button key={v} aria-pressed={display===v} className={'flex min-h-11 items-center gap-2 rounded-md border border-border px-3 text-sm '+(display===v?'bg-primary text-primary-foreground':'bg-white')} onClick={()=>setDisplay(v)}>{v==='list'?<List size={16}/>:<LayoutGrid size={16}/>} {v==='list'?'Liste':'Grille'}</button>)}</div>{p.isLoading?<LoadingState/>:p.isError?<ErrorState message="Promotions indisponibles." retry={p.retry}/>:!p.selected?<EmptyState title="Choisissez une promotion" description="Chaque promotion possède ses propres supports."/>:q.isError?<ErrorState message="Impossible de charger les cours." retry={()=>void q.refetch()}/>:<ResourceList key={[p.selected.id,chosen,category,search].join(':')} promotion={p.selected.id} course={chosen||undefined} category={category} search={search} display={display}/>}</div>
}
