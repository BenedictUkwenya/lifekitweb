import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { finePointer, reduce } from '../lib/env'
import { Rich, useCopy } from '../lib/copy'
import { track } from '../lib/api'
import { CategoryCards, SearchBar, WhoChips } from '../components/Explore'
import GracyDemo from '../components/GracyDemo'
import Phone from '../components/Phone'
import WaitlistForm from '../components/WaitlistForm'
import { Ic, Stage } from '../components/ui'
import SwapViz from './SwapViz'
import Helper3D from './Helper3D'

const More = ({ to, children, className = '' }) => (
  <Link className={`morelink rv ${className}`.trim()} to={to}>{children}<Ic n="arrow_forward" /></Link>
)

/** "What do you need today?" — categories, optional who-chips and search. */
export function Needs() {
  const all = useCopy()
  const c = all.home.needs
  const nav = useNavigate()
  const [who, setWho] = useState(null)
  const search = (q, city) => { track('search_performed', { from: 'home' }); nav(`/explore?q=${encodeURIComponent(q)}&city=${encodeURIComponent(city)}`) }
  return (
    <section className="sec" id="needs">
      <div className="nglow" aria-hidden="true" />
      <div className="wrap">
        <div className="nhead">
          <div>
            <h2 className="h2 rv"><Rich s={c.title} /></h2>
            <p className="lead rv" style={{ marginTop: 14 }}>{who ? c.whoLead[who] : c.lead}</p>
            <WhoChips who={who} onPick={setWho} />
          </div>
          <SearchBar onSearch={search} />
        </div>
        <p className="snote">{c.note}</p>
        <CategoryCards who={who} />
        <p className="ncs rv"><Rich s={all.category.request} /> · <Link to="/explore">{c.all}</Link></p>
      </div>
    </section>
  )
}

const STEP_ICONS = ['travel_explore', 'forum', 'task_alt']

/** "How it works": pinned, the phone turns and changes screen as you scroll. */
export function HowSection({ more = true }) {
  const all = useCopy()
  const c = all.home.how
  const ref = useRef(null)
  const [step, setStep] = useState(0)
  useGSAP(() => {
    const phone = ref.current.querySelector('#phone')
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: ref.current, start: 'top top', end: () => '+=' + window.innerHeight * 2.6, pin: true, scrub: 0.6,
        onUpdate: (s) => setStep(Math.min(2, Math.floor(s.progress * 3 * 0.9999))),
      },
    })
    gsap.set(phone, { transformPerspective: 1600 })
    tl.fromTo(phone, { rotateY: -10, rotateX: 4, '--side': '5px' }, { rotateY: 10, rotateX: 2, '--side': '-5px', ease: 'none' })
  }, { scope: ref })
  return (
    <section id="how" ref={ref}>
      <div className="how">
        <div>
          <h2 className="h2"><Rich s={c.title} /></h2>
          <p className="lead" style={{ marginTop: 16 }}>{c.lead}</p>
          <div className="steps" id="steps">
            {c.steps.map(([t, d], i) => (
              <div key={t} className={`step${i === step ? ' on' : ''}`}><div className="n"><Ic n={STEP_ICONS[i]} /></div><div><h3>{t}</h3><p>{d}</p></div></div>
            ))}
          </div>
          {more && <Link className="morelink hmore" to="/how-it-works">{c.more}<Ic n="arrow_forward" /></Link>}
        </div>
        <div className="pstage">
          <div className="pfloat"><Phone step={step} /><div className="sample">{all.common.sample}</div></div>
        </div>
      </div>
    </section>
  )
}

/** Meet Gracy, with the scripted demo. */
export function MeetGracy({ more = true }) {
  const c = useCopy().home.gracy
  return (
    <section className="sec" id="gracy">
      <div className="wrap meet">
        <Stage auto="turn" />
        <div>
          <h2 className="h2 rv"><Rich s={c.title} /></h2>
          <p className="lead rv" style={{ marginTop: 20 }}>{c.lead}</p>
          <div className="feats rv">{['chat', 'translate', 'explore'].map((ic, i) => <span key={ic}><Ic n={ic} />{c.feats[i]}</span>)}</div>
          <GracyDemo />
          {more && <More to="/gracy">{c.more}</More>}
        </div>
      </div>
    </section>
  )
}

/** Skill Swap with the animated example match. `head={false}` drops the heading when the page already has it. */
export function SwapSection({ more = true, head = true }) {
  const all = useCopy()
  const c = all.home.swap
  return (
    <section className="sec" id="swap">
      <div className="wrap swap">
        <div>
          {head && <h2 className="h2 rv"><Rich s={c.title} /></h2>}
          {head && <p className="lead rv" style={{ marginTop: 20 }}>{c.lead}</p>}
          <div className="sfeats rv">
            {c.feats.map(([b, t], i) => <div key={b}><Ic n={['checklist', 'handshake', 'flag'][i]} /><p><b>{b}</b> {t}</p></div>)}
          </div>
          {more && <More to="/skill-swap">{c.more}</More>}
        </div>
        <SwapViz />
      </div>
    </section>
  )
}

const TRUST_ICONS = ['badge', 'workspace_premium', 'recommend', 'flag']

/** Built around trust. */
export function TrustSection({ more = true }) {
  const c = useCopy().home.trust
  return (
    <section className="sec" id="trust">
      <div className="wrap">
        <h2 className="h2 rv"><Rich s={c.title} /></h2>
        <div className="tgrid">
          {c.items.map(([t, d], i) => <div className="tc" key={t}><Ic n={TRUST_ICONS[i]} /><h3>{t}</h3><p>{d}</p></div>)}
        </div>
        <div className="tnote rv"><Ic n="lock_clock" /><p><Rich s={c.note} /></p></div>
        <p className="tfine rv">{c.fine}</p>
        {more && <More to="/trust">{c.more}</More>}
      </div>
    </section>
  )
}

const HELPER_ICONS = ['how_to_reg', 'verified_user', 'calendar_month', 'percent']
const BARS = [40, 62, 35, 80, 55, 100, 70]

/**
 * Sample Helper dashboard with live-feeling notifications (labelled as a sample):
 * a request arrives and gets accepted, identity verified, opening hours.
 */
export function HelperShowcase({ className = '' }) {
  const all = useCopy()
  const h = all.home.helpers
  const d = h.dash
  const ref = useRef(null)
  useGSAP(() => {
    const root = ref.current
    if (reduce) return
    const q = (s) => root.querySelector(s), qa = (s) => [...root.querySelectorAll(s)]
    const num = q('.hs-cnt'), n = { v: 0 }
    const intro = gsap.timeline({ scrollTrigger: { trigger: root, start: 'top 82%', once: true } })
    intro.from(q('.hs-main'), { y: 46, rotateX: 12, autoAlpha: 0, duration: 1, ease: 'power3.out' })
      .from(qa('.hs-bars i'), { scaleY: 0, duration: 0.8, stagger: 0.06, ease: 'power3.out' }, '-=0.55')
      .to(n, { v: 12, duration: 1.2, ease: 'power2.out', onUpdate: () => { num.textContent = Math.round(n.v) } }, '<')
      .from(qa('.hs-li'), { x: -14, autoAlpha: 0, duration: 0.5, stagger: 0.1, ease: 'power2.out' }, '-=0.9')
      .from(qa('.hs-n'), { y: 26, scale: 0.88, autoAlpha: 0, duration: 0.7, stagger: 0.16, ease: 'back.out(1.8)' }, '-=0.6')
    // a new request arrives, gets accepted, then the next one
    const req = q('.hs-req'), btn = q('.hs-btn')
    const loop = gsap.timeline({ repeat: -1, repeatDelay: 0.4, paused: true })
    loop.to(btn, { scale: 0.9, duration: 0.12, yoyo: true, repeat: 1, ease: 'power1.inOut' }, 1.6)
      .add(() => req.classList.add('done'))
      .to({}, { duration: 2.4 })
      .to(req, { autoAlpha: 0, y: -14, duration: 0.35, ease: 'power2.in' })
      .add(() => { req.classList.remove('done'); req.classList.toggle('alt') })
      .fromTo(req, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'back.out(1.6)' })
    ScrollTrigger.create({ trigger: root, start: 'top 90%', end: 'bottom 5%', onToggle: (st) => (st.isActive ? loop.play() : loop.pause()) })
    // gentle 3D tilt that follows the pointer
    if (!finePointer) return
    const main = q('.hs-main')
    const mv = (e) => {
      const r = root.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5
      gsap.to(main, { rotateY: x * 9, rotateX: -y * 7, duration: 0.6, ease: 'power2.out' })
      gsap.to(qa('.hs-n'), { x: (i) => x * (14 + i * 8), y: (i) => y * (12 + i * 6), duration: 0.8, ease: 'power2.out' })
    }
    const out = () => { gsap.to(main, { rotateY: 0, rotateX: 0, duration: 0.8, ease: 'power2.out' }); gsap.to(qa('.hs-n'), { x: 0, y: 0, duration: 0.8 }) }
    root.addEventListener('pointermove', mv); root.addEventListener('pointerleave', out)
    return () => { root.removeEventListener('pointermove', mv); root.removeEventListener('pointerleave', out) }
  }, { scope: ref })
  const reqView = (r, cls) => (
    <div className={`hs-rv ${cls}`}><small><i className="hs-ping" />{r[0]}</small><b>{r[1]}</b><span className="hs-when"><Ic n="schedule" />{r[2]}</span></div>
  )
  return (
    <div ref={ref} className={`hs ${className}`.trim()} role="img" aria-label={h.sample}>
      <div className="hs-glow" />
      <div className="hs-main">
        <div className="hs-top">
          <div className="hs-me"><span className="hs-av"><Ic n="storefront" /></span><span><b>{h.you}</b><small><Ic n="verified" />{h.verified[0]}</small></span></div>
          <span className="hs-tag">{all.common.sampleFigures}</span>
        </div>
        <div className="hs-kpi"><small>{d.week}</small><div className="hs-big"><span className="hs-cnt">12</span><em><Ic n="trending_up" />+4</em></div></div>
        <div className="hs-chart">
          <div className="hs-bars">{BARS.map((v, i) => <i key={i} style={{ height: `${v}%` }} />)}</div>
          <div className="hs-days">{d.days.map((x) => <span key={x}>{x}</span>)}</div>
        </div>
        <div className="hs-list">
          {[[d.r1, 'translate'], [d.r2, 'flight_land']].map(([[a, b, t], ic]) => (
            <div className="hs-li" key={a}><span className="hs-li-i"><Ic n={ic} /></span><span><b>{a}</b><small>{b}</small></span><span className="hs-time">{t}</span></div>
          ))}
        </div>
        <div className="hs-foot"><span><Ic n="percent" />{d.comm}</span><span><Ic n="payments" />{h.paid}</span></div>
      </div>
      <div className="hs-n hs-req">
        {reqView(h.req, 'v1')}
        {reqView(h.req2, 'v2')}
        <div className="hs-act"><span className="hs-btn">{h.accept}</span><span className="hs-ok"><Ic n="check_circle" />{h.accepted}</span></div>
      </div>
      <div className="hs-n hs-ver"><span className="hs-shield"><Ic n="verified_user" /></span><span><b>{h.verified[0]}</b><small>{h.verified[1]}</small></span></div>
      <div className="hs-n hs-cal"><span className="hs-ci"><Ic n="calendar_month" /></span><span><small>{h.cal[0]}</small><b>{h.cal[1]}</b></span></div>
    </div>
  )
}

/** "Have a service to offer?": a dark spotlight panel with the 3D Helper scene and the four steps to start. */
export function HelpersSection() {
  const all = useCopy()
  const c = all.home.helpers
  const ref = useRef(null)
  // the line through the four steps draws itself as they scroll in
  useGSAP(() => {
    const ol = ref.current.querySelector('.hx-steps')
    if (reduce || !ol) return
    gsap.fromTo(ol, { '--p': 0 }, { '--p': 1, ease: 'none', scrollTrigger: { trigger: ol, start: 'top 95%', end: 'top 55%', scrub: 0.6 } })
  }, { scope: ref })
  return (
    <section ref={ref} className="sec hxs" id="helpers" data-dock="provider">
      <div className="wrap">
        <div className="hx dk">
          <div className="hx-bg" aria-hidden="true"><i /><i /></div>
          <div className="hx-grid">
            <div className="hx-copy">
              <div className="eyebrow rv"><Ic n="storefront" />{c.eyebrow}</div>
              <h2 className="h2 rv"><Rich s={c.title} /></h2>
              <p className="lead rv">{c.lead}</p>
              <ul className="hx-pts rv">{c.points.map((p, i) => <li key={p}><span className="hx-pi"><Ic n={HELPER_ICONS[i]} /></span><span>{p}</span></li>)}</ul>
              <div className="row rv">
                <Link className="btn main" to="/providers/apply" onClick={() => track('provider_cta', { from: 'home_helpers' })}>{all.common.founding}<Ic n="arrow_forward" /></Link>
                <Link className="btn ghost" to="/providers">{c.more}</Link>
              </div>
            </div>
            <Helper3D focus=".hx-pts li"><HelperShowcase /></Helper3D>
          </div>
          <ol className="hx-steps rv" aria-label={c.stepsLabel}>
            {c.steps.map(([t, x], i) => <li key={t}><span className="hx-sn">{i + 1}</span><span><b>{t}</b><small>{x}</small></span></li>)}
          </ol>
        </div>
      </div>
    </section>
  )
}

/** Closing section on the home page: the waitlist's first step. */
export function FinalSection() {
  const all = useCopy()
  const c = all.home.final
  return (
    <section className="sec" id="final" data-nodock="">
      <div className="wrap final">
        <div>
          <h2 className="h2 rv"><Rich s={c.title} /></h2>
          <p className="lead rv" style={{ margin: '22px 0 26px' }}>{c.lead}</p>
          <div className="rv"><WaitlistForm compact /></div>
          <div className="row rv" style={{ marginTop: 22 }}>
            <Link className="btn ghost" to="/providers" onClick={() => track('provider_cta', { from: 'home_final' })}>{all.common.founding}</Link>
          </div>
          <p className="flinks2 rv"><Rich s={c.links} /></p>
        </div>
        <Stage auto="thumbs" />
      </div>
    </section>
  )
}
