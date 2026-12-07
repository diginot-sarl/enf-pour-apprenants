// The original institutional asset is retained in assets/branding for replacement
// once a valid source file is available. Do not present this temporary app icon as the ENF logo.
export function Brand() {
 return <a href="#/" className="flex min-h-11 items-center gap-3 rounded-md" aria-label="ENF pour apprenants — accueil"><img src="/app-icon.svg" alt="" width={44} height={44} className="h-11 w-11 shrink-0 rounded-lg object-contain"/><span className="leading-tight"><span className="block text-base font-bold tracking-tight sm:text-lg">ENF pour apprenants</span><span className="hidden text-xs text-muted-foreground sm:block">École Nationale des Finances</span></span></a>
}
