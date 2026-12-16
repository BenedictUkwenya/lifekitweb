/* eslint-disable react-refresh/only-export-components -- copy helpers and the <Rich> renderer belong together */
import { useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

// Website copy lives in src/locales/site.<lang>.json. English is the source;
// a translation only needs the keys it has translated, the rest falls back.
const files = import.meta.glob('../../locales/site.*.json', { eager: true, import: 'default' })
const dicts = {}
for (const [p, d] of Object.entries(files)) dicts[p.match(/site\.(\w+)\.json$/)[1]] = d
const en = dicts.en

/** Languages that have website copy (the language menu marks the others "Soon"). */
export const SITE_LANGS = Object.keys(dicts)

function merge(base, over) {
  if (over == null) return base
  if (Array.isArray(base)) return Array.isArray(over) && over.length === base.length ? base.map((b, i) => merge(b, over[i])) : base
  if (base && typeof base === 'object') {
    const o = {}
    for (const k of Object.keys(base)) o[k] = merge(base[k], over[k])
    return o
  }
  return typeof over === typeof base && over !== '' ? over : base
}

export function useLang() {
  const { i18n } = useTranslation()
  const l = (i18n.resolvedLanguage || i18n.language || 'en').slice(0, 2)
  return dicts[l] ? l : 'en'
}

/** The whole website copy in the current language. */
export function useCopy() {
  const lang = useLang()
  return useMemo(() => (lang === 'en' ? en : merge(en, dicts[lang])), [lang])
}

/** "Hello {{name}}" → "Hello Ana" */
export const fmt = (s, vars = {}) => String(s ?? '').replace(/\{\{(\w+)\}\}/g, (_, k) => vars[k] ?? '')

/** Tiny inline markup for copy: *serif accent*, **bold**, [link](/path or https://...). */
export function Rich({ s, vars }) {
  if (s == null) return null
  const str = vars ? fmt(s, vars) : String(s)
  const out = []
  const re = /\*\*(.+?)\*\*|\*(.+?)\*|\[(.+?)\]\((.+?)\)/g
  let i = 0, k = 0, m
  while ((m = re.exec(str))) {
    if (m.index > i) out.push(str.slice(i, m.index))
    if (m[1]) out.push(<b key={k++}>{m[1]}</b>)
    else if (m[2]) out.push(<em key={k++}>{m[2]}</em>)
    else if (m[4].startsWith('/')) out.push(<Link key={k++} to={m[4]}>{m[3]}</Link>)
    else out.push(<a key={k++} href={m[4]} target="_blank" rel="noopener noreferrer">{m[3]}</a>)
    i = re.lastIndex
  }
  if (i < str.length) out.push(str.slice(i))
  return <>{out}</>
}

/** Plain text version of copy with markup (for titles, aria labels and meta tags). */
export const plain = (s) => String(s ?? '').replace(/\*\*?(.+?)\*\*?/g, '$1').replace(/\[(.+?)\]\(.+?\)/g, '$1')

const SITE = 'https://www.lifekithub.com'

/** Per-page <title>, description and canonical URL (the prerender writes the same for crawlers). */
export function useMeta(pair, path) {
  const [title, desc] = pair || []
  useEffect(() => {
    if (title) document.title = title
    const set = (sel, attr, v) => { const el = document.querySelector(sel); if (el && v) el.setAttribute(attr, v) }
    set('meta[name="description"]', 'content', desc)
    set('meta[property="og:title"]', 'content', title)
    set('meta[property="og:description"]', 'content', desc)
    if (path) {
      set('link[rel="canonical"]', 'href', SITE + path)
      set('meta[property="og:url"]', 'content', SITE + path)
    }
  }, [title, desc, path])
}
