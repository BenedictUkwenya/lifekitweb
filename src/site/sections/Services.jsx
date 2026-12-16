import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { mobile, reduce } from '../lib/env'
import { Rich, useCopy } from '../lib/copy'
import { act } from '../lib/gracy'
import { FEATURES } from '../data'
import ICONS from '../data/iconPaths.json'
import { Gracy, Ic } from '../components/ui'
import { svcState } from '../lib/site'
import { isDark } from '../lib/theme'

const POOL = 'ABCDEFGHJKLMNOPRSTUVWXYZაბგდევზთიკლმნოპრსტ#%&'

/** "One platform. More possibilities." Six features orbit Gracy while the section is pinned. */
export default function Services() {
  const all = useCopy()
  const F = all.features
  const ref = useRef(null)
  const api = useRef(null)
  const copy = useRef(F)
  copy.current = F
  const [k, setK] = useState(-1)

  useGSAP(() => {
    const root = ref.current
    const q = (s) => root.querySelector(s)
    const qa = (s) => [...root.querySelectorAll(s)]
    const sg = q('#sgracy'), holo = q('.holo'), sstage = q('#sstage')
    const N = FEATURES.length
    let svcOn = false, cat = -1
    const offs = []

    /* hologram: the feature icon as a slowly turning 3D cloud of particles */
    const cv = q('#pcv'), ctx = cv.getContext('2d')
    const NP = window.innerWidth < 700 ? 900 : 1500, P = []
    let PW = 0, PH = 0, DPR = 1
    const PAL = ['rgba(137,39,59,.88)', 'rgba(214,152,72,.9)', 'rgba(201,74,108,.85)'] // light theme
    const PAL_D = ['rgba(242,194,122,.92)', 'rgba(255,226,214,.82)', 'rgba(232,96,136,.9)'] // dark theme
    for (let i = 0; i < NP; i++) P.push({ x: -1, y: -1, vx: 0, vy: 0, tx: Math.random() - 0.5, ty: Math.random() - 0.5, tz: (Math.random() - 0.5) * 0.3, c: Math.random() < 0.5 ? 0 : Math.random() < 0.6 ? 1 : 2, s: Math.random() * 1.1 + 0.9, ph: Math.random() * 6.28 })
    const sizeCv = () => {
      const r = holo.getBoundingClientRect()
      if (!r.width || !r.height) return
      DPR = Math.min(window.devicePixelRatio || 1, 2); PW = r.width; PH = r.height
      cv.width = Math.round(PW * DPR); cv.height = Math.round(PH * DPR)
      P.forEach((p) => { if (p.x < 0) { p.x = Math.random() * PW; p.y = Math.random() * PH } })
    }
    const shapes = {}
    const shape = (n) => {
      if (shapes[n]) return shapes[n]
      const S = 200, o = document.createElement('canvas'); o.width = o.height = S
      const g = o.getContext('2d'); g.setTransform(S / 960, 0, 0, S / 960, 0, S); g.fillStyle = '#fff'; g.fill(new Path2D(ICONS[n]))
      const d = g.getImageData(0, 0, S, S).data, pts = []
      for (let y = 0; y < S; y += 2) for (let x = 0; x < S; x += 2) if (d[(y * S + x) * 4 + 3] > 128) pts.push([x / S - 0.5, y / S - 0.5])
      for (let i = pts.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [pts[i], pts[j]] = [pts[j], pts[i]] }
      return (shapes[n] = pts)
    }
    const target = (n) => {
      const pts = shape(n)
      if (!pts.length) return
      P.forEach((p, i) => {
        const v = pts[i % pts.length]
        p.tx = v[0] + (Math.random() - 0.5) * 0.005; p.ty = v[1] + (Math.random() - 0.5) * 0.005
        p.tz = (Math.random() < 0.5 ? -1 : 1) * (0.02 + Math.random() * 0.035)
        if (!reduce) { p.vx += (Math.random() - 0.5) * 16; p.vy += (Math.random() - 0.5) * 16 }
      })
    }
    let hx = 0, hy = 0, hin = false, mx = -999, my = -999, yaw = 0, pit = 0
    const pm = (e) => { const r = holo.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; hx = (mx / r.width) * 2 - 1; hy = (my / r.height) * 2 - 1; hin = true }
    const pl = () => { mx = my = -999; hin = false }
    holo.addEventListener('pointermove', pm); holo.addEventListener('pointerleave', pl)
    offs.push(() => { holo.removeEventListener('pointermove', pm); holo.removeEventListener('pointerleave', pl) })
    const drawHolo = (t) => {
      if (!PW) return
      const ty = reduce ? 0 : Math.sin(t * 0.55) * 0.5 + (hin ? hx * 0.45 : 0), tpi = reduce ? 0 : Math.sin(t * 0.4) * 0.12 + (hin ? hy * 0.18 : 0)
      yaw += (ty - yaw) * 0.08; pit += (tpi - pit) * 0.08
      const m = Math.min(PW, PH) * 0.74, cx = PW / 2, cy = PH * 0.45, cw = Math.cos(yaw), sw = Math.sin(yaw), cp = Math.cos(pit), sp = Math.sin(pit), Fz = 2.6
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, PW, PH)
      const pal = isDark() ? PAL_D : PAL
      const gy = cy + m * 0.6
      let gr = ctx.createLinearGradient(0, gy, 0, cy - m * 0.5); gr.addColorStop(0, 'rgba(242,194,122,.16)'); gr.addColorStop(1, 'rgba(242,194,122,0)')
      ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(cx - m * 0.14, gy); ctx.lineTo(cx - m * 0.62, cy - m * 0.5); ctx.lineTo(cx + m * 0.62, cy - m * 0.5); ctx.lineTo(cx + m * 0.14, gy); ctx.closePath(); ctx.fill()
      gr = ctx.createRadialGradient(cx, gy, 0, cx, gy, m * 0.42); gr.addColorStop(0, 'rgba(242,194,122,.55)'); gr.addColorStop(0.4, 'rgba(236,110,140,.18)'); gr.addColorStop(1, 'rgba(236,110,140,0)')
      ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(cx, gy, m * 0.42, m * 0.07, 0, 0, 6.283); ctx.fill()
      for (const p of P) {
        const X = p.tx * cw + p.tz * sw, Z = -p.tx * sw + p.tz * cw, Y = p.ty * cp - Z * sp, Z2 = p.ty * sp + Z * cp, sc = Fz / (Fz + Z2)
        const sx = cx + X * m * sc + Math.sin(t * 1.3 + p.ph) * 0.8, sy = cy + Y * m * sc + Math.cos(t * 1.1 + p.ph) * 0.8
        p.vx += (sx - p.x) * 0.07; p.vy += (sy - p.y) * 0.07
        const dx = p.x - mx, dy = p.y - my, dd = dx * dx + dy * dy
        if (dd < 5000) { const fo = ((5000 - dd) / 5000) * 2.4, l = Math.sqrt(dd) || 1; p.vx += (dx / l) * fo; p.vy += (dy / l) * fo }
        p.vx *= 0.8; p.vy *= 0.8; p.x += p.vx; p.y += p.vy
        ctx.globalAlpha = Z2 < 0 ? 0.95 : 0.5
        const s = p.s * sc * 1.2
        ctx.fillStyle = pal[p.c]; ctx.fillRect(p.x - s / 2, p.y - s / 2, s, s)
      }
      ctx.globalAlpha = 1
    }

    /* drifting dust behind the section */
    const dc = q('#dust'), dctx = dc.getContext('2d'), D = []
    let DW = 0, DH = 0
    const sizeDust = () => {
      const r = dc.getBoundingClientRect()
      if (!r.width) return
      DW = r.width; DH = r.height; dc.width = Math.round(DW); dc.height = Math.round(DH)
      if (!D.length) for (let i = 0; i < 46; i++) D.push({ x: Math.random() * DW, y: Math.random() * DH, r: Math.random() * 2 + 0.6, v: Math.random() * 14 + 5, a: Math.random() * 0.28 + 0.08, c: Math.random() < 0.7 ? 0 : 1, ph: Math.random() * 6.28 })
    }
    const drawDust = (dt, t) => {
      if (!DW) return
      dctx.clearRect(0, 0, DW, DH)
      const dc2 = isDark() ? ['242,194,122', '232,96,136'] : ['200,146,70', '176,51,81']
      for (const d of D) {
        if (!reduce) d.y -= d.v * dt
        if (d.y < -10) { d.y = DH + 10; d.x = Math.random() * DW }
        dctx.fillStyle = `rgba(${dc2[d.c]},${d.a})`; dctx.beginPath(); dctx.arc(d.x + Math.sin(t * 0.3 + d.ph) * 12, d.y, d.r, 0, 6.283); dctx.fill()
      }
    }

    /* two rings around Gracy: features outside, the active feature's services inside */
    const tiles = qa('.tile'), sats = qa('.sat'), comets = qa('.comet')
    let RG = { rx: 0 }
    const ringGeo = () => {
      const r = sstage.getBoundingClientRect()
      if (!r.width) return
      const cx = r.width / 2, abs = r.left + cx, m = mobile()
      const cy = r.height * (m ? 0.56 : 0.53)
      let rx = m ? Math.min(window.innerWidth / 2 - 34, 230) : Math.min(r.width * 0.98, 310, window.innerWidth - abs - 28, abs - window.innerWidth * 0.5 - 12)
      if (!m) rx = Math.max(rx, r.width * 0.55)
      const ry = rx * (m ? 0.34 : 0.3)
      RG = { cx, cy, rx, ry, h: r.height }
      const d = { rback: `M${cx - rx} ${cy}A${rx} ${ry} 0 0 1 ${cx + rx} ${cy}`, rfront: `M${cx + rx} ${cy}A${rx} ${ry} 0 0 1 ${cx - rx} ${cy}` }
      for (const id of ['rback', 'rfront']) {
        const svg = q('#' + id)
        svg.setAttribute('viewBox', `0 0 ${r.width} ${r.height}`)
        svg.querySelectorAll('path').forEach((p) => p.setAttribute('d', d[id]))
        const lg = svg.querySelector('linearGradient')
        lg.setAttribute('x1', cx - rx); lg.setAttribute('x2', cx + rx); lg.setAttribute('y1', cy); lg.setAttribute('y2', cy)
      }
    }
    let rb = 0, rbT = 0
    const SLOT = Math.PI / 2 - 0.6
    const drawRings = (t) => {
      if (!RG.rx) return
      rb += (rbT - rb) * 0.07
      const b = rb + (reduce ? 0 : Math.sin(t * 0.5) * 0.05), { cx, cy, rx, ry, h } = RG
      tiles.forEach((e, j) => {
        const a = b + (j * 6.2832) / N, z = Math.sin(a), x = cx + Math.cos(a) * rx, y = cy + z * ry + (reduce ? 0 : Math.sin(t * 1.4 + j) * 3), s = (0.68 + (0.32 * (z + 1)) / 2) * (j === cat ? 1.22 : 1)
        e.style.transform = `translate(${x}px,${y}px) scale(${s})`; e.style.opacity = 0.38 + (0.62 * (z + 1)) / 2; e.style.zIndex = z > 0 ? 4 : 1
      })
      const r2 = rx * 0.5, q2 = ry * 0.75, Tt = -0.22, ct = Math.cos(Tt), st = Math.sin(Tt), c2 = h * 0.4, sb = reduce ? 0 : -t * 0.45
      sats.forEach((e, j) => {
        const a = sb + (j * 6.2832) / sats.length, X = Math.cos(a) * r2, Y = Math.sin(a) * q2, z = Math.sin(a)
        e.style.transform = `translate(${cx + X * ct - Y * st}px,${c2 + X * st + Y * ct}px) scale(${0.72 + (0.28 * (z + 1)) / 2})`; e.style.opacity = 0.3 + (0.7 * (z + 1)) / 2; e.style.zIndex = z > 0 ? 4 : 1
      })
      comets.forEach((e, j) => {
        const a = (reduce ? 0 : t * 0.7) + j * Math.PI, z = Math.sin(a)
        e.style.transform = `translate(${cx + Math.cos(a) * rx}px,${cy + z * ry}px) scale(${0.6 + (0.4 * (z + 1)) / 2})`; e.style.zIndex = z > 0 ? 4 : 1; e.style.opacity = 0.45 + (0.55 * (z + 1)) / 2
      })
    }

    /* gold sparks rising from Gracy's palm while she presents (timed to the clip itself) */
    const spk = q('#spk'), spx = spk.getContext('2d'), SPK = []
    let SKW = 0, SKH = 0, spkAcc = 0, spkDirty = false
    const sizeSpk = () => {
      const r = spk.getBoundingClientRect()
      if (!r.width) return
      const d = Math.min(2, window.devicePixelRatio || 1)
      SKW = r.width; SKH = r.height; spk.width = Math.round(SKW * d); spk.height = Math.round(SKH * d); spx.setTransform(d, 0, 0, d, 0, 0)
    }
    const drawSpk = (dt, t) => {
      if (!SKW) return
      const a = sg.querySelector('video.act'), ws = SKW / 1.5, hs = SKH / 0.75, kk = hs / 600, px = ws * 1.02, py = hs * 0.455
      const ctm = !reduce && sg._acting && !a.paused && /gracy-present\.webm$/.test(a.getAttribute('src') || '') ? a.currentTime : -1
      const glow = ctm < 1.45 || ctm > 3.95 ? 0 : Math.min(1, (ctm - 1.45) / 0.35, (3.95 - ctm) / 0.5)
      if (ctm > 1.8 && ctm < 3.2) {
        spkAcc += dt * 20
        while (spkAcc >= 1) { spkAcc--; SPK.push({ x: px + (Math.random() - 0.5) * 16 * kk, y: py - 3 * kk, vx: (Math.random() * -48 + 16) * kk, vy: -(Math.random() * 70 + 50) * kk, l: 0, L: Math.random() * 0.9 + 1.1, r: (Math.random() * 1.3 + 0.6) * kk, ph: Math.random() * 6.28, st: Math.random() < 0.22 }) }
      }
      if (!SPK.length && !glow) { if (spkDirty) { spx.clearRect(0, 0, SKW, SKH); spkDirty = false } return }
      spx.clearRect(0, 0, SKW, SKH); spkDirty = true
      if (glow) { const g = spx.createRadialGradient(px, py - 5 * kk, 0, px, py - 5 * kk, 32 * kk); g.addColorStop(0, `rgba(242,194,122,${0.5 * glow})`); g.addColorStop(1, 'rgba(242,194,122,0)'); spx.fillStyle = g; spx.fillRect(px - 32 * kk, py - 37 * kk, 64 * kk, 64 * kk) }
      for (let j = SPK.length - 1; j >= 0; j--) {
        const p = SPK[j]
        p.l += dt
        if (p.l >= p.L) { SPK.splice(j, 1); continue }
        p.vx *= 0.985; p.vy *= 0.985; p.x += p.vx * dt; p.y += p.vy * dt
        const al = Math.sin((p.l / p.L) * Math.PI) * (0.65 + 0.35 * Math.sin(t * 18 + p.ph))
        if (p.st) { const s = p.r * 4.5; spx.strokeStyle = `rgba(214,150,64,${al})`; spx.lineWidth = 0.8 * kk; spx.beginPath(); spx.moveTo(p.x - s, p.y); spx.lineTo(p.x + s, p.y); spx.moveTo(p.x, p.y - s); spx.lineTo(p.x, p.y + s); spx.stroke() }
        spx.fillStyle = `rgba(242,194,122,${al * 0.5})`; spx.beginPath(); spx.arc(p.x, p.y, p.r * 2.6, 0, 6.283); spx.fill()
        spx.fillStyle = `rgba(226,160,72,${al})`; spx.beginPath(); spx.arc(p.x, p.y, p.r, 0, 6.283); spx.fill()
      }
    }

    /* the feature panel: scrambled title, tagline, description, chips */
    const scramble = (el, text) => {
      cancelAnimationFrame(el._r)
      if (reduce) { el.textContent = text; return }
      let f = 0
      const run = () => {
        f++
        let o = ''
        for (let i = 0; i < text.length; i++) { const ch = text[i]; o += ch === ' ' ? ' ' : f / 2 > i ? ch : POOL[(Math.random() * POOL.length) | 0] }
        el.textContent = o
        if (f / 2 <= text.length) el._r = requestAnimationFrame(run); else el.textContent = text
      }
      run()
    }
    const dots = qa('#dots i'), sword = q('#sword'), cdesc = q('#cdesc')
    let wT = 0, dT = 0
    const setCat = (kk, force = false) => {
      if (kk === cat && !force) return
      cat = kk
      const f = FEATURES[kk], c = copy.current[kk]
      scramble(q('#cname'), c.n); q('#ctg').textContent = c.tg; q('#cka').textContent = `${f.ka} · ${c.kl}`
      cdesc.style.opacity = 0; clearTimeout(dT); dT = setTimeout(() => { cdesc.textContent = c.d; cdesc.style.opacity = 1 }, 180)
      q('#chips').innerHTML = ''
      c.s.forEach((t, j) => { const s = document.createElement('span'); s.style.animationDelay = `${0.15 + j * 0.06}s`; s.textContent = t; q('#chips').appendChild(s) })
      dots.forEach((x, j) => x.classList.toggle('on', j <= kk)); q('#snum').textContent = String(kk + 1).padStart(2, '0')
      target(f.i)
      let tt = SLOT - (kk * 6.2832) / N
      while (tt - rb > Math.PI) tt -= 6.2832
      while (rb - tt > Math.PI) tt += 6.2832
      rbT = tt
      tiles.forEach((e, j) => e.classList.toggle('hot', j === kk))
      sats.forEach((e, j) => { e.firstChild.textContent = f.sub[j % f.sub.length]; e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop') })
      root.style.setProperty('--a1', f.a1); root.style.setProperty('--a2', f.a2)
      sword.classList.add('out'); clearTimeout(wT)
      wT = setTimeout(() => { sword.textContent = f.ka; sword.style.fontSize = `${Math.min(window.innerWidth * (mobile() ? 0.26 : 0.13), 200) * Math.min(1, 5.2 / f.ka.length)}px`; sword.classList.remove('out') }, 420)
      if (svcState.landed && svcOn) act(sg, 'present')
      setK(kk)
    }
    api.current = { refresh: () => { if (cat >= 0) setCat(cat, true) } }
    offs.push(() => { clearTimeout(wT); clearTimeout(dT); cancelAnimationFrame(q('#cname')._r); api.current = null })

    const io = new IntersectionObserver((es) => { svcOn = es[0].isIntersecting; if (svcOn && cat < 0) setCat(0) })
    io.observe(root)
    offs.push(() => io.disconnect())

    ScrollTrigger.create({
      trigger: root, id: 'svc', start: 'top top', end: () => '+=' + window.innerHeight * N * 0.8, pin: true, scrub: true,
      onUpdate: (s) => { setCat(Math.min(N - 1, Math.floor(s.progress * N * 0.9999))); q('#svcbar').style.transform = `scaleX(${s.progress})` },
    })
    ScrollTrigger.addEventListener('refresh', ringGeo)
    offs.push(() => ScrollTrigger.removeEventListener('refresh', ringGeo))

    const tick = (time, dms) => {
      if (!svcOn) return
      const dt = Math.min(0.05, dms / 1000)
      if (!mobile()) drawHolo(time) // phones: Gracy and the orbit take the space instead
      drawDust(dt, time); drawRings(time); drawSpk(dt, time)
    }
    gsap.ticker.add(tick)
    offs.push(() => gsap.ticker.remove(tick))

    // phones: Gracy's stage sits where the hologram is on desktop (between the heading and the panel)
    const placeStage = () => {
      if (!mobile()) { sstage.style.top = ''; sstage.style.height = ''; return }
      const h = holo.getBoundingClientRect(), s = root.getBoundingClientRect()
      sstage.style.top = `${Math.round(h.top - s.top)}px`; sstage.style.height = `${Math.round(Math.max(200, h.height))}px`
    }
    const fit = () => { placeStage(); sizeCv(); sizeDust(); ringGeo(); sizeSpk() }
    const ro = new ResizeObserver(fit)
    ro.observe(holo); ro.observe(sstage)
    window.addEventListener('resize', fit)
    offs.push(() => { ro.disconnect(); window.removeEventListener('resize', fit) })
    fit()

    return () => offs.forEach((f) => f())
  }, { scope: ref })

  // language switch: redraw the current feature in the new language
  useEffect(() => { api.current?.refresh() }, [F])

  const ringDefs = (id, op) => (
    <>
      <defs><linearGradient id={id} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#d49a4c" stopOpacity="0" /><stop offset=".5" stopColor="#d49a4c" stopOpacity={op} /><stop offset="1" stopColor="#d49a4c" stopOpacity="0" /></linearGradient></defs>
      <path className="gl" stroke={`url(#${id})`} /><path className="ln" stroke={`url(#${id})`} />
    </>
  )
  return (
    <section id="services" ref={ref}>
      <div className="sbg" aria-hidden="true"><div className="aura" /><div className="beam" /><div className="word" id="sword">სერვისები</div><div className="floor" /><canvas id="dust" /></div>
      <div className="svc">
        <div className="svc-head">
          <h2 className="h2"><Rich s={all.home.services.title} /></h2>
          <div className="sprog"><span><b id="snum">01</b> / 06</span><div className="dots" id="dots">{FEATURES.map((f) => <i key={f.i} />)}</div></div>
        </div>
        <div className="morph">
          <div className="holo"><canvas id="pcv" aria-hidden="true" /></div>
          <div className="cat" aria-live="polite">
            <div className="ka" id="cka" /><h3 id="cname" /><p className="tg" id="ctg" /><p id="cdesc" /><div className="chips" id="chips" />
            {k >= 0 && <Link className="catgo" to={FEATURES[k].to}>{F[k].link}<Ic n="arrow_forward" /></Link>}
          </div>
        </div>
      </div>
      <div className="sstage" id="sstage">
        <div className="disc" id="sdisc" />
        <svg className="ring back" id="rback" aria-hidden="true">{ringDefs('rgb', 0.45)}</svg>
        <Gracy id="sgracy" />
        <svg className="ring front" id="rfront" aria-hidden="true">{ringDefs('rgf', 0.95)}</svg>
        <div className="tiles" id="tiles">
          {FEATURES.map((f, i) => <div className="tile" key={f.i}><Ic n={f.i} /><span className="lbl">{F[i].sn}</span></div>)}
          {FEATURES.map((f) => <div className="sat" key={`s${f.i}`}><span className="ms" aria-hidden="true" /></div>)}
          <div className="comet" /><div className="comet" />
        </div>
        <canvas className="spk" id="spk" aria-hidden="true" />
      </div>
      <div className="svc-bar" id="svcbar" />
    </section>
  )
}
