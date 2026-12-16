import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Rich, fmt, plain, useCopy, useMeta } from '../lib/copy'
import { track } from '../lib/api'
import { GUIDES, GUIDE_TOPICS } from '../data'
import { CtaBand, Ic, Page, PageHead } from '../components/ui'

const CHECKLIST = '/guides/georgia-arrival-checklist'

/** /guides: search, topic filter, the featured checklist and the guides being written. */
export function GuidesPage() {
  const all = useCopy()
  const c = all.guides
  useMeta(all.meta['/guides'], '/guides')
  const [q, setQ] = useState('')
  const [topic, setTopic] = useState('all')
  const needle = q.trim().toLowerCase()
  const fits = (text, tp) => (topic === 'all' || topic === tp) && (!needle || `${text} ${c.topics[tp]}`.toLowerCase().includes(needle))
  const feat = fits(c.checklist.join(' '), 'moving')
  const list = GUIDES.map((g, i) => ({ ...g, title: c.list[i] })).filter((g) => fits(g.title, g.topic))

  return (
    <Page>
      <PageHead crumbs={[[null, all.nav.guides]]} title={c.title} lead={c.lead} />
      <section className="sec tight">
        <div className="wrap">
          <div className="gtools rv">
            <label className="gsearch">
              <Ic n="search" />
              <span className="sr">{c.search}</span>
              <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={c.search} maxLength={80} />
            </label>
            <div className="chipset" role="group" aria-label={c.search}>
              {['all', ...GUIDE_TOPICS].map((t) => (
                <button key={t} type="button" className={topic === t ? 'on' : undefined} aria-pressed={topic === t} onClick={() => setTopic(t)}>
                  {t === 'all' ? c.all : c.topics[t]}
                </button>
              ))}
            </div>
          </div>
          {feat && (
            <Link className="gfeat" to={CHECKLIST}>
              <div><small>{c.featured} · {c.topics.moving}</small><h2>{c.checklist[0]}</h2><p>{c.checklist[1]}</p></div>
              <span className="go">{c.open}<Ic n="arrow_forward" /></span>
            </Link>
          )}
          {list.length > 0 && (
            <div className="guides">
              {list.map((g) => (
                <div className="gd" key={g.title}><Ic n={g.icon} /><b>{g.title}</b><small>{c.topics[g.topic]} · {all.common.comingSoon}</small></div>
              ))}
            </div>
          )}
          {!feat && !list.length && <p className="gnote" role="status">{fmt(c.none, { q: q.trim() })}</p>}
          <p className="gnote"><Rich s={c.suggest} /></p>
          <p className="gnote"><Ic n="fact_check" /> {c.review}</p>
        </div>
      </section>
    </Page>
  )
}

const KEY = 'lk_checklist_v1'
const SEC_ICONS = ['flight_takeoff', 'home_pin', 'event_available']
const load = () => {
  try { return new Set(JSON.parse(localStorage.getItem(KEY)) || []) } catch { return new Set() }
}

/** /guides/georgia-arrival-checklist: tick items off; progress stays on this device. */
export function ChecklistPage() {
  const all = useCopy()
  const c = all.checklist
  useMeta(all.meta[CHECKLIST], CHECKLIST)
  const [done, setDone] = useState(load)
  useEffect(() => { track('guide_viewed', { guide: 'georgia-arrival-checklist' }) }, [])

  const ids = useMemo(() => c.sections.flatMap((s, si) => s.items.map((_, ii) => `${si}-${ii}`)), [c.sections])
  const total = ids.length
  const count = ids.filter((id) => done.has(id)).length
  const save = (next) => {
    setDone(next)
    try { localStorage.setItem(KEY, JSON.stringify([...next])) } catch { /* storage off: progress lasts this visit */ }
  }
  const toggle = (id) => {
    const next = new Set(done)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    save(next)
  }

  return (
    <Page>
      <PageHead crumbs={[['/guides', all.nav.guides], [null, plain(c.title)]]} title={c.title} lead={c.lead} />
      <section className="sec tight">
        <div className="wrap narrow">
          <div className="clmeta"><span><Ic n="edit_note" />{c.by}</span><span><Ic n="update" />{c.updated}</span></div>
          <div className="clbar">
            <div className="track" aria-hidden="true"><i style={{ width: `${total ? (count / total) * 100 : 0}%` }} /></div>
            <b role="status">{fmt(c.progress, { done: count, total })}</b>
            {count > 0 && <button type="button" className="lnk" onClick={() => save(new Set())}>{c.reset}</button>}
          </div>
          {count === total && <p className="vary yay"><Ic n="celebration" />{c.doneAll}</p>}
          {c.sections.map((s, si) => {
            const mine = ids.filter((id) => id.startsWith(`${si}-`))
            return (
              <div className="clsec" key={s.t}>
                <h2 className="h2"><Ic n={SEC_ICONS[si]} />{s.t}<small>{mine.filter((id) => done.has(id)).length}/{mine.length}</small></h2>
                {s.items.map(([t, d], ii) => {
                  const id = `${si}-${ii}`
                  return (
                    <div className="cli" key={id}>
                      <input type="checkbox" id={`cl${id}`} checked={done.has(id)} onChange={() => toggle(id)} />
                      <div><label htmlFor={`cl${id}`}><b>{t}</b></label><p><Rich s={d} /></p></div>
                    </div>
                  )
                })}
              </div>
            )
          })}
          <p className="vary"><Ic n="info" />{c.vary}</p>
        </div>
      </section>
      <CtaBand title={all.home.final.title} lead={all.home.final.lead} gracy="thumbs">
        <Link className="btn main" to="/early-access?interest=documentation">{all.common.earlyAccess}</Link>
        <Link className="btn ghost" to="/guides">{all.nav.guides}</Link>
      </CtaBand>
    </Page>
  )
}
