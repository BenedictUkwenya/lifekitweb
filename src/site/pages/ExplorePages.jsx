import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Rich, fmt, useCopy, useMeta } from '../lib/copy'
import { track } from '../lib/api'
import { A } from '../lib/env'
import { CATS, SEARCH_KEYS, catBySlug, catPhoto } from '../data'
import { CategoryCards, SearchBar, WhoChips } from '../components/Explore'
import { CtaBand, Ic, Page, PageHead, SecHead, Steps } from '../components/ui'
import NotFoundPage from './NotFoundPage'

const ALSO = [['/skill-swap', 'sync_alt'], ['/gracy', 'support_agent'], ['/guides', 'menu_book']]

/** /explore: search + the six categories. Until listings exist, a search routes to the right category or to a request. */
export function ExplorePage() {
  const all = useCopy()
  const c = all.explore
  useMeta(all.meta['/explore'], '/explore')
  const [params] = useSearchParams()
  const nav = useNavigate()
  const [who, setWho] = useState(null)
  const cities = all.home.needs.cities
  const q = (params.get('q') || '').trim().slice(0, 120)
  const city = cities.includes(params.get('city')) ? params.get('city') : cities[0]
  const hit = q ? SEARCH_KEYS.find(([, re]) => re.test(q))?.[0] : null

  useEffect(() => {
    if (!q) return
    track('search_performed', { city, category: hit || undefined })
    if (!hit) track('no_results', { city })
  }, [q, city, hit])

  const onSearch = (v, cty) => nav(`/explore?${new URLSearchParams({ q: v, city: cty })}`)
  const name = hit && all.cats[hit].name

  return (
    <Page>
      <PageHead crumbs={[[null, all.nav.explore]]} title={c.title} lead={c.lead}>
        <SearchBar key={q + city} q={q} city={city} onSearch={onSearch} />
        {q && (
          <div className="sres" role="status">
            <h2>{fmt(c.resultsFor, { q, city })}</h2>
            <p><Rich s={hit ? fmt(c.match, { cat: name }) : c.nomatch} /></p>
            <div className="row">
              {hit ? (
                <>
                  <Link className="btn main" to={`/explore/${hit}`}>{fmt(c.open, { cat: name })}</Link>
                  <Link className="btn ghost" to={`/early-access?interest=${hit}`}>{c.getAccess}</Link>
                </>
              ) : (
                <Link className="btn main" to={`/request?${new URLSearchParams({ type: 'service', q, city })}`}>{c.requestIt}</Link>
              )}
              <Link className="lnk" to="/explore">{c.clear}</Link>
            </div>
          </div>
        )}
      </PageHead>
      <section className="sec tight">
        <div className="wrap">
          <WhoChips who={who} onPick={setWho} />
          <CategoryCards who={who} />
          <p className="gnote rv"><Rich s={all.category.request} /></p>
        </div>
      </section>
      <section className="sec tight alt">
        <div className="wrap">
          <SecHead title={c.also} />
          <div className="tgrid">
            {c.alsoItems.map(([t, d], i) => (
              <Link className="tc" key={t} to={ALSO[i][0]}><Ic n={ALSO[i][1]} /><h3>{t}</h3><p>{d}</p></Link>
            ))}
          </div>
        </div>
      </section>
    </Page>
  )
}

const STATUS_ICON = { live: 'event_available', soon: 'schedule', community: 'favorite' }
const STEP_ICONS = ['edit_note', 'person_search', 'handshake']
const COMM_ICONS = ['travel_explore', 'group_add', 'celebration']

/** /explore/:slug: one category. Unknown slugs get the 404 page. */
export function CategoryPage() {
  const { slug } = useParams()
  const all = useCopy()
  const k = all.category
  const cat = catBySlug(slug)
  const t = cat ? all.cats[slug] : null
  useMeta(t ? t.meta : all.meta['404'], `/explore/${slug}`)
  if (!cat) return <NotFoundPage />

  const kind = cat.soon ? 'soon' : cat.community ? 'community' : 'live'
  const vars = cat.c1 ? { '--c1': cat.c1, '--c2': cat.c2 } : undefined
  const at = CATS.indexOf(cat)
  const others = [1, 2, 3].map((i) => CATS[(at + i) % CATS.length].slug)
  const early = `/early-access?interest=${slug}`

  return (
    <Page className="catpage">
      <PageHead
        crumbs={[['/explore', all.nav.explore], [null, t.name]]}
        top={<span className={`status ${kind}`}><Ic n={STATUS_ICON[kind]} />{k.status[kind]}</span>}
        title={t.title}
        lead={t.lead}
        aside={
          <div className="catart" style={vars}>
            <img src={catPhoto(slug)} alt="" width="820" height="500" decoding="async" />
            <Ic n={cat.icon} />
            <b className="nk" lang="ka">{cat.ka}</b>
          </div>
        }
      >
        <Link className="btn main" to={early} onClick={() => track('hero_cta', { from: 'category', category: slug })}>{t.go}</Link>
        {!cat.community && (
          <Link className="btn ghost" to={`/providers/apply?category=${slug}`} onClick={() => track('provider_cta', { from: 'category', category: slug })}>{k.offer}</Link>
        )}
      </PageHead>

      <section className="sec tight" style={vars}>
        <div className="wrap">
          <SecHead title={k.find} />
          <div className="findgrid">
            {t.find.map((x, i) => <div className="finditem rv" key={x}><Ic n={cat.find[i]} />{x}</div>)}
          </div>
        </div>
      </section>

      <section className="sec tight alt">
        <div className="wrap">
          <SecHead title={k.howTitle} />
          <Steps items={cat.community ? k.commSteps : k.steps} icons={cat.community ? COMM_ICONS : STEP_ICONS} />
        </div>
      </section>

      <section className="sec tight">
        <div className="wrap split2">
          <div className="box rv">
            <h2 className="h2 sm"><Rich s={k.askTitle} /></h2>
            <p className="boxlead">{k.askLead}</p>
            <div className="ask"><img src={`${A}gracy-face.webp`} alt="" width="64" height="64" /><q>{t.tip}</q></div>
            <Link className="morelink" to="/gracy">{k.tryGracy}<Ic n="arrow_forward" /></Link>
          </div>
          <div className="box tint rv">
            <Ic n="lightbulb" />
            <h3>{k.goodToKnow}</h3>
            <p><Rich s={t.note} /></p>
          </div>
        </div>
      </section>

      <section className="sec tight alt relcats">
        <div className="wrap">
          <SecHead title={k.other} />
          <CategoryCards only={others} />
          <p className="gnote rv"><Rich s={k.request} /></p>
        </div>
      </section>

      <CtaBand title={k.ctaTitle} lead={fmt(k.ctaLead, { name: t.name })} gracy="point">
        <Link className="btn main" to={early}>{cat.community ? k.joinCommunity : all.common.earlyAccess}</Link>
        <Link className="btn ghost" to="/explore">{all.nav.explore}</Link>
      </CtaBand>
    </Page>
  )
}
