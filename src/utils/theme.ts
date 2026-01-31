import type { ThemeMode } from '@/store/modules/app'

const THEME_ATTRIBUTE = 'data-theme'
const DARK_CLASS = 'dark'

export function applyTheme(theme: ThemeMode) {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  root.classList.toggle(DARK_CLASS, theme === 'dark')
  root.setAttribute(THEME_ATTRIBUTE, theme)
}
