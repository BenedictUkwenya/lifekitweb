import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { A, reduce, wait } from '../lib/env'
import { useCopy } from '../lib/copy'
import { DEMO_LINKS } from '../data'
import { track } from '../lib/api'
import { Ic } from './ui'

/**
 * Scripted Gracy demo (clearly labelled as a preview): a question types itself,
 * then Gracy answers with links to real pages. Cycles while in view until the
 * visitor picks a question.
 */
export default function GracyDemo() {
  const c = useCopy().demo
  const ref = useRef(null)
  const [k, setK] = useState(-1)
  const [typed, setTyped] = useState('')
  const [shown, setShown] = useState(false)
  const tok = useRef(0)
  const auto = useRef(true)
  const items = c.items

  const play = async (i, t) => {
    const q = items[i].q
    setK(i); setShown(false); setTyped('')
    for (let n = 1; n <= q.length; n++) { if (t !== tok.current) return; setTyped(q.slice(0, n)); await wait(reduce ? 0 : 40) }
    await wait(reduce ? 0 : 450)
    if (t !== tok.current) return
    setShown(true)
  }

  useEffect(() => {
    const el = ref.current
    let on = false, running = false
    const loop = async () => {
      if (running) return
      running = true
      let i = 0
      while (on && auto.current) {
        const t = ++tok.current
        await play(i % items.length, t)
        await wait(4600)
        if (t !== tok.current) break
        i++
      }
      running = false
    }
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) loop() }, { threshold: 0.3 })
    io.observe(el)
    const live = tok // cleanup must bump the latest token, so read it then
    return () => { io.disconnect(); on = false; live.current++ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items])

  const pick = (i) => { auto.current = false; track('gracy_demo', { prompt: i }); play(i, ++tok.current) }
  const cur = k >= 0 ? items[k] : null

  return (
    <div className="demo rv" ref={ref}>
      <div className="dhead"><span>{c.head}</span><span className="pv">{c.pv}</span></div>
      <div className="dprompts">
        {items.map((it, i) => <button key={it.q} type="button" className={i === k ? 'on' : undefined} onClick={() => pick(i)}>{it.q}</button>)}
      </div>
      <div className="din" aria-hidden="true"><span>{typed}</span><b><Ic n="arrow_upward" /></b></div>
      <div className={`dout${shown ? ' on' : ''}`} aria-live="polite">
        <img src={`${A}gracy-face.webp`} alt="" />
        <div>
          <p>{shown && cur ? cur.a : ''}</p>
          <div className="dlinks">
            {shown && cur && cur.l.map((label, j) => {
              const [icon, to] = DEMO_LINKS[k][j]
              return <Link key={label} to={to}><Ic n={icon} />{label}</Link>
            })}
          </div>
        </div>
      </div>
      <div className="dlang">{c.disclaimer}</div>
    </div>
  )
}
