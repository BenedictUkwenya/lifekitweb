import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { AnimatePresence, animate, motion } from 'framer-motion'
import { Rich, fmt, useCopy, useLang, useMeta } from '../lib/copy'
import { Ic, Page, PageHead } from '../components/ui'
import Popup from '../components/Popup'
import { scrollToTarget } from '../lib/lenis'
import { api, bookableDays, dateText, freeTimes, gel, quote, toIso, token } from '../lib/booking'

const M = motion
const EASE = [0.2, 0.8, 0.2, 1]
const rise = (i = 0) => ({ initial: { opacity: 0, y: 22 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.55, delay: i * 0.07, ease: EASE } })

/** Money that counts to its new value. */
function Money({ value }) {
  const [shown, setShown] = useState(value)
  const last = useRef(value)
  useEffect(() => {
    const run = animate(last.current, value, { duration: 0.5, ease: 'easeOut', onUpdate: (v) => setShown(Math.round(v * 100) / 100), onComplete: () => setShown(value) })
    last.current = value
    return () => run.stop()
  }, [value])
  return <span className="num">{gel(shown)}</span>
}

function Progress({ at }) {
  const c = useCopy().book
  return (
    <ol className="bkprog">
      {c.steps.map((s, i) => (
        <li key={s} className={i < at ? 'done' : i === at ? 'on' : undefined} aria-current={i === at ? 'step' : undefined}>
          <span>{i < at ? <Ic n="check" /> : i + 1}</span>{s}
        </li>
      ))}
    </ol>
  )
}

/** /book: every priced service; those that can be paid for here come first. */
export function BookIndexPage() {
  const all = useCopy()
  const c = all.book
  useMeta(all.meta['/book'], '/book')
  const [feed, setFeed] = useState(null)
  useEffect(() => {
    let live = true
    fetch('/services.json').then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((j) => live && setFeed(j)).catch(() => live && setFeed(false))
    return () => { live = false }
  }, [])
  const pct = (feed && feed.booking_fee_percent) || 5
  const min = (feed && feed.booking_fee_min_gel) || 0
  const list = feed ? feed.services.filter((s) => s.price_gel).sort((a, b) => Number(!!b.bookable) - Number(!!a.bookable)) : []
  return (
    <Page className="bkpage">
      <PageHead crumbs={[[null, c.crumb]]} title={c.indexTitle} lead={fmt(c.indexLead, { fee: pct })} />
      <section className="sec tight">
        <div className="wrap">
          {feed === null && <div className="bkgrid" role="status" aria-label={c.loading}>{[0, 1, 2].map((i) => <div key={i} className="bkcard skel" />)}</div>}
          {feed === false && <p className="gnote" role="status">{c.loadError}</p>}
          <ul className="bkgrid">
            {list.map((s, i) => {
              const inner = (
                <>
                  <span className="bkpic">{s.image ? <img src={s.image} alt="" loading={i < 3 ? 'eager' : 'lazy'} /> : <Ic n="storefront" />}</span>
                  <span className="bkbody">
                    <span className="pcat">{s.subcategory || s.category}</span>
                    <h2>{s.title}</h2>
                    <span className="pby">{fmt(c.by, { name: s.provider_first_name })}</span>
                    <span className="pprice">
                      <b>{gel(s.price_gel)}{s.hourly && <small> / {c.perHour}</small>}</b>
                      <span>{s.hourly ? fmt(c.feeHourly, { fee: pct }) : fmt(c.feeLine, { amount: gel(quote(s.price_gel, { fee_percent: pct, fee_min_gel: min, bank_fee_percent: 0 }).fee) })}</span>
                    </span>
                    <span className={s.bookable ? 'bkgo' : 'bkapp'}>{s.bookable ? <>{c.online}<Ic n="arrow_forward" /></> : <><Ic n="smartphone" />{c.inApp}</>}</span>
                  </span>
                </>
              )
              return (
                <M.li key={s.id} {...rise(Math.min(i, 8))}>
                  {s.bookable ? <Link className="bkcard live" to={`/book/${s.id}`}>{inner}</Link> : <div className="bkcard">{inner}</div>}
                </M.li>
              )
            })}
          </ul>
        </div>
      </section>
    </Page>
  )
}

const readDraft = (id) => { try { return JSON.parse(sessionStorage.getItem(`lk_book_${id}`)) || {} } catch { return {} } }

/** /book/:id: choose, see the price, pay LifeKit's booking fee on Flitt's page. */
export function BookPage() {
  const { id } = useParams()
  return <BookService key={id} id={id} />
}

// Icons for the popups that say what is still missing.
const POP = { day: { icon: 'event' }, time: { icon: 'schedule' }, agree: { icon: 'verified_user' } }

function BookService({ id }) {
  const all = useCopy()
  const c = all.book
  const lang = useLang()
  const navigate = useNavigate()
  useMeta(all.meta['/book'], `/book/${id}`)
  const [svc, setSvc] = useState(null) // null loading, false not bookable, 'error'
  const [schedule, setSchedule] = useState([])
  const [draft] = useState(() => readDraft(id)) // kept while the person logs in
  const [picked, setPicked] = useState(draft.picked || [0])
  const [hours, setHours] = useState(draft.hours || 1)
  const [day, setDay] = useState(draft.day || null)
  const [time, setTime] = useState(draft.time || null)
  const [where, setWhere] = useState(draft.where || '')
  const [method, setMethod] = useState(draft.method || null)
  const [agree, setAgree] = useState(false)
  const [busy, setBusy] = useState(false)
  const [pop, setPop] = useState(null) // the message on screen
  const [hint, setHint] = useState(null) // what is lit up: 'day', 'time' or 'agree'
  const [pic, setPic] = useState(0)

  const loadSchedule = useCallback((providerId) =>
    api(`/bookings/provider-schedule/${providerId}`, { auth: false }).then((r) => setSchedule(r.schedule || [])).catch(() => {}), [])

  useEffect(() => {
    let live = true
    api(`/public/book/${id}`, { auth: false })
      .then((s) => { if (live) { setSvc(s); loadSchedule(s.provider_id) } })
      .catch((e) => live && setSvc(e.status === 404 ? false : 'error'))
    return () => { live = false }
  }, [id, loadSchedule])

  // Coming back from Flitt with the browser's Back button restores the page as it was.
  useEffect(() => {
    const back = (e) => { if (e.persisted) setBusy(false) }
    window.addEventListener('pageshow', back)
    return () => window.removeEventListener('pageshow', back)
  }, [])

  useEffect(() => {
    try { sessionStorage.setItem(`lk_book_${id}`, JSON.stringify({ picked, hours, day, time, where, method })) } catch { /* private mode */ }
  }, [id, picked, hours, day, time, where, method])

  const days = useMemo(() => (svc ? bookableDays(svc.horizon_days) : []), [svc])

  if (!svc || svc === 'error') {
    return (
      <Page className="bkpage">
        <section className="sec bktop"><div className="wrap">
          {svc === null
            ? <div className="bkcols" role="status" aria-label={c.loading}><div className="bkcard skel tall" /><div className="bkcard skel" /></div>
            : <div className="bkmsg"><Ic n="smartphone" /><p>{svc === false ? c.notFound : c.loadError}</p><Link className="btn main" to="/book">{c.back}</Link></div>}
        </div></section>
      </Page>
    )
  }

  const opts = svc.options
  const chosen = opts.filter((_, i) => picked.includes(i))
  const price = opts.length
    ? Math.round(chosen.reduce((s, o) => s + o.price, 0) * 100) / 100
    : Math.round(svc.price * (svc.hourly ? hours : 1) * 100) / 100
  const q = quote(price, svc)
  const free = (d) => freeTimes(d, schedule, hours, svc.hourly)
  const okDay = day && days.includes(day) ? day : null
  const times = okDay ? free(okDay) : []
  const okTime = times.includes(time) ? time : null
  const pay = svc.methods.includes(method) ? method : svc.methods[0]
  const signedIn = !!token()
  const vars = { fee: svc.fee_percent, hours: svc.free_cancellation_hours, amount: gel(q.now) }

  const toLogin = () => navigate(`/login?next=${encodeURIComponent(`/book/${id}`)}`)
  const tell = (goal) => setPop({ goal, ...POP[goal], ...c.pop[goal] })
  // Popup closed: go to the thing that is missing and light it up until it is chosen.
  const guide = ({ goal }) => {
    const el = goal && (document.getElementById(`bk-${goal}`) || document.getElementById('bk-day'))
    if (!el) return
    setHint(el.id.slice(3))
    const box = el.getBoundingClientRect()
    scrollToTarget(Math.max(0, window.scrollY + box.top - (window.innerHeight - box.height) / 2), { duration: 0.9 })
    ;(el.querySelector('button:not(:disabled), input') || el).focus({ preventScroll: true })
  }
  const submit = async (e) => {
    e.preventDefault()
    if (busy) return
    if (!okTime) return tell(times.length ? 'time' : 'day')
    if (!signedIn) return toLogin()
    if (!agree) return tell('agree')
    setHint(null)
    setBusy(true)
    try {
      const r = await api('/bookings', {
        method: 'POST',
        lang,
        body: {
          service_id: id,
          scheduled_time: toIso(okDay, okTime),
          location_details: where.trim().slice(0, 300) || svc.location || '',
          total_price: price,
          comments: chosen.map((o) => o.name).join(', ') || undefined,
          fee_checkout: true,
          web: true,
          provider_payment_method: pay,
          terms_accepted: true,
        },
      })
      if (!r.checkout?.checkout_url) throw new Error('no checkout')
      window.location.href = r.checkout.checkout_url // stays busy until Flitt's page opens
    } catch (err) {
      setBusy(false)
      if (err.status === 401) return toLogin()
      if (err.code === 'slot_taken') {
        await loadSchedule(svc.provider_id)
        setTime(null)
        return setPop({ goal: 'time', icon: 'event_busy', ...c.pop.taken })
      }
      setPop({ icon: 'error', ...c.pop.oops, text: err.code === 'own_service' ? c.errOwn : c.errGeneric })
    }
  }

  return (
    <Page className="bkpage">
      <Popup pop={pop} onDone={guide} />
      <section className="sec bktop">
        <form className="wrap bkcols" onSubmit={submit} aria-label="booking">
          <div className="bkmain">
            <nav className="crumbs" aria-label="Breadcrumb"><Link to="/book">{c.crumb}</Link><span><Ic n="chevron_right" /><span aria-current="page">{svc.title}</span></span></nav>
            <Progress at={0} />
            <M.header className="bkhero" {...rise(0)}>
              {svc.images.length > 0 && (
                <div className="bkshot">
                  <AnimatePresence initial={false}>
                    <M.img key={pic} src={svc.images[pic]} alt={svc.title} initial={{ opacity: 0, scale: 1.06 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6, ease: EASE }} />
                  </AnimatePresence>
                  {svc.images.length > 1 && (
                    <div className="bkdots">{svc.images.map((u, i) => <button key={u} type="button" aria-label={`${i + 1} / ${svc.images.length}`} aria-pressed={i === pic} onClick={() => setPic(i)} />)}</div>
                  )}
                </div>
              )}
              <div>
                <h1>{svc.title}</h1>
                <p className="bkmeta">
                  <span><Ic n="person" />{svc.provider_first_name}</span>
                  {svc.location && <span><Ic n="location_on" />{svc.location}</span>}
                  {svc.rating && <span><Ic n="star" />{svc.rating.toFixed(1)} ({svc.reviews})</span>}
                </p>
                <p className="bkdesc">{svc.description}</p>
              </div>
            </M.header>

            {opts.length > 0 && (
              <M.fieldset className="bkstep" {...rise(1)}>
                <legend>{c.optTitle}</legend>
                <div className="bkopts">
                  {opts.map((o, i) => (
                    <label key={o.name} className={picked.includes(i) ? 'on' : undefined}>
                      <input type="checkbox" checked={picked.includes(i)} onChange={() => setPicked((p) => (p.includes(i) ? (p.length > 1 ? p.filter((x) => x !== i) : p) : [...p, i]))} />
                      <span><b>{o.name}</b>{o.note && <small>{o.note}</small>}</span><em>{gel(o.price)}</em>
                    </label>
                  ))}
                </div>
              </M.fieldset>
            )}

            {svc.hourly && opts.length === 0 && (
              <M.fieldset className="bkstep" {...rise(1)}>
                <legend>{c.hoursTitle}</legend>
                <div className="bkhrs">
                  <button type="button" aria-label={c.less} disabled={hours <= 1} onClick={() => setHours((h) => h - 1)}><Ic n="remove" /></button>
                  <M.b key={hours} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} aria-live="polite">{hours}</M.b>
                  <button type="button" aria-label={c.more} disabled={hours >= 8} onClick={() => setHours((h) => h + 1)}><Ic n="add" /></button>
                </div>
              </M.fieldset>
            )}

            <M.fieldset className={`bkstep${hint === 'day' || hint === 'time' ? ' lit' : ''}`} {...rise(2)}>
              <legend>{c.dayTitle}</legend>
              <div id="bk-day" className={`bkdays${hint === 'day' ? ' hint' : ''}`} data-lenis-prevent-touch>
                {days.map((d) => {
                  const full = free(d).length === 0
                  const at = `${d}T12:00:00+04:00`
                  return (
                    <button key={d} type="button" disabled={full} aria-pressed={d === okDay} aria-label={dateText(at, lang, { weekday: 'long', day: 'numeric', month: 'long' })} onClick={() => { setDay(d); setHint((h) => h && 'time') }}>
                      {d === okDay && <M.i layoutId="bk-day" className="bkpill" transition={{ type: 'spring', stiffness: 420, damping: 32 }} />}
                      <small>{dateText(at, lang, { weekday: 'short' })}</small><b>{Number(d.slice(8))}</b><small>{dateText(at, lang, { month: 'short' })}</small>
                    </button>
                  )
                })}
              </div>
              <AnimatePresence initial={false}>
                {okDay && (
                  <M.div key="times" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4, ease: EASE }} style={{ overflow: 'hidden' }}>
                    <p className="bksub">{c.timeTitle} <small>{c.tz}</small></p>
                    {times.length === 0 ? <p className="gnote">{c.busy}</p> : (
                      <div id="bk-time" className={`bktimes${hint === 'time' ? ' hint' : ''}`}>
                        {times.map((h, i) => (
                          <M.button key={`${okDay}-${h}`} type="button" aria-pressed={h === okTime} onClick={() => { setTime(h); setHint(null) }} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.02 }} whileTap={{ scale: 0.94 }}>{h}</M.button>
                        ))}
                      </div>
                    )}
                  </M.div>
                )}
              </AnimatePresence>
            </M.fieldset>

            <M.div className="bkstep" {...rise(3)}>
              <label className="bklab" htmlFor="bk-where">{c.whereTitle}</label>
              <textarea id="bk-where" rows={2} maxLength={300} value={where} placeholder={c.wherePh} onChange={(e) => setWhere(e.target.value)} />
            </M.div>

            <M.fieldset className="bkstep" {...rise(4)}>
              <legend>{c.payTitle}</legend>
              <div className="bkpay">
                {svc.methods.map((m) => (
                  <label key={m} className={pay === m ? 'on' : undefined}>
                    <input type="radio" name="method" checked={pay === m} onChange={() => setMethod(m)} />
                    <Ic n={m === 'cash' ? 'payments' : 'account_balance'} /><span><b>{c[m]}</b><small>{m === 'cash' ? c.cashNote : c.transferNote}</small></span>
                  </label>
                ))}
              </div>
            </M.fieldset>
          </div>

          <M.aside className="bksum" {...rise(2)}>
            <h2>{c.sumTitle}</h2>
            <p className="bkwhen"><Ic n="event" />{okDay ? `${dateText(`${okDay}T12:00:00+04:00`, lang, { weekday: 'short', day: 'numeric', month: 'long' })}${okTime ? `, ${okTime}` : ''}` : c.dayTitle}</p>
            <dl className="pex">
              <div><dt>{c.price}</dt><dd><Money value={q.price} /></dd></div>
              <div><dt>{fmt(c.fee, vars)}</dt><dd><Money value={q.fee} /></dd></div>
              {q.bank > 0 && <div><dt>{fmt(c.bankFee, { fee: svc.bank_fee_percent })}</dt><dd><Money value={q.bank} /></dd></div>}
              <div className="tot"><dt>{c.total}</dt><dd><Money value={q.total} /></dd></div>
            </dl>
            <div className="bksplit">
              <div className="now"><Ic n="credit_card" /><span>{c.now}</span><b><Money value={q.now} /></b></div>
              <div><Ic n="handshake" /><span>{c.later}</span><b><Money value={q.price} /></b></div>
            </div>
            <p className="bkheld">{fmt(c.held, vars)}</p>
            {signedIn && (
              <label id="bk-agree" className={`consent${hint === 'agree' ? ' hint' : ''}`}><input type="checkbox" checked={agree} onChange={(e) => { setAgree(e.target.checked); setHint(null) }} /><span><Rich s={c.agree} /></span></label>
            )}
            <button className="btn main bkbtn" disabled={busy}>
              {busy ? <><i className="bkspin" />{c.opening}</> : signedIn ? <><Ic n="lock" />{fmt(c.pay, vars)}</> : <>{c.login}<Ic n="arrow_forward" /></>}
            </button>
            <p className="bksafe"><Ic n="verified_user" />{c.secure}</p>
          </M.aside>
        </form>
      </section>
    </Page>
  )
}

const BAD = ['declined', 'expired', 'failed']

/** /book/done?checkout=…: where Flitt sends the customer. Asks the server, never trusts the URL. */
export function BookDonePage() {
  const all = useCopy()
  const c = all.book
  const lang = useLang()
  const navigate = useNavigate()
  useMeta(all.meta['/book'], '/book/done')
  const [params] = useSearchParams()
  const id = params.get('checkout')
  const [state, setState] = useState(id ? 'checking' : 'failed')
  const [booking, setBooking] = useState(null)
  const [ask, setAsk] = useState(null) // cancellation preview
  const [busy, setBusy] = useState(false)
  const [pop, setPop] = useState(null)

  useEffect(() => {
    if (!id) return
    let live = true, tries = 0, timer
    const check = async () => {
      try {
        const r = await api(`/payments/checkouts/${encodeURIComponent(id)}`)
        if (!live) return
        if (r.status === 'paid' && r.booking_id) {
          const b = await api(`/bookings/${r.booking_id}`)
          if (!live) return
          setBooking(b.booking)
          setState('paid')
          return
        }
        if (BAD.includes(r.status)) return setState('failed')
      } catch (e) {
        if (!live) return
        if (e.status === 401) return navigate(`/login?next=${encodeURIComponent(`/book/done?checkout=${id}`)}`, { replace: true })
        if (e.status === 404) return setState('failed')
      }
      if (!live) return
      if (++tries < 25) timer = setTimeout(check, 2500)
      else setState('slow')
    }
    check()
    return () => { live = false; clearTimeout(timer) }
  }, [id, navigate])

  const oops = (text) => setPop({ icon: 'error', ...c.pop.oops, text: text || c.errGeneric })
  const askCancel = async () => {
    setBusy(true)
    try {
      const r = await api(`/bookings/${booking.id}/cancellation`)
      if (r.allowed) setAsk(r)
      else oops(r.reason)
    } catch { oops() }
    setBusy(false)
  }
  const cancel = async () => {
    setBusy(true)
    try {
      const r = await api(`/bookings/${booking.id}/cancel`, { method: 'PUT', body: { accept_late: ask.late } })
      setBooking((b) => ({ ...b, status: r.status }))
      setAsk(null)
    } catch { oops() }
    setBusy(false)
  }

  if (state !== 'paid') {
    const failed = state === 'failed'
    return (
      <Page className="bkpage">
        <section className="sec bktop"><div className="wrap bkdone">
          <Progress at={1} />
          <M.div className="bkcardbig" {...rise(0)} key={state} role="status">
            {failed ? <span className="bkmark bad"><Ic n="close" /></span> : <span className="bkmark wait"><i className="bkspin" /></span>}
            <h1>{failed ? c.failTitle : c.checking}</h1>
            <p>{failed ? c.failSub : state === 'slow' ? c.slow : c.checkingSub}</p>
            {failed && <Link className="btn main" to="/book">{c.retry}</Link>}
          </M.div>
        </div></section>
      </Page>
    )
  }

  const off = ['cancelled', 'late_cancelled', 'refunded'].includes(booking.status)
  const feeWas = Math.round((Number(booking.service_fee || 0) + Number(booking.bank_fee || 0)) * 100) / 100
  const feeLabel = ['cancelled', 'refunded'].includes(booking.status) ? c.feeReleased
    : ['late_cancelled', 'completed', 'paid_out'].includes(booking.status) ? c.feeCharged : c.feeHeld
  const rows = [
    [c.when, dateText(booking.scheduled_time, lang, { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })],
    [c.where, booking.location_details],
    [c.method, booking.provider_payment_method && `${gel(Number(booking.total_price))} · ${c[booking.provider_payment_method]}`],
    [feeLabel, gel(feeWas)],
    [c.status, <span key="s" className={`bkst${off ? ' off' : ''}`}>{c.st[booking.status] || booking.status}</span>],
    [c.number, String(booking.id).slice(0, 8).toUpperCase()],
  ].filter(([, v]) => v)

  return (
    <Page className="bkpage">
      <Popup pop={pop} />
      <section className="sec bktop"><div className="wrap bkdone">
        <Progress at={3} />
        <M.div className="bkcardbig" {...rise(0)}>
          {off ? <span className="bkmark bad"><Ic n="event_busy" /></span> : (
            <span className="bkmark ok">
              <M.i initial={{ scale: 0.6, opacity: 0.7 }} animate={{ scale: 2, opacity: 0 }} transition={{ duration: 1.1, delay: 0.25, ease: 'easeOut' }} />
              <svg viewBox="0 0 48 48" aria-hidden="true"><M.path d="M13 25l8 8 15-17" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5, delay: 0.3, ease: 'easeOut' }} /></svg>
            </span>
          )}
          <h1>{off ? c.cancelled : c.paidTitle}</h1>
          {!off && <p>{fmt(c.paidSub, { name: String(booking.profiles?.full_name || '').trim().split(/\s+/)[0] || 'LifeKit' })}</p>}
          <div className="bkrec">
            <h2><Ic n="receipt_long" />{booking.services?.title || c.receipt}</h2>
            <dl>{rows.map(([k, v], i) => <M.div key={i} {...rise(i + 3)}><dt>{k}</dt><dd>{v}</dd></M.div>)}</dl>
          </div>
          <AnimatePresence mode="wait" initial={false}>
            {ask ? (
              <M.div key="ask" className="bkask" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <p>{fmt(ask.late && ask.charged_amount > 0 ? c.cancelLate : c.cancelAsk, { amount: gel(feeWas) })}</p>
                <div className="row"><button type="button" className="btn main" disabled={busy} onClick={cancel}>{c.cancelYes}</button><button type="button" className="btn ghost" disabled={busy} onClick={() => setAsk(null)}>{c.cancelNo}</button></div>
              </M.div>
            ) : (
              <M.div key="act" className="row" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <Link className="btn main" to="/book">{c.another}</Link>
                {['requested', 'booked'].includes(booking.status) && <button type="button" className="btn ghost" disabled={busy} onClick={askCancel}>{c.cancel}</button>}
              </M.div>
            )}
          </AnimatePresence>
        </M.div>
      </div></section>
    </Page>
  )
}
