// Runs after `vite build`. The site is a React SPA, so the HTML Vite emits is
// an empty <div id="root">. Search engines cope, but AI crawlers (GPTBot,
// ClaudeBot, PerplexityBot…) don't run JavaScript and see a blank page.
//
// This writes, for each public route, an index.html with its own title,
// description, canonical URL and JSON-LD, plus the page's real text inside
// #root. React's createRoot replaces that text on load, so visitors still get
// the animated site; crawlers get the same words as readable HTML.
// It also writes sitemap.xml (from the same page list) and llms.txt, a
// plain-text guide to LifeKit for AI assistants.
//
// Website copy comes from src/locales/site.en.json and plans from
// src/locales/plans.en.json, so this stays in step with what visitors see.
// Every route here also needs a rewrite in vercel.json.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const SITE = 'https://www.lifekithub.com'
const EMAIL = 'hello@lifekithub.com'
const TODAY = new Date().toISOString().slice(0, 10)
const readJson = (p) => JSON.parse(readFileSync(join(root, p), 'utf8').replace(/^\uFEFF/, ''))
const s = readJson('src/locales/site.en.json')
const pl = readJson('src/locales/plans.en.json')
const shell = readFileSync(join(dist, 'index.html'), 'utf8')

// The six categories, in site order (src/site/data.js).
const CATS = ['accommodation', 'documentation', 'interpreters', 'transportation', 'legal', 'communities']

// ── Text helpers: the copy uses *accent*, **bold** and [link](/path) ────────
const esc = (v) => String(v ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
const plain = (v) => String(v ?? '').replace(/\*\*(.+?)\*\*/g, '$1').replace(/\*(.+?)\*/g, '$1').replace(/\[(.+?)\]\((.+?)\)/g, '$1')
const rich = (v) => esc(v)
  .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
  .replace(/\*(.+?)\*/g, '<em>$1</em>')
  .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2">$1</a>')
const ld = (obj) => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`
const p = (v) => `<p>${rich(v)}</p>`
const h1 = (v) => `<h1>${esc(plain(v))}</h1>`
const h2 = (v) => `<h2>${esc(plain(v))}</h2>`
const list = (items) => `<ul>${items.map((x) => `<li>${rich(x)}</li>`).join('')}</ul>`
const pairs = (items, tag = 'h3') => items.map(([t, d]) => `<${tag}>${esc(plain(t))}</${tag}>${p(d)}`).join('')
const link = (href, text) => `<a href="${href}">${esc(plain(text))}</a>`
const sec = (title, inner) => `<section>${h2(title)}${inner}</section>`

// ── Shared structured data ───────────────────────────────────────────────────
const organization = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'LifeKit',
  legalName: 'Rosclan LLC',
  url: SITE,
  logo: `${SITE}/icon-512.png`,
  email: EMAIL,
  address: { '@type': 'PostalAddress', addressLocality: 'Tbilisi', addressCountry: 'GE' },
  areaServed: { '@type': 'Country', name: 'Georgia' },
  description: s.footer.tagline,
}
const website = { '@context': 'https://schema.org', '@type': 'WebSite', name: 'LifeKit', url: SITE, inLanguage: ['en', 'ka', 'ru'] }
const app = {
  '@context': 'https://schema.org',
  '@type': 'MobileApplication',
  name: 'LifeKit',
  operatingSystem: 'iOS, Android',
  applicationCategory: 'LifestyleApplication',
  description: s.meta['/'][1],
  url: SITE,
  inLanguage: ['en', 'ka', 'ru'],
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'GEL' },
  publisher: { '@type': 'Organization', name: 'LifeKit', url: SITE },
}
const faqLd = (items) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: plain(q), acceptedAnswer: { '@type': 'Answer', text: plain(a) } })),
})
const crumbsLd = (trail) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [['/', s.common.home], ...trail].map(([path, name], i) => ({ '@type': 'ListItem', position: i + 1, name: plain(name).replace(/\.$/, ''), item: SITE + path })),
})
const faqItems = (idx) => idx.map((i) => s.faq.items[i])

// ── Shared page parts ────────────────────────────────────────────────────────
const nav = `<nav>${link('/', 'LifeKit')} · ${link('/explore', s.nav.explore)} · ${link('/how-it-works', s.nav.how)} · ${link('/guides', s.nav.guides)} · ${link('/providers', s.nav.providers)} · ${link('/early-access', s.nav.cta)}</nav>`
const f = s.footer
const footer = `<footer><p>${esc(f.tagline)}</p>
<p>${[['/about', f.about], ['/contact', f.contact], ['/providers', f.providers], ['/guides', f.guides], ['/faq', f.faq], ['/prices', f.prices], ['/trust', f.trust], ['/plans', f.plans], ['/privacy', f.privacy], ['/terms', f.terms]].map(([h, t]) => link(h, t)).join(' · ')}</p>
<p>${esc(f.cityQ)} ${link('/request?type=city', f.cityCta)}</p>
<p>${esc(f.company)}. Contact: <a href="mailto:${EMAIL}">${EMAIL}</a></p></footer>`
const page = (body) => `${nav}<main>${body}</main>${footer}`
const head = (title, lead, extra = '') => `<header>${h1(title)}${lead ? p(lead) : ''}${extra}</header>`
const catLinks = (slugs) => `<ul>${slugs.map((c) => `<li>${link(`/explore/${c}`, s.cats[c].name)}: ${esc(s.cats[c].card)}</li>`).join('')}</ul>`

// ── Website pages ────────────────────────────────────────────────────────────
const H = s.home
const home = page(`${head(`${H.hero.title} ${H.hero.words[0]}.`, H.hero.lead, `<p>${esc(H.hero.launch)}. ${link('/early-access', s.common.earlyAccess)} · ${link('/providers', s.common.founding)}</p>`)}
${sec(H.services.title, s.features.map((x) => `<h3>${esc(x.n)}</h3><p>${esc(x.tg)} ${esc(x.d)}</p>`).join(''))}
${sec(H.needs.title, p(H.needs.lead) + catLinks(CATS) + p(s.category.request))}
${sec(H.how.title, p(H.how.lead) + pairs(H.how.steps) + `<p>${link('/how-it-works', H.how.more)}</p>`)}
${sec(H.gracy.title, p(H.gracy.lead) + `<p>${link('/gracy', H.gracy.more)}</p>`)}
${sec(H.swap.title, p(H.swap.lead) + pairs(H.swap.feats) + `<p>${link('/skill-swap', H.swap.more)}</p>`)}
${sec(H.georgia.title, p(H.georgia.lead) + H.georgia.stops.map(([, name, say]) => `<h3>${esc(name)}</h3>${p(say)}`).join('') + `<p>${link('/georgia', H.georgia.more)}</p>`)}
${sec(H.trust.title, pairs(H.trust.items) + p(H.trust.note) + p(H.trust.fine) + `<p>${link('/trust', H.trust.more)}</p>`)}
${sec(H.helpers.title, p(H.helpers.lead) + list(H.helpers.points) + `<p>${link('/providers', H.helpers.more)}</p>`)}
${sec(H.final.title, p(H.final.lead) + p(H.final.links))}`)

const C = s.category
const categoryPage = (slug) => {
  const c = s.cats[slug]
  // transportation and legal open after launch (soon: true in src/site/data.js)
  const status = c.tag ? C.status.community : ['transportation', 'legal'].includes(slug) ? C.status.soon : C.status.live
  return {
    path: `/explore/${slug}`,
    title: c.meta[0],
    description: c.meta[1],
    trail: [['/explore', s.nav.explore], [`/explore/${slug}`, c.name]],
    body: page(`${head(c.title, c.lead, `<p>${esc(status)}. ${link(`/early-access?interest=${slug}`, c.go)}</p>`)}
${sec(C.find, list(c.find))}
${sec(C.howTitle, pairs(slug === 'communities' ? C.commSteps : C.steps))}
${sec(C.askTitle, p(C.askLead) + `<blockquote>${esc(c.tip)}</blockquote>`)}
${sec(C.goodToKnow, p(c.note))}
${sec(C.other, catLinks(CATS.filter((x) => x !== slug)) + p(C.request))}`),
  }
}

// Prices page: the fee % is a live setting; the prerendered copy shows the default 5%.
const pr = s.prices
const fill = (v) => String(v).replace(/\{\{fee\}\}/g, '5')
const hp = s.howPage
const gp = s.gracyPage
const sp = s.swapPage
const geo = s.georgiaPage
const tp = s.trustPage
const pp = s.providersPage
const ap = s.apply
const gd = s.guides
const cl = s.checklist
const ab = s.about
const ct = s.contact
const rq = s.request

const website_pages = [
  { path: '/', body: home, jsonld: [organization, website, app] },
  {
    path: '/explore',
    trail: [['/explore', s.nav.explore]],
    body: page(`${head(s.explore.title, s.explore.lead)}${catLinks(CATS)}${p(C.request)}${sec(s.explore.also, pairs(s.explore.alsoItems))}`),
  },
  ...CATS.map(categoryPage),
  {
    path: '/how-it-works',
    trail: [['/how-it-works', s.nav.how]],
    faq: faqItems([0, 3, 5, 7]),
    body: page(`${head(hp.title, hp.lead)}${sec(hp.forYou, pairs(hp.you))}${sec(hp.forPros, pairs(hp.pros))}${sec(hp.payTitle, p(hp.pay))}${sec(hp.faqTitle, pairs(faqItems([0, 3, 5, 7])))}`),
  },
  {
    path: '/gracy',
    trail: [['/gracy', 'Gracy']],
    body: page(`${head(gp.title, gp.lead, p(gp.badge))}${sec(gp.canTitle, pairs(gp.can))}${sec(gp.cantTitle, list(gp.cant))}${p(gp.human)}`),
  },
  {
    path: '/skill-swap',
    trail: [['/skill-swap', s.explore.alsoItems[0][0]]],
    body: page(`${head(sp.title, sp.lead)}${sec(sp.howTitle, pairs(sp.steps))}${sec(sp.ideasTitle, `<ul>${sp.ideas.map(([a, b]) => `<li>${esc(a)} ⇄ ${esc(b)}</li>`).join('')}</ul>`)}${sec(sp.rulesTitle, list(sp.rules) + p(sp.noPay))}`),
  },
  {
    path: '/georgia',
    trail: [['/georgia', geo.title]],
    body: page(`${head(geo.title, geo.lead)}${sec(geo.citiesTitle, geo.cities.map(([n, t, st]) => `<h3>${esc(n)}</h3><p>${esc(t)} (${esc(st)})</p>`).join(''))}${sec(geo.cityTitle, p(geo.cityLead) + `<p>${link('/request?type=city', geo.cityCta)}</p>`)}`),
  },
  {
    path: '/trust',
    trail: [['/trust', f.trust]],
    body: page(`${head(tp.title, tp.lead)}${sec(tp.badgesTitle, p(tp.badgesLead) + pairs(tp.badges))}${sec(tp.meansTitle, list(tp.means))}${sec(tp.commTitle, p(tp.comm))}${sec(tp.reportTitle, p(tp.report) + `<p>${link('/contact?topic=concern', tp.reportCta)}</p>`)}${sec(tp.payTitle, list(tp.pay))}${sec(tp.dataTitle, p(tp.data))}${p(tp.swap)}`),
  },
  {
    path: '/providers',
    trail: [['/providers', s.nav.providers]],
    faq: faqItems([6, 4, 5, 7]),
    body: page(`${head(pp.title, pp.lead, `<p>${link('/providers/apply', s.common.founding)}</p>${p(pp.login)}`)}${sec(pp.whyTitle, pairs(pp.why))}${sec(pp.stepsTitle, pairs(pp.steps))}${sec(pp.whoTitle, list(pp.who))}${sec(pp.feesTitle, list(pp.fees))}${sec(pp.faqTitle, pairs(faqItems([6, 4, 5, 7])))}`),
  },
  {
    path: '/providers/apply',
    trail: [['/providers', s.nav.providers], ['/providers/apply', s.common.founding]],
    body: page(`${head(ap.title, ap.lead)}${pairs(ap.side)}${p(ap.idNote)}${p(pp.login)}`),
  },
  {
    path: '/guides',
    trail: [['/guides', s.nav.guides]],
    body: page(`${head(gd.title, gd.lead)}${sec(gd.featured, `<h3>${link('/guides/georgia-arrival-checklist', gd.checklist[0])}</h3>${p(gd.checklist[1])}`)}${sec(s.common.comingSoon, list(gd.list))}${p(gd.review)}${p(gd.suggest)}`),
  },
  {
    path: '/guides/georgia-arrival-checklist',
    trail: [['/guides', s.nav.guides], ['/guides/georgia-arrival-checklist', cl.title]],
    article: { headline: plain(cl.title), dateModified: '2026-12-16' },
    body: page(`${head(cl.title, cl.lead, `<p>${esc(cl.by)} · ${esc(cl.updated)}</p>`)}${cl.sections.map((x) => sec(x.t, pairs(x.items))).join('')}${p(cl.vary)}`),
  },
  {
    path: '/faq',
    trail: [['/faq', f.faq]],
    faq: s.faq.items,
    body: page(`${head(s.faq.title, s.faq.lead)}${pairs(s.faq.items)}${sec(s.faq.more, p(s.faq.moreLead) + `<p>${link('/contact', s.common.contactUs)}</p>`)}`),
  },
  {
    path: '/prices',
    trail: [['/prices', f.prices]],
    body: page(`${head(plain(pr.title), fill(pr.lead))}${sec(pr.howTitle, pr.how.map(([t, d]) => `<h3>${esc(fill(t))}</h3>${p(fill(d))}`).join(''))}${sec(pr.exTitle, list([`${pr.exService}: 100 ₾`, `${fill(pr.exFee)}: 5 ₾`, `${pr.exTotal}: 105 ₾`]) + p(pr.exNote))}${sec(pr.cancelTitle, pairs(pr.cancel) + p(plain(pr.cancelMore)) + `<p>${link('/terms', f.terms)}</p>`)}${sec(pr.listTitle, p(pr.listLead) + `<p>${link('/services', pr.fullList)}</p>`)}`),
  },
  {
    path: '/about',
    trail: [['/about', f.about]],
    body: page(`${head(ab.title, ab.lead)}${sec(ab.storyTitle, ab.story.map(p).join(''))}${sec(ab.valuesTitle, pairs(ab.values))}${sec(ab.companyTitle, p(ab.company) + `<p><a href="mailto:${EMAIL}">${EMAIL}</a></p>`)}${sec(ab.partnerTitle, p(ab.partner) + `<p>${link('/contact?topic=partnership', ab.partnerCta)}</p>`)}`),
  },
  {
    path: '/contact',
    trail: [['/contact', f.contact]],
    body: page(`${head(ct.title, ct.lead)}<p>${esc(ct.emailUs)} <a href="mailto:${EMAIL}">${EMAIL}</a></p>${p(ct.app)}${p(ct.urgent)}`),
  },
  {
    path: '/early-access',
    trail: [['/early-access', s.common.earlyAccess]],
    body: page(`${head(s.early.title, s.early.lead)}${pairs(s.early.perks)}${p(s.early.provider)}`),
  },
  {
    path: '/request',
    trail: [['/request', rq.serviceTab]],
    body: page(`${head(rq.serviceTitle, rq.serviceLead)}${sec(rq.cityTitle, p(rq.cityLead) + `<p>${link('/request?type=city', rq.cityTab)}</p>`)}`),
  },
].map((x) => ({ title: s.meta[x.path]?.[0], description: s.meta[x.path]?.[1], ...x }))

// ── Plans and legal pages (their own React pages, outside the website layout) ──
const PLAN_LIST = {
  newcomer: [['lifekitFree', 0, null, ['join_groups', 'create_groups', 'book_helpers', 'skill_swap', 'explore_places']], ['lifekitPlus', 12, null, ['gracy_unlimited', 'settling_plan', 'unlimited_groups', 'early_events']]],
  helper: [['helperFree', 0, 1, ['community', 'helper_profile', 'reviews']], ['helperPlus', 15, 3, ['booking_insights', 'gracy_listings']], ['helperPro', 39, 'Unlimited', ['featured_spot', 'early_tools', 'lifekit_plus_included']]],
}
const planHtml = (side) => PLAN_LIST[side].map(([k, price, listings, feats]) => `<h3>${esc(pl.names[k])}: ${price ? `${price} GEL / month (${price * 10} GEL / year)` : 'Free'}</h3><p>${esc(pl.tags[k])}</p>${listings ? `<p>Listings: ${listings}</p>` : ''}<ul>${feats.map((x) => `<li>${esc(pl.features[x].replace('{{count}}', '2'))}</li>`).join('')}</ul>`).join('')
const plansBody = page(`<header><h1>${esc(pl.title)}</h1><p>${esc(pl.subtitle)}</p><p>${esc(pl.comingSoon)}</p></header>
<section id="newcomers"><h2>${esc(pl.newcomerTitle)}</h2><p>${esc(pl.newcomerSub)}</p>${planHtml('newcomer')}</section>
<section id="helpers"><h2>${esc(pl.helperTitle)}</h2><p>${esc(pl.helperSub)}</p>${planHtml('helper')}</section>
<section><h2>${esc(pl.alwaysFreeTitle)}</h2><ul>${Object.values(pl.alwaysFree).map((v) => `<li>${esc(v)}</li>`).join('')}</ul><p>${esc(pl.oneAccount)}</p><p>${esc(pl.feeNote.replace('{{percent}}', '5'))} ${esc(pl.bankNote.replace('{{percent}}', '3'))}</p><p>${esc(pl.commissionNote.replace('{{percent}}', '3').replace('{{days}}', '90'))}</p></section>`)
const legal = (title, text) => page(`<h1>${esc(title)}</h1><p>${esc(text)}</p>`)

const pages = [
  ...website_pages,
  {
    path: '/plans',
    title: 'LifeKit Plans & Pricing — Free to start, in Georgian lari',
    description: 'LifeKit plans for newcomers and Helpers: LifeKit Free and Plus (12 GEL/month), Helper Free, Plus (15 GEL) and Pro (39 GEL). Yearly billing gets 2 months free.',
    trail: [['/plans', f.plans]],
    body: plansBody,
  },
  { path: '/privacy', title: 'Privacy Policy · LifeKit', description: 'How LifeKit (Rosclan LLC) collects, uses and protects your personal data.', body: legal('Privacy Policy', 'How LifeKit collects, uses and protects your personal data.'), sitemap: 0.3 },
  { path: '/terms', title: 'Terms of Service · LifeKit', description: 'The terms that apply when you use LifeKit to find, book or offer services.', body: legal('Terms of Service', 'The terms that apply when you use LifeKit to find, book or offer services.'), sitemap: 0.3 },
  { path: '/delete-account', title: 'Delete your LifeKit account', description: 'How to delete your LifeKit account and what happens to your data.', body: legal('Delete your LifeKit account', 'How to delete your LifeKit account and what happens to your data.'), sitemap: 0.2 },
]

// ── Write the pages ──────────────────────────────────────────────────────────
// Shown only for the moment before the app's JavaScript loads (and to crawlers).
const PRERENDER_CSS = '<style>.prerender{max-width:760px;margin:0 auto;padding:32px 16px;font:16px/1.6 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#1f1418;background:#fbf7f4}.prerender h1{font-size:2rem;line-height:1.2}.prerender h2{color:#89273B;margin-top:2em}.prerender a{color:#89273B}.prerender nav{font-weight:600}html[data-theme=dark] .prerender{color:#f7ece6;background:#12050b}html[data-theme=dark] .prerender :is(h2,a){color:#f2c27a}</style>'

const setMeta = (html, { path, title, description }) => {
  const url = `${SITE}${path}`
  return html
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, `$1${esc(description)}`)
    .replace(/(<meta property="og:title" content=")[^"]*/, `$1${esc(title)}`)
    .replace(/(<meta property="og:description" content=")[^"]*/, `$1${esc(description)}`)
    .replace(/(<meta property="og:url" content=")[^"]*/, `$1${url}`)
    .replace(/(<meta name="twitter:title" content=")[^"]*/, `$1${esc(title)}`)
    .replace(/(<meta name="twitter:description" content=")[^"]*/, `$1${esc(description)}`)
    .replace(/(<link rel="canonical" href=")[^"]*/, `$1${url}`)
}

for (const pg of pages) {
  if (!pg.title || !pg.description) throw new Error(`prerender: no title/description for ${pg.path}`)
  const jsonld = pg.jsonld || [organization]
  if (pg.trail) jsonld.push(crumbsLd(pg.trail))
  if (pg.faq) jsonld.push(faqLd(pg.faq))
  if (pg.article) {
    jsonld.push({
      '@context': 'https://schema.org', '@type': 'Article', ...pg.article,
      description: pg.description, mainEntityOfPage: SITE + pg.path,
      author: { '@type': 'Organization', name: 'LifeKit', url: SITE },
      publisher: { '@type': 'Organization', name: 'LifeKit', url: SITE, logo: { '@type': 'ImageObject', url: `${SITE}/icon-512.png` } },
    })
  }
  let html = setMeta(shell, pg)
  html = html.replace('</head>', `${jsonld.map(ld).join('\n')}\n${PRERENDER_CSS}\n</head>`)
  html = html.replace('<div id="root"></div>', `<div id="root"><div class="prerender">${pg.body}</div></div>`)
  const out = pg.path === '/' ? join(dist, 'index.html') : join(dist, pg.path.slice(1), 'index.html')
  mkdirSync(dirname(out), { recursive: true })
  writeFileSync(out, html)
}

// ── sitemap.xml (same list; /services is the backend's live directory) ────────
const priority = (pg) => pg.sitemap ?? (pg.path === '/' ? 1 : pg.path.split('/').length > 2 ? 0.7 : 0.8)
const urls = [...pages.map((pg) => [pg.path, priority(pg)]), ['/services', 0.6]]
writeFileSync(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(([path, pr]) => `  <url><loc>${SITE}${path}</loc><lastmod>${TODAY}</lastmod><priority>${pr.toFixed(1)}</priority></url>`).join('\n')}
</urlset>
`)

// ── llms.txt ─────────────────────────────────────────────────────────────────
const md = (v) => plain(v)
const llms = `# LifeKit

> ${md(f.tagline)} LifeKit is a website and an app for iPhone and Android, built for people living in Georgia (the country, in the South Caucasus): newcomers, international students and locals. It is available in English, Georgian and Russian, and launches first in Tbilisi.

${md(s.meta['/'][1])}

## What you can do
${s.features.map((x) => `- ${x.n}: ${x.tg} ${x.d}`).join('\n')}

## Categories
${CATS.map((c) => `- [${s.cats[c].name}](${SITE}/explore/${c}): ${s.cats[c].card}`).join('\n')}

## How it works
${hp.you.map(([t, d], i) => `${i + 1}. ${md(t)}: ${md(d)}`).join('\n')}

## Pages
${website_pages.filter((x) => x.path !== '/').map((x) => `- [${md(x.title)}](${SITE}${x.path}): ${md(x.description)}`).join('\n')}

## Services currently on LifeKit
- [Service directory](${SITE}/services): every active service, grouped by category, with prices. Updated continuously.
- [Machine-readable directory](${SITE}/services.json): the same list as JSON.

## For service providers
${pp.fees.map((x) => `- ${md(x)}`).join('\n')}
- [Become a Founding Provider](${SITE}/providers/apply)

## Trust & safety
${tp.badges.map(([t, d]) => `- ${md(t)}: ${md(d)}`).join('\n')}
${tp.means.map((x) => `- ${md(x)}`).join('\n')}

## FAQ
${s.faq.items.map(([q, a]) => `- ${md(q)} ${md(a)}`).join('\n')}

## Company
- ${md(f.company)}
- Contact: ${EMAIL}
- [Privacy Policy](${SITE}/privacy) · [Terms of Service](${SITE}/terms)
`
writeFileSync(join(dist, 'llms.txt'), llms)

console.log(`prerendered ${pages.length} pages + sitemap.xml (${urls.length} urls) + llms.txt`)
