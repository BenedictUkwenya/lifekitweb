// Website analytics (PostHog), loaded after the page so it never slows the first paint.
//
// Consent (localStorage lk_consent = 'yes' | 'no', unset until the visitor chooses):
//   - no choice yet, or declined: PostHog runs with persistence 'memory'. Nothing is
//     stored on the device, no cookies, and each page load is a fresh anonymous visit.
//     We still learn pages, clicks, referrer/campaign, approximate location and device.
//   - accepted: cookies + localStorage, so returning visitors are recognised, and
//     session replays are recorded (inputs masked).
//
// The team's own browsers: open the site once with ?lk_internal=1 (undo with
// ?lk_internal=0). Their events carry lk_internal and the admin leaves them out.
// Automated browsers (navigator.webdriver: tests, crawlers) are never tracked.

const KEY = import.meta.env.VITE_POSTHOG_KEY || 'phc_yontLpXJ4gLodCUEzdaKfFqoFaAnfJE62QxGqSANL54j'
const HOST = import.meta.env.VITE_POSTHOG_HOST || 'https://us.i.posthog.com'
const CONSENT = 'lk_consent'
const INTERNAL = 'lk_internal'
const ATTR = 'lk_attr'

let ph = null // the posthog instance once loaded
let loading = null
const queue = [] // calls made before PostHog finished loading

const store = (fn) => { try { return fn() } catch { return null } }
export const consentChoice = () => store(() => localStorage.getItem(CONSENT)) // 'yes' | 'no' | null
const isInternal = () => store(() => localStorage.getItem(INTERNAL)) === '1'
const blocked = () => typeof window === 'undefined' || navigator.webdriver || !KEY

/** First-touch attribution for this visit, sent with the forms (works without cookies). */
export function attribution() {
  return store(() => {
    const saved = sessionStorage.getItem(ATTR)
    if (saved) return JSON.parse(saved)
    const q = new URLSearchParams(location.search)
    const a = {}
    for (const k of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']) {
      const v = q.get(k)
      if (v) a[k] = v.slice(0, 120)
    }
    if (!a.utm_source && q.get('source')) a.utm_source = q.get('source').slice(0, 120)
    const ref = document.referrer && new URL(document.referrer)
    if (ref && ref.hostname !== location.hostname) a.referrer_domain = ref.hostname
    a.landing = location.pathname
    sessionStorage.setItem(ATTR, JSON.stringify(a))
    return a
  }) || {}
}

function withPh(fn) {
  if (ph) { store(() => fn(ph)); return }
  if (queue.length < 200) queue.push(fn)
}

/** Starts PostHog. Safe to call more than once. */
export function startAnalytics(lang) {
  if (blocked() || loading) return loading
  // ?lk_internal=1 marks this browser as the team's own.
  store(() => {
    const flag = new URLSearchParams(location.search).get(INTERNAL)
    if (flag === '1') localStorage.setItem(INTERNAL, '1')
    if (flag === '0') localStorage.removeItem(INTERNAL)
  })
  attribution()
  const ok = consentChoice() === 'yes'
  loading = import('posthog-js').then(({ default: posthog }) => {
    posthog.init(KEY, {
      api_host: HOST,
      ui_host: 'https://us.posthog.com',
      defaults: '2025-05-24', // SPA page views on route changes, modern defaults
      capture_pageview: 'history_change',
      capture_pageleave: true,
      autocapture: true,
      disable_surveys: true,
      persistence: ok ? 'localStorage+cookie' : 'memory',
      disable_session_recording: !ok,
      person_profiles: 'identified_only',
      session_recording: { maskAllInputs: true },
      loaded: (p) => {
        p.register({ lang, site: 'lifekithub.com', consent: consentChoice() || 'pending' })
        if (isInternal()) p.register({ lk_internal: true })
      },
    })
    ph = posthog
    queue.splice(0).forEach((fn) => store(() => fn(posthog)))
    return posthog
  }).catch(() => null)
  return loading
}

/** Records the visitor's cookie choice and switches PostHog's storage to match. */
export function setConsent(yes) {
  store(() => localStorage.setItem(CONSENT, yes ? 'yes' : 'no'))
  withPh((p) => {
    p.register({ consent: yes ? 'yes' : 'no' })
    p.capture('cookie_consent', { choice: yes ? 'accepted' : 'declined' })
    if (yes) {
      p.set_config({ persistence: 'localStorage+cookie', disable_session_recording: false })
      p.startSessionRecording()
    } else {
      p.stopSessionRecording()
      p.set_config({ persistence: 'memory', disable_session_recording: true })
      // Remove anything stored before (a visitor who accepted earlier and now declines).
      store(() => {
        for (const k of Object.keys(localStorage)) if (k.startsWith('ph_')) localStorage.removeItem(k)
        for (const c of document.cookie.split(';')) {
          const name = c.split('=')[0].trim()
          if (name.startsWith('ph_')) document.cookie = `${name}=; Max-Age=0; path=/; domain=.${location.hostname.replace(/^www\./, '')}`
        }
      })
    }
  })
}

export function capture(event, props) { withPh((p) => p.capture(event, props)) }
export function setLangProp(lang) { withPh((p) => p.register({ lang })) }

/** Sent with forms so a lead can be linked to their website journey. */
export const visitorId = () => store(() => ph?.get_distinct_id()) || undefined
export const internalVisitor = isInternal

/** Opens the cookie banner again (footer "Cookie settings"). */
export const openConsent = () => window.dispatchEvent(new Event('lk:consent'))
