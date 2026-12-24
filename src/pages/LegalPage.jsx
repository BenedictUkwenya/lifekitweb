import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import * as en from './legal/en'
import * as ka from './legal/ka'
import * as ru from './legal/ru'

// ── Company details (must match the Georgian business registry extract) ─────
const LEGAL_ENTITY = 'Rosclan LLC'
const CONTACT_EMAIL = 'hello@lifekithub.com'
const LAST_UPDATED = 'October 27, 2026'

const mail = <a href={`mailto:${CONTACT_EMAIL}`} className="text-[#89273B] underline">{CONTACT_EMAIL}</a>

const DELETE_ACCOUNT = {
  title: 'Delete your LifeKit account',
  updated: 'November 2, 2026',
  intro: (
    <>
      This page explains how to delete your account in the LifeKit app, published on Google Play by {LEGAL_ENTITY},
      and what happens to your data when you do.
    </>
  ),
  sections: [
    {
      h: 'Delete your account in the app',
      steps: [
        'Open LifeKit and sign in.',
        'Go to your Profile.',
        'Tap Password & Security.',
        'Tap Delete Account, then confirm.',
      ],
    },
    {
      h: 'Or ask us by email',
      p: (
        <>
          If you can’t sign in or no longer have the app, email {mail} from the address on your account (for Google
          sign-in, your Google email) with the subject “Delete my account”. We respond within 30 days.
        </>
      ),
    },
    {
      h: 'Before you delete',
      list: [
        'Deleting your account is permanent and cannot be undone.',
        <>You can’t delete your account while you have money in your wallet, an open booking or an open dispute. Withdraw your balance and settle these first. If you can’t, contact {mail}.</>,
      ],
    },
    {
      h: 'What we delete or anonymise',
      p: 'Deleting in the app takes effect immediately. Email requests are completed within 30 days.',
      list: [
        'Your login and password.',
        'Your name, email address, username, phone number, profile photo, bio, job title and country.',
        'Your posts, comments, likes and community posts, and your profile, post and service photos.',
        'Your service listings, which are taken off LifeKit. Their basic details stay only on past booking records.',
        'Your notifications, recent searches, support tickets, blocks, saved posts, group memberships and the device tokens used to send you push notifications.',
        'Communities you created. If other members remain, the community passes to one of them instead.',
      ],
    },
    {
      h: 'What we keep',
      list: [
        'Wallet, transaction, booking, event ticket, dispute and safety report records, kept for as long as tax, accounting, fraud-prevention or legal obligations require.',
        'Messages, chat photos and reviews you exchanged with other users, which stay visible to them under the name “Deleted User”.',
        'Records Stripe holds about your payments or payouts, under Stripe’s own privacy policy.',
      ],
    },
    {
      h: 'Delete some data and keep your account',
      p: (
        <>
          You can remove your own posts and edit your profile in the app. To ask us to delete other
          data without closing your account, email {mail}. See our{' '}
          <Link to="/privacy" className="text-[#89273B] underline">Privacy Policy</Link> for more.
        </>
      ),
    },
  ],
}

// Terms and Privacy come in en/ka/ru (src/pages/legal); "Delete account" is English only.
const LEGAL = { en, ka, ru }
const LANGS = [['en', 'EN'], ['ka', 'ქარ'], ['ru', 'РУ']]

/**
 * Plain strings from the legal files: [text](link) becomes a link (router Link for
 * site paths), and a blank line starts a new paragraph. JSX passes through.
 */
function Rt({ s }) {
  if (typeof s !== 'string') return s
  const paras = s.split(/\n\n+/)
  const inline = (t, pi) =>
    t.split(/(\[[^\]]+\]\([^)]+\))/g).map((part, i) => {
      const m = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
      if (!m) return part
      const cls = 'text-[#89273B] underline'
      return m[2].startsWith('/')
        ? <Link key={`${pi}-${i}`} to={m[2]} className={cls}>{m[1]}</Link>
        : <a key={`${pi}-${i}`} href={m[2]} className={cls}>{m[1]}</a>
    })
  return paras.length === 1 ? inline(paras[0], 0) : paras.map((t, pi) => <span key={pi} className="block mt-3 first:mt-0">{inline(t, pi)}</span>)
}

/** Section ids use the English heading for every language, so /terms#disputes works in all three. */
const slug = (h) => h.replace(/^\d+\.\s*/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export default function LegalPage({ type }) {
  const { i18n } = useTranslation()
  const lang = LEGAL[(i18n.resolvedLanguage || i18n.language || 'en').slice(0, 2)] ? (i18n.resolvedLanguage || i18n.language).slice(0, 2) : 'en'
  const pack = LEGAL[lang]
  const translated = type !== 'delete-account'
  const doc = translated ? pack[type] : DELETE_ACCOUNT
  const ui = translated ? pack.ui : en.ui
  const ids = translated ? en[type].sections.map((s) => slug(s.h)) : doc.sections.map((s) => slug(s.h))

  useEffect(() => {
    document.title = `${doc.title} · LifeKit`
    if (translated) document.documentElement.lang = lang
  }, [doc.title, lang, translated])
  useEffect(() => {
    if (!window.location.hash) window.scrollTo(0, 0)
  }, [type])

  const navCls = (t) => (type === t ? 'text-[#89273B] font-semibold' : 'text-gray-500 hover:text-gray-900')

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-gray-800">
      <header className="bg-white border-b border-gray-100">
        <div className="max-w-3xl mx-auto px-5 sm:px-8 py-3 sm:h-16 flex flex-wrap items-center justify-between gap-x-5 gap-y-2">
          <Link to="/" className="text-xl font-bold tracking-tight text-[#89273B]">LifeKit</Link>
          <nav className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
            <Link to="/privacy" className={navCls('privacy')}>{ui.privacy}</Link>
            <Link to="/terms" className={navCls('terms')}>{ui.terms}</Link>
            <Link to="/delete-account" className={navCls('delete-account')}>{ui.deleteAccount}</Link>
          </nav>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-5 sm:px-8 py-12 sm:py-16">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-bold uppercase tracking-widest text-gray-400">{ui.updated} {doc.updated || LAST_UPDATED}</p>
          {translated && (
            <div role="group" aria-label={ui.language} className="inline-flex rounded-full border border-gray-200 bg-white p-0.5 text-xs font-semibold">
              {LANGS.map(([code, label]) => (
                <button
                  key={code}
                  type="button"
                  lang={code}
                  aria-pressed={lang === code}
                  onClick={() => i18n.changeLanguage(code)}
                  className={`rounded-full px-3 py-1.5 transition-colors ${lang === code ? 'bg-[#89273B] text-white' : 'text-gray-500 hover:text-gray-900'}`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>
        <h1 className="mt-3 text-3xl sm:text-4xl font-bold text-gray-900">{doc.title}</h1>
        {doc.intro && <p className="mt-6 text-base leading-relaxed text-gray-600">{doc.intro}</p>}

        {translated && (
          <nav aria-label={ui.contents} className="mt-8 rounded-2xl border border-gray-100 bg-white p-5">
            <p className="text-xs font-bold uppercase tracking-widest text-gray-400">{ui.contents}</p>
            <ol className="mt-3 grid gap-x-6 gap-y-1.5 sm:grid-cols-2 text-sm">
              {doc.sections.map((s, i) => (
                <li key={s.h}><a href={`#${ids[i]}`} className="text-gray-600 hover:text-[#89273B]">{s.h}</a></li>
              ))}
            </ol>
          </nav>
        )}

        {doc.sections.map((s, si) => (
          <section key={s.h} id={ids[si]} className="mt-10 scroll-mt-6">
            <h2 className="text-lg font-bold text-gray-900">{s.h}</h2>
            {s.p && <p className="mt-3 leading-relaxed text-gray-600"><Rt s={s.p} /></p>}
            {s.groups && s.groups.map((g) => (
              <div key={g.h} className="mt-5">
                <h3 className="font-semibold text-gray-800">{g.h}</h3>
                {g.p && <p className="mt-2 leading-relaxed text-gray-600"><Rt s={g.p} /></p>}
                {g.list && (
                  <ul className="mt-2 space-y-2 list-disc pl-5 text-gray-600 leading-relaxed marker:text-[#89273B]">
                    {g.list.map((item, i) => <li key={i}><Rt s={item} /></li>)}
                  </ul>
                )}
              </div>
            ))}
            {s.table && (
              <div className="mt-4 overflow-x-auto rounded-2xl border border-gray-100 bg-white">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#89273B]/5 text-gray-900">
                    <tr>{s.table.head.map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-gray-600">
                    {s.table.rows.map((r) => (
                      <tr key={r[0]}>{r.map((c, i) => <td key={i} className="px-4 py-3 align-top leading-relaxed"><Rt s={c} /></td>)}</tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {s.plain && (
              <ul className="mt-3 space-y-1 text-gray-600 leading-relaxed">
                {s.plain.map((item, i) => <li key={i}><Rt s={item} /></li>)}
              </ul>
            )}
            {s.steps && (
              <ol className="mt-3 space-y-2 list-decimal pl-5 text-gray-600 leading-relaxed marker:text-[#89273B]">
                {s.steps.map((item, i) => <li key={i}><Rt s={item} /></li>)}
              </ol>
            )}
            {s.list && (
              <ul className="mt-3 space-y-2 list-disc pl-5 text-gray-600 leading-relaxed marker:text-[#89273B]">
                {s.list.map((item, i) => <li key={i}><Rt s={item} /></li>)}
              </ul>
            )}
            {s.after && <div className="mt-3 leading-relaxed text-gray-600"><Rt s={s.after} /></div>}
          </section>
        ))}
      </main>

      <footer className="border-t border-gray-100 py-8 text-center text-sm text-gray-400">
        © {new Date().getFullYear()} {LEGAL_ENTITY} · LifeKit · <a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-gray-700">{CONTACT_EMAIL}</a>
      </footer>
    </div>
  )
}
