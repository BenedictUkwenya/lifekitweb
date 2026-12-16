import { A, $, $$, isSafari, reduce } from './env'

// Gracy is stacked layers: an idle loop, an "action" clip and a still image.
// Safari and iOS can't play VP9 with alpha, so there she plays the same clips
// as animated WebP in img.anim (idle loops; moves play once, then back to idle).
const LEN = { wave: 3.46, explain: 4.96, point: 3.96, present: 4.96, thumbs: 3.96, turn: 4.96 }
const webp = (n) => `${A}gracy-${n}.webp`

function show(el, url, then) {
  const im = $('img.anim', el)
  if (!im) return
  const pre = new Image()
  pre.onload = () => {
    if (el._on === false) { el._acting = false; return }
    im.src = url
    el.classList.add('moving')
    then?.()
  }
  pre.onerror = () => { el._acting = false }
  pre.src = url
}
const idleWebp = (el) => { if (!el._acting) show(el, webp('idle')) }
function actWebp(el, name) {
  if (el._acting) { el._next = name; return }
  el._acting = true
  el._next = null
  show(el, webp(name), () => {
    clearTimeout(el._t)
    el._t = setTimeout(() => {
      const n = el._next
      el._acting = false
      el._next = null
      if (n) actWebp(el, n)
      else if (el._on !== false) idleWebp(el)
    }, (LEN[name] || 4) * 1000)
  })
}

let lifted = true // false only while the home page curtain is up
export const setLifted = (v) => { lifted = v }

/** Play one of Gracy's moves (wave, explain, point, thumbs, turn, present), then go back to idle. */
export function act(el, name) {
  if (!el) return
  if (isSafari) { if (!reduce) actWebp(el, name); return }
  const a = $('video.act', el), i = $('video.idle', el)
  if (!a || !i) return
  if (el._acting) { el._next = name; return } // busy: play this one straight after
  el._acting = true
  el._next = null
  const src = `${A}gracy-${name}.webm`
  if (a.getAttribute('src') !== src) a.setAttribute('src', src)
  a.currentTime = 0
  const p = a.play()
  const back = () => { i.currentTime = 0; i.play().catch(() => {}); i.style.opacity = 1; a.style.opacity = 0; el._acting = false }
  const go = () => { a.style.opacity = 1; i.style.opacity = 0; i.pause() }
  if (p && p.then) p.then(go).catch(back)
  else go()
  a.onended = () => { const n = el._next; el._acting = false; el._next = null; if (n) act(el, n); else back() }
}

/** Play/pause every Gracy inside root as it scrolls in and out of view. Returns a cleanup. */
export function watchGracies(root) {
  if (isSafari) {
    if (reduce) return () => {}
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      const el = e.target
      if (e.isIntersecting) {
        el._on = true
        if (el.hasAttribute('data-auto') && lifted && (!el._last || Date.now() - el._last > 9000)) {
          el._last = Date.now()
          actWebp(el, el.dataset.auto || 'wave')
        } else idleWebp(el)
      } else {
        // off screen: back to the still so nothing animates unseen
        el._on = false; el._acting = false; el._next = null; clearTimeout(el._t)
        el.classList.remove('moving')
        const im = $('img.anim', el)
        if (im) im.removeAttribute('src')
      }
    }), { threshold: 0.35 })
    $$('.gracy', root).forEach((g) => io.observe(g))
    return () => io.disconnect()
  }
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    const el = e.target, i = $('video.idle', el), a = $('video.act', el)
    if (!i || !a) return
    if (e.isIntersecting) {
      i.preload = 'auto'
      if (el.hasAttribute('data-auto') && lifted && (!el._last || Date.now() - el._last > 9000)) {
        el._last = Date.now()
        act(el, el.dataset.auto || 'wave')
      } else if (!el._acting) i.play().catch(() => {})
    } else {
      i.pause(); a.pause(); el._acting = false; el._next = null; a.style.opacity = 0; i.style.opacity = 1
    }
  }), { threshold: 0.35 })
  $$('.gracy', root).forEach((g) => io.observe(g))
  return () => io.disconnect()
}
