import {Component,type ReactNode} from 'react'
import {Card} from '@/components/ui/card'
import {Button} from '@/components/ui/button'
export class RouteBoundary extends Component<{children:ReactNode},{failed:boolean}>{
 state={failed:false}
 static getDerivedStateFromError(){return {failed:true}}
 render(){return this.state.failed?<Card className="space-y-3 p-5" role="alert"><h2 className="font-semibold">Cette page est indisponible</h2><p className="text-sm text-muted-foreground">Vérifiez votre connexion. Une page jamais consultée peut nécessiter Internet.</p><Button onClick={()=>location.reload()}>Recharger</Button><a className="block text-link underline" href="#/">Retour à l’accueil</a></Card>:this.props.children}
}
