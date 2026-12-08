import logo from '@/assets/branding/logo-enf.jpg'
export function Brand({centered=false}:{centered?:boolean}){
 return <a href="#/" className={centered?'flex flex-col items-center gap-3':'flex min-w-0 items-center gap-3'} aria-label="Espace pour apprenants — accueil"><img src={logo} alt="Logo ENF" className={centered?'h-auto max-w-full w-[260px] object-contain':'h-10 w-auto max-w-[145px] object-contain sm:h-12 sm:max-w-[190px]'}/><span className="text-sm font-semibold leading-tight sm:text-lg">Espace pour apprenants</span></a>
}
