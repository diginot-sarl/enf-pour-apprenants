import {useEffect,useRef,useState,type ReactNode} from 'react'
import {adminNav} from '@/app/navigation'
import logo from '@/assets/branding/logo-enf-ok.webp'
import {Menu,X,LogOut,ArrowLeft,ShieldCheck} from '@/components/shared/icons'
import {Button} from '@/components/ui/button'
import {cn} from '@/lib/utils'

const groups=[
 {label:'Vue générale',routes:['/admin','/admin/audience']},
 {label:'Gestion académique',routes:['/admin/academics','/admin/teachers','/admin/courses','/admin/resources','/admin/schedules','/admin/assignments','/admin/announcements']},
 {label:'Administration',routes:['/admin/moderation','/admin/reports','/admin/journal','/admin/settings']},
]
export function AdminBrand({link=true}:{link?:boolean}){
 const content=<><img src={logo} alt="Logo ENF" width={220} height={193} className="h-10 w-auto shrink-0 object-contain sm:h-12 lg:h-14"/><span className="min-w-0"><span className="block text-[10px] leading-tight text-muted-foreground sm:text-xs">Espace de gestion</span><span className="block text-sm font-bold leading-tight sm:text-lg">Administration ENF</span></span></>
 return link?<a href="#/admin" aria-label="Administration ENF — tableau de bord" className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">{content}</a>:<div className="flex min-w-0 items-center gap-3">{content}</div>
}
function AdminNavigation({path,admin,onNavigate}:{path:string;admin:boolean;onNavigate?:()=>void}){
 return <nav aria-label="Navigation administrative" className="space-y-5">{groups.map(group=><section key={group.label} className="space-y-1"><p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{group.label}</p>{adminNav.filter(x=>group.routes.includes(x.path)&&(x.path!=='/admin/audience'||admin)).map(({path:url,label,icon:Icon})=><a key={url} href={'#'+url} onClick={onNavigate} aria-current={path===url?'page':undefined} className={cn('flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-sm leading-snug',path===url?'bg-accent font-semibold text-link':'text-foreground hover:bg-muted')}><Icon size={20} colored className="shrink-0"/><span className="min-w-0">{label}</span></a>)}</section>)}</nav>
}
export function AdminLayout({path,admin,onLogout,children}:{path:string;admin:boolean;onLogout:()=>void;children:ReactNode}){
 const drawer=useRef<HTMLDialogElement>(null),trigger=useRef<HTMLButtonElement>(null)
 const [open,setOpen]=useState(false)
 const role=admin?'Administrateur':'Modérateur'
 function closeMenu(){drawer.current?.close()}
 function openMenu(){if(drawer.current&&!drawer.current.open){drawer.current.showModal();setOpen(true)}}
 useEffect(()=>{drawer.current?.close();window.scrollTo({top:0,behavior:'instant'})},[path])
 useEffect(()=>{
  const wide=window.matchMedia('(min-width: 1024px)')
  const resize=()=>{if(wide.matches)drawer.current?.close()}
  wide.addEventListener('change',resize);return()=>wide.removeEventListener('change',resize)
 },[])
 useEffect(()=>{if(!open)return;const previous=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{document.body.style.overflow=previous}},[open])
 const current=adminNav.find(x=>x.path===path)?.label||'Administration'
 const portal=<a href="#/" onClick={closeMenu} className="flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium text-link hover:bg-muted"><ArrowLeft size={18}/> Retour au portail</a>
 return <div className="min-h-dvh bg-background">
  <a href="#admin-content" onClick={e=>{e.preventDefault();document.getElementById('admin-content')?.focus()}} className="sr-only focus:not-sr-only focus:fixed focus:z-50 focus:bg-card focus:p-3">Aller au contenu</a>
  <header data-testid="admin-header" className="fixed inset-x-0 top-0 z-30 border-b border-border bg-white shadow-sm">
   <div className="mx-auto flex h-16 max-w-[1600px] items-center gap-2 px-3 sm:gap-3 sm:px-5 lg:h-20">
    <button ref={trigger} type="button" aria-label="Ouvrir le menu administratif" aria-expanded={open} aria-controls="admin-menu" onClick={openMenu} className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-border hover:bg-muted lg:hidden"><Menu size={23}/></button>
    <AdminBrand/>
    <div className="flex shrink-0 items-center gap-3"><span className="hidden items-center gap-2 text-sm font-medium text-muted-foreground sm:flex"><ShieldCheck size={18} colored/>{role}</span><Button variant="destructive" aria-label="Déconnexion" title="Déconnexion" onClick={onLogout} className="h-11 min-w-11 px-3"><LogOut size={20}/><span className="hidden sm:inline">Déconnexion</span></Button></div>
   </div>
  </header>
  <div className="mx-auto max-w-[1600px] pt-16 lg:grid lg:grid-cols-[260px_minmax(0,1fr)] lg:pt-20">
   <aside data-testid="admin-sidebar" className="sticky top-20 hidden h-[calc(100dvh-5rem)] min-h-0 flex-col border-r border-border bg-white lg:flex"><div className="min-h-0 flex-1 overflow-y-auto px-3 py-4"><AdminNavigation path={path} admin={admin}/></div><div className="border-t border-border p-3">{portal}</div></aside>
   <main id="admin-content" tabIndex={-1} className="min-w-0 px-4 py-5 outline-none sm:px-6 lg:px-8 lg:py-7"><div className="mx-auto max-w-[1200px] space-y-5"><h1 className="break-words text-2xl font-bold tracking-tight sm:text-3xl">{current}</h1>{children}</div></main>
  </div>
  <dialog id="admin-menu" ref={drawer} aria-labelledby="admin-menu-title" onClose={()=>{setOpen(false);if(trigger.current?.getClientRects().length)trigger.current.focus()}} onClick={e=>{if(e.target===e.currentTarget)closeMenu()}} className="fixed inset-y-0 left-0 right-auto m-0 h-dvh max-h-none w-[min(320px,calc(100vw-32px))] max-w-none overflow-hidden border-0 bg-white p-0 text-foreground shadow-xl backdrop:bg-slate-950/45">
   <div className="flex h-full min-h-0 flex-col"><div className="flex items-center justify-between gap-2 border-b border-border p-4"><div><h2 id="admin-menu-title" className="sr-only">Administration ENF</h2><AdminBrand link={false}/><p className="mt-1 text-xs text-muted-foreground">{role}</p></div><button type="button" aria-label="Fermer le menu administratif" autoFocus onClick={closeMenu} className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg hover:bg-muted"><X size={22}/></button></div><div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-4"><AdminNavigation path={path} admin={admin} onNavigate={closeMenu}/></div><div className="border-t border-border p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">{portal}</div></div>
  </dialog>
 </div>
}
