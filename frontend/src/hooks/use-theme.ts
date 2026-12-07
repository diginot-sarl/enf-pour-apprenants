import { useEffect, useState } from 'react'
export type Theme = 'light' | 'dark' | 'system'
const KEY = 'enf.theme'
function initial(): Theme {
  try { const value = localStorage.getItem(KEY); return value === 'light' || value === 'dark' ? value : 'system' }
  catch { return 'system' }
}
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(initial)
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const dark = theme === 'dark' || (theme === 'system' && media.matches)
      document.documentElement.classList.toggle('dark', dark)
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#0b1220' : '#172d40')
    }
    apply()
    media.addEventListener('change', apply)
    try { localStorage.setItem(KEY, theme) } catch { /* private mode */ }
    return () => media.removeEventListener('change', apply)
  }, [theme])
  return { theme, setTheme }
}
