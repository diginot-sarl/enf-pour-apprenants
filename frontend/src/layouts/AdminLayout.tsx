import type { ReactNode } from 'react'
import {staff} from '@/features/admin/client'
import { adminNav } from '@/app/navigation'
import { Brand } from '@/components/shared/brand'
import type { Theme } from '@/hooks/use-theme'
import { cn } from '@/lib/utils'
export function AdminLayout({path,children}: {path:string;theme:Theme;setTheme:(t:Theme)=>void;children:ReactNode}) {
  return <div className="min-h-screen"><header className="border-b border-border bg-card"><div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-3"><Brand/></div></header>
    <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 lg:grid-cols-[245px_minmax(0,1fr)]"><aside><p className="mb-2 px-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Administration</p><nav aria-label="Navigation administrative" className="grid grid-cols-2 gap-1 lg:grid-cols-1">{adminNav.filter(x=>x.path!=='/admin/audience'||staff.authStore.record?.role==='admin').map(({path:url,label,icon:Icon})=><a key={url} href={'#'+url} aria-current={path===url?'page':undefined} className={cn('flex min-h-11 items-center gap-2 rounded-md px-2 text-sm',path===url?'bg-accent font-semibold text-link':'text-muted-foreground hover:bg-muted')}><Icon size={19} colored className="shrink-0"/>{label}</a>)}</nav><a href="#/" className="mt-4 inline-block px-2 text-sm text-link underline">Retour au portail</a></aside><main className="min-w-0">{children}</main></div>
  </div>
}
