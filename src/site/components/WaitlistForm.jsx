import { useId, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Rich, useCopy, useLang } from '../lib/copy'
import { EMAIL_RE, formMeta, postJSON, sourceTag, track } from '../lib/api'
import { INTERESTS, PLACES } from '../data'
import { Ic } from './ui'

/**
 * Two-stage waitlist from the brief: 1) email only, 2) optional questions with
 * Skip/Finish, then a thank-you with a share link. `compact` (home page) takes
 * the email, then continues on /early-access.
 */
// This browser's sign-up ({ email, ref_code }), so returning visitors see that they're on the list.
const SAVED = 'lk_wl'
const loadSaved = () => { try { const v = JSON.parse(localStorage.getItem(SAVED)); return v?.email ? v : null } catch { return null } }
const remember = (r) => { try { localStorage.setItem(SAVED, JSON.stringify({ email: r.email, ref_code: r.ref_code })) } catch { /* private mode */ } }

export default function WaitlistForm({ compact = false }) {
  const c = useCopy().forms
  const lang = useLang()
  const nav = useNavigate()
  const loc = useLocation()
  const id = useId()
  const resume = loc.state?.waitlist
  const pre = new URLSearchParams(loc.search).get('interest')
  const [saved] = useState(() => (resume ? null : loadSaved()))
  const [stage, setStage] = useState(resume ? 2 : saved ? 3 : 1)
  const [back, setBack] = useState(!!saved) // returning: show who signed up and a way out
  const [already, setAlready] = useState(false)
  const [email, setEmail] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [reg, setReg] = useState(resume || saved)
  const [picked, setPicked] = useState(() => new Set(INTERESTS.includes(pre) ? [pre] : []))
  const [copied, setCopied] = useState(false)
  const hp = useRef(null)

  const done1 = (r) => {
    if (compact) nav('/early-access', { state: { waitlist: r } })
    else { setReg(r); setStage(2) }
  }

  const submit = async (e) => {
    e.preventDefault()
    const v = email.trim().toLowerCase()
    if (!EMAIL_RE.test(v) || v.length > 254) { setErr(c.badEmail); return }
    if (hp.current?.value) { done1({ email: v }); return } // filled by a bot
    setBusy(true)
    setErr('')
    try {
      const { source, ref } = sourceTag()
      const r = await postJSON('/waitlist', { email: v, role: 'customer', lang, source, ref, interests: [...picked], ...formMeta() })
      remember({ email: v, ref_code: r.ref_code })
      if (r.already) {
        track('waitlist_already', { compact })
        setReg({ email: v, ref_code: r.ref_code }); setAlready(true); setBack(true); setStage(3)
        return
      }
      track('waitlist_submitted', { source, compact })
      if (ref) track('referral_signup', { source })
      done1({ email: v, token: r.token, ref_code: r.ref_code })
    } catch (er) {
      setErr(er.status === 400 ? c.badEmail : er.status === 429 ? er.message : c.failed)
    } finally {
      setBusy(false)
    }
  }

  const finish = async (e, skip = false) => {
    e?.preventDefault()
    if (!skip && reg?.token) {
      const f = new FormData(e.currentTarget)
      try {
        await postJSON('/waitlist/profile', {
          email: reg.email, token: reg.token,
          place: f.get('place'), user_type: f.get('role') || undefined, pref_lang: f.get('lang'),
          interests: f.getAll('interest'), challenge: String(f.get('challenge') || '').slice(0, 1000),
        })
      } catch { /* answers are optional: the registration already succeeded */ }
    }
    track(skip ? 'questionnaire_skipped' : 'questionnaire_completed')
    setStage(3)
  }

  const link = `${window.location.origin}/early-access${reg?.ref_code ? `?ref=${reg.ref_code}` : ''}`
  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: 'LifeKit', text: c.shareText, url: link })
      else { await navigator.clipboard.writeText(link); setCopied(true) }
      track('referral_shared')
    } catch { /* cancelled */ }
  }

  const notMe = () => {
    try { localStorage.removeItem(SAVED) } catch { /* ignore */ }
    setReg(null); setBack(false); setAlready(false); setEmail(''); setStage(1)
  }

  if (stage === 1) return (
    <form className="wl" onSubmit={submit} noValidate>
      <div className="wlrow">
        <label className="sr" htmlFor={`${id}e`}>{c.email}</label>
        <input id={`${id}e`} type="email" placeholder={c.emailPh} autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!err} />
        <button className="btn main" type="submit" disabled={busy}>{busy ? c.sending : c.join}</button>
      </div>
      <input ref={hp} className="hp" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <p className="wlerr" role="alert">{err}</p>
      <p className="wlp"><Rich s={c.privacy} /></p>
      {picked.size > 0 && <p className="wlint">{c.interested} {[...picked].map((k) => c.interestList[k]).join(' · ')}</p>}
    </form>
  )

  return (
    <div className="wl2">
      <div className="ok"><Ic n="check_circle" /><div><b>{already ? c.already : c.onList}</b>{stage === 2 && <small>{c.onListSub}</small>}{stage === 3 && back && <small>{c.joinedAs} <b>{reg?.email}</b></small>}</div></div>
      {stage === 2 ? (
        <form onSubmit={(e) => finish(e)}>
          <div className="qrow"><label htmlFor={`${id}p`}>{c.where}</label>
            <select id={`${id}p`} name="place">{c.places.map((p, i) => <option key={p} value={PLACES[i]}>{p}</option>)}</select></div>
          <fieldset className="qrow"><legend>{c.iam}</legend>
            <div className="opts">{Object.entries(c.roles).map(([v, t]) => <label key={v}><input type="radio" name="role" value={v} />{t}</label>)}</div></fieldset>
          <div className="qrow"><label htmlFor={`${id}l`}>{c.lang}</label>
            <select id={`${id}l`} name="lang" defaultValue={lang}>
              <option value="en">English</option><option value="ka" lang="ka">ქართული</option><option value="ru" lang="ru">Русский</option><option value="ar" lang="ar">العربية</option><option value="hi" lang="hi">हिन्दी</option>
            </select></div>
          <fieldset className="qrow"><legend>{c.interests}</legend>
            <div className="opts">{INTERESTS.map((v) => (
              <label key={v}><input type="checkbox" name="interest" value={v} checked={picked.has(v)} onChange={(e) => setPicked((s) => { const n = new Set(s); if (e.target.checked) n.add(v); else n.delete(v); return n })} />{c.interestList[v]}</label>
            ))}</div></fieldset>
          <div className="qrow"><label htmlFor={`${id}c`}>{c.challenge}</label>
            <textarea id={`${id}c`} name="challenge" rows="2" maxLength={1000} placeholder={c.optional} /></div>
          <div className="qbtn">
            <button className="btn ghost" type="button" onClick={() => finish(null, true)}>{c.skip}</button>
            <button className="btn main" type="submit">{c.finish}</button>
          </div>
        </form>
      ) : (
        <div className="wl3">
          <span><Rich s={c.thanks} /></span>
          <span className="wlshare">{c.shareLead}</span>
          <button type="button" className="lnk" onClick={share}><Ic n={copied ? 'check' : 'share'} />{copied ? c.copied : c.invite}</button>
          {back && <button type="button" className="wlnot" onClick={notMe}>{c.notYou}</button>}
        </div>
      )}
    </div>
  )
}
