// Booking on the website: the same endpoints the app uses (POST /bookings with
// the fee-only card checkout). Prices here are a preview; the server decides.
const API = (import.meta.env.VITE_API_URL || 'https://lifekitbackend.vercel.app').replace(/\/$/, '')

export const token = () => { try { return localStorage.getItem('provider_token') } catch { return null } }

export async function api(path, { method = 'GET', body, auth = true, lang } = {}) {
  const t = auth ? token() : null
  const res = await fetch(API + path, {
    method,
    headers: {
      ...(body && { 'Content-Type': 'application/json' }),
      ...(t && { Authorization: `Bearer ${t}` }),
      ...(lang && { 'Accept-Language': lang }),
    },
    body: body ? JSON.stringify(body) : undefined,
  })
  const data = await res.json().catch(() => ({}))
  if (res.ok) return data
  // An old session: forget it, or /login would send the person straight back here.
  if (res.status === 401) { try { localStorage.removeItem('provider_token') } catch { /* private mode */ } }
  throw Object.assign(new Error(data.error || `Request failed (${res.status})`), { status: res.status, code: data.code })
}

const cents = (n) => Math.round(n * 100) / 100
export const gel = (n) => `${Number.isInteger(n) ? n : Number(n).toFixed(2)} ₾`

/** Mirrors the backend's priceBooking (src/services/pricing.js). */
export function quote(price, s) {
  let fee = cents((price * s.fee_percent) / 100)
  if (price > 0 && fee > 0 && s.fee_min_gel > fee) fee = s.fee_min_gel
  const bank = cents((fee * s.bank_fee_percent) / 100)
  return { price, fee, bank, now: cents(fee + bank), total: cents(price + fee + bank) }
}

const DAY = 864e5
const TBILISI = 4 * 36e5 // UTC+4, no daylight saving
/** Days that can be booked, from tomorrow, as "2027-01-05" on the Tbilisi clock. */
export function bookableDays(horizon, now = Date.now()) {
  const n = Math.max(1, Math.min(horizon || 25, 60) - 1)
  return Array.from({ length: n }, (_, i) => new Date(now + TBILISI + (i + 1) * DAY).toISOString().slice(0, 10))
}
export const HOURS = Array.from({ length: 12 }, (_, i) => `${String(9 + i).padStart(2, '0')}:00`)
export const toIso = (day, time) => new Date(`${day}T${time}:00+04:00`).toISOString()

const mins = (hm) => { const [h, m] = hm.split(':').map(Number); return h * 60 + m }
/** Start times still free that day. `schedule` is GET /bookings/provider-schedule/:id. */
export function freeTimes(day, schedule, hours, hourly) {
  const that = (schedule || []).filter((x) => x.day === day)
  if (that.some((x) => x.blocked)) return []
  return HOURS.filter((h) => {
    const from = mins(h), to = from + (hourly ? hours : 1) * 60
    return !that.some((x) => from < mins(x.end_time) && mins(x.start_time) < to)
  })
}

// Chrome and Edge ship no Georgian date names, so they would show English ones.
const KA = {
  days: ['კვირა', 'ორშაბათი', 'სამშაბათი', 'ოთხშაბათი', 'ხუთშაბათი', 'პარასკევი', 'შაბათი'],
  months: ['იანვარი', 'თებერვალი', 'მარტი', 'აპრილი', 'მაისი', 'ივნისი', 'ივლისი', 'აგვისტო', 'სექტემბერი', 'ოქტომბერი', 'ნოემბერი', 'დეკემბერი'],
}

/** Date text for people, on the Tbilisi clock. */
export function dateText(iso, lang, opts) {
  if (lang !== 'ka') return new Intl.DateTimeFormat(lang === 'ru' ? 'ru-RU' : 'en-GB', { timeZone: 'Asia/Tbilisi', ...opts }).format(new Date(iso))
  const d = new Date(new Date(iso).getTime() + TBILISI)
  const name = (list, i, style) => (style === 'short' ? list[i].slice(0, 3) : list[i])
  const date = [opts.day && d.getUTCDate(), opts.month && name(KA.months, d.getUTCMonth(), opts.month)].filter(Boolean).join(' ')
  return [opts.weekday && name(KA.days, d.getUTCDay(), opts.weekday), date, opts.hour && d.toISOString().slice(11, 16)].filter(Boolean).join(', ')
}
