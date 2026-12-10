import {syncGooglePage,CONSENT_EVENT} from '@/features/audience/googleAnalytics'
import {trackPage} from '@/features/audience/track'
import {TransferPanel} from '@/features/uploads/TransferPanel'
import {RouteBoundary} from '@/components/shared/RouteBoundary'
import {lazy,Suspense,useEffect} from 'react'
import {WelcomePage} from '@/features/academics/WelcomePage'
import {PromotionProvider,usePromotion} from '@/features/academics/promotion-context'
import {PublicLayout} from '@/layouts/PublicLayout'
import {SplashScreen} from '@/components/shared/SplashScreen'
import {useTheme} from '@/hooks/use-theme'
import {useRoute} from '@/hooks/use-route'
import {publicNav,adminNav} from '@/app/navigation'
const HomePage=lazy(()=>import('@/pages/HomePage').then(m=>({default:m.HomePage})))
const ModulePage=lazy(()=>import('@/pages/ModulePage').then(m=>({default:m.ModulePage})))
const PrivacyPage=lazy(()=>import('@/features/audience/PrivacyPage').then(m=>({default:m.PrivacyPage})))
const ContributionPage=lazy(()=>import('@/features/contributions/ContributionPage').then(m=>({default:m.ContributionPage})))
const SchedulePage=lazy(()=>import('@/features/information/SchedulePage').then(m=>({default:m.SchedulePage})))
const AssignmentsPage=lazy(()=>import('@/features/information/AssignmentsPage').then(m=>({default:m.AssignmentsPage})))
const AssignmentPage=lazy(()=>import('@/features/information/AssignmentsPage').then(m=>({default:m.AssignmentPage})))
const AnnouncementsPage=lazy(()=>import('@/features/information/AnnouncementsPage').then(m=>({default:m.AnnouncementsPage})))
const AnnouncementPage=lazy(()=>import('@/features/information/AnnouncementsPage').then(m=>({default:m.AnnouncementPage})))
const LibraryPage=lazy(()=>import('@/features/resources/LibraryPage').then(m=>({default:m.LibraryPage})))
const PdfReaderPage=lazy(()=>import('@/features/resources/PdfReaderPage').then(m=>({default:m.PdfReaderPage})))
const ResourcePage=lazy(()=>import('@/features/resources/ResourcePage').then(m=>({default:m.ResourcePage})))
const CoursesPage=lazy(()=>import('@/features/academics/CoursesPage').then(m=>({default:m.CoursesPage})))
const CoursePage=lazy(()=>import('@/features/academics/CoursePage').then(m=>({default:m.CoursePage})))
const AdminPage=lazy(()=>import('@/features/admin/AdminPage').then(m=>({default:m.AdminPage})))
const SearchPage=lazy(()=>import('@/features/search/SearchPage').then(m=>({default:m.SearchPage})))
export default function App(){return <RouteBoundary><PromotionProvider><AppContent/><TransferPanel/></PromotionProvider></RouteBoundary>}
function AppContent(){
 const path=useRoute(),theme=useTheme(),promotion=usePromotion()
 useEffect(()=>{
  const section=path==='/confidentialite'?'Conditions d’utilisation et politique de confidentialité':[...publicNav,...adminNav].find(x=>x.path===path||x.path!=='/'&&path.startsWith(x.path+'/'))?.label
  const admin=path==='/admin'||path.startsWith('/admin/')
  document.title=path==='/'?'Espace pour apprenants ENF – Supports de cours, horaires et TP':(section||'Espace pour apprenants')+' | ENF – Espace pour apprenants'
  document.querySelector('meta[name="robots"]')?.setAttribute('content',admin?'noindex,nofollow':'index,follow,max-image-preview:large')
 },[path])
 const adminPath=path==='/admin'||path.startsWith('/admin/')
 const welcome=path==='/bienvenue'||path==='/promotions'||!promotion.selected
 useEffect(()=>{trackPage(path,!adminPath&&promotion.isLoading,welcome)},[path,adminPath,promotion.isLoading,welcome])
 useEffect(()=>{const sync=()=>syncGooglePage(path,!adminPath&&promotion.isLoading,welcome);sync();window.addEventListener(CONSENT_EVENT,sync);window.addEventListener('storage',sync);return()=>{window.removeEventListener(CONSENT_EVENT,sync);window.removeEventListener('storage',sync)}},[path,adminPath,promotion.isLoading,welcome])
 if(path==='/admin'||path.startsWith('/admin/'))return <RouteBoundary><Suspense fallback={<SplashScreen compact/>}><AdminPage path={path} {...theme}/></Suspense></RouteBoundary>
 if(path==='/confidentialite')return <Suspense fallback={<SplashScreen/>}><PrivacyPage/></Suspense>
 if(promotion.isLoading)return <SplashScreen/>
 const requested=new URLSearchParams(window.location.hash.split('?')[1]||'').get('return')||'/'
 const safeReturn=/^\/(cours|supports|travaux-pratiques|communiques)\/[a-zA-Z0-9]+$/.test(requested)||/^\/supports\/[a-zA-Z0-9]+\/lire$/.test(requested)?requested:'/'
 if(path==='/bienvenue'||path==='/promotions'||!promotion.selected)return <WelcomePage key={path+safeReturn} destination={path==='/bienvenue'?safeReturn:path==='/promotions'?'/':path}/>
 if(/^\/supports\/[a-zA-Z0-9]+\/lire$/.test(path))return <RouteBoundary key={promotion.selected.id+path}><Suspense fallback={<SplashScreen compact/>}><PdfReaderPage id={path.split('/')[2]}/></Suspense></RouteBoundary>
 return <PublicLayout path={path}><RouteBoundary key={promotion.selected.id+path}><Suspense fallback={<SplashScreen compact/>}>{path==='/'?<HomePage/>:path==='/cours'?<CoursesPage/>:/^\/cours\/[a-zA-Z0-9]+$/.test(path)?<CoursePage key={path} id={path.split('/')[2]}/>:path==='/supports'?<LibraryPage/>:/^\/supports\/[a-zA-Z0-9]+$/.test(path)?<ResourcePage key={path} id={path.split('/')[2]}/>:path==='/horaires'?<SchedulePage/>:path==='/travaux-pratiques'?<AssignmentsPage/>:/^\/travaux-pratiques\/[a-zA-Z0-9]+$/.test(path)?<AssignmentPage key={path} id={path.split('/')[2]}/>:path==='/communiques'?<AnnouncementsPage/>:/^\/communiques\/[a-zA-Z0-9]+$/.test(path)?<AnnouncementPage key={path} id={path.split('/')[2]}/>:path==='/contribuer'?<ContributionPage/>:path==='/recherche'?<SearchPage/>:<ModulePage path={path}/>}</Suspense></RouteBoundary></PublicLayout>
}
