import type { BootstrapIcon } from '@/components/shared/icons'
import { AlertCircle, Inbox, RefreshCw } from '@/components/shared/icons'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
export function EmptyState({ title, description, icon: Icon = Inbox }: {title: string; description: string; icon?: BootstrapIcon}) {
  return <Card className="flex min-h-48 flex-col items-center justify-center gap-3 p-8 text-center"><span className="rounded-lg bg-muted p-3 text-muted-foreground"><Icon size={24} aria-hidden="true"/></span><h2 className="font-semibold">{title}</h2><p className="max-w-md text-sm text-muted-foreground">{description}</p></Card>
}
export function ErrorState({message, retry}: {message: string; retry: () => void}) {
  return <Card className="p-5" role="alert"><div className="flex items-center gap-2 font-medium text-destructive"><AlertCircle size={20}/> {message}</div><Button className="mt-4" variant="outline" onClick={retry}><RefreshCw size={16}/> Réessayer</Button></Card>
}
export function LoadingState() {
  return <Card className="space-y-3 p-5" role="status" aria-label="Chargement"><div className="h-5 w-2/5 rounded bg-muted"/><div className="h-4 w-4/5 rounded bg-muted"/><div className="h-4 w-3/5 rounded bg-muted"/><span className="sr-only">Chargement…</span></Card>
}
