// Small shared helpers for the website (ported from the prototype).
export const A = '/site/' // public/site: Gracy clips, drone footage, category photos

const mm = (q) => typeof window !== 'undefined' && window.matchMedia(q).matches
export const reduce = mm('(prefers-reduced-motion: reduce)')
export const finePointer = mm('(pointer: fine)')
export const isSafari =
  typeof navigator !== 'undefined' &&
  (/^((?!chrome|android|crios|fxios|edg).)*safari/i.test(navigator.userAgent) ||
    /iP(hone|ad|od)/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1))

/**
 * Which size of the drone clips this device gets (public/site/g*.<tier>.mp4 + .jpg poster):
 * 'p' portrait 1080x1920 for phones, 'hd' 1080p, 'qhd' 1440p for big or retina screens,
 * '' the light 720p files when the visitor has Data Saver on or a 2G/3G connection.
 */
export const clipTier = (() => {
  if (typeof window === 'undefined') return 'hd'
  const c = navigator.connection
  if (c && (c.saveData || /2g|3g/.test(c.effectiveType || ''))) return ''
  const w = window.innerWidth, h = window.innerHeight, px = Math.max(w, h) * Math.min(window.devicePixelRatio || 1, 3)
  if (h > w * 1.1) return 'p'
  return px > 2200 ? 'qhd' : 'hd'
})()
export const clipSrc = (v, ext = 'mp4') => `${A}${v}${clipTier ? `.${clipTier}` : ''}.${ext}`

export const mobile = () => window.innerWidth <= 900
export const $ = (s, r = document) => r.querySelector(s)
export const $$ = (s, r = document) => [...r.querySelectorAll(s)]
export const wait = (ms) => new Promise((r) => setTimeout(r, ms))
