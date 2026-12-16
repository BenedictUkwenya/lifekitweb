import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { Rich, useCopy } from '../lib/copy'
import { track } from '../lib/api'
import { getLenis } from '../lib/lenis'
import { reduce } from '../lib/env'
import { setTheme, useTheme } from '../lib/theme'
import { CATS, CONTACT_EMAIL } from '../data'
import { Logo, Mark } from './Logo'
import { Ic } from './ui'
import { openConsent } from '../lib/analytics'

/** Site footer (always dark): two big calls to action, the full sitemap, city request and a giant wordmark. */
export default function Footer() {
  const all = useCopy()
  const c = all.footer
  const n = all.nav
  const theme = useTheme()
  const ref = useRef(null)

  // The giant wordmark rises in when the footer scrolls into view; the glow follows the pointer.
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add('in'); io.disconnect() } }, { threshold: 0.15 })
    io.observe(el)
    const move = (e) => {
      const r = el.getBoundingClientRect()
      el.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`)
      el.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`)
    }
    if (!reduce) el.addEventListener('pointermove', move)
    return () => { io.disconnect(); el.removeEventListener('pointermove', move) }
  }, [])

  const top = () => {
    const l = getLenis()
    if (l) l.scrollTo(0, { duration: 1.4 })
    else window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
  }

  const cols = [
    CATS.map((x) => [`/explore/${x.slug}`, all.cats[x.slug].name]),
    [['/how-it-works', c.how], ['/gracy', c.gracy], ['/skill-swap', c.swap], ['/georgia', c.georgia], ['/guides', c.guides], ['/faq', c.faq]],
    [['/about', c.about], ['/trust', c.trust], ['/contact', c.contact], ['/plans', c.plans]],
    [['/providers', c.providers], ['/providers/apply', c.apply], ['/login', c.login]],
  ]

  return (
    <footer ref={ref} className="foot" data-navdark="">
      <div className="fglow" aria-hidden="true" />
      <div className="fin">
        <div className="fcta">
          <div className="fcta-copy">
            <div className="fkick"><i />{c.kicker}</div>
            <h2 className="fh"><Rich s={c.ctaTitle} /></h2>
            <p>{c.ctaLead}</p>
          </div>
          <div className="fdoors">
            <Link className="fdoor a" to="/early-access" onClick={() => track('footer_cta', { cta: 'early_access' })}>
              <span className="fdi"><Ic n="rocket_launch" /></span>
              <span className="fdt"><b>{c.eaTitle}</b><small>{c.eaSub}</small></span>
              <span className="fda"><Ic n="arrow_outward" /></span>
            </Link>
            <Link className="fdoor b" to="/providers/apply" onClick={() => track('provider_cta', { from: 'footer' })}>
              <span className="fdi"><Ic n="storefront" /></span>
              <span className="fdt"><b>{c.fpTitle}</b><small>{c.fpSub}</small></span>
              <span className="fda"><Ic n="arrow_outward" /></span>
            </Link>
          </div>
        </div>

        <div className="fmain">
          <div className="fbrand">
            <Link className="logo" to="/" aria-label={n.homeLabel}><Logo /></Link>
            <p>{c.tagline}</p>
            <a className="fmail" href={`mailto:${CONTACT_EMAIL}`}><Ic n="mail" />{CONTACT_EMAIL}</a>
            <div className="fseg" role="group" aria-label={n.theme}>
              {['light', 'dark'].map((t) => (
                <button key={t} type="button" aria-pressed={theme === t} className={theme === t ? 'on' : undefined} onClick={(e) => { if (theme !== t) setTheme(t, e.currentTarget) }}>
                  <Ic n={t === 'dark' ? 'dark_mode' : 'light_mode'} />{n[t]}
                </button>
              ))}
            </div>
          </div>
          <nav className="fcols" aria-label="Footer">
            {cols.map((links, i) => (
              <div key={c.cols[i]}>
                <h3>{c.cols[i]}</h3>
                <ul>{links.map(([to, label]) => <li key={to}><Link to={to}>{label}</Link></li>)}</ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="fextra">
          <Link className="fcityc" to="/request?type=city">
            <span className="fci"><Ic n="add_location_alt" /></span>
            <span><b>{c.cityQ}</b><small>{c.cityCta}<Ic n="arrow_forward" /></small></span>
          </Link>
          <div className="fapps">
            {[['phone_iphone', c.apps[0]], ['android', c.apps[1]]].map(([ic, t]) => (
              <span className="fapp" key={ic}><Ic n={ic} /><span><small>{c.soon}</small><b>{t}</b></span></span>
            ))}
          </div>
        </div>

        <div className="fgiant" aria-hidden="true"><Mark /><span>LifeKit</span></div>

        <div className="fbase">
          <span>{c.company}</span>
          <span className="flegal"><Link to="/privacy">{c.privacy}</Link><Link to="/terms">{c.terms}</Link><Link to="/delete-account">{c.delete}</Link><button type="button" onClick={openConsent}>{c.cookies}</button></span>
          <span className="fcred">{c.credits}</span>
          <button type="button" className="ftop" onClick={top}>{c.top}<Ic n="arrow_upward" /></button>
        </div>
      </div>
    </footer>
  )
}
