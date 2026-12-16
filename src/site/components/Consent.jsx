import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useCopy } from '../lib/copy'
import { consentChoice, setConsent } from '../lib/analytics'


/**
 * Cookie choice. Appears once, a moment after the page settles, until the visitor
 * accepts or declines. Declining keeps the cookieless analytics only (see analytics.js).
 */
export default function Consent() {
  const c = useCopy().consent
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const t = consentChoice() ? null : setTimeout(() => setOpen(true), 1600)
    const reopen = () => setOpen(true)
    window.addEventListener('lk:consent', reopen)
    return () => { clearTimeout(t); window.removeEventListener('lk:consent', reopen) }
  }, [])

  // On phones the banner takes the dock's place until it is answered.
  useEffect(() => {
    document.body.classList.toggle('lk-ck', open)
    return () => document.body.classList.remove('lk-ck')
  }, [open])

  if (!c) return null
  const choose = (yes) => { setConsent(yes); setOpen(false) }

  return (
    <aside className={`ck${open ? ' on' : ''}`} role="region" aria-label={c.label} inert={!open}>
      <span className="ck-ic ms" aria-hidden="true">cookie</span>
      <p>{c.text} <Link to="/privacy">{c.more}</Link></p>
      <div className="ck-b">
        <button type="button" className="ck-no" onClick={() => choose(false)}>{c.decline}</button>
        <button type="button" className="ck-yes" onClick={() => choose(true)}>{c.accept}</button>
      </div>
    </aside>
  )
}
