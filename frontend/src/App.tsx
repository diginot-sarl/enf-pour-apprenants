import { BookOpen, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useHealthQuery } from '@/services/api'

export default function App() {
  const { data, isFetching, isError, refetch } = useHealthQuery()
  const connected = data?.code === 200 && !isError
  return (
    <div className="min-h-screen">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-5 py-4">
          <span className="text-lg font-semibold">ENF pour apprenants</span>
        </div>
        <div className="grid h-0.5 grid-cols-3" aria-hidden="true"><div className="bg-[#167cc2]" /><div className="bg-[#f5d522]" /><div className="bg-[#de393e]" /></div>
      </header>
      <main className="mx-auto max-w-5xl px-5 py-10">
        <p className="text-sm font-medium text-muted-foreground">Version 0.1.0 · Socle technique</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Votre espace académique</h1>
        <p className="mt-3 max-w-xl text-muted-foreground">Les cours, les supports pédagogiques, les horaires et les informations de votre promotion seront réunis ici.</p>
        <section className="mt-8 max-w-lg rounded-xl border border-border bg-card p-5" aria-labelledby="connection-heading">
          <BookOpen className="mb-4 size-6" aria-hidden="true" />
          <h2 id="connection-heading" className="text-lg font-semibold">Connexion au backend</h2>
          <p className="mt-2 text-sm text-muted-foreground" role="status">
            {isFetching ? 'Vérification de la connexion…' : connected ? 'PocketBase est accessible.' : 'PocketBase est indisponible. Vérifiez le démarrage du serveur.'}
          </p>
          <Button className="mt-4" variant="outline" type="button" disabled={isFetching} onClick={() => void refetch()}>
            <RefreshCw className="size-4" aria-hidden="true" /> Réessayer
          </Button>
        </section>
        <p className="mt-8 text-xs text-muted-foreground">Initiative communautaire en cours de développement, distincte du site institutionnel de l’ENF.</p>
      </main>
    </div>
  )
}
