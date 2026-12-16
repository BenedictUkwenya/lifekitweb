import { useId } from 'react'
import { Link } from 'react-router-dom'
import { useCopy } from '../lib/copy'
import { track } from '../lib/api'
import { CATS, catPhoto } from '../data'
import { Ic } from './ui'

/** The six category cards. `who` (new | student | local) highlights what's relevant. */
export function CategoryCards({ who, only }) {
  const all = useCopy()
  const list = only ? CATS.filter((c) => only.includes(c.slug)) : CATS
  return (
    <div className="ncards">
      {list.map((cat) => {
        const t = all.cats[cat.slug]
        const fit = who && cat.for.includes(who)
        return (
          <Link
            key={cat.slug}
            className={`nc rv${cat.community ? ' com' : ''}${who && !fit ? ' dim' : ''}${fit ? ' pick' : ''}`}
            to={`/explore/${cat.slug}`}
            style={cat.c1 ? { '--c1': cat.c1, '--c2': cat.c2 } : undefined}
            onClick={() => track('category_clicked', { category: cat.slug })}
          >
            <div className="art">
              <img className="ph" src={catPhoto(cat.slug)} alt="" width="820" height="500" loading="lazy" decoding="async" />
              <b className="nk">{cat.ka}</b><Ic n={cat.icon} />
              {cat.soon && <i className="soon">{all.common.comingSoon}</i>}
              {cat.community && <i className="tag"><span className="tl">{t.tag}</span><span className="ts">{t.tagShort}</span></i>}
            </div>
            <h3>{t.name}</h3>
            <p>{t.card}</p>
            <span className="go">{t.go}<Ic n="arrow_forward" /></span>
          </Link>
        )
      })}
    </div>
  )
}

/** Optional "who are you" chips: highlight what's relevant, never required. */
export function WhoChips({ who, onPick }) {
  const c = useCopy().home.needs
  return (
    <div className="who rv" role="group" aria-label={c.whoLabel}>
      {['new', 'student', 'local'].map((w) => (
        <button key={w} type="button" className={who === w ? 'on' : undefined} aria-pressed={who === w} onClick={() => onPick(who === w ? null : w)}>{c.who[w]}</button>
      ))}
      <Link to="/providers" onClick={() => track('provider_cta', { from: 'who_chips' })}>{c.who.pro}</Link>
    </div>
  )
}

/** Search bar: "What are you looking for?" + city. */
export function SearchBar({ q = '', city, onSearch }) {
  const c = useCopy().home.needs
  const id = useId()
  const submit = (e) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const v = String(f.get('q') || '').trim()
    if (!v) { e.currentTarget.querySelector('input')?.focus(); return }
    onSearch(v, String(f.get('city')))
  }
  return (
    <form className="sbar rv" role="search" onSubmit={submit}>
      <Ic n="search" />
      <label className="sr" htmlFor={`${id}q`}>{c.search}</label>
      <input id={`${id}q`} name="q" type="search" placeholder={c.search} autoComplete="off" defaultValue={q} maxLength={120} />
      <label className="sr" htmlFor={`${id}c`}>{c.city}</label>
      <span className="city"><Ic n="location_on" /><select id={`${id}c`} name="city" defaultValue={city || c.cities[0]}>{c.cities.map((x) => <option key={x}>{x}</option>)}</select></span>
      <button className="btn main" type="submit">{c.button}</button>
    </form>
  )
}
