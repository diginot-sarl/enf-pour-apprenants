import {Brand} from '@/components/shared/brand'
import {Card} from '@/components/ui/card'
import {ArrowLeft} from '@/components/shared/icons'
import {AnalyticsConsent} from './AnalyticsConsent'
import {PrivacyNotice} from './PrivacyNotice'
export function PrivacyPage(){
 return <main className="mx-auto min-h-dvh max-w-2xl space-y-5 px-4 py-6 sm:px-6 sm:py-10"><Brand/><a href="#/" className="inline-flex min-h-11 items-center gap-2 text-sm text-link"><ArrowLeft size={16}/> Retour à l’espace pour apprenants</a><h1 className="text-3xl font-bold">Confidentialité</h1><Card className="space-y-4 p-5 sm:p-6"><h2 className="text-lg font-semibold">Mesure de fréquentation</h2><p className="text-sm leading-relaxed">Les statistiques permettent de comprendre l’utilisation du portail et d’améliorer l’accès aux ressources pédagogiques. Cette mesure interne ne nécessite ni compte apprenant ni cookie de suivi.</p><PrivacyNotice/><p className="text-sm leading-relaxed text-muted-foreground">Les signaux Do Not Track et Global Privacy Control sont également respectés. Les statistiques sont estimatives et accessibles uniquement aux administrateurs.</p></Card><AnalyticsConsent settings/></main>
}
