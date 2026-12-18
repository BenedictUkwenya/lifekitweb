import { useState, useEffect, useCallback, useRef, Fragment, useMemo } from 'react'
import { useNavigate, Link, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import axios from 'axios'
import {
  Sparkles, LogOut, PlusCircle, Briefcase, Settings,
  ChevronRight, X, Upload, Loader2, CheckCircle2,
  AlertCircle, ImageIcon, Tag, Banknote, FileText,
  LayoutGrid, Clock, Eye, Pencil, MoreVertical,
  Plus, Trash2, LayoutDashboard, Calendar, ArrowLeftRight,
  TrendingUp, Users, Bell, ChevronDown, Menu,
} from 'lucide-react'
import LanguageSwitcher from '../components/LanguageSwitcher'

const PRIMARY   = '#89273B'
const API_BASE  = import.meta.env.VITE_API_URL
const CURRENCY  = '₾' // prices are shown in Georgian lari

const api = axios.create({ baseURL: API_BASE })
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('provider_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  config.headers['Accept-Language'] = localStorage.getItem('lifekit_lang') ?? 'en'
  return config
})

// Sessions expire after about an hour. On an expired-token response, swap
// the refresh token for a new pair once (shared by concurrent requests) and
// retry; if that fails, clear the session and send the user to login.
let refreshing = null
function clearSessionAndLogin() {
  ;['provider_token', 'provider_refresh_token', 'provider_user'].forEach((k) => localStorage.removeItem(k))
  if (window.location.pathname !== '/login') window.location.assign('/login')
}
api.interceptors.response.use(undefined, async (error) => {
  const status = error.response?.status
  const original = error.config
  const expired = status === 401 || (status === 403 && /expired|invalid/i.test(error.response?.data?.error || ''))
  if (!expired || !original || original._retried) return Promise.reject(error)

  const refreshToken = localStorage.getItem('provider_refresh_token')
  if (!refreshToken) {
    clearSessionAndLogin()
    return Promise.reject(error)
  }
  try {
    refreshing ??= axios
      .post(`${API_BASE}/auth/refresh-token`, { refresh_token: refreshToken })
      .then(({ data }) => {
        localStorage.setItem('provider_token', data.access_token)
        if (data.refresh_token) localStorage.setItem('provider_refresh_token', data.refresh_token)
      })
      .finally(() => { refreshing = null })
    await refreshing
    original._retried = true
    return api(original)
  } catch {
    clearSessionAndLogin()
    return Promise.reject(error)
  }
})

function Toast({ toasts }) {
  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-2 pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`flex items-center gap-3 px-4 py-3 rounded-2xl shadow-xl text-sm font-medium text-white transition-all animate-fade-in
            ${t.type === 'error' ? 'bg-red-600' : 'bg-gray-900'}`}
        >
          {t.type === 'error'
            ? <AlertCircle size={16} className="flex-shrink-0" />
            : <CheckCircle2 size={16} className="flex-shrink-0 text-green-400" />}
          {t.message}
        </div>
      ))}
    </div>
  )
}

function Sidebar({ activeTab, setActiveTab, mobileOpen, setMobileOpen }) {
  const { t } = useTranslation()
  const NAV = [
    { id: 'overview',  label: t('dashboard.overview'),    icon: <LayoutDashboard size={18} /> },
    { id: 'services',  label: t('dashboard.myServices'),  icon: <Briefcase size={18} /> },
    { id: 'bookings',  label: t('dashboard.bookings'),    icon: <Calendar size={18} /> },
    { id: 'swaps',     label: t('dashboard.skillSwaps'),  icon: <ArrowLeftRight size={18} /> },
    { id: 'settings',  label: t('dashboard.settings'),    icon: <Settings size={18} /> },
  ]

  const handleTabClick = (id) => {
    setActiveTab(id)
    setMobileOpen(false)
  }

  const sidebarContent = (
    <>
      <Link to="/" className="flex items-center gap-2.5 px-6 h-16 border-b border-gray-100">
        <img src="/logo2.png" alt="" className="w-8 h-8 object-contain" />
        <span className="font-bold text-gray-900 text-base tracking-tight">LifeKit</span>
      </Link>

      <nav className="flex-1 px-3 py-4 flex flex-col gap-1">
        {NAV.map((item) => {
          const active = activeTab === item.id
          return (
            <button
              key={item.id}
              onClick={() => handleTabClick(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all text-left
                ${active ? 'text-white shadow-sm' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`}
              style={active ? { backgroundColor: PRIMARY } : {}}
            >
              {item.icon}
              {item.label}
            </button>
          )
        })}
      </nav>

      <div className="px-6 py-4 border-t border-gray-100">
        <p className="text-xs text-gray-400">{t('dashboard.portalVersion')}</p>
      </div>
    </>
  )

  return (
    <>
      <aside className="hidden md:flex flex-col w-60 min-h-screen border-r border-gray-100 bg-white flex-shrink-0">
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-40">
          <div className="absolute inset-0 bg-black/30" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-64 min-h-screen bg-white flex flex-col shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  )
}

function ErrorBanner({ msg }) {
  return (
    <div className="flex items-start gap-2.5 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3">
      <AlertCircle size={15} className="flex-shrink-0 mt-0.5" />
      {msg}
    </div>
  )
}

function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden animate-pulse">
      <div className="aspect-video bg-gray-100" />
      <div className="p-4 flex flex-col gap-2">
        <div className="h-3 bg-gray-100 rounded-full w-1/3" />
        <div className="h-4 bg-gray-100 rounded-full w-3/4" />
        <div className="h-4 bg-gray-100 rounded-full w-1/2 mt-1" />
      </div>
    </div>
  )
}

function SkeletonRow() {
  return (
    <div className="animate-pulse flex items-center gap-4 p-4">
      <div className="w-10 h-10 bg-gray-100 rounded-xl flex-shrink-0" />
      <div className="flex-1 flex flex-col gap-2">
        <div className="h-4 bg-gray-100 rounded-full w-2/3" />
        <div className="h-3 bg-gray-100 rounded-full w-1/3" />
      </div>
      <div className="h-6 w-16 bg-gray-100 rounded-full" />
    </div>
  )
}

function StatCard({ icon, label, value, tint, onClick }) {
  return (
    <button type="button" onClick={onClick} className="w-full text-left bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-start gap-4 hover:shadow-md active:scale-[0.98] transition-all">
      <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: tint }}>
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-2xl font-extrabold text-gray-900 leading-none">{value}</p>
        <p className="text-sm text-gray-500 mt-1 font-medium">{label}</p>
      </div>
    </button>
  )
}

function StatusBadge({ status, map }) {
  const meta = map[(status || '').toLowerCase()] || { label: status, bg: 'bg-gray-100', text: 'text-gray-600' }
  return (
    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${meta.bg} ${meta.text} whitespace-nowrap`}>
      {meta.label}
    </span>
  )
}

// ── Listing services (brief, Dec 2026) ───────────────────────────────────────
// One listing per main category. The provider picks suggested services (the
// category's sub-categories) or adds custom ones; each has its own price in
// GEL, a pricing unit and an optional short note.
// Fixed price or per hour (an older "per session" shows as fixed).
const OPTION_UNITS = ['service', 'hour']
let optionSeq = 0
const newOption = (o = {}) => ({
  key: `o${++optionSeq}`,
  id: o.id || null,
  base: o.id ? (o.name || '') : null, // suggestion name, to drop the id on rename
  name: o.name || '',
  price: o.price != null && Number(o.price) > 0 ? String(o.price) : '',
  unit: OPTION_UNITS.includes(o.unit) ? o.unit : 'service',
  note: o.note || '',
  showNote: !!o.note,
})

/** Checks the rows and builds what PUT /services/:id expects. */
function buildOptions(options, t) {
  const out = []
  const seen = new Set()
  for (const o of options) {
    const name = o.name.trim()
    if (!name) return { error: t('wizard.serviceNeedsName') }
    if (seen.has(name.toLowerCase())) return { error: t('wizard.duplicateService', { name }) }
    seen.add(name.toLowerCase())
    const price = Math.round((parseFloat(o.price) || 0) * 100) / 100
    if (!(price > 0)) return { error: t('wizard.serviceNeedsPrice', { name }) }
    const opt = { name, price, unit: o.unit }
    const note = o.note.trim()
    if (note) opt.note = note
    if (o.id) opt.id = o.id
    out.push(opt)
  }
  if (!out.length) return { error: t('wizard.addOneService') }
  return {
    options: out,
    price: Math.min(...out.map(o => o.price)),
    pricingType: out.every(o => o.unit === 'hour') ? 'hourly' : 'fixed',
  }
}

/** Toast text for a saved listing: approval or verification still pending. */
const savedMessage = (data, t, fallback) =>
  data?.publish_blocked ? t('dashboard.savedNeedsVerification')
    : data?.pending_review ? t('dashboard.savedPendingReview')
      : fallback

function ServiceOptionsEditor({ options, setOptions, suggestions, locked, onChange }) {
  const { t } = useTranslation()
  const used = new Set(options.flatMap(o => [o.id, o.name.trim().toLowerCase()]).filter(Boolean))
  const unused = suggestions.filter(s => !used.has(s.id) && !used.has((s.name || '').trim().toLowerCase()))
  const room = options.length < 20

  const update = (key, patch) => {
    onChange?.()
    setOptions(p => p.map(o => {
      if (o.key !== key) return o
      const next = { ...o, ...patch }
      if ('name' in patch && o.id && patch.name.trim() !== o.base) { next.id = null; next.base = null }
      return next
    }))
  }
  const add = (s) => { onChange?.(); setOptions(p => [...p, newOption(s ? { id: s.id, name: s.name } : {})]) }
  const remove = (key) => { onChange?.(); setOptions(p => p.filter(o => o.key !== key)) }

  return (
    <div className="flex flex-col gap-3">
      <div>
        <label className="block text-sm font-semibold text-gray-700">{t('wizard.servicesLabel')}</label>
        <p className="text-xs text-gray-500 mt-0.5">{t('wizard.servicesHint')}</p>
      </div>

      {!locked && room && unused.length > 0 && (
        <div className="rounded-2xl p-3" style={{ backgroundColor: `${PRIMARY}08` }}>
          <p className="text-[11px] font-bold uppercase tracking-wider mb-2" style={{ color: PRIMARY }}>
            {t('wizard.suggestedLabel')}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {unused.map(s => (
              <button key={s.id} type="button" onClick={() => add(s)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white border text-xs font-semibold text-gray-700 hover:shadow-sm active:scale-95 transition-all"
                style={{ borderColor: `${PRIMARY}30` }}>
                <Plus size={12} style={{ color: PRIMARY }} /> {s.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {options.length === 0 && (
        <p className="text-xs text-gray-400 text-center py-3 rounded-2xl border border-dashed border-gray-200">
          {t('wizard.noServicesYet')}
        </p>
      )}

      {options.map(o => (
        <div key={o.key} className="rounded-2xl border border-gray-200 bg-white p-3 flex flex-col gap-2.5 shadow-sm">
          <div className="flex items-center gap-2">
            <input type="text" value={o.name} disabled={locked} maxLength={80}
              placeholder={t('wizard.customNamePlaceholder')}
              onChange={e => update(o.key, { name: e.target.value })}
              className="flex-1 min-w-0 border border-gray-200 rounded-xl px-3 py-2.5 text-sm bg-gray-50 outline-none focus:border-gray-400 transition disabled:opacity-60" />
            <div className="relative w-28 flex-shrink-0">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">{CURRENCY}</span>
              <input type="number" min="0" step="0.01" inputMode="decimal" placeholder="0" value={o.price}
                aria-label={t('wizard.priceLabel')}
                onChange={e => update(o.key, { price: e.target.value })}
                className="w-full border border-gray-200 rounded-xl pl-7 pr-2 py-2.5 text-sm bg-gray-50 outline-none focus:border-gray-400 transition" />
            </div>
            {!locked && (
              <button type="button" onClick={() => remove(o.key)} aria-label={t('wizard.removeService')}
                className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all flex-shrink-0">
                <Trash2 size={15} />
              </button>
            )}
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex bg-gray-100 rounded-lg p-0.5 gap-0.5">
              {OPTION_UNITS.map(u => (
                <button key={u} type="button" disabled={locked} onClick={() => update(o.key, { unit: u })}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all ${o.unit === u ? 'bg-white shadow-sm' : 'text-gray-500 hover:text-gray-700'} disabled:cursor-not-allowed`}
                  style={o.unit === u ? { color: PRIMARY } : {}}>
                  {t(`wizard.unit_${u}`)}
                </button>
              ))}
            </div>
            {!o.showNote && !locked && (
              <button type="button" onClick={() => update(o.key, { showNote: true })}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-gray-500 hover:text-gray-800 transition-colors">
                <FileText size={12} /> {t('wizard.addNote')}
              </button>
            )}
          </div>
          {o.showNote && (
            <input type="text" value={o.note} disabled={locked} maxLength={160}
              placeholder={t('wizard.notePlaceholder')}
              onChange={e => update(o.key, { note: e.target.value })}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-xs bg-gray-50 outline-none focus:border-gray-400 transition disabled:opacity-60" />
          )}
        </div>
      ))}

      {!locked && room && (
        <button type="button" onClick={() => add(null)}
          className="w-full py-2.5 rounded-2xl border-2 border-dashed text-sm font-semibold flex items-center justify-center gap-1.5 hover:bg-gray-50 transition-all"
          style={{ borderColor: `${PRIMARY}40`, color: PRIMARY }}>
          <Plus size={15} /> {t('wizard.addCustomService')}
        </button>
      )}
    </div>
  )
}

// ── Weekly availability (same schedule the app edits) ────────────────────────
const WEEK_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const defaultWeek = () => WEEK_DAYS.map((day, i) => ({
  day, active: false, start: i < 5 ? '09:00' : '10:00', end: i < 5 ? '17:00' : '15:00',
}))

/** The provider's saved week, or the default one. */
async function loadSchedule(providerId) {
  const week = defaultWeek()
  if (!providerId) return week
  try {
    const { data } = await api.get(`/users/schedule/${providerId}`)
    for (const row of data?.schedule || []) {
      const d = week.find(w => w.day === row.day_of_week)
      if (!d) continue
      d.active = !!row.is_active
      if (row.start_time) d.start = String(row.start_time).slice(0, 5)
      if (row.end_time) d.end = String(row.end_time).slice(0, 5)
    }
  } catch { /* keep the default week */ }
  return week
}

/** First active day whose hours don't make sense, or null. */
const badHours = (week) => week.find(d => d.active && !(d.start < d.end)) || null

function AvailabilityEditor({ week, setWeek, onChange }) {
  const { t, i18n } = useTranslation()
  // 1 Jan 2024 was a Monday: day names in the visitor's language.
  const dayName = (i) => new Date(2024, 0, 1 + i).toLocaleDateString(i18n.language, { weekday: 'short' })
  const update = (i, patch) => { onChange?.(); setWeek(w => w.map((d, j) => j === i ? { ...d, ...patch } : d)) }
  const weekdays = () => { onChange?.(); setWeek(w => w.map((d, i) => ({ ...d, active: i < 5, start: '09:00', end: '17:00' }))) }
  const timeCls = 'border border-gray-200 rounded-lg px-2 py-1.5 text-sm bg-gray-50 outline-none focus:border-gray-400 transition w-[6.5rem]'

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <label className="block text-sm font-semibold text-gray-700">{t('wizard.availabilityLabel')}</label>
          <p className="text-xs text-gray-500 mt-0.5">{t('wizard.availabilityHint')}</p>
        </div>
        <button type="button" onClick={weekdays}
          className="flex-shrink-0 text-[11px] font-bold px-2.5 py-1.5 rounded-lg hover:opacity-80 transition"
          style={{ color: PRIMARY, backgroundColor: `${PRIMARY}10` }}>
          {t('wizard.weekdaysPreset')}
        </button>
      </div>
      <div className="rounded-2xl border border-gray-200 divide-y divide-gray-100 overflow-hidden">
        {week.map((d, i) => (
          <div key={d.day} className={`flex items-center gap-3 px-3 py-2.5 transition-colors ${d.active ? 'bg-white' : 'bg-gray-50/70'}`}>
            <button type="button" role="switch" aria-checked={d.active} aria-label={dayName(i)}
              onClick={() => update(i, { active: !d.active })}
              className={`relative w-9 h-5 rounded-full transition-colors duration-200 flex-shrink-0 ${d.active ? '' : 'bg-gray-300'}`}
              style={d.active ? { backgroundColor: PRIMARY } : {}}>
              <span className="absolute top-0.5 left-0 w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-200"
                style={{ transform: d.active ? 'translateX(18px)' : 'translateX(2px)' }} />
            </button>
            <span className={`w-12 text-sm font-semibold capitalize ${d.active ? 'text-gray-900' : 'text-gray-400'}`}>{dayName(i)}</span>
            {d.active ? (
              <div className="flex items-center gap-1.5 ml-auto">
                <input type="time" value={d.start} aria-label={t('wizard.startTime')} onChange={e => update(i, { start: e.target.value })} className={timeCls} />
                <span className="text-gray-400 text-xs">–</span>
                <input type="time" value={d.end} aria-label={t('wizard.endTime')} onChange={e => update(i, { end: e.target.value })} className={timeCls} />
              </div>
            ) : (
              <span className="ml-auto text-xs text-gray-400">{t('wizard.closed')}</span>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

/** A category's sub-categories, used as suggested services. */
async function loadSuggestions(categoryId) {
  if (!categoryId) return []
  try {
    const { data } = await api.get(`/home/categories/children/${categoryId}`)
    return (data.categories || []).sort((a, b) => (a.name || '').localeCompare(b.name || ''))
  } catch {
    return []
  }
}

function CreateServiceWizard({ onClose, onSuccess, addToast, limits }) {
  const { t } = useTranslation()
  const [step, setStep]               = useState(1)
  const [error, setError]             = useState('')

  const [mainCats, setMainCats]         = useState([])
  const [loadingMain, setLoadingMain]   = useState(true)
  const [selectedMain, setSelectedMain] = useState(null)
  const [requestMode, setRequestMode]   = useState(false)
  const [reqForm, setReqForm]           = useState({ category_name: '', description: '' })
  const [reqLoading, setReqLoading]     = useState(false)
  const [startingId, setStartingId]     = useState(null)

  const [draftService, setDraftService] = useState(null)
  const [suggestions, setSuggestions]   = useState([])
  const [title, setTitle]               = useState('')
  const [description, setDescription]  = useState('')
  const [serviceType, setServiceType]   = useState('Home Service (HS)')
  const [options, setOptions]           = useState([])
  const [week, setWeek]                 = useState(defaultWeek)
  const [imageFiles, setImageFiles]     = useState([])
  const [saveLabel, setSaveLabel]       = useState('')
  const fileRef = useRef()

  const MAX_IMAGES = 5
  const SERVICE_TYPES = ['Home Service (HS)', 'Outdoor', 'Both']
  const STEP_LABELS   = [t('wizard.stepCategory'), t('wizard.stepDetails')]
  const stepNum = typeof step === 'number' ? step : 2

  const fieldFocus = (e) => { e.target.style.boxShadow = `0 0 0 3px ${PRIMARY}25`; e.target.style.borderColor = PRIMARY }
  const fieldBlur  = (e) => { e.target.style.boxShadow = ''; e.target.style.borderColor = '' }

  useEffect(() => {
    api.get('/home/categories')
      .then(({ data }) => setMainCats(data.categories || []))
      .catch(() => addToast(t('dashboard.failedLoadCategories'), 'error'))
      .finally(() => setLoadingMain(false))
  }, [addToast, t])

  // How many more listings the plan allows.
  const remainingSlots = limits && limits.limit !== null ? Math.max(0, limits.limit - limits.used) : Infinity

  // Picking a main category starts its listing (a hidden draft) and loads
  // the category's suggested services.
  const selectMainCat = async (cat) => {
    if (startingId) return
    setError('')
    setStartingId(cat.id)
    try {
      const [{ data }, subs] = await Promise.all([
        api.post('/services', { category_ids: [cat.id] }),
        loadSuggestions(cat.id),
      ])
      const svc = (data.services || [])[0]
      if (!svc) throw new Error(t('wizard.failedCreateService'))
      setWeek(await loadSchedule(svc.provider_id))
      setSelectedMain(cat)
      setDraftService(svc)
      setSuggestions(subs)
      setTitle(svc.title || cat.name || '')
      setDescription('')
      setServiceType(svc.service_type && svc.service_type !== 'Default' ? svc.service_type : 'Home Service (HS)')
      setOptions((svc.service_options || []).map(newOption))
      setStep(2)
    } catch (err) {
      if (err.response?.status === 403) {
        const limit = err.response?.data?.limit
        setError(limit != null ? t('wizard.planLimitDetail', { limit }) : t('wizard.planLimitReached'))
      } else {
        setError(err.response?.data?.error || err.message || t('wizard.failedCreateService'))
      }
    } finally {
      setStartingId(null)
    }
  }

  // Back to the categories: the unfinished draft is thrown away.
  const backToCategories = () => {
    if (draftService) api.delete(`/services/${draftService.id}`).catch(() => {})
    setDraftService(null)
    setOptions([])
    setImageFiles([])
    setError('')
    setStep(1)
  }

  const submitCategoryRequest = async () => {
    if (!reqForm.category_name.trim()) return setError(t('wizard.categoryNameRequired'))
    setError('')
    setReqLoading(true)
    try {
      await api.post('/services/request-category', reqForm)
      addToast(t('wizard.categoryRequestSuccess'))
      setRequestMode(false)
      setReqForm({ category_name: '', description: '' })
    } catch (err) {
      setError(err.response?.data?.error || t('wizard.failedSubmitRequest'))
    } finally {
      setReqLoading(false)
    }
  }

  const handleFiles = (e) => {
    const files = Array.from(e.target.files || [])
    const toAdd = files.slice(0, MAX_IMAGES - imageFiles.length)
    if (toAdd.some(f => f.size > 5 * 1024 * 1024)) { setError(t('wizard.imageTooLarge')); return }
    setImageFiles(prev => [...prev, ...toAdd.map(f => ({ file: f, preview: URL.createObjectURL(f) }))])
    if (fileRef.current) fileRef.current.value = ''
  }

  const removeImage = (idx) => {
    setImageFiles(prev => {
      const copy = [...prev]
      URL.revokeObjectURL(copy[idx].preview)
      copy.splice(idx, 1)
      return copy
    })
  }

  const handleSave = async () => {
    if (!title.trim()) return setError(t('wizard.serviceTitleRequired'))
    const built = buildOptions(options, t)
    if (built.error) return setError(built.error)
    const bad = badHours(week)
    if (bad) return setError(t('wizard.invalidHours'))
    setError('')
    setStep('saving')
    try {
      const imageUrls = []
      if (imageFiles.length > 0) {
        setSaveLabel(t('wizard.uploadingImage'))
        for (const img of imageFiles) {
          const fd = new FormData()
          fd.append('file', img.file)
          const { data: up } = await api.post('/storage/upload/services', fd, {
            headers: { 'Content-Type': 'multipart/form-data' },
          })
          imageUrls.push(up.url)
        }
      }
      setSaveLabel(t('wizard.publishingService'))
      const { data } = await api.put(`/services/${draftService.id}`, {
        title:           title.trim(),
        description:     description.trim(),
        price:           built.price,
        pricing_type:    built.pricingType,
        service_type:    serviceType,
        status:          'active',
        service_options: built.options,
        availability:    week,
        ...(imageUrls.length ? { image_urls: imageUrls } : {}),
      })
      setStep('done')
      setTimeout(() => { onSuccess(savedMessage(data, t, null)); onClose() }, 900)
    } catch (err) {
      setError(err.response?.data?.error || err.message || t('wizard.failedSaveService'))
      setStep(2)
    }
  }

  const canClose = step !== 'saving'

  const wizardHeader = () => {
    if (step === 1 && !requestMode) return t('wizard.headerSelectCategory')
    if (step === 1 && requestMode)  return t('wizard.headerRequestCategory')
    if (step === 2) return selectedMain?.name || t('wizard.headerDetails')
    if (step === 'saving') return t('wizard.headerSaving')
    return t('wizard.headerDone')
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={canClose ? onClose : undefined} />

      <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[92vh] flex flex-col overflow-hidden">
        <div className="px-6 pt-5 pb-4 border-b border-gray-100 flex-shrink-0">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-900">{wizardHeader()}</h2>
            {canClose && (
              <button onClick={onClose} aria-label={t('dashboard.cancel')} className="p-2 rounded-xl text-gray-400 hover:bg-gray-100 transition-colors">
                <X size={18} />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {STEP_LABELS.map((label, i) => {
              const n    = i + 1
              const done = (n < stepNum) || step === 'done'
              const active = n === stepNum && step !== 'done'
              return (
                <Fragment key={n}>
                  <div className="flex items-center gap-1.5">
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold flex-shrink-0
                        ${done ? 'bg-green-500 text-white' : active ? 'text-white' : 'bg-gray-100 text-gray-400'}`}
                      style={active ? { backgroundColor: PRIMARY } : {}}
                    >
                      {done ? '✓' : n}
                    </div>
                    <span className={`text-xs font-medium whitespace-nowrap ${active ? 'text-gray-800' : 'text-gray-400'}`}>
                      {label}
                    </span>
                  </div>
                  {i < STEP_LABELS.length - 1 && <div className="flex-1 h-px bg-gray-100 min-w-[8px]" />}
                </Fragment>
              )
            })}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {(step === 'saving' || step === 'done') && (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              {step === 'saving'
                ? <><Loader2 size={36} className="animate-spin" style={{ color: PRIMARY }} /><p className="text-sm text-gray-500 font-medium">{saveLabel || t('wizard.savingLabel')}</p></>
                : <><CheckCircle2 size={40} className="text-green-500" /><p className="text-base font-semibold text-gray-800">{t('wizard.doneLabel')}</p></>}
            </div>
          )}

          {step === 1 && !requestMode && (
            <div className="p-5 flex flex-col gap-3">
              {loadingMain ? (
                <div className="flex items-center justify-center py-14">
                  <Loader2 size={26} className="animate-spin text-gray-400" />
                </div>
              ) : (
                <>
                  <p className="text-xs text-gray-500">{t('wizard.pickCategoryHint')}</p>
                  {limits && limits.limit !== null && (
                    <p className="text-xs font-semibold" style={{ color: PRIMARY }}>
                      {t('wizard.slotsLeft', { limit: limits.limit, count: remainingSlots })}
                    </p>
                  )}
                  <div className="grid grid-cols-2 gap-2.5">
                    {mainCats.map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => selectMainCat(cat)}
                        disabled={!!startingId}
                        className="flex items-center gap-3 p-3.5 rounded-2xl border border-gray-100 hover:shadow-md hover:border-transparent text-left transition-all group disabled:opacity-60"
                      >
                        <div className="w-9 h-9 rounded-xl flex-shrink-0 flex items-center justify-center" style={{ backgroundColor: `${PRIMARY}12` }}>
                          {startingId === cat.id
                            ? <Loader2 size={15} className="animate-spin" style={{ color: PRIMARY }} />
                            : <Tag size={15} style={{ color: PRIMARY }} />}
                        </div>
                        <span className="text-sm font-semibold text-gray-800 leading-snug flex-1">{cat.name}</span>
                        <ChevronRight size={13} className="text-gray-300 flex-shrink-0 group-hover:text-gray-500 transition-colors" />
                      </button>
                    ))}
                  </div>
                  {error && <ErrorBanner msg={error} />}
                  <button
                    onClick={() => { setRequestMode(true); setError('') }}
                    className="mt-1 w-full py-3 rounded-2xl border-2 border-dashed border-gray-200 text-sm font-medium text-gray-500 hover:border-gray-300 hover:bg-gray-50 transition-all"
                  >
                    {t('wizard.cantFind')}
                  </button>
                </>
              )}
            </div>
          )}

          {step === 1 && requestMode && (
            <div className="p-5 flex flex-col gap-4">
              <button
                onClick={() => { setRequestMode(false); setError('') }}
                className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 transition-colors self-start"
              >
                {t('wizard.backToCategories')}
              </button>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">{t('wizard.categoryNameLabel')}</label>
                <input
                  type="text"
                  placeholder={t('wizard.categoryNamePlaceholder')}
                  value={reqForm.category_name}
                  onChange={e => setReqForm(p => ({ ...p, category_name: e.target.value }))}
                  onFocus={fieldFocus} onBlur={fieldBlur}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm bg-gray-50 outline-none transition"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">{t('wizard.descriptionLabel')}</label>
                <textarea
                  rows={3}
                  placeholder={t('wizard.descriptionPlaceholder')}
                  value={reqForm.description}
                  onChange={e => setReqForm(p => ({ ...p, description: e.target.value }))}
                  onFocus={fieldFocus} onBlur={fieldBlur}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm bg-gray-50 outline-none resize-none transition"
                />
              </div>
              {error && <ErrorBanner msg={error} />}
              <button
                onClick={submitCategoryRequest}
                disabled={reqLoading}
                className="w-full py-3 rounded-xl text-white text-sm font-bold flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-60 transition-all"
                style={{ backgroundColor: PRIMARY }}
              >
                {reqLoading && <Loader2 size={15} className="animate-spin" />}
                {t('wizard.submitRequest')}
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="p-5 flex flex-col gap-5">
              <button
                onClick={backToCategories}
                className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 transition-colors self-start"
              >
                {t('wizard.backToCategories')}
              </button>

              <ServiceOptionsEditor options={options} setOptions={setOptions} suggestions={suggestions}
                onChange={() => setError('')} />

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">{t('wizard.serviceTitleLabel')}</label>
                <input
                  type="text"
                  placeholder={t('wizard.serviceTitlePlaceholder')}
                  value={title}
                  onChange={e => { setTitle(e.target.value); setError('') }}
                  onFocus={fieldFocus} onBlur={fieldBlur}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm bg-gray-50 outline-none transition"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">{t('wizard.descriptionFieldLabel')}</label>
                <textarea
                  rows={3}
                  placeholder={t('wizard.descriptionFieldPlaceholder')}
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  onFocus={fieldFocus} onBlur={fieldBlur}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm bg-gray-50 outline-none resize-none transition"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">{t('wizard.serviceTypeLabel')}</label>
                <div className="flex gap-2 flex-wrap">
                  {SERVICE_TYPES.map(st => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setServiceType(st)}
                      className={`px-4 py-2 rounded-xl text-sm font-semibold border-2 transition-all ${serviceType === st ? 'border-transparent text-white' : 'border-gray-100 text-gray-600 hover:border-gray-200 bg-white'}`}
                      style={serviceType === st ? { backgroundColor: PRIMARY } : {}}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <AvailabilityEditor week={week} setWeek={setWeek} onChange={() => setError('')} />

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  {t('wizard.serviceImageLabel')}
                  <span className="text-gray-400 font-normal text-xs ml-1">({imageFiles.length}/{MAX_IMAGES})</span>
                </label>
                <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={handleFiles} />

                {imageFiles.length > 0 ? (
                  <div className="flex flex-wrap gap-2.5">
                    {imageFiles.map((img, idx) => (
                      <div key={img.preview} className="relative w-20 h-20 rounded-xl overflow-hidden border border-gray-200 bg-gray-50 flex-shrink-0">
                        <img src={img.preview} alt={`Preview ${idx + 1}`} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => removeImage(idx)}
                          aria-label={t('dashboard.removePhoto')}
                          className="absolute top-1 right-1 w-5 h-5 bg-black/60 rounded-full flex items-center justify-center text-white hover:bg-black/80 transition"
                        >
                          <X size={10} />
                        </button>
                      </div>
                    ))}
                    {imageFiles.length < MAX_IMAGES && (
                      <button
                        type="button"
                        onClick={() => fileRef.current?.click()}
                        className="w-20 h-20 border-2 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center gap-1 text-gray-400 hover:border-gray-300 hover:bg-gray-50 transition-all flex-shrink-0"
                      >
                        <Plus size={18} />
                        <span className="text-[10px] font-medium">{t('wizard.addPhoto')}</span>
                      </button>
                    )}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="w-full border-2 border-dashed border-gray-200 rounded-2xl py-6 flex flex-col items-center gap-2 text-gray-400 hover:border-gray-300 hover:bg-gray-50 transition-all"
                  >
                    <Upload size={20} />
                    <span className="text-sm font-medium">{t('wizard.clickToUpload')}</span>
                    <span className="text-xs">{t('wizard.uploadHintMulti')}</span>
                  </button>
                )}
              </div>

              {error && <ErrorBanner msg={error} />}

              <button
                type="button"
                onClick={handleSave}
                className="w-full py-3 rounded-xl text-white text-sm font-bold shadow-md hover:opacity-90 active:scale-[0.98] transition-all"
                style={{ backgroundColor: PRIMARY }}
              >
                {t('wizard.publishService')}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function ServiceCard({ service, onEdit }) {
  const { t, i18n } = useTranslation()

  const statusMeta = (status) => {
    switch ((status || '').toLowerCase()) {
      case 'active':   return { label: t('dashboard.statusActive'),   bg: 'bg-green-100',  text: 'text-green-700' }
      case 'pending':  return { label: t('dashboard.statusPending'),  bg: 'bg-yellow-100', text: 'text-yellow-700' }
      case 'draft':    return { label: t('dashboard.statusDraft'),    bg: 'bg-gray-100',   text: 'text-gray-600' }
      case 'inactive': return { label: t('dashboard.statusInactive'), bg: 'bg-red-100',    text: 'text-red-600' }
      default:         return { label: status,                        bg: 'bg-gray-100',   text: 'text-gray-600' }
    }
  }

  const { label, bg, text } = statusMeta(service.status)
  const categoryName = service.service_categories?.name_translations?.[i18n.language] || service.service_categories?.name || '—'
  const thumb = service.image_urls?.[0]

  return (
    <button
      type="button"
      onClick={() => onEdit(service)}
      aria-label={t('dashboard.editService')}
      className="w-full text-left bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md active:scale-[0.99] transition-all duration-200 overflow-hidden group"
    >
      <div className="aspect-video bg-gray-50 relative overflow-hidden">
        {thumb ? (
          <img src={thumb} alt={service.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <ImageIcon size={28} className="text-gray-300" />
          </div>
        )}
        <span className={`absolute top-2.5 right-2.5 text-xs font-semibold px-2.5 py-1 rounded-full ${bg} ${text}`}>
          {label}
        </span>
        <span className="absolute top-2.5 left-2.5 w-8 h-8 rounded-full bg-white/90 text-gray-600 flex items-center justify-center shadow-sm">
          <Pencil size={14} />
        </span>
      </div>

      <div className="p-4">
        <p className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-1">{categoryName}</p>
        <h3 className="font-bold text-gray-900 text-sm leading-snug line-clamp-2">{service.title || 'Untitled Service'}</h3>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-base font-extrabold" style={{ color: PRIMARY }}>
            {Number(service.price) > 0
              ? ((service.service_options || []).length > 1 ? t('dashboard.fromPrice', { price: `${CURRENCY}${Number(service.price).toFixed(2)}` }) : `${CURRENCY}${Number(service.price).toFixed(2)}`)
              : t('dashboard.freeTbd')}
          </span>
          <div className="flex items-center gap-1.5 text-gray-400">
            <Clock size={12} />
            <span className="text-xs">{new Date(service.created_at).toLocaleDateString(i18n.language)}</span>
          </div>
        </div>
      </div>
    </button>
  )
}

/** Edit an existing listing: services & prices, details, photos, visibility, delete. */
function EditServiceModal({ service, onClose, onSaved, onDelete }) {
  const { t } = useTranslation()
  const isDraft = (service.status || '').toLowerCase() === 'draft'
  const isSetup = isDraft || !(Number(service.price) > 0)
  // Edits allowed on a live listing (admin setting service_edit_limit; 0 =
  // no limit). Price changes never count, so prices stay editable.
  const [editLimit, setEditLimit] = useState(0)
  const [suggestions, setSuggestions] = useState([])
  const [week, setWeek] = useState(defaultWeek)
  const [savedWeek, setSavedWeek] = useState(null) // as loaded, to spot changes
  useEffect(() => {
    api.get('/settings').then(({ data }) => setEditLimit(Number(data?.settings?.service_edit_limit) || 0)).catch(() => {})
    loadSuggestions(service.category_id).then(setSuggestions)
    loadSchedule(service.provider_id).then(w => { setWeek(w); setSavedWeek(JSON.stringify(w)) })
  }, [service.category_id, service.provider_id])
  const editsLeft = Math.max(0, editLimit - (service.edit_count || 0))
  const locked = !isSetup && editLimit > 0 && editsLeft === 0

  // An older single-price listing becomes its first service.
  const initialOptions = useMemo(() => {
    const saved = service.service_options || []
    if (saved.length) return saved
    return Number(service.price) > 0
      ? [{ name: service.title || '', price: service.price, unit: service.pricing_type === 'hourly' ? 'hour' : 'service' }]
      : []
  }, [service])
  // What the listing holds now, in the shape buildOptions returns.
  const originalOptions = useMemo(() => JSON.stringify(initialOptions.map(o => {
    const opt = { name: (o.name || '').trim(), price: Math.round((Number(o.price) || 0) * 100) / 100, unit: OPTION_UNITS.includes(o.unit) ? o.unit : 'service' }
    if ((o.note || '').trim()) opt.note = o.note.trim()
    if (o.id) opt.id = o.id
    return opt
  })), [initialOptions])

  const [title, setTitle] = useState(service.title || '')
  const [description, setDescription] = useState(service.description || '')
  const [serviceType, setServiceType] = useState(service.service_type && service.service_type !== 'Default' ? service.service_type : '')
  const [options, setOptions] = useState(() => initialOptions.map(newOption))
  const [existingImages, setExistingImages] = useState(service.image_urls || [])
  const [newImages, setNewImages] = useState([])
  const [visible, setVisible] = useState(isSetup || (service.status || '').toLowerCase() === 'active')
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState('')
  const fileRef = useRef()

  const SERVICE_TYPES = ['Home Service (HS)', 'Outdoor', 'Both']
  const MAX_IMAGES = 5
  const imageCount = existingImages.length + newImages.length
  const inputCls = 'w-full border border-gray-200 rounded-xl px-4 py-3 text-sm bg-gray-50 outline-none focus:border-gray-400 transition disabled:opacity-60'

  const addFiles = (e) => {
    const files = Array.from(e.target.files || []).slice(0, MAX_IMAGES - imageCount)
    if (files.some(f => f.size > 5 * 1024 * 1024)) { setError(t('wizard.imageTooLarge')); return }
    setNewImages(prev => [...prev, ...files.map(f => ({ file: f, preview: URL.createObjectURL(f) }))])
    if (fileRef.current) fileRef.current.value = ''
  }

  const save = async () => {
    const nextStatus = visible ? 'active' : 'draft'
    const statusChanged = nextStatus !== (service.status || '').toLowerCase()
    if (!title.trim()) return setError(t('wizard.serviceTitleRequired'))

    // A hidden listing may be saved with no services yet.
    const built = !visible && options.length === 0
      ? { options: [], price: 0, pricingType: service.pricing_type || 'fixed' }
      : buildOptions(options, t)
    if (built.error) return setError(built.error)

    const weekChanged = savedWeek !== null && JSON.stringify(week) !== savedWeek
    if (weekChanged && badHours(week)) return setError(t('wizard.invalidHours'))
    // The schedule never uses up an edit, so it rides along with any save.
    const schedule = weekChanged ? { availability: week } : {}
    const optionsChanged = JSON.stringify(built.options) !== originalOptions
    const detailsChanged =
      title.trim() !== (service.title || '') ||
      description.trim() !== (service.description || '') ||
      (serviceType || '') !== (service.service_type && service.service_type !== 'Default' ? service.service_type : '') ||
      newImages.length > 0 ||
      existingImages.length !== (service.image_urls || []).length ||
      optionsChanged
    if (!detailsChanged && !statusChanged && !weekChanged) return onClose()

    setError('')
    setSaving(true)
    try {
      let data
      if (!detailsChanged) {
        // A visibility-only change doesn't use up an edit.
        ({ data } = await api.put(`/services/${service.id}`, { status: nextStatus, ...schedule }))
      } else if (locked) {
        // Out of edits: only prices can change (they never count as an edit).
        ({ data } = await api.put(`/services/${service.id}`, {
          price: built.price,
          pricing_type: built.pricingType,
          status: nextStatus,
          service_options: built.options,
          ...schedule,
        }))
      } else {
        const uploaded = []
        for (const img of newImages) {
          const fd = new FormData()
          fd.append('file', img.file)
          const { data: up } = await api.post('/storage/upload/services', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
          uploaded.push(up.url)
        }
        ({ data } = await api.put(`/services/${service.id}`, {
          title: title.trim(),
          description: description.trim(),
          price: built.price,
          pricing_type: built.pricingType,
          ...(serviceType ? { service_type: serviceType } : {}),
          status: nextStatus,
          image_urls: [...existingImages, ...uploaded],
          service_options: built.options,
          ...schedule,
        }))
      }
      onSaved(savedMessage(data, t, null))
    } catch (err) {
      setError(err.response?.data?.error || t('dashboard.actionFailed'))
      setSaving(false)
    }
  }

  const remove = async () => {
    if (!window.confirm(t('dashboard.confirmDeleteService'))) return
    setDeleting(true)
    const ok = await onDelete(service)
    if (ok) onClose()
    else setDeleting(false)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={saving ? undefined : onClose} />
      <div className="relative bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl w-full max-w-lg max-h-[92vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between flex-shrink-0">
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-gray-900">{t('dashboard.editService')}</h2>
            {!isSetup && editLimit > 0 && (
              <p className={`text-xs mt-0.5 ${locked ? 'text-red-600' : 'text-gray-500'}`}>
                {t('dashboard.editsLeft', { left: editsLeft, total: editLimit })}
              </p>
            )}
          </div>
          <button onClick={onClose} disabled={saving} aria-label={t('dashboard.cancel')} className="p-2 rounded-xl text-gray-400 hover:bg-gray-100 transition-colors">
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-5">
          {locked && <ErrorBanner msg={t('dashboard.editsUsedUp')} />}

          <ServiceOptionsEditor options={options} setOptions={setOptions} suggestions={suggestions}
            locked={locked} onChange={() => setError('')} />

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">{t('wizard.serviceTitleLabel')}</label>
            <input type="text" value={title} disabled={locked} onChange={e => setTitle(e.target.value)} className={inputCls} />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">{t('wizard.descriptionFieldLabel')}</label>
            <textarea rows={3} value={description} disabled={locked} onChange={e => setDescription(e.target.value)} className={`${inputCls} resize-none`} />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">{t('wizard.serviceTypeLabel')}</label>
            <div className="flex gap-2 flex-wrap">
              {SERVICE_TYPES.map(st => (
                <button key={st} type="button" disabled={locked} onClick={() => setServiceType(st)}
                  className={`px-4 py-2 rounded-xl text-sm font-semibold border-2 transition-all ${serviceType === st ? 'border-transparent text-white' : 'border-gray-100 text-gray-600 bg-white'}`}
                  style={serviceType === st ? { backgroundColor: PRIMARY } : {}}>
                  {st}
                </button>
              ))}
            </div>
          </div>

          <AvailabilityEditor week={week} setWeek={setWeek} onChange={() => setError('')} />

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              {t('wizard.serviceImageLabel')} <span className="text-gray-400 font-normal text-xs">({imageCount}/{MAX_IMAGES})</span>
            </label>
            <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={addFiles} />
            <div className="flex flex-wrap gap-2.5">
              {existingImages.map((url) => (
                <div key={url} className="relative w-20 h-20 rounded-xl overflow-hidden border border-gray-200 bg-gray-50">
                  <img src={url} alt="" className="w-full h-full object-cover" />
                  {!locked && (
                    <button type="button" aria-label={t('dashboard.removePhoto')} onClick={() => setExistingImages(p => p.filter(u => u !== url))}
                      className="absolute top-1 right-1 w-6 h-6 bg-black/60 rounded-full flex items-center justify-center text-white">
                      <X size={12} />
                    </button>
                  )}
                </div>
              ))}
              {newImages.map((img, i) => (
                <div key={img.preview} className="relative w-20 h-20 rounded-xl overflow-hidden border border-gray-200 bg-gray-50">
                  <img src={img.preview} alt="" className="w-full h-full object-cover" />
                  <button type="button" aria-label={t('dashboard.removePhoto')} onClick={() => setNewImages(p => p.filter((_, j) => j !== i))}
                    className="absolute top-1 right-1 w-6 h-6 bg-black/60 rounded-full flex items-center justify-center text-white">
                    <X size={12} />
                  </button>
                </div>
              ))}
              {!locked && imageCount < MAX_IMAGES && (
                <button type="button" onClick={() => fileRef.current?.click()}
                  className="w-20 h-20 border-2 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center gap-1 text-gray-400 hover:bg-gray-50 transition-all">
                  <Plus size={18} />
                  <span className="text-[10px] font-medium">{t('wizard.addPhoto')}</span>
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 rounded-2xl bg-gray-50 px-4 py-3">
            <div className="min-w-0">
              <p className="text-sm font-bold text-gray-900">{t('dashboard.visibleToClients')}</p>
              <p className="text-xs text-gray-500 mt-0.5">{t('dashboard.visibleHint')}</p>
            </div>
            <button type="button" role="switch" aria-checked={visible} aria-label={t('dashboard.visibleToClients')} onClick={() => setVisible(v => !v)}
              className={`relative w-11 h-6 rounded-full transition-colors duration-200 flex-shrink-0 ${visible ? '' : 'bg-gray-300'}`}
              style={visible ? { backgroundColor: PRIMARY } : {}}>
              <span className="absolute top-0.5 left-0 w-5 h-5 bg-white rounded-full shadow-sm transition-transform duration-200"
                style={{ transform: visible ? 'translateX(22px)' : 'translateX(2px)' }} />
            </button>
          </div>

          {error && <ErrorBanner msg={error} />}

          <button type="button" onClick={remove} disabled={deleting || saving}
            className="inline-flex items-center justify-center gap-2 text-sm font-semibold text-red-600 py-2 disabled:opacity-50">
            {deleting ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />}
            {t('dashboard.deleteService')}
          </button>
        </div>

        <div className="p-4 border-t border-gray-100 flex gap-3 flex-shrink-0">
          <button type="button" onClick={onClose} disabled={saving}
            className="flex-1 py-3 rounded-xl border border-gray-200 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-all">
            {t('dashboard.cancel')}
          </button>
          <button type="button" onClick={save} disabled={saving}
            className="flex-1 py-3 rounded-xl text-white text-sm font-bold shadow-md hover:opacity-90 transition-all disabled:opacity-60 inline-flex items-center justify-center gap-2"
            style={{ backgroundColor: PRIMARY }}>
            {saving && <Loader2 size={15} className="animate-spin" />}
            {t('dashboard.saveChanges')}
          </button>
        </div>
      </div>
    </div>
  )
}

/** "2 of 3 services used on your plan", with a bar and upgrade note. */
function PlanUsage({ limits }) {
  const { t } = useTranslation()
  if (!limits) return null
  const { limit, used } = limits
  const atLimit = limit !== null && used >= limit
  const pct = limit ? Math.min(100, Math.round((used / limit) * 100)) : 100
  return (
    <div className={`rounded-2xl border p-4 mb-5 ${atLimit ? 'bg-amber-50 border-amber-200' : 'bg-white border-gray-100'}`}>
      <p className="text-sm font-bold text-gray-900">
        {limit === null ? t('dashboard.planUnlimited', { used }) : t('dashboard.planUsage', { used, limit })}
      </p>
      {limit !== null && limit > 0 && (
        <div className="h-1.5 rounded-full bg-gray-200 mt-2 overflow-hidden">
          <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: atLimit ? '#D97706' : PRIMARY }} />
        </div>
      )}
      {atLimit && <p className="text-xs text-gray-600 mt-2 leading-relaxed">{t('dashboard.planAtLimit', { limit })}</p>}
    </div>
  )
}

function EmptyState({ onCreateClick }) {
  const { t } = useTranslation()
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center px-4">
      <div className="w-20 h-20 rounded-3xl flex items-center justify-center mb-6" style={{ backgroundColor: `${PRIMARY}12` }}>
        <Briefcase size={32} style={{ color: PRIMARY }} />
      </div>
      <h3 className="text-xl font-bold text-gray-900 mb-2">{t('dashboard.emptyTitle')}</h3>
      <p className="text-gray-500 text-sm max-w-xs leading-relaxed mb-8">{t('dashboard.emptySubtitle')}</p>
      <button
        onClick={onCreateClick}
        className="inline-flex items-center gap-2 text-white font-semibold px-6 py-3 rounded-xl shadow-lg hover:opacity-90 active:scale-[0.98] transition-all"
        style={{ backgroundColor: PRIMARY }}
      >
        <PlusCircle size={17} />
        {t('dashboard.emptyButton')}
      </button>
    </div>
  )
}

function useRelativeTime() {
  const { i18n } = useTranslation()
  return useCallback((dateStr) => {
    if (!dateStr) return ''
    const diffSec = Math.round((new Date(dateStr).getTime() - Date.now()) / 1000)
    const rtf = new Intl.RelativeTimeFormat(i18n.language || 'en', { numeric: 'auto' })
    const abs = Math.abs(diffSec)
    if (abs < 60) return rtf.format(0, 'second')
    if (abs < 3600) return rtf.format(Math.round(diffSec / 60), 'minute')
    if (abs < 86400) return rtf.format(Math.round(diffSec / 3600), 'hour')
    if (abs < 86400 * 30) return rtf.format(Math.round(diffSec / 86400), 'day')
    return new Date(dateStr).toLocaleDateString(i18n.language)
  }, [i18n.language])
}

function useStatusMaps() {
  const { t } = useTranslation()
  return useMemo(() => ({
    booking: {
      requested:             { label: t('dashboard.statusRequested'),             bg: 'bg-yellow-100', text: 'text-yellow-700' },
      booked:                { label: t('dashboard.statusBooked'),                bg: 'bg-blue-100',   text: 'text-blue-700' },
      awaiting_confirmation: { label: t('dashboard.statusAwaitingConfirmation'),  bg: 'bg-amber-100',  text: 'text-amber-700' },
      completed:             { label: t('dashboard.statusCompleted'),             bg: 'bg-green-100',  text: 'text-green-700' },
      cancelled:             { label: t('dashboard.statusCancelled'),             bg: 'bg-red-100',    text: 'text-red-600' },
      late_cancelled:        { label: t('dashboard.statusLateCancelled'),         bg: 'bg-red-100',    text: 'text-red-600' },
      disputed:              { label: t('dashboard.statusDisputed'),              bg: 'bg-orange-100', text: 'text-orange-700' },
      refunded:              { label: t('dashboard.statusRefunded'),              bg: 'bg-gray-100',   text: 'text-gray-600' },
      paid_out:              { label: t('dashboard.statusPaidOut'),               bg: 'bg-gray-100',   text: 'text-gray-600' },
      overdue:               { label: t('dashboard.statusOverdue'),               bg: 'bg-red-100',    text: 'text-red-700' },
    },
    swap: {
      pending:   { label: t('dashboard.statusPending'),   bg: 'bg-yellow-100', text: 'text-yellow-700' },
      accepted:  { label: t('dashboard.statusAccepted'),  bg: 'bg-green-100',  text: 'text-green-700' },
      declined:  { label: t('dashboard.statusDeclined'),  bg: 'bg-red-100',    text: 'text-red-600' },
      cancelled: { label: t('dashboard.statusCancelled'), bg: 'bg-gray-100',   text: 'text-gray-600' },
      completed: { label: t('dashboard.statusCompleted'), bg: 'bg-green-100',  text: 'text-green-700' },
    },
  }), [t])
}

// Mirrors my-mobile-app-backend/src/config/bookingStatus.js. Old rows and cached
// responses may still carry the pre-rename values.
const normalizeBookingStatus = (status) => {
  const s = (status || '').toLowerCase()
  if (s === 'pending') return 'requested'
  if (s === 'confirmed' || s === 'accepted') return 'booked'
  if (s === 'rejected' || s === 'declined') return 'cancelled'
  return s
}
const bookingStatus = (b) => (b.is_overdue ? 'overdue' : normalizeBookingStatus(b.status))
// Lari, like every other price here (this used to show a dollar sign).
const money = (n) => `${CURRENCY}${Number(n || 0).toFixed(2)}`
const priceText = (n) => `${CURRENCY}${Number(n || 0).toFixed(2)}`

function Avatar({ name, src, size = 40 }) {
  const initial = (name || '?').trim().charAt(0).toUpperCase() || '?'
  return src ? (
    <img src={src} alt="" className="rounded-xl object-cover flex-shrink-0" style={{ width: size, height: size }} />
  ) : (
    <div className="rounded-xl flex items-center justify-center flex-shrink-0 font-bold text-white"
      style={{ width: size, height: size, backgroundColor: PRIMARY, fontSize: size * 0.4 }}>
      {initial}
    </div>
  )
}

function ActionButton({ onClick, busy, variant = 'primary', children }) {
  const cls = variant === 'primary'
    ? 'text-white hover:opacity-90'
    : variant === 'danger'
      ? 'bg-white text-red-600 border border-red-200 hover:bg-red-50'
      : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
  return (
    <button onClick={onClick} disabled={busy}
      className={`inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-2 rounded-xl transition-all active:scale-[0.97] disabled:opacity-50 ${cls}`}
      style={variant === 'primary' ? { backgroundColor: PRIMARY } : undefined}>
      {busy && <Loader2 size={13} className="animate-spin" />}
      {children}
    </button>
  )
}

function OverviewTab({ profile, wallet, services, bookings, incomingSwaps, outgoingSwaps, loading, setActiveTab }) {
  const { t } = useTranslation()
  const maps = useStatusMaps()
  const ago = useRelativeTime()
  const displayName = profile?.full_name || t('dashboard.provider')

  const activeCount = services.filter(s => (s.status || '').toLowerCase() === 'active').length
  const completedJobs = bookings.filter(b => (b.status || '').toLowerCase() === 'completed').length
  const pendingBookings = bookings.filter(b => normalizeBookingStatus(b.status) === 'requested').length
  const pendingIncoming = incomingSwaps.filter(s => (s.status || '').toLowerCase() === 'pending').length
  const needsAction = pendingBookings + pendingIncoming

  const recentActivity = useMemo(() => {
    const items = []
    bookings.forEach(b => items.push({
      type: 'booking',
      title: b.services?.title || t('dashboard.untitledService'),
      who: b.profiles?.full_name,
      date: b.created_at,
      status: bookingStatus(b),
      map: 'booking',
    }))
    incomingSwaps.forEach(s => items.push({
      type: 'swap',
      title: s.proposer_service?.title || t('dashboard.skillSwap'),
      who: s.proposer?.full_name,
      date: s.created_at,
      status: (s.status || '').toLowerCase(),
      map: 'swap',
    }))
    outgoingSwaps.forEach(s => items.push({
      type: 'swap',
      title: s.target_service?.title || t('dashboard.skillSwap'),
      who: s.target_user?.full_name,
      date: s.created_at,
      status: (s.status || '').toLowerCase(),
      map: 'swap',
    }))
    items.sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))
    return items.slice(0, 8)
  }, [bookings, incomingSwaps, outgoingSwaps, t])

  if (loading) {
    return (
      <div className="flex flex-col gap-6">
        <div className="animate-pulse rounded-2xl bg-gray-100 h-36" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="animate-pulse bg-white rounded-2xl border border-gray-100 p-5 h-24" />
          ))}
        </div>
        <div className="animate-pulse bg-white rounded-2xl border border-gray-100 p-5 h-48" />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Welcome + wallet */}
      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-2xl p-6 md:p-8 relative overflow-hidden"
          style={{ background: `linear-gradient(135deg, ${PRIMARY}14 0%, ${PRIMARY}05 100%)` }}>
          <h1 className="text-xl md:text-2xl font-extrabold text-gray-900">
            {t('dashboard.welcomeBack', { name: displayName })}
          </h1>
          <p className="text-sm text-gray-600 mt-1.5 max-w-lg leading-relaxed">
            {needsAction > 0
              ? t('dashboard.needsAction', { count: needsAction })
              : t('dashboard.welcomeSubtitleHonest')}
          </p>
          <div className="flex flex-wrap gap-2 mt-5">
            {needsAction > 0 && (
              <button onClick={() => setActiveTab(pendingBookings > 0 ? 'bookings' : 'swaps')}
                className="inline-flex items-center gap-2 text-white text-sm font-bold px-4 py-2.5 rounded-xl hover:opacity-90 transition-all"
                style={{ backgroundColor: PRIMARY }}>
                {t('dashboard.reviewRequests')} <ChevronRight size={15} />
              </button>
            )}
            <button onClick={() => setActiveTab('services')}
              className="inline-flex items-center gap-2 bg-white text-sm font-bold px-4 py-2.5 rounded-xl border border-gray-200 hover:bg-gray-50 transition-all text-gray-800">
              <PlusCircle size={15} /> {t('dashboard.newService')}
            </button>
          </div>
        </div>

        <div className="rounded-2xl p-6 text-white relative overflow-hidden flex flex-col justify-between"
          style={{ background: `linear-gradient(135deg, ${PRIMARY} 0%, #5B1A28 100%)` }}>
          <div className="absolute -right-10 -top-10 w-36 h-36 rounded-full bg-white/10" />
          <div className="relative">
            {/* LifeKit doesn't take payments yet: clients pay providers directly,
                so show what completed bookings earned instead of a wallet. */}
            <p className="text-xs font-bold uppercase tracking-wider text-white/70 flex items-center gap-2">
              <Banknote size={14} /> {t(wallet?.in_app_payments ? 'dashboard.walletBalance' : 'dashboard.earnedDirect')}
            </p>
            <p className="text-3xl font-extrabold mt-2">
              {wallet?.in_app_payments
                ? money(wallet.balance)
                : money(bookings
                    .filter((b) => (b.status || '').toLowerCase() === 'completed')
                    .reduce((sum, b) => sum + Number(b.total_price || 0), 0))}
            </p>
          </div>
          <p className="relative text-xs text-white/70 mt-4 leading-relaxed">{t(wallet?.in_app_payments ? 'dashboard.walletHint' : 'dashboard.earnedDirectHint')}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={<Briefcase size={20} style={{ color: PRIMARY }} />} label={t('dashboard.activeServices')} value={activeCount} tint={`${PRIMARY}12`} onClick={() => setActiveTab('services')} />
        <StatCard icon={<Calendar size={20} className="text-blue-600" />} label={t('dashboard.totalBookings')} value={bookings.length} tint="#EFF6FF" onClick={() => setActiveTab('bookings')} />
        <StatCard icon={<CheckCircle2 size={20} className="text-emerald-600" />} label={t('dashboard.completedJobs')} value={completedJobs} tint="#ECFDF5" onClick={() => setActiveTab('bookings')} />
        <StatCard icon={<Clock size={20} className="text-amber-600" />} label={t('dashboard.pendingRequests')} value={needsAction} tint="#FFFBEB" onClick={() => setActiveTab(pendingIncoming > 0 && pendingBookings === 0 ? 'swaps' : 'bookings')} />
      </div>

      <div className="rounded-2xl p-6 md:p-8 text-white relative overflow-hidden"
        style={{ background: `linear-gradient(135deg, #1F2937 0%, #111827 100%)` }}>
        <div className="absolute top-0 right-0 w-48 h-48 rounded-full opacity-10 -translate-y-1/2 translate-x-1/4 bg-white" />
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-2">
            <ArrowLeftRight size={20} />
            <span className="text-xs font-bold uppercase tracking-wider opacity-80">{t('dashboard.spotlightLabel')}</span>
          </div>
          <h2 className="text-lg md:text-xl font-extrabold mb-1">{t('dashboard.spotlightHeading')}</h2>
          <p className="text-sm opacity-90 mb-4">
            {pendingIncoming > 0 ? t('dashboard.spotlightDemand', { count: pendingIncoming }) : t('dashboard.spotlightEmpty')}
          </p>
          <button onClick={() => setActiveTab('swaps')}
            className="inline-flex items-center gap-2 bg-white text-gray-900 text-sm font-bold px-5 py-2.5 rounded-xl hover:opacity-90 active:scale-[0.98] transition-all">
            {t('dashboard.viewSwapProposals')} <ChevronRight size={15} />
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h3 className="font-bold text-gray-900">{t('dashboard.recentActivity')}</h3>
        </div>
        {recentActivity.length === 0 ? (
          <div className="py-14 text-center">
            <Clock size={28} className="mx-auto text-gray-300 mb-3" />
            <p className="text-sm text-gray-400 font-medium">{t('dashboard.noActivity')}</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {recentActivity.map((item, idx) => (
              <div key={idx} className="flex items-center gap-4 px-5 py-3.5 hover:bg-gray-50/50 transition-colors">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${item.type === 'booking' ? 'bg-blue-50' : 'bg-emerald-50'}`}>
                  {item.type === 'booking'
                    ? <Calendar size={16} className="text-blue-600" />
                    : <ArrowLeftRight size={16} className="text-emerald-600" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{item.title}</p>
                  <p className="text-xs text-gray-400 mt-0.5 truncate">
                    {[item.who, ago(item.date)].filter(Boolean).join(' · ')}
                  </p>
                </div>
                {item.status && <StatusBadge status={item.status} map={maps[item.map]} />}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function BookingsTab({ bookings, loading, onAction }) {
  const { t, i18n } = useTranslation()
  const maps = useStatusMaps()
  const [filter, setFilter] = useState('all')
  const [busyId, setBusyId] = useState(null)

  const filtered = bookings.filter((b) => {
    const s = bookingStatus(b)
    if (filter === 'action') return s === 'requested'
    if (filter === 'upcoming') return s === 'booked'
    if (filter === 'past') return ['completed', 'cancelled', 'late_cancelled', 'refunded', 'paid_out', 'disputed', 'overdue'].includes(s)
    return true
  })

  const act = async (b, status) => {
    if (status === 'cancelled' && !window.confirm(t('dashboard.confirmDeclineBooking'))) return
    setBusyId(b.id)
    await onAction(b, status)
    setBusyId(null)
  }

  if (loading) {
    return <div className="flex flex-col gap-3">{[...Array(4)].map((_, i) => <SkeletonRow key={i} />)}</div>
  }

  const tabs = [
    ['all', t('dashboard.filterAll')],
    ['action', t('dashboard.filterAction')],
    ['upcoming', t('dashboard.filterUpcoming')],
    ['past', t('dashboard.filterPast')],
  ]

  return (
    <div>
      <div className="mb-5">
        <h1 className="text-xl font-extrabold text-gray-900">{t('dashboard.bookings')}</h1>
        <p className="text-sm text-gray-500 mt-0.5">{t('dashboard.bookingsCount', { count: bookings.length })}</p>
      </div>

      <div className="flex gap-2 mb-5 overflow-x-auto pb-1">
        {tabs.map(([id, label]) => (
          <button key={id} onClick={() => setFilter(id)}
            className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all ${filter === id ? 'text-white' : 'bg-white text-gray-600 border border-gray-200 hover:border-gray-300'}`}
            style={filter === id ? { backgroundColor: PRIMARY } : undefined}>
            {label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center px-4 bg-white rounded-2xl border border-gray-100">
          <div className="w-16 h-16 rounded-3xl bg-blue-50 flex items-center justify-center mb-5">
            <Calendar size={28} className="text-blue-400" />
          </div>
          <h3 className="text-lg font-bold text-gray-900 mb-1">{t('dashboard.bookingsEmptyTitle')}</h3>
          <p className="text-gray-500 text-sm max-w-sm leading-relaxed">{t('dashboard.bookingsEmptySubtitle')}</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map((b) => {
            const s = bookingStatus(b)
            const when = b.scheduled_time ? new Date(b.scheduled_time) : null
            return (
              <div key={b.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 md:p-5 hover:shadow-md transition-shadow">
                <div className="flex items-start gap-4">
                  <Avatar name={b.profiles?.full_name} src={b.profiles?.profile_picture_url} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h4 className="text-sm font-bold text-gray-900 truncate">{b.services?.title || t('dashboard.untitledService')}</h4>
                        <p className="text-xs text-gray-500 mt-0.5 truncate">{b.profiles?.full_name || t('dashboard.unknownClient')}</p>
                      </div>
                      <StatusBadge status={s} map={maps.booking} />
                    </div>
                    <div className="flex items-center gap-4 mt-2.5 flex-wrap text-xs">
                      {when && (
                        <span className="text-gray-500 flex items-center gap-1">
                          <Clock size={12} />
                          {when.toLocaleString(i18n.language, { dateStyle: 'medium', timeStyle: 'short' })}
                        </span>
                      )}
                      <span className="font-bold" style={{ color: PRIMARY }}>
                        {Number(b.total_price) > 0 ? priceText(b.total_price) : t('dashboard.skillSwap')}
                      </span>
                    </div>
                    {s === 'requested' && (
                      <div className="flex gap-2 mt-4">
                        <ActionButton busy={busyId === b.id} onClick={() => act(b, 'booked')}>
                          <CheckCircle2 size={13} /> {t('dashboard.accept')}
                        </ActionButton>
                        <ActionButton variant="danger" busy={busyId === b.id} onClick={() => act(b, 'cancelled')}>
                          <X size={13} /> {t('dashboard.decline')}
                        </ActionButton>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

function SkillSwapsTab({ incomingSwaps, outgoingSwaps, loading, onAction }) {
  const { t } = useTranslation()
  const maps = useStatusMaps()
  const ago = useRelativeTime()
  const [busyId, setBusyId] = useState(null)

  const act = async (swap, action) => {
    const confirmKey = { decline: 'confirmDeclineSwap', cancel: 'confirmCancelSwap' }[action]
    if (confirmKey && !window.confirm(t(`dashboard.${confirmKey}`))) return
    setBusyId(swap.id)
    await onAction(swap, action)
    setBusyId(null)
  }

  if (loading) {
    return <div className="flex flex-col gap-3">{[...Array(3)].map((_, i) => <SkeletonRow key={i} />)}</div>
  }

  const renderCard = (swap, incoming) => {
    const person = incoming ? swap.proposer : swap.target_user
    const theyOffer = incoming ? swap.proposer_service : swap.target_service
    const youGive = incoming ? swap.target_service : swap.proposer_service
    const status = (swap.status || '').toLowerCase()
    return (
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 md:p-5 hover:shadow-md transition-shadow">
        <div className="flex items-start gap-4">
          <Avatar name={person?.full_name} src={person?.profile_picture_url} />
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h4 className="text-sm font-bold text-gray-900 truncate">{person?.full_name || t('dashboard.unknownUser')}</h4>
                {swap.created_at && <p className="text-xs text-gray-400 mt-0.5">{ago(swap.created_at)}</p>}
              </div>
              <StatusBadge status={status} map={maps.swap} />
            </div>
            <div className="mt-3 grid sm:grid-cols-2 gap-2">
              <div className="rounded-xl bg-emerald-50 px-3 py-2">
                <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">{t('dashboard.youGet')}</p>
                <p className="text-sm font-semibold text-gray-900 truncate">{theyOffer?.title || '—'}</p>
              </div>
              <div className="rounded-xl bg-gray-50 px-3 py-2">
                <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500">{t('dashboard.youGive')}</p>
                <p className="text-sm font-semibold text-gray-900 truncate">{youGive?.title || '—'}</p>
              </div>
            </div>
            {swap.notes && <p className="text-xs text-gray-500 mt-3 italic line-clamp-2">“{swap.notes}”</p>}
            {status === 'pending' && (
              <div className="flex gap-2 mt-4">
                {incoming ? (
                  <>
                    <ActionButton busy={busyId === swap.id} onClick={() => act(swap, 'accept')}>
                      <CheckCircle2 size={13} /> {t('dashboard.accept')}
                    </ActionButton>
                    <ActionButton variant="danger" busy={busyId === swap.id} onClick={() => act(swap, 'decline')}>
                      <X size={13} /> {t('dashboard.decline')}
                    </ActionButton>
                  </>
                ) : (
                  <ActionButton variant="secondary" busy={busyId === swap.id} onClick={() => act(swap, 'cancel')}>
                    <X size={13} /> {t('dashboard.cancelProposal')}
                  </ActionButton>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    )
  }

  const renderSection = ({ title, swaps, incoming, empty, dot }) => (
    <div>
      <h2 className="text-base font-bold text-gray-900 mb-3 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: dot }} />
        {title}
        {swaps.length > 0 && (
          <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-gray-100 text-gray-700">{swaps.length}</span>
        )}
      </h2>
      {swaps.length === 0 ? (
        <div className="py-10 text-center bg-white rounded-2xl border border-gray-100">
          <ArrowLeftRight size={24} className="mx-auto text-gray-300 mb-2" />
          <p className="text-sm text-gray-400">{empty}</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {swaps.map((s) => <Fragment key={s.id}>{renderCard(s, incoming)}</Fragment>)}
        </div>
      )}
    </div>
  )

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-extrabold text-gray-900">{t('dashboard.skillSwaps')}</h1>
        <p className="text-sm text-gray-500 mt-0.5">{t('dashboard.swapsSubtitle')}</p>
      </div>
      <div className="flex flex-col gap-8">
        {renderSection({ title: t('dashboard.incomingProposals'), swaps: incomingSwaps, incoming: true, empty: t('dashboard.noIncomingSwaps'), dot: PRIMARY })}
        {renderSection({ title: t('dashboard.myProposals'), swaps: outgoingSwaps, incoming: false, empty: t('dashboard.noOutgoingSwaps'), dot: '#9CA3AF' })}
      </div>
    </div>
  )
}

function SettingsTab({ profile, onProfileChange, addToast }) {
  const { t } = useTranslation()
  const [saving, setSaving] = useState(false)
  const emailNotifs = profile?.email_notifications_enabled !== false

  const toggle = async () => {
    const next = !emailNotifs
    setSaving(true)
    onProfileChange({ email_notifications_enabled: next })
    try {
      await api.put('/users/profile', { email_notifications_enabled: next })
      addToast(t('dashboard.settingSaved'))
    } catch {
      onProfileChange({ email_notifications_enabled: !next })
      addToast(t('dashboard.actionFailed'), 'error')
    } finally {
      setSaving(false)
    }
  }

  const row = ({ icon, title, desc, right }) => (
    <div className="p-5 md:p-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center flex-shrink-0">{icon}</div>
        <div className="min-w-0">
          <p className="text-sm font-bold text-gray-900">{title}</p>
          {desc && <p className="text-xs text-gray-500 mt-0.5">{desc}</p>}
        </div>
      </div>
      {right}
    </div>
  )

  return (
    <div className="max-w-3xl">
      <div className="mb-6">
        <h1 className="text-xl font-extrabold text-gray-900">{t('dashboard.accountSettings')}</h1>
        <p className="text-sm text-gray-500 mt-0.5">{t('dashboard.settingsSubtitle')}</p>
      </div>

      <p className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">{t('dashboard.profileSection')}</p>
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm mb-6 p-5 md:p-6 flex items-center gap-4">
        <Avatar name={profile?.full_name} src={profile?.profile_picture_url} size={56} />
        <div className="min-w-0 flex-1">
          <p className="font-bold text-gray-900 truncate">{profile?.full_name || '—'}</p>
          <p className="text-sm text-gray-500 truncate">{profile?.email || ''}</p>
          <p className="text-xs text-gray-400 mt-1">{t('dashboard.editInApp')}</p>
        </div>
      </div>

      <p className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">{t('dashboard.notificationsSection')}</p>
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm mb-6">
        {row({
          icon: <Bell size={18} className="text-blue-600" />,
          title: t('dashboard.emailNotifications'),
          desc: t('dashboard.emailNotificationsDesc'),
          right: (
            <button onClick={toggle} disabled={saving || !profile} role="switch" aria-checked={emailNotifs}
              className={`relative w-11 h-6 rounded-full transition-colors duration-200 flex-shrink-0 disabled:opacity-60 ${emailNotifs ? '' : 'bg-gray-200'}`}
              style={emailNotifs ? { backgroundColor: PRIMARY } : {}}>
              <span className="absolute top-0.5 left-0 w-5 h-5 bg-white rounded-full shadow-sm transition-transform duration-200"
                style={{ transform: emailNotifs ? 'translateX(22px)' : 'translateX(2px)' }} />
            </button>
          ),
        })}
      </div>

      <p className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">{t('dashboard.supportSection')}</p>
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm divide-y divide-gray-100">
        <a href="mailto:hello@lifekithub.com" className="block hover:bg-gray-50/60 transition-colors">
          {row({ icon: <Users size={18} className="text-gray-500" />, title: t('dashboard.contactSupport'), desc: 'hello@lifekithub.com', right: <ChevronRight size={16} className="text-gray-300" /> })}
        </a>
        <Link to="/privacy" className="block hover:bg-gray-50/60 transition-colors">
          {row({ icon: <FileText size={18} className="text-gray-500" />, title: t('dashboard.privacyPolicy'), right: <ChevronRight size={16} className="text-gray-300" /> })}
        </Link>
        <Link to="/terms" className="block hover:bg-gray-50/60 transition-colors">
          {row({ icon: <FileText size={18} className="text-gray-500" />, title: t('dashboard.termsOfService'), right: <ChevronRight size={16} className="text-gray-300" /> })}
        </Link>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const navigate = useNavigate()
  const { t } = useTranslation()

  // The open section lives in the URL (?tab=swaps), so the browser's Back
  // button steps back through sections instead of leaving the dashboard.
  const [searchParams, setSearchParams] = useSearchParams()
  const TABS = ['overview', 'services', 'bookings', 'swaps', 'settings']
  const activeTab = TABS.includes(searchParams.get('tab')) ? searchParams.get('tab') : 'overview'
  const setActiveTab = useCallback((tab) => {
    if (tab === activeTab) return
    setSearchParams(tab === 'overview' ? {} : { tab })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [activeTab, setSearchParams])
  const [mobileOpen, setMobileOpen]           = useState(false)
  const [profile, setProfile]                 = useState(null)
  const [wallet, setWallet]                   = useState(null)
  const [services, setServices]               = useState([])
  const [bookings, setBookings]               = useState([])
  const [incomingSwaps, setIncomingSwaps]      = useState([])
  const [outgoingSwaps, setOutgoingSwaps]      = useState([])
  const [loadingServices, setLoadingServices]  = useState(true)
  const [loadingBookings, setLoadingBookings]  = useState(true)
  const [loadingSwaps, setLoadingSwaps]        = useState(true)
  const [showModal, setShowModal]             = useState(false)
  const [limits, setLimits]                   = useState(null)
  const [editing, setEditing]                 = useState(null)
  const [toasts, setToasts]                   = useState([])

  const tabDataLoaded = useRef({ bookings: false, swaps: false })

  useEffect(() => {
    const token = localStorage.getItem('provider_token')
    if (!token) { navigate('/login', { replace: true }); return }
    // Header + settings use the live profile (name, plan, preferences).
    api.get('/users/profile')
      .then(({ data }) => setProfile(data.profile || null))
      .catch((err) => { if (err.response?.status === 401) navigate('/login', { replace: true }) })
    api.get('/wallet').then(({ data }) => setWallet(data)).catch(() => {})
  }, [navigate])

  const addToast = useCallback((message, type = 'success') => {
    const id = Date.now()
    setToasts((prev) => [...prev, { id, message, type }])
    setTimeout(() => setToasts((prev) => prev.filter((item) => item.id !== id)), 4000)
  }, [])

  const fetchServices = useCallback(async () => {
    setLoadingServices(true)
    try {
      const { data } = await api.get('/services/my-services')
      setServices(data.services || [])
      setLimits(data.limits || null)
    } catch (err) {
      if (err.response?.status === 401) {
        navigate('/login')
      } else {
        addToast(t('dashboard.failedLoadServices'), 'error')
      }
    } finally {
      setLoadingServices(false)
    }
  }, [navigate, addToast, t])

  const fetchBookings = useCallback(async () => {
    setLoadingBookings(true)
    try {
      const { data } = await api.get('/bookings/provider')
      // The API returns provider bookings as `requests`.
      setBookings(data.requests || data.bookings || [])
    } catch (err) {
      if (err.response?.status !== 401) {
        addToast(t('dashboard.failedLoadBookings'), 'error')
      }
    } finally {
      setLoadingBookings(false)
    }
  }, [addToast, t])

  const fetchSwaps = useCallback(async () => {
    setLoadingSwaps(true)
    try {
      const [inc, out] = await Promise.all([
        api.get('/swap-requests/incoming'),
        api.get('/swap-requests/outgoing'),
      ])
      setIncomingSwaps(inc.data.swaps || [])
      setOutgoingSwaps(out.data.swaps || [])
    } catch (err) {
      if (err.response?.status !== 401) {
        addToast(t('dashboard.failedLoadSwaps'), 'error')
      }
    } finally {
      setLoadingSwaps(false)
    }
  }, [addToast, t])

  useEffect(() => {
    fetchServices()
    fetchBookings()
    fetchSwaps()
  }, [fetchServices, fetchBookings, fetchSwaps])

  useEffect(() => {
    if (activeTab === 'bookings' && !tabDataLoaded.current.bookings) {
      tabDataLoaded.current.bookings = true
      fetchBookings()
    }
    if (activeTab === 'swaps' && !tabDataLoaded.current.swaps) {
      tabDataLoaded.current.swaps = true
      fetchSwaps()
    }
  }, [activeTab, fetchBookings, fetchSwaps])

  const handleBookingAction = useCallback(async (booking, status) => {
    try {
      await api.put(`/bookings/${booking.id}/status`, { status })
      addToast(t(status === 'booked' ? 'dashboard.bookingAccepted' : 'dashboard.bookingDeclined'))
      await fetchBookings()
    } catch (err) {
      addToast(err.response?.data?.error || t('dashboard.actionFailed'), 'error')
    }
  }, [addToast, fetchBookings, t])

  const handleSwapAction = useCallback(async (swap, action) => {
    try {
      await api.put(`/swap-requests/${swap.id}/${action}`, {})
      addToast(t({ accept: 'dashboard.swapAccepted', decline: 'dashboard.swapDeclined', cancel: 'dashboard.swapCancelled' }[action]))
      await fetchSwaps()
      if (action === 'accept') fetchBookings()
    } catch (err) {
      addToast(err.response?.data?.error || t('dashboard.actionFailed'), 'error')
    }
  }, [addToast, fetchSwaps, fetchBookings, t])

  const handleDeleteService = useCallback(async (service) => {
    try {
      await api.delete(`/services/${service.id}`)
      await fetchServices()
      addToast(t('dashboard.serviceDeleted'))
      return true
    } catch (err) {
      addToast(err.response?.data?.error || t('dashboard.actionFailed'), 'error')
      return false
    }
  }, [addToast, fetchServices, t])

  const atLimit = !!limits && limits.limit !== null && limits.used >= limits.limit

  const handleLogout = () => {
    localStorage.removeItem('provider_token')
    localStorage.removeItem('provider_refresh_token')
    localStorage.removeItem('provider_user')
    navigate('/login', { replace: true })
  }

  const displayName = profile?.full_name || t('dashboard.provider')

  // Real plan badge: Pro / Business / free trial with days left / Free.
  const planBadge = (() => {
    if (!profile) return null
    const tier = (profile.subscription_tier || '').toLowerCase()
    if (tier === 'pro') return t('dashboard.tierPro')
    if (tier === 'business') return t('dashboard.tierBusiness')
    const end = profile.trial_end_date ? new Date(profile.trial_end_date) : null
    if (end && end > new Date()) {
      return t('dashboard.tierTrial', { count: Math.ceil((end - new Date()) / 86400000) })
    }
    return t('dashboard.tierFree')
  })()

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-gray-100 px-4 md:px-6 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="md:hidden p-2 -ml-1 rounded-xl text-gray-500 hover:bg-gray-100 transition-colors"
            >
              <Menu size={20} />
            </button>
            <img src="/logo2.png" alt="" className="md:hidden w-7 h-7 object-contain" />
            <div>
              <p className="text-sm font-bold text-gray-900 leading-none">{displayName}</p>
              {planBadge && (
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full text-white uppercase tracking-wider" style={{ backgroundColor: PRIMARY }}>
                    {planBadge}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 md:gap-3">
            <LanguageSwitcher />
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 transition-colors px-3 py-2 rounded-xl hover:bg-gray-100"
            >
              <LogOut size={16} />
              <span className="hidden sm:inline">{t('dashboard.signOut')}</span>
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 md:px-6 py-6 md:py-7 overflow-y-auto">
          {activeTab === 'overview' && (
            <OverviewTab
              profile={profile}
              wallet={wallet}
              services={services}
              bookings={bookings}
              incomingSwaps={incomingSwaps}
              outgoingSwaps={outgoingSwaps}
              loading={loadingServices || loadingBookings || loadingSwaps}
              setActiveTab={setActiveTab}
            />
          )}

          {activeTab === 'services' && (
            <>
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h1 className="text-xl font-extrabold text-gray-900">{t('dashboard.myServices')}</h1>
                  <p className="text-sm text-gray-500 mt-0.5">
                    {t('dashboard.servicesCount_other', { count: services.length })}
                  </p>
                </div>
                <button
                  onClick={() => setShowModal(true)}
                  disabled={atLimit}
                  className="flex items-center gap-2 text-white font-semibold text-sm px-4 py-2.5 rounded-xl shadow-md hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                  style={{ backgroundColor: PRIMARY }}
                >
                  <PlusCircle size={16} />
                  <span className="hidden sm:inline">{t('dashboard.newService')}</span>
                  <span className="sm:hidden">{t('dashboard.newServiceShort')}</span>
                </button>
              </div>

              <PlanUsage limits={limits} />

              {loadingServices ? (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {[...Array(4)].map((_, i) => <SkeletonCard key={i} />)}
                </div>
              ) : services.length === 0 ? (
                <EmptyState onCreateClick={() => setShowModal(true)} />
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {services.map((s) => (
                    <ServiceCard key={s.id} service={s} onEdit={setEditing} />
                  ))}
                </div>
              )}
            </>
          )}

          {activeTab === 'bookings' && (
            <BookingsTab bookings={bookings} loading={loadingBookings} onAction={handleBookingAction} />
          )}

          {activeTab === 'swaps' && (
            <SkillSwapsTab
              incomingSwaps={incomingSwaps}
              outgoingSwaps={outgoingSwaps}
              loading={loadingSwaps}
              onAction={handleSwapAction}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsTab
              profile={profile}
              onProfileChange={(patch) => setProfile((p) => ({ ...(p || {}), ...patch }))}
              addToast={addToast}
            />
          )}
        </main>
      </div>

      {showModal && (
        <CreateServiceWizard
          limits={limits}
          onClose={() => { setShowModal(false); fetchServices() }}
          onSuccess={(msg) => {
            fetchServices()
            addToast(msg || t('dashboard.servicePublished'))
          }}
          addToast={addToast}
        />
      )}

      {editing && (
        <EditServiceModal
          key={editing.id}
          service={editing}
          onClose={() => setEditing(null)}
          onDelete={handleDeleteService}
          onSaved={(msg) => {
            setEditing(null)
            fetchServices()
            addToast(msg || t('dashboard.serviceSaved'))
          }}
        />
      )}

      <Toast toasts={toasts} />
    </div>
  )
}
