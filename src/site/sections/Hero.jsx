import { Fragment, useMemo, useRef } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { A, clipSrc, isSafari, reduce } from '../lib/env'
import { useCopy } from '../lib/copy'
import { act, setLifted } from '../lib/gracy'
import { track } from '../lib/api'
import { HERO_CHIPS, REEL, REEL_MOBILE, SCRIPT } from '../data'
import { useSite } from '../lib/site'
import { Gracy, Ic } from '../components/ui'

/** Home hero: Georgia drone reel, Gracy's scripted minute, rotating headline. */
export default function Hero() {
  const all = useCopy()
  const c = all.home.hero
  const { go, setGo } = useSite()
  // First visit to /: the app-style splash from index.html stays up until the first clip loads.
  const first = useRef(!go && document.documentElement.classList.contains('lk-splash'))
  const ref = useRef(null)
  const copy = useRef(c)
  copy.current = c
  const RL = useMemo(() => (window.innerWidth < 700 ? REEL_MOBILE : REEL.map((_, i) => i)).map((i) => ({ ...REEL[i], n: i })), [])

  useGSAP(() => {
    const root = ref.current
    const q = (s) => root.querySelector(s)
    const qa = (s) => [...root.querySelectorAll(s)]
    const hg = q('#hgracy'), hb = q('#hbub'), hsay = q('#hsay'), hcard = q('#hcard'), hwho = q('#hwho')
    const timers = new Set()
    let alive = true
    const T = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); if (alive) fn() }, ms); timers.add(id); return id }

    /* ---- Gracy's minute ---- */
    let dOn = false, dClock = 0, dNext = 1.3, dK = 0, typer = 0, tmo = 0
    const say = (text, fx, me) => {
      clearInterval(typer); clearTimeout(tmo); hcard.classList.remove('on')
      hb.classList.toggle('me', !!me); hwho.textContent = me ? copy.current.you : 'Gracy'
      hb.classList.add('on'); hb.classList.remove('pop'); void hb.offsetWidth; hb.classList.add('pop')
      hsay.innerHTML = '<span class="dots3"><i></i><i></i><i></i></span>'
      tmo = setTimeout(() => {
        let n = 0
        hsay.textContent = ''
        typer = setInterval(() => {
          n++; hsay.textContent = text.slice(0, n)
          if (n >= text.length) { clearInterval(typer); if (fx === 'card') hcard.classList.add('on') }
        }, reduce ? 1 : me ? 32 : 24)
      }, reduce ? 0 : me ? 300 : 560)
    }
    const dramaStep = (dt) => {
      if (!dOn) return
      dClock += dt
      if (dClock < dNext) return
      const k = dK, s = SCRIPT[k]
      dNext = dClock + s.d
      dK = dK + 1 >= SCRIPT.length ? 1 : dK + 1
      if (s.act) { if (s.ad) T(() => { if (heroOn) act(hg, s.act) }, s.ad * 1000); else act(hg, s.act) }
      if (s.hide) { hb.classList.remove('on'); return }
      say(copy.current.script[k], s.fx, s.me)
      if (s.fx === 'langs') qa('#langs span').forEach((x, j) => { T(() => x.classList.add('lit'), 1000 + j * 420); T(() => x.classList.remove('lit'), 4600 + j * 300) })
      if (s.fx === 'cue') { const cue = q('#cue'); cue.classList.add('glow'); T(() => cue.classList.remove('glow'), 6500) }
    }

    /* ---- Georgia reel: every clip, about a minute ---- */
    const rv = qa('#reel video'), segB = qa('#segs b')
    let ri = 0, rc = 0, rq = false, rs = false, heroOn = true
    const rload = (v, i) => { if (v.dataset.i == i) return; v.dataset.i = i; v.poster = clipSrc(RL[i].v, 'jpg'); v.src = clipSrc(RL[i].v) }
    const rlabel = (i) => {
      const lt = q('#lt'); lt.style.opacity = 0
      T(() => { q('#lka').textContent = RL[i].ka; q('#len').textContent = copy.current.reel[RL[i].n]; lt.style.opacity = 1 }, 350)
    }
    const rgo = (i) => {
      const v = rv[rc], n = rv[1 - rc]
      rs = true; rload(n, i); n.preload = 'auto'
      try { n.currentTime = 0 } catch { /* not loaded yet */ }
      n.play().catch(() => {}); n.classList.remove('kb'); void n.offsetWidth; n.classList.add('on', 'kb'); v.classList.remove('on')
      ri = i; rlabel(i); segB.forEach((b, j) => { b.style.transform = `scaleX(${j < i ? 1 : 0})` })
      T(() => { v.pause(); rc = 1 - rc; rq = false; rs = false }, 1500)
    }
    const reelStep = () => {
      const v = rv[rc]
      if (rs || !v.duration) return
      const f = v.currentTime / v.duration
      segB[ri].style.transform = `scaleX(${f})`
      if (!rq && f > 0.25) { rq = true; const n = rv[1 - rc]; rload(n, (ri + 1) % RL.length); n.preload = 'auto'; n.load() }
      if (v.ended || v.duration - v.currentTime < 1.45) rgo((ri + 1) % RL.length)
    }
    const segClicks = qa('#segs i').map((s, j) => { const f = () => { if (j !== ri && !rs) rgo(j) }; s.addEventListener('click', f); return () => s.removeEventListener('click', f) })
    rload(rv[0], 0); rv[0].classList.add('on', 'kb')
    q('#lka').textContent = RL[0].ka; q('#len').textContent = copy.current.reel[RL[0].n]
    rv[0].play().catch(() => {})
    const io = new IntersectionObserver((es) => { heroOn = es[0].isIntersecting; const v = rv[rc]; if (heroOn) { if (!rs) v.play().catch(() => {}) } else v.pause() })
    io.observe(root)

    /* ---- splash: lift once the first clip can play (and the logo animation has finished) ---- */
    const splash = document.getElementById('lk-splash')
    const hideSplash = () => {
      if (!splash || !document.documentElement.classList.contains('lk-splash') || splash.classList.contains('out')) return
      splash.classList.add('out')
      setTimeout(() => { document.documentElement.classList.remove('lk-splash'); splash.classList.remove('out') }, 1300)
    }
    let lifted = false
    const lift = () => {
      if (lifted) return
      lifted = true
      if (!isSafari) T(() => ['explain', 'point', 'thumbs', 'turn', 'present'].forEach((n) => fetch(`${A}gracy-${n}.webm`).catch(() => {})), 2500)
      const wait = first.current && !reduce ? Math.max(250, 1350 - performance.now()) : 0
      T(() => { hideSplash(); T(() => { setLifted(true); setGo(true); dOn = true }, first.current && !reduce ? 380 : 0) }, wait)
    }
    if (first.current) {
      setLifted(false)
      rv[0].addEventListener('loadeddata', lift, { once: true })
      T(lift, 4500)
    } else lift()

    /* ---- rotating last word (static for screen readers and reduced motion) ---- */
    const rw = qa('#rot>span')
    let rk = 0
    const rot = !reduce && rw.length > 1 ? setInterval(() => {
      if (!heroOn || !lifted || document.hidden) return
      const a = rw[rk]; rk = (rk + 1) % rw.length; const b = rw[rk]
      a.classList.remove('on'); a.classList.add('out'); b.classList.remove('out'); b.classList.add('on')
      T(() => a.classList.remove('out'), 950)
    }, 2700) : 0

    /* ---- scroll: the reel zooms, the copy drifts up ---- */
    gsap.to(q('#reel'), { scale: 1.15, ease: 'none', scrollTrigger: { trigger: root, start: 'top top', end: 'bottom top', scrub: true } })
    gsap.to(q('.hero-copy'), { y: -120, opacity: 0, ease: 'none', scrollTrigger: { trigger: root, start: 'top top', end: 'bottom top', scrub: true } })
    gsap.to([q('#loc'), q('#cue')], { opacity: 0, ease: 'none', scrollTrigger: { trigger: root, start: 'top top', end: '25% top', scrub: true } })

    const tick = (_t, dms) => { if (heroOn) { reelStep(); dramaStep(Math.min(0.05, dms / 1000)) } }
    gsap.ticker.add(tick)

    return () => {
      alive = false
      gsap.ticker.remove(tick)
      timers.forEach(clearTimeout)
      clearInterval(typer); clearTimeout(tmo); clearInterval(rot)
      io.disconnect()
      segClicks.forEach((f) => f())
      rv.forEach((v) => { v.pause(); v.removeAttribute('src'); v.load() })
      setLifted(true)
      // left the home page before the splash lifted (not a dev StrictMode re-run): lift it now
      setTimeout(() => { if (!document.getElementById('hero')) hideSplash() }, 60)
    }
  }, { scope: ref })

  const words = c.title.split(/\s+/).filter(Boolean)
  return (
    <section id="hero" ref={ref} data-navdark="">
      <div className="reel" id="reel" aria-hidden="true"><video muted playsInline preload="auto" /><video muted playsInline preload="none" /></div>
      <div className="veil" /><div className="grain" />
      <div className="hero-in">
        <div className="hero-copy">
          <div className="launch"><i />{c.launch}</div>
          <h1>
            <span className="sr">{c.title} {c.words[0]}</span>
            <span className="split" aria-hidden="true">
              {words.map((w, i) => <Fragment key={i}><span className="w"><span style={{ transitionDelay: `${0.15 + i * 0.09}s` }}>{w}</span></span>{' '}</Fragment>)}
              <em className="rot" id="rot">{c.words.map((w, i) => <span key={i} className={i === 0 ? 'on' : undefined}>{w}</span>)}</em>
            </span>
          </h1>
          <p className="lead">{c.lead}</p>
          <div className="row">
            <Link className="btn main" to="/early-access" onClick={() => track('hero_cta', { cta: 'early_access' })}>{all.common.earlyAccess}</Link>
            <Link className="btn ghost" to="/providers" onClick={() => track('provider_cta', { from: 'hero' })}>{all.common.founding}</Link>
          </div>
          <div className="langs" id="langs">{c.askIn} <span>ქართული</span><span>English</span><span>Русский</span></div>
        </div>
      </div>
      <div className="hero-stage" id="hstage">
        <div className="disc" />
        <Gracy id="hgracy" alt={c.gracyAlt} eager />
        <div className="bubble" id="hbub" aria-hidden="true">
          <b id="hwho" /><span className="say" id="hsay" />
          <div className="hcard" id="hcard">{HERO_CHIPS.map((ic, i) => <span key={ic}><Ic n={ic} />{c.chips[i]}</span>)}</div>
          <small className="pv">{all.common.preview}</small>
        </div>
      </div>
      <div className="loc" id="loc" aria-hidden="true">
        <div className="segs" id="segs">{RL.map((r) => <i key={r.v} title={c.reel[r.n]}><b /></i>)}</div>
        <div className="lt" id="lt"><span className="lk" id="lka" /><span id="len" /></div>
      </div>
      <div className="cue" id="cue">{c.scroll}<b /></div>
    </section>
  )
}
