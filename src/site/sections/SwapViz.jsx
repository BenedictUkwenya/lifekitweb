import { useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { useCopy } from '../lib/copy'
import { reduce } from '../lib/env'
import { SWAP_IDEAS } from '../data'
import { Ic } from '../components/ui'

const AV = [['#b03351', '#3f7fa3'], ['#c46b2c', '#5b6fd0'], ['#2f8f6b', '#a3426a'], ['#6f4bb3', '#b07a3a'], ['#3a7d8c', '#c2416a'], ['#5d8a3a', '#7a4fb0']]
const SPARKS = 14
const TAIL = 0.55 // comet tail behind a flying chip, as a share of its route

/**
 * Skill Swap, animated: both offers fly into Gracy's core, she matches them and
 * each one shoots out into the other person's "wants". Mutual match, swap
 * agreed, then the next example pair. Reduced motion shows the finished state;
 * the buttons pick a pair.
 */
export default function SwapViz() {
  const all = useCopy()
  const c = all.home.swap
  const ideas = all.swapPage.ideas
  const N = Math.min(ideas.length, SWAP_IDEAS.length)
  const [k, setK] = useState(0)
  const ref = useRef(null)
  const [sa, sb] = ideas[k]
  const [ia, ib] = SWAP_IDEAS[k]
  const pa = c.people[(2 * k) % c.people.length], pb = c.people[(2 * k + 1) % c.people.length]

  useGSAP(() => {
    const root = ref.current
    const q = (s) => root.querySelector(s), qa = (s) => [...root.querySelectorAll(s)]
    const stage = q('.sx-stage'), core = q('.sx-core'), label = q('.sx-label'), ticket = q('.sx-ticket')
    const cards = qa('.sx-card'), wants = qa('.sx-want'), trails = qa('.sx-trail'), flies = qa('.sx-fly'), sparks = qa('.sx-spark')
    const ring = q('.sx-ring .p'), arrows = q('.sx-i.wait .ms')
    const reset = () => { wants.forEach((w) => w.classList.remove('on')); core.classList.remove('ok', 'busy'); label.classList.remove('ok') }
    const finish = () => { wants.forEach((w) => w.classList.add('on')); core.classList.add('ok'); label.classList.add('ok') }

    // routes 0/1: each offer into Gracy's core, bowing up; 2/3: out of the core into
    // the other person's "wants", swooping down. Lengths are in px (no pathLength:
    // browsers disagree on whether it scales getPointAtLength).
    const box = (el) => { const r = el.getBoundingClientRect(), s = stage.getBoundingClientRect(); return { x: r.left - s.left + r.width / 2, y: r.top - s.top + r.height / 2 } }
    const curve = (p, e, dir) => {
      const dx = e.x - p.x, dy = e.y - p.y, len = Math.hypot(dx, dy) || 1, b = Math.min(90, len * 0.32)
      let nx = -dy / len, ny = dx / len
      if ((ny || 1) * dir < 0) { nx = -nx; ny = -ny }
      return `M${p.x} ${p.y}Q${(p.x + e.x) / 2 + nx * b} ${(p.y + e.y) / 2 + ny * b} ${e.x} ${e.y}`
    }
    let L = [1, 1, 1, 1]
    const layout = () => {
      const s = stage.getBoundingClientRect(), c = box(core)
      q('.sx-trails').setAttribute('viewBox', `0 0 ${s.width} ${s.height}`)
      const off = [box(q('.sx-card.a .sx-off')), box(q('.sx-card.b .sx-off'))]
      const want = [box(q('.sx-card.b .sx-want')), box(q('.sx-card.a .sx-want'))]
      ;[curve(off[0], c, -1), curve(off[1], c, -1), curve(c, want[0], 1), curve(c, want[1], 1)].forEach((d, i) => trails[i].setAttribute('d', d))
      L = trails.map((p) => p.getTotalLength() || 1)
    }
    // the visible stretch of route r is [h - l, h], both as shares of its length
    const tail = (r, h, l) => { const n = L[r], st = trails[r].style; st.strokeDasharray = `${l * n} ${n * 2 + 10}`; st.strokeDashoffset = `${(l - h) * n}` }
    const place = (i, r, t, s, a) => {
      const f = flies[i], pt = trails[r].getPointAtLength(t * L[r])
      gsap.set(f, { x: pt.x - f.offsetWidth / 2, y: pt.y - f.offsetHeight / 2, scale: s, autoAlpha: a, rotation: Math.sin(Math.PI * t) * (i ? -6 : 6) })
    }
    layout()
    reset()
    trails.forEach((p) => { p.style.opacity = 0 })
    const ro = new ResizeObserver(layout)
    ro.observe(stage)

    if (reduce) { finish(); gsap.set(ring, { strokeDashoffset: 0 }); gsap.set(ticket, { autoAlpha: 1 }); return () => ro.disconnect() }
    const tl = gsap.timeline({ paused: true, onComplete: () => setK((x) => (x + 1) % N) })
    // chip i flies route r; inward it lifts off and shrinks into the core, outward it grows out of it
    const fly = (i, r, at, dur, ease, inward) => {
      const o = { t: 0 }, z = { l: TAIL }
      tl.to(o, {
        t: 1, duration: dur, ease,
        onStart: () => { trails[r].style.opacity = 1 },
        onUpdate: () => {
          const t = o.t
          place(i, r, t, inward ? 1.1 - 0.72 * t * t : 0.4 + 0.6 * Math.sqrt(t), inward ? Math.min(1, (1 - t) / 0.26) : Math.min(1, t / 0.2))
          tail(r, t, TAIL)
        },
      }, at)
      tl.to(z, { l: 0.001, duration: 0.32, ease: 'power2.in', onUpdate: () => tail(r, 1, z.l), onComplete: () => { trails[r].style.opacity = 0 } }, `${at}+=${dur}`)
    }
    tl.set(flies, { autoAlpha: 0 })
      .set(ticket, { autoAlpha: 0 })
      .set(ring, { strokeDashoffset: 1 })
      .fromTo(cards, { autoAlpha: 0, y: 22, scale: 0.96 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.7, stagger: 0.12, ease: 'power3.out' })
      .fromTo([core, label], { autoAlpha: 0, scale: 0.7 }, { autoAlpha: 1, scale: 1, duration: 0.6, ease: 'back.out(2)' }, '<0.15')
      .to(qa('.sx-off'), { scale: 1.08, duration: 0.22, yoyo: true, repeat: 1, ease: 'power2.out' }, '+=0.25')
      .add(layout) // cards are at rest now, so the routes are exact
      .addLabel('in', '+=0.02')
    fly(0, 0, 'in', 0.75, 'power2.in', true)
    fly(1, 1, 'in+=0.08', 0.75, 'power2.in', true)
    tl.addLabel('busy', 'in+=0.8')
      .add(() => core.classList.add('busy'), 'busy')
      .fromTo(core, { scale: 1 }, { scale: 1.12, duration: 0.18, yoyo: true, repeat: 1, ease: 'power2.out', immediateRender: false }, 'busy')
      .fromTo(arrows, { rotation: 0 }, { rotation: 180, duration: 0.75, ease: 'back.inOut(1.7)', immediateRender: false }, 'busy+=0.05')
      .to(ring, { strokeDashoffset: 0, duration: 1.05, ease: 'power1.inOut' }, 'busy')
      .addLabel('out', 'busy+=0.6')
    fly(0, 2, 'out', 0.85, 'power3.out', false)
    fly(1, 3, 'out+=0.08', 0.85, 'power3.out', false)
    tl.add(() => wants[1].classList.add('on'), 'out+=0.8')
      .add(() => wants[0].classList.add('on'), 'out+=0.88')
      .to(flies, { autoAlpha: 0, duration: 0.15 }, 'out+=0.86')
      .addLabel('match', 'out+=1.02')
      .add(() => { core.classList.remove('busy'); core.classList.add('ok'); label.classList.add('ok') }, 'match')
      .fromTo(core, { scale: 1 }, { scale: 1.16, duration: 0.2, yoyo: true, repeat: 1, ease: 'power2.out', immediateRender: false }, 'match')
      .fromTo(sparks, { x: 0, y: 0, scale: 0.2, autoAlpha: 1 }, {
        x: (i) => Math.cos((i / SPARKS) * 6.283 + 0.3) * (64 + (i % 3) * 22),
        y: (i) => Math.sin((i / SPARKS) * 6.283 + 0.3) * (64 + (i % 3) * 22),
        scale: 1, autoAlpha: 0, duration: 1, ease: 'power3.out', immediateRender: false,
      }, 'match')
      .fromTo(ticket, { autoAlpha: 0, y: 26, scale: 0.94 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.65, ease: 'back.out(1.7)', immediateRender: false }, 'match+=0.35')
      .to({}, { duration: 2.8 })
      .to([ticket, core, label, ...cards], { autoAlpha: 0, y: -12, duration: 0.45, stagger: 0.03, ease: 'power2.in' })

    const st = ScrollTrigger.create({ trigger: root, start: 'top 85%', end: 'bottom 10%', onToggle: (s) => (s.isActive ? tl.play() : tl.pause()) })
    if (st.isActive) tl.play()
    return () => ro.disconnect()
  }, { scope: ref, dependencies: [k], revertOnUpdate: true })

  const card = (side, [name, area], offer, want, io, iw, bg) => (
    <div className={`sx-card ${side}`}>
      <div className="sx-who"><span className="sx-av" style={{ background: bg }}>{name[0]}</span><span><b>{name}</b><small><Ic n="location_on" />{area}</small></span></div>
      <div className="sx-row"><span className="sx-lab">{c.offers}</span><span className="sx-off"><Ic n={io} />{offer}</span></div>
      <div className="sx-row"><span className="sx-lab">{c.wants}</span><span className="sx-want"><Ic n={iw} />{want}<Ic n="check" className="ok" /></span></div>
    </div>
  )

  return (
    <div className="sx rv" ref={ref}>
      <div className="sx-stage" role="img" aria-label={c.aria}>
        <svg className="sx-trails" aria-hidden="true">
          <defs>
            <linearGradient id="sxg"><stop offset="0" stopColor="#f2c27a" /><stop offset="1" stopColor="#e0567f" /></linearGradient>
          </defs>
          {[0, 1, 2, 3].map((i) => <path key={i} className="sx-trail" />)}
        </svg>
        {card('a', pa, sa, sb, ia, ib, AV[k % AV.length][0])}
        <div className="sx-mid">
          <div className="sx-core" aria-hidden="true">
            <svg className="sx-ring" viewBox="0 0 100 100"><circle className="bg" cx="50" cy="50" r="46" /><circle className="p" cx="50" cy="50" r="46" pathLength="1" /></svg>
            <span className="sx-i wait"><Ic n="sync_alt" /></span>
            <span className="sx-i done"><Ic n="handshake" /></span>
            {Array.from({ length: SPARKS }, (_, i) => <i key={i} className={`sx-spark${i % 3 === 0 ? ' st' : ''}`} />)}
          </div>
          <div className="sx-label" aria-hidden="true"><span className="wait">{c.matching}<span className="dots3"><i /><i /><i /></span></span><span className="done">{c.match}</span></div>
        </div>
        {card('b', pb, sb, sa, ib, ia, AV[k % AV.length][1])}
        <span className="sx-fly" aria-hidden="true"><Ic n={ia} />{sa}</span>
        <span className="sx-fly" aria-hidden="true"><Ic n={ib} />{sb}</span>
        <div className="sx-ticket" aria-hidden="true">
          <span className="tk-i"><Ic n="handshake" /></span>
          <span className="tk-t"><b>{c.agreed}</b><span>{sa}<Ic n="sync_alt" />{sb}</span><small>{c.scope}</small></span>
          <Ic n="check_circle" className="tk-ok" />
        </div>
      </div>
      <div className="sx-pairs">
        {ideas.slice(0, N).map(([a, b], i) => (
          <button key={a} type="button" className={i === k ? 'on' : undefined} aria-pressed={i === k} aria-label={`${c.pick}: ${a} / ${b}`} onClick={() => setK(i)}>
            <Ic n={SWAP_IDEAS[i][0]} /><Ic n={SWAP_IDEAS[i][1]} />
          </button>
        ))}
      </div>
      <div className="exl">{all.common.example}</div>
    </div>
  )
}
