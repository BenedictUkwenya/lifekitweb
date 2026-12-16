import { useRef } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { A, reduce } from '../lib/env'
import { Rich, useCopy } from '../lib/copy'
import { scrollToTarget } from '../lib/lenis'
import { GEO_CLIPS } from '../data'

/** Pinned flight across Georgia: scrolling scrubs through drone footage, Gracy comments at each stop. */
export default function GeorgiaFlight({ id = 'georgia' }) {
  const c = useCopy().home.georgia
  const ref = useRef(null)
  const K = GEO_CLIPS.length

  useGSAP(() => {
    const root = ref.current
    const vids = [...root.querySelectorAll('.film video')]
    const stops = [...root.querySelectorAll('.gstop')]
    const btns = [...root.querySelectorAll('.grail button')]
    const intro = root.querySelector('.gintro')
    const wake = (v) => {
      if (v.preload !== 'auto') { v.preload = 'auto'; v.load() }
      if (!v._u) { v._u = 1; const p = v.play(); if (p && p.then) p.then(() => v.pause()).catch(() => {}) }
    }
    const show = (u) => {
      const ci = Math.min(K - 1, Math.floor(u)), f = u - ci
      vids.forEach((v, i) => {
        let o = 0
        if (i === ci) o = 1
        else if (i === ci + 1 && f > 0.82) o = (f - 0.82) / 0.18
        o = o * o * (3 - 2 * o)
        v.style.opacity = o
        if (i === ci || i === ci + 1) {
          wake(v)
          const lf = i === ci ? f : 0
          if (v.duration) { const tt = Math.min(v.duration - 0.05, lf * v.duration); if (!v.seeking && Math.abs(v.currentTime - tt) > 1 / 30) v.currentTime = tt }
          if (!reduce) v.style.transform = `scale(${1.1 - 0.08 * lf})`
        }
      })
      stops.forEach((el, i) => {
        let o = 0
        if (i === ci) o = Math.min((f - (i ? 0.04 : 0.3)) / 0.12, i === K - 1 ? 1 : (0.86 - f) / 0.1)
        o = Math.max(0, Math.min(1, o))
        el.style.opacity = o
        el.style.transform = `translateY(${(1 - o) * 26}px)`
      })
      intro.style.opacity = ci === 0 ? Math.max(0, Math.min(1, (0.26 - f) / 0.1)) : 0
      btns.forEach((b, i) => b.classList.toggle('on', i === ci))
    }
    const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { wake(vids[0]); wake(vids[1]) } }, { rootMargin: '100% 0px' })
    io.observe(root)
    const st = ScrollTrigger.create({ trigger: root, start: 'top top', end: () => '+=' + window.innerHeight * K * 1.05, pin: true, scrub: true, onUpdate: (s) => show(s.progress * K * 0.9999) })
    const clicks = btns.map((b, i) => {
      const f = () => scrollToTarget(st.start + ((i + 0.5) / K) * (st.end - st.start))
      b.addEventListener('click', f)
      return () => b.removeEventListener('click', f)
    })
    show(0)
    return () => { io.disconnect(); clicks.forEach((f) => f()); vids.forEach((v) => v.pause()) }
  }, { scope: ref })

  return (
    <section id={id} className="geo" ref={ref} data-navdark="">
      <div className="film" role="img" aria-label={c.aria}>
        {GEO_CLIPS.map((v) => <video key={v} muted playsInline preload="none" poster={`${A}${v}.jpg`} src={`${A}${v}.mp4`} />)}
      </div>
      <div className="gveil" />
      <div className="gintro"><h2 className="h2"><Rich s={c.title} /></h2><p className="lead" style={{ marginTop: 16 }}>{c.lead}</p></div>
      {c.stops.map(([ka, name, say]) => (
        <div className="gstop" key={name}>
          <div className="kn">{ka}</div><h3>{name}</h3>
          <div className="gq"><img src={`${A}gracy-face.webp`} alt="" /><p><b>Gracy</b>{say}</p></div>
        </div>
      ))}
      <nav className="grail" aria-label={c.rail}>{c.stops.map(([, name]) => <button type="button" key={name}><i />{name}</button>)}</nav>
    </section>
  )
}
