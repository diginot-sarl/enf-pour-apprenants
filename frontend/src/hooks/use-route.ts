import { useEffect, useState } from 'react'
const current = () => window.location.hash.slice(1).split('?')[0] || '/'
export function useRoute() {
  const [path, setPath] = useState(current)
  useEffect(() => {
    const changed = () => { setPath(current()); window.scrollTo(0, 0) }
    window.addEventListener('hashchange', changed)
    return () => window.removeEventListener('hashchange', changed)
  }, [])
  return path
}
