import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Rich, useCopy } from '../lib/copy'
import { track } from '../lib/api'
import { Mark } from './Logo'
import { Ic } from './ui'

const KEY = 'lk_dock' // 'min' once someone closes it
const HIDE = ['/early-access', '/providers/apply', '/request', '/contact'] // pages that are already the form
const readOpen = () => { try { return localStorage.getItem(KEY) !== 'min' } catch { return true } }

/**
 * Floating "Join the waitlist / Become a provider" dock. It slides in once the
 * first screen is behind you, steps aside for the footer and for sections with
 * their own form ([data-nodock]), and switches to the provider message over
 * sections marked [data-dock="provider"]. × folds it into a small orb that
 * opens it again; the choice is remembered on this device.
 */
export default function Dock() {
  const { pathname } = useLocation()
  const c = useCopy().dock
  const [past, setPast] = useState(false)
  const [blocked, setBlocked] = useState(false)
  const [proZone, setProZone] = useState(false)
  const [open, setOpen] = useState(readOpen)
  const orb = useRef(null), first = useRef(null), txt = useRef(null)
  const off = HIDE.includes(pathname)
  const pro = proZone || pathname === '/providers'
  const shown = !off && past && !blocked

  useEffect(() => {
    const on = () => setPast(window.scrollY > Math.min(window.innerHeight * 0.85, 900))
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [pathname])

  useEffect(() => {
    const stop = new Set(), pros = new Set()
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => {
        const set = e.target.matches('[data-dock="provider"]') ? pros : stop
        if (e.isIntersecting) set.add(e.target); else set.delete(e.target)
      })
      setBlocked(stop.size > 0)
      setProZone(pros.size > 0)
    }, { rootMargin: '0px 0px -18% 0px' })
    const look = () => document.querySelectorAll('footer.foot, [data-nodock], [data-dock="provider"]').forEach((el) => io.observe(el))
    const t1 = setTimeout(look, 120), t2 = setTimeout(look, 1400) // pages render their sections after the route change
    return () => { clearTimeout(t1); clearTimeout(t2); io.disconnect(); setBlocked(false); setProZone(false) }
  }, [pathname])

  // Size the text column to the message on show so the bar glides between the two lengths.
  useLayoutEffect(() => {
    const el = txt.current
    if (!el) return
    let live = true
    const fit = () => {
      if (!live) return
      const w = Math.max(0, ...[...el.querySelectorAll('.on')].map((s) => s.offsetWidth))
      if (w) el.style.setProperty('--tw', `${Math.ceil(w) + 2}px`)
    }
    fit()
    document.fonts?.ready.then(fit)
    return () => { live = false }
  }, [pro, c])

  const toggle = (v) => {
    setOpen(v)
    try { if (v) localStorage.removeItem(KEY); else localStorage.setItem(KEY, 'min') } catch { /* private mode */ }
    track('dock_toggle', { open: v })
    requestAnimationFrame(() => (v ? first.current : orb.current)?.focus({ preventScroll: true }))
  }
  const go = (to) => () => track('dock_cta', { to, variant: pro ? 'provider' : 'waitlist' })

  return (
    <aside className={`dock${shown ? ' shown' : ''}${open ? ' open' : ' min'}${pro ? ' pro' : ''}`} aria-label={c.label} inert={!shown}>
      <div className="dock-bar" inert={!open}>
        <span className="dock-mark" aria-hidden="true"><Mark /></span>
        <div ref={txt} className="dock-txt">
          <div className="dock-k">
            <span className={pro ? '' : 'on'}><i className="dock-live" />{c.kicker}</span>
            <span className={pro ? 'on' : ''}><Ic n="storefront" />{c.pKicker}</span>
          </div>
          <div className="dock-t">
            <span className={pro ? '' : 'on'}><Rich s={c.title} /></span>
            <span className={pro ? 'on' : ''}><Rich s={c.pTitle} /></span>
          </div>
        </div>
        <Link ref={pro ? undefined : first} className="dock-b a" to="/early-access" onClick={go('early_access')}><span>{c.join}</span><Ic n="arrow_forward" /></Link>
        <Link ref={pro ? first : undefined} className="dock-b b" to="/providers/apply" onClick={go('provider_apply')}><span>{c.provider}</span><Ic n="arrow_forward" /></Link>
        <button type="button" className="dock-x" aria-label={c.close} onClick={() => toggle(false)}><Ic n="close" /></button>
      </div>
      <button ref={orb} type="button" className="dock-orb" aria-label={c.open} inert={open} onClick={() => toggle(true)}>
        <span className="dock-orb-l" aria-hidden="true">{pro ? c.provider : c.join}</span>
        <span className="dock-orb-m" aria-hidden="true"><Mark /><i /></span>
      </button>
    </aside>
  )
}
