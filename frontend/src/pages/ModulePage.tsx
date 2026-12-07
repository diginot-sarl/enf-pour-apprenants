import { publicNav } from '@/app/navigation'
import { EmptyState } from '@/components/shared/states'
import { Card } from '@/components/ui/card'
const messages: Record<string,string> = {
  '/promotions':'La sélection des promotions sera disponible au lot 3.',
  '/cours':'Le catalogue par promotion sera disponible au lot 3.',
  '/supports':'La bibliothèque et le lecteur de documents seront disponibles au lot 4.',
  '/horaires':'Les horaires du jour et de la semaine seront disponibles au lot 5.',
  '/travaux-pratiques':'Les consignes et échéances seront disponibles au lot 5.',
  '/communiques':'Les communiqués seront disponibles au lot 5.',
  '/contribuer':'Les soumissions publiques sont désactivées jusqu’au lot 6.',
}
export function ModulePage({path}: {path:string}) {
  const entry = publicNav.find(item=>item.path===path)
  if (path==='/a-propos') return <div className="space-y-4"><h1 className="text-3xl font-bold">À propos</h1><Card className="space-y-3 p-6"><h2 className="text-xl font-semibold">ENF pour apprenants</h2><p>Initiative communautaire de centralisation des ressources pédagogiques, distincte du site officiel de l’École Nationale des Finances.</p><p className="text-muted-foreground">Version 0.3.0 — organisation académique et catalogue.</p><a href="https://enf.gouv.cd/" className="text-link underline">Site institutionnel de l’ENF</a></Card></div>
  return <div className="space-y-4"><h1 className="text-3xl font-bold tracking-tight">{entry?.label ?? 'Page introuvable'}</h1><p className="text-muted-foreground">{entry?.description ?? 'Cette adresse ne correspond à aucune page.'}</p><EmptyState title={entry?'Module en préparation':'Page non disponible'} description={messages[path] ?? 'Retournez à l’accueil pour continuer.'} icon={entry?.icon}/><a href="#/" className="text-sm font-medium text-link underline">Retour à l’accueil</a></div>
}
