import logo from '@/assets/branding/logo-enf-ok.webp'
export function Brand({centered=false,promotion}:{centered?:boolean;promotion?:string}){
 return <a href="#/" className={centered?'flex flex-col items-center gap-3':'flex min-w-0 items-center gap-3'} aria-label="Espace pour apprenants — accueil"><img src={logo} alt="Logo ENF" width={220} height={193} className={centered?'h-28 w-auto object-contain':'h-12 w-auto shrink-0 object-contain sm:h-16'}/><span className="min-w-0"><span className="block text-sm font-bold leading-tight sm:text-lg">Espace pour apprenants</span>{promotion&&<span className="mt-1 block text-xs font-medium leading-tight text-muted-foreground">{promotion}</span>}</span></a>
}
