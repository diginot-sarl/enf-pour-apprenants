import logo from '@/assets/branding/logo-enf-minfin.webp'
export function Brand({centered=false}:{centered?:boolean}){
 return <a href="#/" className={centered?'flex flex-col items-center gap-3':'flex min-w-0 items-center gap-3'} aria-label="Espace pour apprenants — accueil"><img src={logo} alt="Logo ENF" className={centered?'h-auto max-w-full w-[260px] object-contain':'h-auto w-[136px] shrink-0 object-contain sm:w-[230px]'}/><span className="text-sm font-semibold leading-tight sm:text-lg">Espace pour apprenants</span></a>
}
