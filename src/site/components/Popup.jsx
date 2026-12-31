import { useEffect, useRef } from 'react'
import { getLenis } from '../lib/lenis'
import { Ic } from './ui'

/**
 * Gracy's message in the middle of the screen. `pop` is { icon, title, text, button };
 * a new object opens it. `onDone(pop)` runs once it closes, however it was closed.
 */
export default function Popup({ pop, onDone }) {
  const ref = useRef(null)
  useEffect(() => {
    if (!pop || ref.current.open) return
    ref.current.showModal()
    getLenis()?.stop() // the page behind stays still
  }, [pop])
  useEffect(() => () => getLenis()?.start(), [])

  const close = () => ref.current.close()
  return (
    <dialog ref={ref} className="bkpop" role="alertdialog" aria-labelledby="bkpop-t" aria-describedby="bkpop-d"
      onClick={(e) => { if (e.target === e.currentTarget) close() }}
      onClose={() => { getLenis()?.start(); onDone?.(pop) }}>
      {pop && (
        <div className="in">
          <span className="who" aria-hidden="true"><i /><b><Ic n={pop.icon} /></b></span>
          <h2 id="bkpop-t">{pop.title}</h2>
          <p id="bkpop-d">{pop.text}</p>
          <button type="button" className="btn main" autoFocus onClick={close}>{pop.button}</button>
        </div>
      )}
    </dialog>
  )
}
