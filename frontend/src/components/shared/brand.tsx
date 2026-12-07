import {useState} from 'react'
import logo from '@/assets/branding/logo-enf.jpg'
export function Brand(){
 const [failed,setFailed]=useState(false)
 return <a href="#/" className="flex min-h-11 items-center gap-3 rounded-md" aria-label="ENF pour apprenants — accueil"><img src={failed?'/app-icon.svg':logo} onError={()=>setFailed(true)} alt={failed?'':'Logo ENF'} width={51} height={46} className="h-12 w-14 shrink-0 rounded-md bg-white object-contain p-1"/><span className="leading-tight"><span className="block text-base font-bold tracking-tight sm:text-lg">ENF pour apprenants</span><span className="hidden text-xs text-muted-foreground sm:block">École Nationale des Finances</span></span></a>
}
