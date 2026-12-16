import { useId, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Rich, useCopy, useLang } from '../lib/copy'
import { EMAIL_RE, formMeta, postJSON, sourceTag, track } from '../lib/api'
import { CATS, INTERESTS } from '../data'
import { Ic } from './ui'

/** Submit a website form to POST /website/requests (kind: provider | contact | service | city). */
function useSiteForm(kind, event) {
  const f = useCopy().forms
  const lang = useLang()
  const [st, setSt] = useState({ busy: false, err: '', done: false })
  const submit = async (e) => {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)
    if (data.get('company')) { setSt({ done: true }); return } // honeypot: filled by bots only
    const email = String(data.get('email') || '').trim()
    if (!EMAIL_RE.test(email)) { setSt({ err: f.badEmail }); form.querySelector('[name=email]')?.focus(); return }
    if (!form.checkValidity()) { form.reportValidity(); return }
    const body = { kind, lang, source: sourceTag().source, ...formMeta() }
    for (const [k, v] of data.entries()) {
      if (k === 'company') continue
      if (k === 'interests') (body.interests ||= []).push(v)
      else body[k] = typeof v === 'string' ? v.trim() : v
    }
    body.email = email.toLowerCase()
    body.consent = data.get('consent') === 'on'
    setSt({ busy: true, err: '' })
    try {
      await postJSON('/website/requests', body)
      track(event, { kind, category: body.category })
      setSt({ done: true })
    } catch (er) {
      setSt({ err: er.status === 400 || er.status === 429 ? er.message : f.failed })
    }
  }
  return [st, submit]
}

const Honeypot = () => <input className="hp" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" />

const Consent = ({ text }) => (
  <label className="consent"><input type="checkbox" name="consent" required /><span><Rich s={text} /></span></label>
)

const Submit = ({ busy, label }) => {
  const f = useCopy().forms
  return <button className="btn main" type="submit" disabled={busy}>{busy ? f.sending : label}</button>
}

/** Founding Provider interest form (no ID documents here: verification happens later, in the app). */
export function ProviderForm() {
  const all = useCopy()
  const c = all.apply
  const id = useId()
  const [params] = useSearchParams()
  const pre = params.get('category')
  const [st, submit] = useSiteForm('provider', 'provider_application')
  if (st.done) return (
    <div className="fcard fdone" aria-live="polite">
      <Ic n="check_circle" /><b>{c.doneTitle}</b><p>{c.done}</p><p>{c.doneNow}</p>
      <div className="row"><Link className="btn main" to="/register">{c.create}</Link><Link className="btn ghost" to="/providers">{all.nav.providers}</Link></div>
    </div>
  )
  return (
    <form className="fcard" onSubmit={submit} noValidate>
      <div className="fgrid">
        <label htmlFor={`${id}n`}>{c.name}<input id={`${id}n`} name="name" required maxLength={120} autoComplete="name" /></label>
        <label htmlFor={`${id}e`}>{c.email}<input id={`${id}e`} name="email" type="email" required maxLength={254} autoComplete="email" aria-invalid={!!st.err} /></label>
        <label htmlFor={`${id}t`}>{c.type}<select id={`${id}t`} name="provider_type">{Object.entries(c.types).map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>
        <label htmlFor={`${id}c`}>{c.category}<select id={`${id}c`} name="category" defaultValue={c.cats[pre] ? pre : 'accommodation'}>{Object.entries(c.cats).map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>
        <label htmlFor={`${id}y`}>{c.city}<select id={`${id}y`} name="city">{Object.entries(c.cities).map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>
        <label htmlFor={`${id}w`}>{c.website} <small>{c.optional}</small><input id={`${id}w`} name="website" type="url" placeholder="https://" maxLength={300} /></label>
      </div>
      <p className="pnote"><Ic n="info" />{c.idNote}</p>
      <Consent text={c.consent} />
      <Honeypot />
      <p className="ferr" role="alert">{st.err}</p>
      <div className="fsub"><Submit busy={st.busy} label={c.submit} /></div>
    </form>
  )
}

/** Contact form. Topic can be preselected with ?topic=partnership etc. */
export function ContactForm() {
  const c = useCopy().contact
  const id = useId()
  const [params] = useSearchParams()
  const pre = params.get('topic')
  const [st, submit] = useSiteForm('contact', 'contact_sent')
  if (st.done) return <div className="fcard fdone" aria-live="polite"><Ic n="mark_email_read" /><b>{c.doneTitle}</b><p>{c.done}</p></div>
  return (
    <form className="fcard" onSubmit={submit} noValidate>
      <div className="fgrid">
        <label htmlFor={`${id}n`}>{c.name}<input id={`${id}n`} name="name" required maxLength={120} autoComplete="name" /></label>
        <label htmlFor={`${id}e`}>{c.email}<input id={`${id}e`} name="email" type="email" required maxLength={254} autoComplete="email" aria-invalid={!!st.err} /></label>
        <label className="full" htmlFor={`${id}t`}>{c.topic}<select id={`${id}t`} name="topic" defaultValue={c.topics[pre] ? pre : 'question'}>{Object.entries(c.topics).map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>
        <label className="full" htmlFor={`${id}m`}>{c.message}<textarea id={`${id}m`} name="message" rows="6" required minLength={10} maxLength={3000} /></label>
      </div>
      <p className="pnote"><Ic n="info" />{c.idNote}</p>
      <Honeypot />
      <p className="ferr" role="alert">{st.err}</p>
      <div className="fsub"><Submit busy={st.busy} label={c.send} /></div>
    </form>
  )
}

/** "Can't find what you need? Request a service." */
export function ServiceRequestForm() {
  const all = useCopy()
  const c = all.request
  const id = useId()
  const [params] = useSearchParams()
  const preCat = params.get('category')
  const preQ = params.get('q') || ''
  const preCity = params.get('city')
  const [st, submit] = useSiteForm('service', 'service_requested')
  if (st.done) return <div className="fcard fdone" aria-live="polite"><Ic n="check_circle" /><b>{all.forms.onList.replace(/\.$/, '')} ✓</b><p>{c.done}</p></div>
  const cities = all.home.needs.cities
  return (
    <form className="fcard" onSubmit={submit} noValidate>
      <div className="fgrid">
        <label htmlFor={`${id}c`}>{c.category}<select id={`${id}c`} name="category" defaultValue={CATS.some((x) => x.slug === preCat) ? preCat : 'other'}>
          {CATS.map((x) => <option key={x.slug} value={x.slug}>{all.cats[x.slug].name}</option>)}<option value="other">{c.other}</option>
        </select></label>
        <label htmlFor={`${id}y`}>{c.city}<select id={`${id}y`} name="city" defaultValue={cities.includes(preCity) ? preCity : cities[0]}>{cities.map((x) => <option key={x}>{x}</option>)}</select></label>
        <label className="full" htmlFor={`${id}d`}>{c.desc}<textarea id={`${id}d`} name="message" rows="4" required minLength={3} maxLength={1500} placeholder={c.descPh} defaultValue={preQ} /></label>
        <label className="full" htmlFor={`${id}e`}>{c.email}<input id={`${id}e`} name="email" type="email" required maxLength={254} autoComplete="email" aria-invalid={!!st.err} /></label>
      </div>
      <Consent text={c.consent} />
      <Honeypot />
      <p className="ferr" role="alert">{st.err}</p>
      <div className="fsub"><Submit busy={st.busy} label={c.submit} /></div>
    </form>
  )
}

/** "Want LifeKit in your city?" */
export function CityRequestForm() {
  const all = useCopy()
  const c = all.request
  const id = useId()
  const [st, submit] = useSiteForm('city', 'country_requested')
  if (st.done) return <div className="fcard fdone" aria-live="polite"><Ic n="where_to_vote" /><b>{c.doneCity}</b></div>
  return (
    <form className="fcard" onSubmit={submit} noValidate>
      <div className="fgrid">
        <label htmlFor={`${id}k`}>{c.country}<input id={`${id}k`} name="country" required maxLength={80} autoComplete="country-name" /></label>
        <label htmlFor={`${id}y`}>{c.city}<input id={`${id}y`} name="city" required maxLength={80} autoComplete="address-level2" /></label>
        <fieldset className="full"><legend>{c.interests}</legend>
          <div className="opts">{INTERESTS.map((v) => <label key={v}><input type="checkbox" name="interests" value={v} />{all.forms.interestList[v]}</label>)}</div>
        </fieldset>
        <label className="full" htmlFor={`${id}e`}>{c.email}<input id={`${id}e`} name="email" type="email" required maxLength={254} autoComplete="email" aria-invalid={!!st.err} /></label>
      </div>
      <Consent text={c.consent} />
      <Honeypot />
      <p className="ferr" role="alert">{st.err}</p>
      <div className="fsub"><Submit busy={st.busy} label={c.submit} /></div>
    </form>
  )
}
