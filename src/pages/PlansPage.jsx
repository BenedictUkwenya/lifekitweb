import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Navbar, Footer } from './LandingPage'

const P = '#89273B'
const P2 = '#BF3F5E'
const Motion = motion
const API_BASE = import.meta.env.VITE_API_URL

/**
 * Same shape and numbers as the backend's GET /plans defaults
 * (my-mobile-app-backend/src/config/plans.js). Used for the first paint and
 * the prerendered HTML; live prices replace it when the API answers.
 */
const FALLBACK_PLANS = {
  paid_plans_enabled: false,
  currency: 'GEL',
  yearly_months: 10,
  service_fee_percent: 5,
  bank_fee_percent: 3,
  commission_percent: 3,
  newcomer: [
    { id: 'free', monthly: 0, yearly: 0, groups_created: 2, features: ['join_groups', 'create_groups', 'book_helpers', 'skill_swap', 'explore_places'] },
    { id: 'plus', monthly: 12, yearly: 120, features: ['gracy_unlimited', 'settling_plan', 'unlimited_groups', 'early_events'] },
  ],
  helper: [
    { id: 'free', monthly: 0, yearly: 0, listings: 1, features: ['community', 'helper_profile', 'reviews'] },
    { id: 'plus', monthly: 15, yearly: 150, listings: 3, popular: true, features: ['booking_insights', 'gracy_listings'] },
    { id: 'pro', monthly: 39, yearly: 390, listings: null, includes_lifekit_plus: true, features: ['featured_spot', 'early_tools', 'lifekit_plus_included'] },
  ],
  always_free: ['verification', 'reviews', 'fair_price_checks'],
}

const NAME_KEY = {
  newcomer: { free: 'lifekitFree', plus: 'lifekitPlus' },
  helper: { free: 'helperFree', plus: 'helperPlus', pro: 'helperPro' },
}

const money = (v) => `${Number.isInteger(v) ? v : v.toFixed(2)} ₾`

function usePlans() {
  const [plans, setPlans] = useState(FALLBACK_PLANS)
  useEffect(() => {
    if (!API_BASE) return
    let alive = true
    fetch(`${API_BASE}/plans`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (alive && data?.helper?.length && data?.newcomer?.length) setPlans(data)
      })
      .catch(() => {})
    return () => { alive = false }
  }, [])
  return plans
}

function Check() {
  return (
    <span className="mt-0.5 w-5 h-5 rounded-md flex items-center justify-center shrink-0 bg-emerald-50">
      <svg viewBox="0 0 20 20" className="w-3.5 h-3.5 text-emerald-600" fill="currentColor" aria-hidden="true">
        <path fillRule="evenodd" d="M16.7 5.3a1 1 0 010 1.4l-7.5 7.5a1 1 0 01-1.4 0L3.3 9.7a1 1 0 111.4-1.4l3.8 3.8 6.8-6.8a1 1 0 011.4 0z" clipRule="evenodd" />
      </svg>
    </span>
  )
}

/** Opens a Flitt card payment for one month / year of a plan. */
async function startCheckout({ side, tier, yearly, lang }) {
  const token = localStorage.getItem('provider_token')
  if (!token) return { login: true }
  const r = await fetch(`${API_BASE}/plans/web-checkout`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ side, tier, period: yearly ? 'year' : 'month', lang }),
  })
  if (r.status === 401) return { login: true }
  const data = await r.json().catch(() => ({}))
  if (!r.ok || !data.checkout_url) return { error: data.code || true }
  return { url: data.checkout_url }
}

function PlanCard({ side, plan, previous, yearly, paidOn, buyOn, index }) {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(null) // message key
  const buy = async () => {
    setBusy(true)
    setFailed(null)
    try {
      const res = await startCheckout({ side, tier: plan.id, yearly, lang: i18n.language?.slice(0, 2) })
      if (res.login) return navigate(`/login?next=${encodeURIComponent('/plans#' + (side === 'helper' ? 'helpers' : 'newcomers'))}`)
      if (res.url) { window.location.href = res.url; return }
      setFailed(res.error === 'verification_required' ? 'checkoutVerify' : 'checkoutError')
    } catch {
      setFailed('checkoutError')
    } finally {
      setBusy(false)
    }
  }
  const name = t(`plans.names.${NAME_KEY[side][plan.id]}`)
  const free = !plan.monthly
  const price = yearly ? plan.yearly : plan.monthly
  const highlight = !!plan.popular

  return (
    <Motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, delay: index * 0.08, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -4 }}
      className={`relative flex flex-col rounded-3xl bg-white p-7 transition-shadow ${
        highlight ? 'shadow-xl ring-2' : 'shadow-sm ring-1 ring-gray-100 hover:shadow-md'
      }`}
      style={highlight ? { '--tw-ring-color': P } : undefined}
    >
      <div className="flex flex-wrap gap-2 mb-4 min-h-6">
        {highlight && (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full text-white" style={{ background: `linear-gradient(135deg, ${P}, ${P2})` }}>
            ★ {t('plans.popular')}
          </span>
        )}
        {plan.includes_lifekit_plus && (
          <span className="inline-flex items-center text-[11px] font-bold px-2.5 py-1 rounded-full bg-amber-50 text-amber-800">
            {t('plans.includesPlus')}
          </span>
        )}
      </div>

      <h3 className="text-xl font-extrabold text-gray-900">{name}</h3>
      <p className="text-sm text-gray-500 mt-1">{t(`plans.tags.${NAME_KEY[side][plan.id]}`)}</p>

      <div className="mt-6 flex items-end gap-2">
        <Motion.span
          key={`${plan.id}-${yearly}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl font-extrabold tracking-tight"
          style={{ color: free ? '#111827' : P }}
        >
          {money(price)}
        </Motion.span>
        <span className="pb-1 text-sm font-medium text-gray-500">
          {free ? t('plans.freeForever') : yearly ? t('plans.perYear') : t('plans.perMonth')}
        </span>
      </div>
      <p className="h-5 mt-1 text-xs font-semibold text-emerald-700">
        {yearly && !free ? t('plans.perMonthEquiv', { price: money(Math.round((plan.yearly / 12) * 100) / 100) }) : ''}
      </p>

      {side === 'helper' && (
        <div className="mt-5 rounded-xl px-4 py-2.5 text-sm font-bold" style={{ background: `${P}0F`, color: P }}>
          {plan.listings == null ? t('plans.listingsUnlimited') : t('plans.listings', { count: plan.listings })}
        </div>
      )}

      <div className="mt-6 flex-1">
        {previous && (
          <p className="text-xs font-semibold text-gray-600 mb-3">
            {t('plans.everythingIn', { name: t(`plans.names.${NAME_KEY[side][previous.id]}`) })}
          </p>
        )}
        <ul className="space-y-3">
          {plan.features.map((f) => (
            <li key={f} className="flex gap-3 text-sm text-gray-800 leading-snug">
              <Check />
              <span>{t(`plans.features.${f}`, { count: plan.groups_created ?? 2, defaultValue: '' })}</span>
            </li>
          ))}
        </ul>
      </div>

      {free ? (
        <Link
          to="/register"
          className="mt-8 inline-flex justify-center rounded-xl px-5 py-3.5 text-sm font-bold border border-gray-200 text-gray-800 hover:border-gray-300 transition-colors"
        >
          {t('plans.getApp')}
        </Link>
      ) : buyOn ? (
        <>
          <button
            type="button"
            onClick={buy}
            disabled={busy}
            className="mt-8 inline-flex justify-center rounded-xl px-5 py-3.5 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
            style={{ background: P }}
          >
            {busy ? t('plans.checkoutOpening') : `${t('plans.payByCard')} · ${money(price)}`}
          </button>
          {failed && <p className="mt-2 text-xs font-semibold text-red-600 text-center">{t(`plans.${failed}`)}</p>}
        </>
      ) : (
        <span
          className={`mt-8 inline-flex justify-center rounded-xl px-5 py-3.5 text-sm font-bold ${paidOn ? 'text-white' : ''}`}
          style={paidOn ? { background: P } : { background: `${P}12`, color: P }}
        >
          {paidOn ? name : `⏳ ${t('plans.soon')}`}
        </span>
      )}
    </Motion.div>
  )
}

function Section({ id, side, title, sub, icon, list, yearly, paidOn, buyOn }) {
  return (
    <section id={id} className="scroll-mt-24">
      <div className="flex items-center gap-3 mb-2">
        <span className="w-10 h-10 rounded-2xl flex items-center justify-center text-xl" style={{ background: `${P}12` }} aria-hidden="true">
          {icon}
        </span>
        <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900">{title}</h2>
      </div>
      <p className="text-gray-500 mb-8">{sub}</p>
      <div className={`grid gap-6 ${list.length === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2 max-w-4xl'}`}>
        {list.map((plan, i) => (
          <PlanCard key={plan.id} side={side} plan={plan} previous={i > 0 ? list[i - 1] : null} yearly={yearly} paidOn={paidOn} buyOn={buyOn} index={i} />
        ))}
      </div>
    </section>
  )
}

/** After Flitt sends the person back (?checkout=id): poll until settled. */
function useCheckoutResult() {
  const { t, i18n } = useTranslation()
  const [result, setResult] = useState(null)
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('checkout')
    const token = localStorage.getItem('provider_token')
    if (!id || !token || !API_BASE) return
    let alive = true
    let tries = 0
    setResult({ status: 'pending' })
    const check = async () => {
      try {
        const r = await fetch(`${API_BASE}/plans/web-checkout/${encodeURIComponent(id)}`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        const d = await r.json()
        if (!alive) return
        if (d.status === 'paid') {
          const name = t(`plans.names.${NAME_KEY[d.side]?.[d.tier] || 'helperPlus'}`)
          const date = d.expires_at ? new Date(d.expires_at).toLocaleDateString(i18n.language, { day: 'numeric', month: 'long', year: 'numeric' }) : ''
          return setResult({ status: 'paid', name, date })
        }
        if (['declined', 'expired', 'failed'].includes(d.status)) return setResult({ status: 'declined' })
      } catch { /* retry below */ }
      if (alive && ++tries < 20) setTimeout(check, 3000)
    }
    check()
    return () => { alive = false }
  }, [t, i18n.language])
  return result
}

/** lifekithub.com/plans — newcomer and Helper plans (brief, Dec 2026). */
export default function PlansPage() {
  const { t } = useTranslation()
  const plans = usePlans()
  const [yearly, setYearly] = useState(false)
  const freeMonths = 12 - (plans.yearly_months || 10)
  const buyOn = plans.paid_plans_enabled && plans.web_checkout === true
  const result = useCheckoutResult()

  useEffect(() => {
    const id = window.location.hash.slice(1)
    if (id) setTimeout(() => document.getElementById(id)?.scrollIntoView(), 300)
    else window.scrollTo(0, 0)
  }, [])

  return (
    <div className="min-h-screen bg-[#FAFAFB]">
      <Navbar />
      <main className="pt-28 pb-20 px-5 sm:px-8">
        <div className="max-w-6xl mx-auto">
          <header className="text-center max-w-3xl mx-auto">
            <span className="block text-[10px] font-extrabold uppercase tracking-widest mb-4" style={{ color: P }}>
              {t('plans.eyebrow')}
            </span>
            <Motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="text-4xl sm:text-6xl font-extrabold tracking-tight text-gray-900 leading-[1.05]"
            >
              {t('plans.title')}
            </Motion.h1>
            <p className="mt-5 text-lg text-gray-500">{t('plans.subtitle')}</p>

            {/* Jump links + billing switch */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <a href="#newcomers" className="px-4 py-2 rounded-full bg-white ring-1 ring-gray-200 text-sm font-semibold text-gray-700 hover:ring-gray-300">
                👋 {t('plans.newcomerTitle')}
              </a>
              <a href="#helpers" className="px-4 py-2 rounded-full bg-white ring-1 ring-gray-200 text-sm font-semibold text-gray-700 hover:ring-gray-300">
                🛠️ {t('plans.helperTitle')}
              </a>
            </div>
            <div className="mt-6 inline-flex items-center gap-3 flex-wrap justify-center">
              <div role="tablist" className="relative inline-flex p-1 rounded-2xl bg-gray-200/70">
                {[false, true].map((y) => (
                  <button
                    key={String(y)}
                    role="tab"
                    aria-selected={yearly === y}
                    onClick={() => setYearly(y)}
                    className={`relative z-10 px-5 py-2 text-sm font-semibold rounded-xl transition-colors ${yearly === y ? 'text-white' : 'text-gray-700'}`}
                  >
                    {yearly === y && (
                      <Motion.span layoutId="billing-pill" className="absolute inset-0 -z-10 rounded-xl bg-gray-900" transition={{ type: 'spring', stiffness: 400, damping: 30 }} />
                    )}
                    {y ? t('plans.yearly') : t('plans.monthly')}
                  </button>
                ))}
              </div>
              {freeMonths > 0 && (
                <Motion.span
                  animate={{ scale: yearly ? 1.08 : 1 }}
                  className="text-xs font-bold px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700"
                >
                  🎉 {t('plans.freeMonths')}
                </Motion.span>
              )}
            </div>

            {result && (
              <p
                role="status"
                className={`mt-6 mx-auto max-w-xl rounded-2xl text-sm px-5 py-3 font-semibold ${
                  result.status === 'paid' ? 'bg-emerald-50 text-emerald-800' : result.status === 'pending' ? 'bg-gray-100 text-gray-700' : 'bg-red-50 text-red-700'
                }`}
              >
                {result.status === 'paid'
                  ? t('plans.checkoutPaid', { name: result.name, date: result.date })
                  : result.status === 'pending'
                    ? t('plans.checkoutPending')
                    : t('plans.checkoutDeclined')}
              </p>
            )}
            {buyOn && <p className="mt-4 mx-auto max-w-xl text-xs text-gray-500">{t('plans.checkoutNote')}</p>}

            {!plans.paid_plans_enabled && (
              <p className="mt-6 mx-auto max-w-xl rounded-2xl bg-amber-50 text-amber-900 text-sm px-5 py-3">
                {t('plans.comingSoon')}
              </p>
            )}
          </header>

          <div className="mt-16 space-y-20">
            <Section id="newcomers" side="newcomer" icon="👋" title={t('plans.newcomerTitle')} sub={t('plans.newcomerSub')} list={plans.newcomer} yearly={yearly} paidOn={plans.paid_plans_enabled} buyOn={buyOn} />
            <Section id="helpers" side="helper" icon="🛠️" title={t('plans.helperTitle')} sub={t('plans.helperSub')} list={plans.helper} yearly={yearly} paidOn={plans.paid_plans_enabled} buyOn={buyOn} />
          </div>

          <section className="mt-20 rounded-3xl bg-white ring-1 ring-gray-100 p-8 text-center">
            <h2 className="text-xl font-extrabold text-gray-900">{t('plans.alwaysFreeTitle')}</h2>
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-6">
              {(plans.always_free || []).map((k, i) => (
                <div key={k} className="flex flex-col items-center gap-2">
                  <span className="w-12 h-12 rounded-full flex items-center justify-center text-xl" style={{ background: `${P}12` }} aria-hidden="true">
                    {['🪪', '⭐', '⚖️'][i] || '✓'}
                  </span>
                  <span className="text-sm font-semibold text-gray-800">{t(`plans.alwaysFree.${k}`)}</span>
                </div>
              ))}
            </div>
            <p className="mt-8 text-sm text-gray-500 max-w-2xl mx-auto">{t('plans.oneAccount')}</p>
            <p className="mt-3 text-sm text-gray-500 max-w-2xl mx-auto">
              {t('plans.feeNote', { percent: plans.service_fee_percent ?? 5 })}{' '}
              {t('plans.bankNote', { percent: plans.bank_fee_percent ?? 3 })}
            </p>
            <p className="mt-3 text-sm font-semibold text-gray-700 max-w-2xl mx-auto">
              {t('plans.commissionNote', { percent: plans.commission_percent ?? 3 })}
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  )
}
