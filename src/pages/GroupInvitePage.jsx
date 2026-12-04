import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { Users, Lock, ArrowRight, Smartphone } from 'lucide-react'
import { Navbar, Footer } from './LandingPage'

const P = '#89273B'
const P2 = '#BF3F5E'
const Motion = motion
const API_BASE = import.meta.env.VITE_API_URL || 'https://lifekitbackend.vercel.app'

/**
 * Invite link landing page: www.lifekithub.com/g/:id.
 * "Open in LifeKit" uses the app's lifekit:// scheme (works without
 * verified App Links); on Android an intent:// URL falls back to this page.
 */
export default function GroupInvitePage() {
  const { id } = useParams()
  const { t } = useTranslation()
  const [group, setGroup] = useState(null)
  const [state, setState] = useState('loading') // loading | ok | missing

  useEffect(() => {
    let alive = true
    fetch(`${API_BASE}/feeds/groups/${encodeURIComponent(id)}/invite`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((g) => { if (alive) { setGroup(g); setState('ok') } })
      .catch(() => { if (alive) setState('missing') })
    return () => { alive = false }
  }, [id])

  useEffect(() => {
    document.title = group ? `${group.name} · LifeKit` : 'LifeKit'
  }, [group])

  const openInApp = () => {
    const deep = `lifekit://group/${id}`
    if (/android/i.test(navigator.userAgent)) {
      const back = encodeURIComponent(window.location.href)
      window.location.href = `intent://group/${id}#Intent;scheme=lifekit;package=com.rosclan.lifekit;S.browser_fallback_url=${back};end`
    } else {
      window.location.href = deep
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-5 pt-28 pb-20">
        <Motion.div
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 140, damping: 18 }}
          className="w-full max-w-md bg-white rounded-3xl shadow-xl shadow-[#89273B]/10 overflow-hidden"
        >
          {state === 'loading' && (
            <div className="p-10 text-center text-gray-500 text-sm">{t('invite.loading')}</div>
          )}

          {state === 'missing' && (
            <div className="p-10 text-center">
              <div className="mx-auto mb-4 w-16 h-16 rounded-2xl flex items-center justify-center" style={{ backgroundColor: `${P}14` }}>
                <Users size={28} color={P} />
              </div>
              <h1 className="text-xl font-extrabold text-gray-900 mb-2">{t('invite.notFound')}</h1>
              <p className="text-gray-500 text-sm mb-6">{t('invite.notFoundBody')}</p>
              <Link to="/" className="inline-flex items-center gap-2 font-semibold" style={{ color: P }}>
                {t('invite.home')} <ArrowRight size={16} />
              </Link>
            </div>
          )}

          {state === 'ok' && group && (
            <>
              <div className="h-40 relative" style={{ background: `linear-gradient(135deg, ${P}, ${P2})` }}>
                {group.image_url && (
                  <img src={group.image_url} alt="" className="absolute inset-0 w-full h-full object-cover opacity-80" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
              </div>
              <div className="px-7 pb-8 -mt-10 relative">
                <div className="w-20 h-20 rounded-2xl bg-white shadow-lg flex items-center justify-center overflow-hidden ring-4 ring-white">
                  {group.image_url
                    ? <img src={group.image_url} alt="" className="w-full h-full object-cover" />
                    : <Users size={32} color={P} />}
                </div>
                <p className="mt-4 text-xs font-semibold uppercase tracking-wide" style={{ color: P }}>{t('invite.invited')}</p>
                <h1 className="text-2xl font-extrabold text-gray-900 leading-tight mt-1">{group.name}</h1>
                <div className="flex items-center gap-3 mt-2 text-sm text-gray-500">
                  <span className="inline-flex items-center gap-1"><Users size={15} /> {t('invite.members', { count: group.member_count })}</span>
                  {group.is_private && <span className="inline-flex items-center gap-1"><Lock size={14} /> {t('invite.private')}</span>}
                </div>
                {group.description && <p className="mt-4 text-gray-600 text-sm leading-relaxed">{group.description}</p>}

                <Motion.button
                  whileTap={{ scale: 0.97 }}
                  onClick={openInApp}
                  className="mt-7 w-full py-3.5 rounded-2xl text-white font-bold shadow-lg"
                  style={{ background: `linear-gradient(135deg, ${P}, ${P2})`, boxShadow: `0 6px 0 #5e1a28` }}
                >
                  {t('invite.open')}
                </Motion.button>
                <p className="mt-3 text-xs text-gray-400 text-center">{t('invite.hint')}</p>

                <div className="mt-6 pt-5 border-t border-gray-100 flex items-center justify-between">
                  <span className="text-sm text-gray-500">{t('invite.noApp')}</span>
                  <a href="/#get-app" className="inline-flex items-center gap-1.5 text-sm font-semibold" style={{ color: P }}>
                    <Smartphone size={15} /> {t('invite.getApp')}
                  </a>
                </div>
              </div>
            </>
          )}
        </Motion.div>
      </main>
      <Footer />
    </div>
  )
}
