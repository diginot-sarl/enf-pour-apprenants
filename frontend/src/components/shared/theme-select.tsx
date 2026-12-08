import { Sun, Moon, Monitor } from '@/components/shared/icons'
import type { Theme } from '@/hooks/use-theme'
export function ThemeSelect({ theme, setTheme }: {theme: Theme; setTheme: (value: Theme) => void}) {
  const options = [{ value: 'light', label: 'Clair', icon: Sun }, { value: 'dark', label: 'Sombre', icon: Moon }, { value: 'system', label: 'Système', icon: Monitor }] as const
  return <div role="group" aria-label="Thème d’affichage" className="inline-flex rounded-lg border border-border bg-card p-1">
    {options.map(({value, label, icon: Icon}) => <button key={value} type="button" title={label} aria-label={label} aria-pressed={theme === value} onClick={() => setTheme(value)} className={'flex h-10 w-10 items-center justify-center rounded-md ' + (theme === value ? 'bg-accent text-link' : 'text-muted-foreground hover:bg-muted')}><Icon size={18} aria-hidden="true"/></button>)}
  </div>
}
