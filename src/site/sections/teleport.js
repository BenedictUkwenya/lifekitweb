import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { A, mobile, reduce } from '../lib/env'
import { act } from '../lib/gracy'
import { svcState } from '../lib/site'

const eio = (q) => (q < 0.5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2)
const gmask = (el, css) => { el.style.webkitMaskImage = css; el.style.maskImage = css }

/**
 * Home page only: as you scroll from the hero to "One platform", Gracy dissolves
 * into particles in the hero and re-forms on the services stage. Returns a cleanup.
 */
export function mountTeleport() {
  const $ = (id) => document.getElementById(id)
  const tp = $('tp'), hg = $('hgracy'), sg = $('sgracy'), sdisc = $('sdisc'), hb = $('hbub'), svc = $('services')
  if (!tp || !hg || !sg || !svc) return () => {}
  const tctx = tp.getContext('2d')
  let TP = null, tpVis = false, TW = 0, TH = 0, TD = 1, alive = true
  svcState.landed = true
  const sizeTP = () => { TD = Math.min(window.devicePixelRatio || 1, 2); TW = window.innerWidth; TH = window.innerHeight; tp.width = Math.round(TW * TD); tp.height = Math.round(TH * TD) }
  sizeTP()
  window.addEventListener('resize', sizeTP)

  const im = new Image()
  im.onload = () => {
    if (!alive) return
    const w = 96, h = 166, o = document.createElement('canvas'); o.width = w; o.height = h
    const g = o.getContext('2d'); g.drawImage(im, 0, 0, w, h)
    let d
    try { d = g.getImageData(0, 0, w, h).data } catch { return }
    const a = []
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const k = (y * w + x) * 4
      if (d[k + 3] > 150) {
        const r = d[k], gg = d[k + 1], b = d[k + 2]
        a.push({ u: (x + 0.5) / w, v: (y + 0.5) / h, c: `rgb(${r},${gg},${b})`, g: `rgb(${(r * 0.35 + 242 * 0.65) | 0},${(gg * 0.35 + 200 * 0.65) | 0},${(b * 0.35 + 160 * 0.65) | 0})`, th: Math.random() * 6.283, rr: 70 + Math.random() * 230, dl: (y / h) * 0.38 + Math.random() * 0.08 })
      }
    }
    TP = a
  }
  im.src = `${A}gracy-pose.webp`

  let landTimer = 0
  const step = (t) => {
    if (mobile() || reduce || !TP) {
      if (tpVis) { tp.style.opacity = 0; tpVis = false; gmask(hg, ''); gmask(sg, '') }
      hg.style.opacity = ''; sg.style.opacity = ''; hb.style.opacity = ''
      return
    }
    const st = ScrollTrigger.getById('svc')
    const end = (st ? st.start : svc.offsetTop) * 0.94
    if (end <= 0) return
    const p = Math.max(0, Math.min(1, window.scrollY / end)), v1 = (p - 0.04) / 0.38, v2 = (p - 0.58) / 0.38
    hb.style.opacity = p > 0.02 ? 0 : ''
    if (p >= 0.999) {
      if (!svcState.landed) {
        svcState.landed = true
        sg.classList.remove('land'); void sg.offsetWidth; sg.classList.add('land')
        sdisc.classList.remove('boom'); void sdisc.offsetWidth; sdisc.classList.add('boom')
        clearTimeout(landTimer); landTimer = setTimeout(() => act(sg, 'present'), 450)
      }
    } else if (p < 0.85) svcState.landed = false
    if (p <= 0.001 || p >= 0.999) {
      gmask(hg, ''); gmask(sg, '')
      hg.style.opacity = p >= 0.999 ? 0 : ''; sg.style.opacity = p >= 0.999 ? '' : 0
      if (tpVis) { tctx.setTransform(1, 0, 0, 1, 0, 0); tctx.clearRect(0, 0, tp.width, tp.height); tp.style.opacity = 0; tpVis = false }
      return
    }
    if (!tpVis) { tpVis = true; tp.style.opacity = 1 }
    // the real video stays sharp below the dissolve line (hero) and above the arrival line (services)
    hg.style.opacity = ''; sg.style.opacity = v2 > -0.06 ? '' : 0
    gmask(hg, v1 > -0.05 ? `linear-gradient(transparent ${v1 * 100}%,#000 ${(v1 + 0.05) * 100}%)` : '')
    gmask(sg, `linear-gradient(#000 ${v2 * 100}%,transparent ${(v2 + 0.05) * 100}%)`)
    const S = hg.getBoundingClientRect(), E = sg.getBoundingClientRect()
    tctx.setTransform(TD, 0, 0, TD, 0, 0)
    tctx.globalCompositeOperation = 'destination-out'; tctx.fillStyle = 'rgba(0,0,0,.5)'; tctx.fillRect(0, 0, TW, TH)
    tctx.globalCompositeOperation = 'source-over'
    const s0 = (S.width / 96) * 1.3, s1 = (E.width / 96) * 1.3
    for (const o of TP) {
      const q = Math.max(0, Math.min(1, (p - o.dl) / 0.54))
      if ((q <= 0 && o.v > v1 + 0.05) || (q >= 1 && o.v < v2)) continue
      const e = eio(q), k = 1 - e, mid = Math.sin(Math.PI * q)
      const ax = S.left + o.u * S.width, ay = S.top + o.v * S.height, bx = E.left + o.u * E.width, by = E.top + o.v * E.height
      const cx = (ax + bx) / 2 + Math.cos(o.th) * o.rr, cy = (ay + by) / 2 + Math.sin(o.th) * o.rr * 0.5
      const x = k * k * ax + 2 * k * e * cx + e * e * bx + Math.sin(t * 3 + o.th) * 2.5 * mid, y = k * k * ay + 2 * k * e * cy + e * e * by + Math.cos(t * 2.6 + o.th) * 2.5 * mid
      const s = (s0 * k + s1 * e) * (1 - 0.62 * mid)
      tctx.fillStyle = mid > 0.3 ? o.g : o.c
      tctx.fillRect(x - s / 2, y - s / 2, s, s)
    }
  }
  const tick = (time) => step(time)
  gsap.ticker.add(tick)
  return () => {
    alive = false
    gsap.ticker.remove(tick)
    clearTimeout(landTimer)
    window.removeEventListener('resize', sizeTP)
    gmask(hg, ''); gmask(sg, ''); hg.style.opacity = ''; sg.style.opacity = ''
    svcState.landed = true
  }
}
