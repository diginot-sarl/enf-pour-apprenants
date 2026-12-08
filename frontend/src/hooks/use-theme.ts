import {useEffect} from 'react'
export type Theme='light'|'dark'|'system'
export function useTheme(){useEffect(()=>{document.documentElement.classList.remove('dark');document.documentElement.style.colorScheme='light';try{localStorage.removeItem('enf.theme')}catch{}},[]);return {theme:'light' as Theme,setTheme:(_value:Theme)=>{}}}
