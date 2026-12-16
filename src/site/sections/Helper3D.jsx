import { useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useCopy } from '../lib/copy'
import { finePointer, reduce } from '../lib/env'
import { Ic } from '../components/ui'

const hasWebGL2 = () => {
  try { return !!document.createElement('canvas').getContext('webgl2') } catch { return false }
}

/**
 * The Helpers spotlight in real 3D. three.js loads only when the section comes
 * near (its own chunk); without WebGL 2 the 2D sample dashboard (children)
 * shows instead. `focus` selects the points on the left, in the section: hovering
 * one brings its 3D object forward. `auto` assembles it on load instead of on
 * scroll, for page headers that are already in view.
 */
export default function Helper3D({ children, focus, auto = false, className = '' }) {
  const all = useCopy()
  const h = all.home.helpers
  const copy = useMemo(() => {
    const x = all.home.helpers
    return {
      hello: x.hello, you: x.you, week: x.dash.week, sample: all.common.sampleFigures, req: x.req, now: x.now,
      accept: x.accept, decline: x.decline, accepted: x.accepted, added: x.added, upcoming: x.upcoming,
      r1: x.dash.r1, r2: x.dash.r2, r3: x.dash.r3, comm: x.dash.comm, paid: x.paid, tile: x.tile,
    }
  }, [all])
  const box = useRef(null), cv = useRef(null), card = useRef(null), api = useRef(null), latest = useRef(copy)
  const [flat] = useState(() => !hasWebGL2())
  const [ready, setReady] = useState(false)

  useEffect(() => {
    latest.current = copy
    api.current?.setCopy(copy)
  }, [copy])

  useEffect(() => {
    if (flat) return
    const el = box.current
    let dead = false, st, io, tw
    const offs = []
    const on = (t, ev, fn) => { t.addEventListener(ev, fn); offs.push(() => t.removeEventListener(ev, fn)) }
    const start = async () => {
      const { createHelperScene } = await import('../three/helperScene')
      if (dead) return
      const s = await createHelperScene({ canvas: cv.current, card: card.current, copy: latest.current, reduce })
      if (dead) { s.dispose(); return }
      api.current = s
      setReady(true)
      if (auto) {
        const o = { p: 0 }
        tw = gsap.to(o, { p: 1, duration: 2.4, delay: 0.25, ease: 'power2.inOut', onUpdate: () => s.setIntro(o.p) })
      } else {
        // the scene assembles as it scrolls in
        st = ScrollTrigger.create({ trigger: el, start: 'top 92%', end: 'center 70%', onUpdate: (t) => s.setIntro(t.progress), onRefresh: (t) => s.setIntro(t.progress) })
        s.setIntro(st.progress)
      }
      io = new IntersectionObserver(([e]) => (e.isIntersecting ? s.play() : s.pause()), { rootMargin: '80px 0px' })
      io.observe(el)
      const ro = new ResizeObserver(() => s.resize())
      ro.observe(el)
      offs.push(() => ro.disconnect())
      if (finePointer) {
        on(el, 'pointermove', (e) => { const r = el.getBoundingClientRect(); s.setPointer((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5) })
        on(el, 'pointerleave', () => s.setPointer(0, 0))
      }
      if (focus) {
        ;[...(el.closest('section') || document).querySelectorAll(focus)].forEach((li, i) => {
          const pick = () => s.setFocus(i), drop = () => s.setFocus(-1)
          on(li, 'pointerenter', pick); on(li, 'pointerleave', drop); on(li, 'focusin', pick); on(li, 'focusout', drop)
        })
      }
    }
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { near.disconnect(); start() } }, { rootMargin: '700px 0px' })
    near.observe(el)
    return () => {
      dead = true
      near.disconnect(); io?.disconnect(); st?.kill(); tw?.kill()
      offs.forEach((f) => f())
      api.current?.dispose(); api.current = null
    }
  }, [flat, focus, auto])

  if (flat) return children
  return (
    <div ref={box} className={`h3d${ready ? ' on' : ''} ${className}`.trim()} role="img" aria-label={h.sample}>
      <canvas ref={cv} />
      <div ref={card} className="h3d-req" aria-hidden="true">
        <div className="h3d-flip">
          <div className="h3d-face">
            <span className="h3d-ic"><Ic n="translate" /></span>
            <span className="h3d-t"><small><i className="hs-ping" />{h.req[0]}</small><b>{h.req[1]}</b><span><Ic n="schedule" />{h.req[2]}</span></span>
            <span className="h3d-btn">{h.accept}</span>
          </div>
          <div className="h3d-face back">
            <span className="h3d-ok"><Ic n="check_circle" /></span>
            <span className="h3d-t"><b>{h.accepted}</b><span>{h.added}</span></span>
          </div>
        </div>
      </div>
      <span className="h3d-tag">{all.common.sample}</span>
    </div>
  )
}
