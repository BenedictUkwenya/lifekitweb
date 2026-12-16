import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import { A } from '../lib/env'
import { Rich, useCopy } from '../lib/copy'
import { mountReveal } from '../lib/reveal'
import { watchGracies } from '../lib/gracy'

/** Material Symbols icon (decorative). */
export const Ic = ({ n, className = '' }) => <span className={`ms ${className}`.trim()} aria-hidden="true">{n}</span>

/** Gracy: idle loop, action clip, a still, and an animated-WebP layer for Safari. `auto` plays that move when she scrolls into view. */
export function Gracy({ id, auto, alt = '', eager = false }) {
  return (
    <div className="gracy" id={id} data-auto={auto}>
      <video className="idle" poster={`${A}gracy-pose.webp`} src={`${A}gracy-idle.webm`} muted playsInline loop preload={eager ? 'auto' : 'metadata'} />
      <video className="act" src={`${A}gracy-wave.webm`} muted playsInline preload={eager ? 'auto' : 'none'} />
      <img className="still" src={`${A}gracy-still.webp`} alt={alt} />
      <img className="anim" alt="" aria-hidden="true" />
    </div>
  )
}

/** Gracy on her glowing disc. */
export const Stage = ({ auto, className = 'stage' }) => (
  <div className={className}><div className="disc" /><Gracy auto={auto} /></div>
)

/**
 * Wraps a page: runs scroll reveals for .rv blocks and plays Gracy clips in view.
 * Pages that own extra scroll scenes add them with their own useGSAP.
 */
export function Page({ children, className = '', style }) {
  const ref = useRef(null)
  useGSAP(() => {
    const offR = mountReveal(ref.current)
    const offG = watchGracies(ref.current)
    return () => { offR(); offG() }
  }, { scope: ref })
  return <div ref={ref} className={`pg ${className}`.trim()} style={style}>{children}</div>
}

/** Page header for inner pages: breadcrumb, H1, lead, actions; optional side art. */
export function PageHead({ crumbs = [], title, lead, eyebrow, top, children, aside, dark = false }) {
  const c = useCopy().common
  return (
    <header className={`phead${dark ? ' dk' : ''}${aside ? ' has-aside' : ''}`} data-navdark={dark ? '' : undefined}>
      <div className="phin">
        <div className="phcopy">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link to="/">{c.home}</Link>
            {crumbs.map(([to, raw]) => {
              const label = String(raw).replace(/\.$/, '') // titles end with a full stop; crumbs don't
              return <span key={label}><Ic n="chevron_right" />{to ? <Link to={to}>{label}</Link> : <span aria-current="page">{label}</span>}</span>
            })}
          </nav>
          {top}
          {eyebrow && <div className="eyebrow">{eyebrow}</div>}
          <h1 className="h1"><Rich s={title} /></h1>
          {lead && <p className="lead"><Rich s={lead} /></p>}
          {children && <div className="row phcta">{children}</div>}
        </div>
        {aside && <div className="phaside">{aside}</div>}
      </div>
    </header>
  )
}

/** Section heading block. */
export const SecHead = ({ title, lead, center = false, children }) => (
  <div className={`shead${center ? ' center' : ''}`}>
    <h2 className="h2 rv"><Rich s={title} /></h2>
    {lead && <p className="lead rv"><Rich s={lead} /></p>}
    {children}
  </div>
)

/** Closing call-to-action band (Gracy only when `gracy` names a move). */
export function CtaBand({ title, lead, children, gracy }) {
  return (
    <section className="sec ctab">
      <div className={gracy ? 'wrap final' : 'wrap final solo'}>
        <div>
          <h2 className="h2 rv"><Rich s={title} /></h2>
          {lead && <p className="lead rv" style={{ margin: '22px 0 26px' }}><Rich s={lead} /></p>}
          <div className="row rv">{children}</div>
        </div>
        {gracy && <Stage auto={gracy} />}
      </div>
    </section>
  )
}

/** Accordion of [question, answer] pairs. */
export const FaqList = ({ items }) => (
  <div className="qa">
    {items.map(([q, a]) => (
      <details key={q} className="rv"><summary>{q}</summary><p><Rich s={a} /></p></details>
    ))}
  </div>
)

/** Grid of icon cards: items are [title, text], icons by index. */
export const IconCards = ({ items, icons, cols }) => (
  <div className="tgrid" style={cols ? { '--cols': cols } : undefined}>
    {items.map(([t, d], i) => (
      <div className="tc" key={t}><Ic n={icons[i]} /><h3>{t}</h3><p><Rich s={d} /></p></div>
    ))}
  </div>
)

/** Numbered steps: items are [title, text]. */
export const Steps = ({ items, icons }) => (
  <ol className="nsteps">
    {items.map(([t, d], i) => (
      <li key={t} className="rv">
        <span className="num">{icons ? <Ic n={icons[i]} /> : String(i + 1).padStart(2, '0')}</span>
        <div><h3>{t}</h3><p><Rich s={d} /></p></div>
      </li>
    ))}
  </ol>
)

/** Bullet list with check icons. */
export const Checks = ({ items, icon = 'check_circle', no = false }) => (
  <ul className={no ? 'checks no' : 'checks'}>
    {items.map((t) => <li key={t} className="rv"><Ic n={icon} /><span><Rich s={t} /></span></li>)}
  </ul>
)
