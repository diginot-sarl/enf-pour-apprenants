import { Search, House, GraduationCap, BookOpen, Library, CalendarDays, ClipboardList, Megaphone, Upload, Info, LayoutDashboard, Users, ShieldCheck, Settings, Flag } from 'lucide-react'
export const publicNav = [
  { path: '/', label: 'Accueil', icon: House, description: 'Votre espace académique' },
  { path: '/recherche', label: 'Rechercher', icon: Search, description: 'Recherche globale' },
  { path: '/promotions', label: 'Promotions', icon: GraduationCap, description: 'Choisir votre promotion' },
  { path: '/cours', label: 'Cours', icon: BookOpen, description: 'Catalogue et enseignants' },
  { path: '/supports', label: 'Supports', icon: Library, description: 'Documents pédagogiques' },
  { path: '/horaires', label: 'Horaires', icon: CalendarDays, description: 'Planning académique' },
  { path: '/travaux-pratiques', label: 'Travaux pratiques', icon: ClipboardList, description: 'Consignes et échéances' },
  { path: '/communiques', label: 'Communiqués', icon: Megaphone, description: 'Informations académiques' },
  { path: '/contribuer', label: 'Contribuer', icon: Upload, description: 'Partager une ressource' },
  { path: '/a-propos', label: 'À propos', icon: Info, description: 'À propos du projet' },
]
export const adminNav = [
  { path: '/admin', label: 'Tableau de bord', icon: LayoutDashboard },
  { path: '/admin/academics', label: 'Organisation académique', icon: GraduationCap },
  { path: '/admin/teachers', label: 'Enseignants', icon: Users },
  { path: '/admin/courses', label: 'Cours', icon: BookOpen },
  { path: '/admin/resources', label: 'Supports', icon: Library },
  { path: '/admin/schedules', label: 'Horaires', icon: CalendarDays },
  { path: '/admin/assignments', label: 'Travaux pratiques', icon: ClipboardList },
  { path: '/admin/announcements', label: 'Communiqués', icon: Megaphone },
  { path: '/admin/moderation', label: 'Modération', icon: ShieldCheck },
  { path: '/admin/reports', label: 'Signalements', icon: Flag },
  { path: '/admin/journal', label: 'Journal des actions', icon: ShieldCheck },
  { path: '/admin/settings', label: 'Paramètres', icon: Settings },
]
