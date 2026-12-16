import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { SITE_LANGS, useCopy, useLang } from '../lib/copy'
import { track } from '../lib/api'
import { setTheme, useTheme } from '../lib/theme'
import { Logo } from './Logo'

const LANGS = [['en', 'English', 'EN'], ['ka', 'ქართული', 'KA'], ['ru', 'Русский', 'RU'], ['ar', 'العربية', 'AR'], ['hi', 'हिन्दी', 'HI']]
const LINKS = [['/explore', 'explore'], ['/how-it-works', 'how'], ['/guides', 'guides'], ['/providers', 'providers']]

export default function Nav() {
  const c = useCopy().nav
  const lang = useLang()
  const { i18n } = useTranslation()
  const { pathname } = useLocation()
  const ref = useRef(null)
  const [open, setOpen] = useState(false)
  const [lopen, setLopen] = useState(false)
  const [solid, setSolid] = useState(false)
  const [dark, setDark] = useState(pathname === '/')
  const [tapped, setTapped] = useState(null)

  // Progress bar, solid background after scrolling, dark style over dark sections ([data-navdark]).
  useEffect(() => {
    const prog = document.getElementById('prog')
    const on = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight
      if (prog) prog.style.transform = `scaleX(${h > 0 ? Math.min(1, window.scrollY / h) : 0})`
      setSolid(window.scrollY > 40)
      let d = false
      document.querySelectorAll('[data-navdark]').forEach((s) => { const r = s.getBoundingClientRect(); if (r.top <= 40 && r.bottom >= 40) d = true })
      setDark(d)
    }
    on()
    const t = setTimeout(on, 150)
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => { clearTimeout(t); window.removeEventListener('scroll', on); window.removeEventListener('resize', on) }
  }, [pathname])

  // Close the menus when the page changes (adjusting state during render, no effect needed).
  const [seen, setSeen] = useState(pathname)
  if (seen !== pathname) { setSeen(pathname); setOpen(false); setLopen(false) }

  useEffect(() => {
    if (!open && !lopen) return
    const y0 = window.scrollY
    const out = (e) => { if (!ref.current?.contains(e.target)) { setOpen(false); setLopen(false) } }
    const scr = () => { if (Math.abs(window.scrollY - y0) > 80) setOpen(false) }
    const key = (e) => { if (e.key === 'Escape') { setOpen(false); setLopen(false) } }
    document.addEventListener('click', out)
    window.addEventListener('scroll', scr, { passive: true })
    window.addEventListener('keydown', key)
    return () => { document.removeEventListener('click', out); window.removeEventListener('scroll', scr); window.removeEventListener('keydown', key) }
  }, [open, lopen])

  const pick = (code) => {
    if (code === lang) return
    if (SITE_LANGS.includes(code)) { i18n.changeLanguage(code); setLopen(false); return }
    setTapped(code)
    setTimeout(() => setTapped((t) => (t === code ? null : t)), 1600)
  }
  const cur = LANGS.find((l) => l[0] === lang) || LANGS[0]
  const theme = useTheme()
  const flip = (e) => { e.stopPropagation(); setTheme(theme === 'dark' ? 'light' : 'dark', e.currentTarget); track('theme_toggle') }

  return (
    <header ref={ref} className={`nav${dark ? ' ondark' : ''}${solid ? ' solid' : ''}${open ? ' open' : ''}`} id="nav">
      <Link className="logo" to="/" aria-label={c.homeLabel}><Logo /></Link>
      <nav id="mainnav" aria-label="Main">
        {LINKS.map(([to, k]) => <NavLink key={to} to={to} onClick={() => setOpen(false)}>{c[k]}</NavLink>)}
        <div className="mtheme" role="group" aria-label={c.theme}>
          {['light', 'dark'].map((t) => (
            <button key={t} type="button" aria-pressed={theme === t} className={theme === t ? 'on' : undefined} onClick={(e) => { e.stopPropagation(); if (theme !== t) setTheme(t, e.currentTarget) }}>
              <span className="ms" aria-hidden="true">{t === 'dark' ? 'dark_mode' : 'light_mode'}</span>{c[t]}
            </button>
          ))}
        </div>
        <div className="mlang">
          <span className="ms" aria-hidden="true">language</span>
          {LANGS.map(([code, , short]) => (
            <button key={code} type="button" lang={code} className={`${code === lang ? 'on' : ''}${tapped === code ? ' tap' : ''}`} onClick={(e) => { e.stopPropagation(); pick(code) }}>
              {tapped === code ? c.soonShort : short}
            </button>
          ))}
        </div>
      </nav>
      <div className={`lang${lopen ? ' open' : ''}`} id="lang">
        <button className="lbtn" type="button" aria-haspopup="true" aria-expanded={lopen} aria-label={`${c.language}: ${cur[1]}`} onClick={(e) => { e.stopPropagation(); setLopen((o) => !o) }}>
          <span className="ms" aria-hidden="true">language</span>{cur[2]}
        </button>
        <div className="lmenu">
          {LANGS.map(([code, name]) => {
            const ready = SITE_LANGS.includes(code)
            return (
              <button key={code} type="button" lang={code} className={`${code === lang ? 'on' : ''}${tapped === code ? ' tap' : ''}`} aria-current={code === lang || undefined} onClick={(e) => { e.stopPropagation(); pick(code) }}>
                {name}{!ready && <small>{tapped === code ? c.soon : c.soonShort}</small>}
              </button>
            )
          })}
        </div>
      </div>
      <button className="tbtn" type="button" onClick={flip} aria-label={theme === 'dark' ? c.toLight : c.toDark} title={theme === 'dark' ? c.toLight : c.toDark}>
        <span className="ms sun" aria-hidden="true">light_mode</span><span className="ms moon" aria-hidden="true">dark_mode</span>
      </button>
      <Link className="btn main" to="/early-access" onClick={() => track('nav_cta')}>{c.cta}</Link>
      <button className="mbtn" type="button" aria-label={c.menu} aria-expanded={open} aria-controls="mainnav" onClick={(e) => { e.stopPropagation(); setOpen((o) => !o) }}>
        <span className="ms" aria-hidden="true">{open ? 'close' : 'menu'}</span>
      </button>
    </header>
  )
}
