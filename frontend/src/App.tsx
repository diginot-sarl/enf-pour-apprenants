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
import { AdminPage } from '@/features/admin/AdminPage'
import { PublicLayout } from '@/layouts/PublicLayout'
import { HomePage } from '@/pages/HomePage'
import { ModulePage } from '@/pages/ModulePage'
import { useTheme } from '@/hooks/use-theme'
import { useRoute } from '@/hooks/use-route'
export default function App() { return <PromotionProvider><AppContent/></PromotionProvider> }
function AppContent() {
  const path = useRoute()
  const theme = useTheme()
  if(path==='/admin'||path.startsWith('/admin/'))return <AdminPage path={path} {...theme}/>
  return <PublicLayout path={path} {...theme}>{path==='/'?<HomePage/>:path==='/promotions'?<PromotionsPage/>:path==='/cours'?<CoursesPage/>:/^\/cours\/[a-zA-Z0-9]+$/.test(path)?<CoursePage key={path} id={path.split('/')[2]}/>:path==='/supports'?<LibraryPage/>:/^\/supports\/[a-zA-Z0-9]+$/.test(path)?<ResourcePage key={path} id={path.split('/')[2]}/>:path==='/horaires'?<SchedulePage/>:path==='/travaux-pratiques'?<AssignmentsPage/>:/^\/travaux-pratiques\/[a-zA-Z0-9]+$/.test(path)?<AssignmentPage key={path} id={path.split('/')[2]}/>:path==='/communiques'?<AnnouncementsPage/>:/^\/communiques\/[a-zA-Z0-9]+$/.test(path)?<AnnouncementPage key={path} id={path.split('/')[2]}/>:path==='/contribuer'?<ContributionPage/>:<ModulePage path={path}/>}</PublicLayout>
}
