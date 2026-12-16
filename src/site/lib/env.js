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

export const mobile = () => window.innerWidth <= 900
export const $ = (s, r = document) => r.querySelector(s)
export const $$ = (s, r = document) => [...r.querySelectorAll(s)]
export const wait = (ms) => new Promise((r) => setTimeout(r, ms))
