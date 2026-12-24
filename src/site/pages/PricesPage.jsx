import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Rich, fmt, useCopy, useMeta } from '../lib/copy'
import { CtaBand, Ic, IconCards, Page, PageHead, SecHead } from '../components/ui'

// Live listings come from the backend's public directory (vercel.json rewrites
// /services.json to it). The booking fee % comes from the same response, so the
// page follows the admin setting; 5 is only the fallback while it loads.
const FEED = '/services.json'
const FALLBACK_FEE = 5
const SHOW = 12
const HOW_ICONS = ['sell', 'credit_card', 'lock_clock']
const CANCEL_ICONS = ['event_available', 'schedule', 'person_off', 'support_agent']

const gel = (n) => `${Number.isInteger(n) ? n : n.toFixed(2)} ₾`
const feeFor = (price, pct, min) => Math.max(min || 0, Math.round(price * pct) / 100)

export default function PricesPage() {
  const all = useCopy()
  const c = all.prices
  useMeta(all.meta['/prices'], '/prices')
  const [feed, setFeed] = useState(null) // null = loading, false = failed
  const [cat, setCat] = useState(null)
  const [more, setMore] = useState(false)

  useEffect(() => {
    let live = true
    fetch(FEED)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((j) => live && setFeed(j))
      .catch(() => live && setFeed(false))
    return () => { live = false }
  }, [])

  const pct = feed && Number.isFinite(feed.booking_fee_percent) ? feed.booking_fee_percent : FALLBACK_FEE
  const min = (feed && feed.booking_fee_min_gel) || 0
  const services = useMemo(() => (feed ? feed.services.filter((s) => s.price_gel || s.skill_swap) : []), [feed])
  const cats = useMemo(() => {
    const n = new Map()
    services.forEach((s) => n.set(s.category, (n.get(s.category) || 0) + 1))
    return [...n.entries()].sort((a, b) => b[1] - a[1]).map(([k]) => k)
  }, [services])
  const shown = services.filter((s) => !cat || s.category === cat)
  const visible = more ? shown : shown.slice(0, SHOW)
  const vars = { fee: pct }
  const exFee = feeFor(100, pct, min)

  return (
    <Page className="pricespage">
      <PageHead crumbs={[[null, all.footer.prices]]} title={c.title} lead={fmt(c.lead, vars)}>
        <a className="btn main" href="#listings">{c.jump}</a>
        <Link className="btn ghost" to="/terms">{all.footer.terms}</Link>
      </PageHead>

      <section className="sec tight">
        <div className="wrap">
          <SecHead title={c.howTitle} />
          <IconCards items={c.how.map(([t, d]) => [fmt(t, vars), fmt(d, vars)])} icons={HOW_ICONS} cols={3} />
        </div>
      </section>

      <section className="sec tight alt">
        <div className="wrap split2">
          <div className="box rv">
            <h2 className="h2 sm">{c.exTitle}</h2>
            <dl className="pex">
              <div><dt>{c.exService}</dt><dd>{gel(100)}</dd></div>
              <div><dt>{fmt(c.exFee, vars)}</dt><dd>{gel(exFee)}</dd></div>
              <div className="tot"><dt>{c.exTotal}</dt><dd>{gel(100 + exFee)}</dd></div>
            </dl>
            <p className="gnote ico"><Ic n="verified_user" />{c.exNote}</p>
          </div>
          <div className="box rv">
            <h2 className="h2 sm">{c.cancelTitle}</h2>
            <ul className="pcancel">
              {c.cancel.map(([t, d], i) => (
                <li key={t}><Ic n={CANCEL_ICONS[i]} /><div><b>{t}</b><span>{d}</span></div></li>
              ))}
            </ul>
            <p className="gnote"><Rich s={c.cancelMore} /></p>
          </div>
        </div>
      </section>

      <section className="sec tight" id="listings">
        <div className="wrap">
          <SecHead title={c.listTitle} lead={c.listLead} />
          {feed === null && <p className="gnote" role="status">{c.loading}</p>}
          {feed === false && (
            <p className="gnote" role="status">{c.error} <a className="lnk" href="/services">{c.fullList}</a></p>
          )}
          {feed && (
            <>
              <div className="who pcats" role="group" aria-label={c.filter}>
                <button type="button" className={!cat ? 'on' : undefined} aria-pressed={!cat} onClick={() => { setCat(null); setMore(false) }}>{c.all}</button>
                {cats.map((k) => (
                  <button key={k} type="button" className={cat === k ? 'on' : undefined} aria-pressed={cat === k} onClick={() => { setCat(cat === k ? null : k); setMore(false) }}>{k}</button>
                ))}
              </div>
              <ul className="plist">
                {visible.map((s) => (
                  <li key={s.id} className="pcard">
                    <span className="pcat">{s.subcategory || s.category}</span>
                    <h3>{s.title}</h3>
                    {s.provider_first_name && <p className="pby">{fmt(c.by, { name: s.provider_first_name })}</p>}
                    <div className="pprice">
                      {s.price_gel ? (
                        <>
                          <b>{gel(s.price_gel)}{s.hourly && <small> / {c.perHour}</small>}</b>
                          <span>{s.hourly ? fmt(c.feeHourly, vars) : fmt(c.feeLine, { amount: gel(feeFor(s.price_gel, pct, min)) })}</span>
                        </>
                      ) : (
                        <b className="swap"><Ic n="sync_alt" />{c.swap}</b>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
              <div className="pmore">
                {!more && shown.length > SHOW && (
                  <button type="button" className="btn ghost" onClick={() => setMore(true)}>{fmt(c.showMore, { n: shown.length })}</button>
                )}
                <a className="lnk" href="/services">{c.fullList}</a>
              </div>
            </>
          )}
        </div>
      </section>

      <CtaBand title={c.ctaTitle} lead={c.ctaLead}>
        <Link className="btn main" to="/early-access">{all.common.earlyAccess}</Link>
        <Link className="btn ghost" to="/providers/apply">{c.offer}</Link>
      </CtaBand>
    </Page>
  )
}
