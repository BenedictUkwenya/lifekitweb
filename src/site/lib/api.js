// Website forms talk to the LifeKit backend (same VITE_API_URL as the rest of the site).
const API = (import.meta.env.VITE_API_URL || 'https://lifekitbackend.vercel.app').replace(/\/$/, '')

export async function postJSON(path, body) {
  const res = await fetch(API + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  let data = {}
  try { data = await res.json() } catch { /* empty body */ }
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`)
    err.status = res.status
    throw err
  }
  return data
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/** Campaign the visitor arrived from (utm_source / ref), kept for the session. */
export function sourceTag() {
  try {
    const q = new URLSearchParams(window.location.search)
    const s = q.get('utm_source') || q.get('source')
    if (s) sessionStorage.setItem('lk_src', s.slice(0, 40))
    const r = q.get('ref')
    if (r && /^[a-z0-9]{4,16}$/i.test(r)) sessionStorage.setItem('lk_ref', r)
    return { source: sessionStorage.getItem('lk_src') || 'website', ref: sessionStorage.getItem('lk_ref') || undefined }
  } catch {
    return { source: 'website' }
  }
}

/**
 * Analytics hook for the events in the website brief (hero CTA, waitlist,
 * questionnaire, category, search, requests, guides, Gracy demo...). Pushes to
 * window.dataLayer when a tag manager is installed; does nothing otherwise.
 * Never pass personal data (emails, names, free text) here.
 */
export function track(event, props = {}) {
  try {
    window.dataLayer = window.dataLayer || []
    window.dataLayer.push({ event: `lk_${event}`, ...props })
  } catch { /* ignore */ }
}
