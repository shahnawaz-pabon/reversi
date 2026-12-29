import { useEffect } from 'react'
import type { Theme } from '@/game/storage'

/** Applies the theme. index.html does the same before first paint, to avoid a flash. */
export function useTheme(theme: Theme) {
  useEffect(() => {
    const system = matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const dark = theme === 'dark' || (theme === 'system' && system.matches)
      document.documentElement.classList.toggle('dark', dark)
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#06191d' : '#cfe6df')
    }
    apply()
    system.addEventListener('change', apply)
    return () => system.removeEventListener('change', apply)
  }, [theme])
}
