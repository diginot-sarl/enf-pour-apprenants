import { useEffect, useState, type ReactNode } from 'react'
import { PwaControls } from '@/features/pwa/PwaControls'
import { Menu, X, Plus, ChevronRight, Search } from 'lucide-react'
import { Brand } from '@/components/shared/brand'
import { ThemeSelect } from '@/components/shared/theme-select'
import { publicNav } from '@/app/navigation'
import type { Theme } from '@/hooks/use-theme'
import { cn } from '@/lib/utils'
type Props = { path: string; theme: Theme; setTheme: (value: Theme) => void; children: ReactNode }
export function PublicLayout({path, theme, setTheme, children}: Props) {
  const [open, setOpen] = useState(false)
  useEffect(() => { setOpen(false) }, [path])
  useEffect(() => {
    if (!open) return
    const close = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [open])
  const mobile = publicNav.filter(x => ['/', '/cours', '/supports', '/horaires'].includes(x.path))
  return <div className="min-h-screen pb-24 lg:pb-0">
    <a href="#main-content" onClick={event => {event.preventDefault(); document.getElementById('main-content')?.focus()}} className="sr-only focus:not-sr-only focus:fixed focus:z-50 focus:bg-card focus:p-3">Aller au contenu</a>
    <header className="sticky top-0 z-20 border-b border-border bg-card">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        <Brand/>
        <div className="flex items-center gap-2"><a href="#/recherche" aria-label="Rechercher" className="flex min-h-11 min-w-11 items-center justify-center rounded-md border border-border"><Search size={20}/></a><div className="hidden sm:block"><ThemeSelect theme={theme} setTheme={setTheme}/></div><a className="hidden min-h-11 items-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground lg:flex" href="#/contribuer"><Plus size={18}/> Contribuer</a><button type="button" className="flex min-h-11 min-w-11 items-center justify-center rounded-md border border-border lg:hidden" aria-label={open?'Fermer le menu':'Ouvrir le menu'} aria-expanded={open} aria-controls="mobile-menu" onClick={()=>setOpen(x=>!x)}>{open?<X/>:<Menu/>}</button></div>
      </div>
      <div className="flex h-0.5" aria-hidden="true"><div className="flex-1 bg-[#167cc2]"/><div className="flex-1 bg-[#f5d522]"/><div className="flex-1 bg-[#de393e]"/></div>
      {open && <nav id="mobile-menu" aria-label="Menu mobile" className="max-h-[70dvh] overflow-auto border-t border-border px-4 py-3 lg:hidden">
        <div className="mb-3 sm:hidden"><ThemeSelect theme={theme} setTheme={setTheme}/></div>
        {publicNav.map(({path: url,label,icon: Icon})=><a key={url} href={'#'+url} onClick={()=>setOpen(false)} aria-current={path===url?'page':undefined} className={cn('flex min-h-11 items-center gap-3 rounded-md px-3 text-sm',path===url?'bg-accent font-semibold text-link':'hover:bg-muted')}><Icon size={18}/>{label}<ChevronRight className="ml-auto" size={16}/></a>)}
      </nav>}
    </header>
    <div className="mx-auto grid max-w-7xl gap-8 px-4 py-6 sm:px-6 lg:grid-cols-[210px_minmax(0,1fr)] lg:py-8">
      <aside className="hidden lg:block"><nav aria-label="Navigation principale" className="sticky top-24 space-y-1">
        {publicNav.map(({path: url,label,icon: Icon})=><a key={url} href={'#'+url} aria-current={path===url?'page':undefined} className={cn('flex min-h-11 items-center gap-3 rounded-md px-3 text-sm',path===url?'bg-accent font-semibold text-link':'text-muted-foreground hover:bg-muted hover:text-foreground')}><Icon size={19}/>{label}</a>)}
      </nav></aside>
      <main id="main-content" tabIndex={-1} className="min-w-0 outline-none"><div className="mb-4"><PwaControls/></div>{children}</main>
    </div>
    <footer className="mx-auto max-w-7xl px-4 pb-5 pt-2 text-xs text-muted-foreground sm:px-6 lg:pl-[258px]">
      <p>Initiative communautaire distincte du site officiel de l’ENF. <a className="underline" href="https://enf.gouv.cd/" target="_blank" rel="noreferrer">Site institutionnel</a>.</p><a href="#/admin" className="mt-2 inline-block underline">Administration</a>
    </footer>
    <nav aria-label="Navigation rapide" className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-border bg-card px-1 pt-1 pb-[max(0.5rem,env(safe-area-inset-bottom))] lg:hidden">
      {mobile.map(({path:url,label,icon:Icon})=><a key={url} href={'#'+url} aria-current={path===url?'page':undefined} className={cn('flex min-h-14 flex-col items-center justify-center gap-1 rounded-md text-[11px]',path===url?'font-semibold text-link':'text-muted-foreground')}><Icon size={21}/>{label}</a>)}
      <button type="button" onClick={()=>setOpen(x=>!x)} aria-expanded={open} aria-controls="mobile-menu" className="flex min-h-14 flex-col items-center justify-center gap-1 text-[11px] text-muted-foreground"><Menu size={21}/>Menu</button>
    </nav>
  </div>
}
