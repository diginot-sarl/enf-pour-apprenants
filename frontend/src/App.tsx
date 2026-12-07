import { ContributionPage } from '@/features/contributions/ContributionPage'
import { SchedulePage } from '@/features/information/SchedulePage'
import { AssignmentsPage,AssignmentPage } from '@/features/information/AssignmentsPage'
import { AnnouncementsPage,AnnouncementPage } from '@/features/information/AnnouncementsPage'
import { LibraryPage } from '@/features/resources/LibraryPage'
import { ResourcePage } from '@/features/resources/ResourcePage'
import { PromotionProvider } from '@/features/academics/promotion-context'
import { PromotionsPage } from '@/features/academics/PromotionsPage'
import { CoursesPage } from '@/features/academics/CoursesPage'
import { CoursePage } from '@/features/academics/CoursePage'
import { LockKeyhole, RefreshCw } from 'lucide-react'
import { PublicLayout } from '@/layouts/PublicLayout'
import { AdminLayout } from '@/layouts/AdminLayout'
import { HomePage } from '@/pages/HomePage'
import { ModulePage } from '@/pages/ModulePage'
import { useTheme } from '@/hooks/use-theme'
import { useRoute } from '@/hooks/use-route'
import { useHealthQuery } from '@/services/api'
import { adminNav } from '@/app/navigation'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
export default function App() { return <PromotionProvider><AppContent/></PromotionProvider> }
function AppContent() {
  const path = useRoute()
  const theme = useTheme()
  const { data, isFetching, isError, refetch } = useHealthQuery()
  const isAdmin = path === '/admin' || path.startsWith('/admin/')
  if (isAdmin) {
    const item = adminNav.find(x=>x.path===path)
    return <AdminLayout path={path} {...theme}><div className="space-y-4"><h1 className="text-3xl font-bold">{item?.label ?? 'Page introuvable'}</h1><Card className="space-y-3 p-6"><LockKeyhole size={26} className="text-muted-foreground"/><h2 className="font-semibold">Espace de gestion en préparation</h2><p className="text-sm text-muted-foreground">Aucun accès aux données administratives ni action de gestion à ce stade. L’authentification et les permissions seront mises en place avant l’activation du backoffice.</p></Card><Card className="space-y-3 p-5"><h2 className="font-semibold">État technique</h2><p role="status" className="text-sm text-muted-foreground">{isFetching?'Vérification…': data?.code===200&&!isError?'PocketBase est accessible.':'Connexion indisponible.'}</p><Button variant="outline" disabled={isFetching} onClick={()=>void refetch()}><RefreshCw size={16}/> Réessayer</Button></Card></div></AdminLayout>
  }
  return <PublicLayout path={path} {...theme}>{path==='/'?<HomePage/>:path==='/promotions'?<PromotionsPage/>:path==='/cours'?<CoursesPage/>:/^\/cours\/[a-zA-Z0-9]+$/.test(path)?<CoursePage key={path} id={path.split('/')[2]}/>:path==='/supports'?<LibraryPage/>:/^\/supports\/[a-zA-Z0-9]+$/.test(path)?<ResourcePage key={path} id={path.split('/')[2]}/>:path==='/horaires'?<SchedulePage/>:path==='/travaux-pratiques'?<AssignmentsPage/>:/^\/travaux-pratiques\/[a-zA-Z0-9]+$/.test(path)?<AssignmentPage key={path} id={path.split('/')[2]}/>:path==='/communiques'?<AnnouncementsPage/>:/^\/communiques\/[a-zA-Z0-9]+$/.test(path)?<AnnouncementPage key={path} id={path.split('/')[2]}/>:path==='/contribuer'?<ContributionPage/>:<ModulePage path={path}/>}</PublicLayout>
}
