import { reduce } from './env'

// App.jsx owns the Lenis instance; the website reads it here to scroll smoothly.
let inst = null
export const setLenis = (l) => { inst = l }
export const getLenis = () => inst

const NAV_OFFSET = -84

/** Scroll to an element or a y position, through Lenis when it's running. */
export function scrollToTarget(target, { immediate = false, duration = 1.4 } = {}) {
  if (target == null) return
  const isEl = typeof target !== 'number'
  if (inst) {
    inst.scrollTo(target, { immediate, duration, force: true, offset: isEl ? NAV_OFFSET : 0 })
    return
  }
  const top = isEl ? target.getBoundingClientRect().top + window.scrollY + NAV_OFFSET : target
  window.scrollTo({ top, behavior: immediate || reduce ? 'auto' : 'smooth' })
}
