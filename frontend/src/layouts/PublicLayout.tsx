import {PrivacyNotice} from '@/features/audience/PrivacyNotice'
import {useEffect,useState,type ReactNode} from 'react'
import {Menu,X,Plus,Search,ArrowLeftRight,Heart} from '@/components/shared/icons'
import {Brand} from '@/components/shared/brand'
import {publicNav} from '@/app/navigation'
import {usePromotion} from '@/features/academics/promotion-context'
import {promotionLabel} from '@/features/academics/types'
import {PwaControls} from '@/features/pwa/PwaControls'
import {cn} from '@/lib/utils'
export function PublicLayout({path,children}:{path:string;children:ReactNode}){
 const [open,setOpen]=useState(false)
 const {selected}=usePromotion()
 useEffect(()=>setOpen(false),[path])
 useEffect(()=>{if(!open)return;const close=(e:KeyboardEvent)=>{if(e.key==='Escape')setOpen(false)};window.addEventListener('keydown',close);return()=>window.removeEventListener('keydown',close)},[open])
 const active=(url:string)=>url==='/'?path==='/':path===url||path.startsWith(url+'/')
 const main=publicNav.filter(x=>['/','/cours','/supports','/horaires','/travaux-pratiques','/communiques'].includes(x.path))
 const mobile=['/','/supports','/horaires','/travaux-pratiques'].map(url=>main.find(x=>x.path===url)!)
 return <div className="min-h-dvh bg-background pb-24 lg:pb-0">
 <a href="#main-content" onClick={e=>{e.preventDefault();document.getElementById('main-content')?.focus()}} className="sr-only focus:not-sr-only focus:fixed focus:z-50 focus:bg-card focus:p-3">Aller au contenu</a>
 <header className="sticky top-0 z-20 border-b border-border bg-white"><div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-2 px-4 py-2"><Brand promotion={selected?selected.name+" — "+promotionLabel(selected):undefined}/><div className="ml-auto flex shrink-0 items-center gap-2"><a href="#/bienvenue" aria-label="Changer de promotion" title="Changer de promotion" className="flex min-h-11 items-center gap-2 rounded-md border border-border px-3 text-sm font-medium"><ArrowLeftRight size={16}/><span className="hidden sm:inline">Changer de promotion</span></a><a href="#/recherche" aria-label="Rechercher" className="flex min-h-11 min-w-11 items-center justify-center rounded-md border border-border"><Search size={20}/></a><a href="#/contribuer" className="hidden min-h-11 items-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground lg:flex"><Plus size={18}/> Contribuer</a></div></div>
 <div className="flex h-0.5" aria-hidden="true"><div className="flex-1 bg-[#167cc2]"/><div className="flex-1 bg-[#f5d522]"/><div className="flex-1 bg-[#de393e]"/></div>
 <nav aria-label="Navigation principale" className="mx-auto hidden max-w-[1200px] items-center gap-2 px-4 lg:flex">{main.map(({path:url,label,icon:Icon})=><a key={url} href={'#'+url} aria-current={active(url)?'page':undefined} className={cn('flex min-h-12 items-center gap-2 border-b-2 px-3 text-sm',active(url)?'border-link font-semibold text-link':'border-transparent text-muted-foreground hover:text-foreground')}><Icon size={18}/>{label}</a>)}</nav></header>
 <div className="mx-auto max-w-[1200px] px-4 sm:px-6"><PwaControls/></div>
 <main id="main-content" tabIndex={-1} className="mx-auto max-w-[1200px] px-4 py-6 outline-none sm:px-6">{children}</main>
 <footer className="mx-auto max-w-[1200px] space-y-3 border-t border-border px-4 py-6 text-xs text-muted-foreground sm:px-6"><p>© {new Date().getFullYear()} Espace pour apprenants · Développé avec <Heart size={13} className="text-red-600"/> par <a href="#/a-propos" className="font-semibold text-foreground hover:underline">Aaron-Laxis DIZELE</a> (apprenant ENF)</p><p>Initiative communautaire distincte du site officiel de l’ENF.</p><div className="flex flex-wrap gap-4"><a href="#/a-propos" className="underline">À propos</a><a href="/guide.html" className="underline">Guide d’utilisation</a><a href="https://enf.gouv.cd/" target="_blank" rel="noreferrer" className="underline">Site institutionnel</a><a href="#/admin" className="underline">Administration</a></div><PrivacyNotice/></footer>
 {open&&<nav id="mobile-menu" aria-label="Plus de rubriques" className="fixed inset-x-3 bottom-20 z-30 max-h-[65dvh] overflow-auto rounded-xl border border-border bg-white p-3 shadow-lg lg:hidden"><div className="flex items-center justify-between"><span className="font-semibold">Plus</span><button className="min-h-11 min-w-11" onClick={()=>setOpen(false)} aria-label="Fermer"><X/></button></div>{publicNav.filter(x=>!mobile.some(m=>m.path===x.path)).map(({path:url,label,icon:Icon})=><a key={url} href={'#'+url} className="flex min-h-11 items-center gap-3 rounded-md px-3 text-sm hover:bg-muted" onClick={()=>setOpen(false)}><Icon size={18}/>{label}</a>)}<a href="#/bienvenue" className="flex min-h-11 items-center gap-3 px-3 text-sm"><ArrowLeftRight size={18}/> Changer de promotion</a></nav>}
 <nav aria-label="Navigation rapide" className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-border bg-white px-1 pt-1 pb-[max(0.5rem,env(safe-area-inset-bottom))] lg:hidden">{mobile.map(({path:url,label,icon:Icon})=><a key={url} href={'#'+url} aria-current={active(url)?'page':undefined} className={cn('flex min-h-14 flex-col items-center justify-center gap-1 text-[11px]',active(url)?'font-semibold text-link':'text-muted-foreground')}><Icon size={21}/>{url==='/travaux-pratiques'?'TP':label}</a>)}<button type="button" className="flex min-h-14 flex-col items-center justify-center gap-1 text-[11px] text-muted-foreground" onClick={()=>setOpen(v=>!v)} aria-expanded={open} aria-controls="mobile-menu"><Menu size={21}/>Plus</button></nav>
 </div>
}
