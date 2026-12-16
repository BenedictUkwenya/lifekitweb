import { useSyncExternalStore } from 'react'
import { reduce } from './env'

// Light and dark mode for the website. index.html sets <html data-theme> before
// anything paints (saved choice, else the system setting); this keeps it in sync.

const KEY = 'lk_theme'
const html = () => document.documentElement
const subs = new Set()
const notify = () => subs.forEach((f) => f())

export const getTheme = () => (html().dataset.theme === 'dark' ? 'dark' : 'light')
const saved = () => { try { return localStorage.getItem(KEY) } catch { return null } }

const tint = (t) => document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t === 'dark' ? '#12050b' : '#89273B')

function apply(t) {
  html().dataset.theme = t
  tint(t)
  notify()
}

/** Switch theme. With `from` (the toggle button) the new theme grows out of it as a circle. */
export function setTheme(t, from) {
  try { localStorage.setItem(KEY, t) } catch { /* private mode: still switch for this visit */ }
  if (!from || reduce || !document.startViewTransition) { apply(t); return }
  const r = from.getBoundingClientRect()
  const x = r.left + r.width / 2, y = r.top + r.height / 2
  const R = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
  html().classList.add('vt-theme')
  const vt = document.startViewTransition(() => apply(t))
  vt.ready.then(() => {
    html().animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${R}px at ${x}px ${y}px)`] },
      { duration: 700, easing: 'cubic-bezier(.65,0,.25,1)', pseudoElement: '::view-transition-new(root)' })
  }).catch(() => {})
  vt.finished.catch(() => {}).finally(() => html().classList.remove('vt-theme'))
}

if (typeof document !== 'undefined') tint(getTheme())

// Follow the system setting until the visitor picks one themselves.
if (typeof window !== 'undefined' && window.matchMedia) {
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', (e) => { if (!saved()) apply(e.matches ? 'dark' : 'light') })
}

const subscribe = (f) => { subs.add(f); return () => subs.delete(f) }
export const useTheme = () => useSyncExternalStore(subscribe, getTheme, () => 'light')
export const isDark = () => getTheme() === 'dark'
