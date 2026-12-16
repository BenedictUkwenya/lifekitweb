import { Link } from 'react-router-dom'
import { Rich, plain, useCopy, useMeta } from '../lib/copy'
import { track } from '../lib/api'
import { scrollToTarget } from '../lib/lenis'
import { CONTACT_EMAIL, SWAP_IDEAS } from '../data'
import GracyDemo from '../components/GracyDemo'
import { Checks, CtaBand, FaqList, Ic, IconCards, Page, PageHead, SecHead, Stage, Steps } from '../components/ui'
import GeorgiaFlight from '../sections/GeorgiaFlight'
import { HowSection, SwapSection } from '../sections/Sections'

const Arrow = ({ to, children, className = 'morelink rv' }) => (
  <Link className={className} to={to}>{children}<Ic n="arrow_forward" /></Link>
)

/** Closing band shared by the info pages: the waitlist. */
function JoinBand({ interest }) {
  const all = useCopy()
  return (
    <CtaBand title={all.home.final.title} lead={all.home.final.lead}>
      <Link className="btn main" to={interest ? `/early-access?interest=${interest}` : '/early-access'}>{all.common.earlyAccess}</Link>
      <Link className="btn ghost" to="/explore">{all.nav.explore}</Link>
    </CtaBand>
  )
}

export function HowItWorksPage() {
  const all = useCopy()
  const c = all.howPage
  useMeta(all.meta['/how-it-works'], '/how-it-works')
  return (
    <Page>
      <PageHead crumbs={[[null, all.nav.how]]} title={c.title} lead={c.lead}>
        <Link className="btn main" to="/explore">{all.nav.explore}</Link>
        <Link className="btn ghost" to="/early-access">{all.common.earlyAccess}</Link>
      </PageHead>
      <HowSection more={false} />
      <section className="sec tight alt">
        <div className="wrap">
          <SecHead title={c.forYou} />
          <Steps items={c.you} icons={['travel_explore', 'compare_arrows', 'send', 'task_alt']} />
        </div>
      </section>
      <section className="sec tight">
        <div className="wrap">
          <SecHead title={c.forPros} />
          <Steps items={c.pros} icons={['how_to_reg', 'verified_user', 'storefront', 'notifications_active']} />
          <Arrow to="/providers">{c.prosCta}</Arrow>
        </div>
      </section>
      <section className="sec tight alt">
        <div className="wrap split2 mid">
          <SecHead title={c.payTitle} />
          <div className="box tint rv">
            <Ic n="payments" />
            <p><Rich s={c.pay} /></p>
            <Arrow to="/trust" className="morelink">{c.payMore}</Arrow>
          </div>
        </div>
      </section>
      <section className="sec tight">
        <div className="wrap narrow">
          <SecHead title={c.faqTitle} />
          <FaqList items={[0, 3, 5, 7].map((i) => all.faq.items[i])} />
          <Arrow to="/faq">{all.common.readFaq}</Arrow>
        </div>
      </section>
      <JoinBand />
    </Page>
  )
}

export function GracyPage() {
  const all = useCopy()
  const c = all.gracyPage
  useMeta(all.meta['/gracy'], '/gracy')
  return (
    <Page>
      <PageHead
        crumbs={[[null, 'Gracy']]}
        eyebrow={<><Ic n="auto_awesome" />{c.badge}</>}
        title={c.title}
        lead={c.lead}
        aside={<Stage auto="wave" />}
      >
        <button className="btn main" type="button" onClick={() => scrollToTarget('#try')}>{plain(c.tryTitle).replace(/\.$/, '')}</button>
        <Link className="btn ghost" to="/early-access">{all.common.earlyAccess}</Link>
      </PageHead>
      <section className="sec tight">
        <div className="wrap">
          <SecHead title={c.canTitle} />
          <IconCards items={c.can} icons={['travel_explore', 'groups', 'menu_book', 'translate']} />
        </div>
      </section>
      <section className="sec tight alt" id="try">
        <div className="wrap split2 mid">
          <div>
            <SecHead title={c.tryTitle} lead={c.tryLead} />
            <p className="gnote rv"><Rich s={c.human} /></p>
          </div>
          <div className="rv"><GracyDemo /></div>
        </div>
      </section>
      <section className="sec tight">
        <div className="wrap split2">
          <SecHead title={c.cantTitle} />
          <Checks items={c.cant} icon="do_not_disturb_on" no />
        </div>
      </section>
      <JoinBand />
    </Page>
  )
}

export function SkillSwapPage() {
  const all = useCopy()
  const c = all.swapPage
  useMeta(all.meta['/skill-swap'], '/skill-swap')
  return (
    <Page>
      <PageHead crumbs={[[null, all.explore.alsoItems[0][0]]]} title={c.title} lead={c.lead}>
        <Link className="btn main" to="/early-access?interest=skills">{all.common.earlyAccess}</Link>
        <Link className="btn ghost" to="/trust">{all.footer.trust}</Link>
      </PageHead>
      <SwapSection more={false} head={false} />
      <section className="sec tight alt">
        <div className="wrap">
          <SecHead title={c.howTitle} />
          <Steps items={c.steps} icons={['edit_note', 'person_search', 'handshake', 'sync_alt']} />
        </div>
      </section>
      <section className="sec tight">
        <div className="wrap">
          <SecHead title={c.ideasTitle} />
          <div className="tgrid ideas">
            {c.ideas.map(([a, b], i) => (
              <div className="tc" key={a}>
                <div className="pair"><Ic n={SWAP_IDEAS[i][0]} /><Ic n="sync_alt" className="mid" /><Ic n={SWAP_IDEAS[i][1]} /></div>
                <h3>{a}</h3>
                <p>{b}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="sec tight alt">
        <div className="wrap split2">
          <SecHead title={c.rulesTitle} />
          <div>
            <Checks items={c.rules} icon="shield" />
            <div className="tnote rv"><Ic n="money_off" /><p>{c.noPay}</p></div>
          </div>
        </div>
      </section>
      <JoinBand interest="skills" />
    </Page>
  )
}

export function GeorgiaPage() {
  const all = useCopy()
  const c = all.georgiaPage
  useMeta(all.meta['/georgia'], '/georgia')
  return (
    <Page>
      <PageHead dark crumbs={[[null, plain(c.title)]]} title={c.title} lead={c.lead}>
        <button className="btn main" type="button" onClick={() => scrollToTarget('#georgia')}>{c.start}<Ic n="flight_takeoff" /></button>
        <Link className="btn ghost" to="/request?type=city">{c.cityCta}</Link>
      </PageHead>
      <GeorgiaFlight />
      <section className="sec tight">
        <div className="wrap">
          <SecHead title={c.citiesTitle} />
          <div className="tgrid">
            {c.cities.map(([name, text, status], i) => (
              <div className="tc" key={name}>
                <Ic n={i ? 'location_on' : 'location_city'} />
                <h3>{name}</h3>
                <p>{text}</p>
                <span className={`status${i ? ' soon' : ''}`}>{status}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
      <CtaBand title={c.cityTitle} lead={c.cityLead} gracy="point">
        <Link className="btn main" to="/request?type=city">{c.cityCta}</Link>
        <Link className="btn ghost" to="/early-access">{all.common.earlyAccess}</Link>
      </CtaBand>
    </Page>
  )
}

export function TrustPage() {
  const all = useCopy()
  const c = all.trustPage
  useMeta(all.meta['/trust'], '/trust')
  return (
    <Page>
      <PageHead crumbs={[[null, all.footer.trust]]} title={c.title} lead={c.lead}>
        <Link className="btn main" to="/contact?topic=concern">{c.reportCta}</Link>
        <Link className="btn ghost" to="/faq">{all.common.readFaq}</Link>
      </PageHead>
      <section className="sec tight">
        <div className="wrap">
          <SecHead title={c.badgesTitle} lead={c.badgesLead} />
          <IconCards items={c.badges} icons={['badge', 'storefront', 'workspace_premium']} />
        </div>
      </section>
      <section className="sec tight alt">
        <div className="wrap split2">
          <div>
            <SecHead title={c.meansTitle} />
            <Checks items={c.means} />
          </div>
          <div className="stack">
            <div className="box rv"><Ic n="recommend" /><h3><Rich s={c.commTitle} /></h3><p><Rich s={c.comm} /></p></div>
            <div className="box rv" id="report">
              <Ic n="flag" /><h3><Rich s={c.reportTitle} /></h3><p><Rich s={c.report} /></p>
              <Arrow to="/contact?topic=concern" className="morelink">{c.reportCta}</Arrow>
            </div>
          </div>
        </div>
      </section>
      <section className="sec tight">
        <div className="wrap split2">
          <div>
            <SecHead title={c.payTitle} />
            <Checks items={c.pay} icon="payments" />
          </div>
          <div className="stack">
            <div className="box tint rv"><Ic n="lock" /><h3><Rich s={c.dataTitle} /></h3><p><Rich s={c.data} /></p></div>
            <div className="box rv"><Ic n="sync_alt" /><p><Rich s={c.swap} /></p></div>
          </div>
        </div>
      </section>
      <JoinBand />
    </Page>
  )
}

export function FaqPage() {
  const all = useCopy()
  const c = all.faq
  useMeta(all.meta['/faq'], '/faq')
  return (
    <Page>
      <PageHead crumbs={[[null, all.footer.faq]]} title={c.title} lead={c.lead} />
      <section className="sec tight">
        <div className="wrap narrow"><FaqList items={c.items} /></div>
      </section>
      <CtaBand title={c.more} lead={c.moreLead} gracy="explain">
        <Link className="btn main" to="/contact">{all.common.contactUs}</Link>
        <a className="btn ghost" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
      </CtaBand>
    </Page>
  )
}

export function AboutPage() {
  const all = useCopy()
  const c = all.about
  useMeta(all.meta['/about'], '/about')
  return (
    <Page>
      <PageHead crumbs={[[null, all.footer.about]]} title={c.title} lead={c.lead} />
      <section className="sec tight">
        <div className="wrap split2">
          <SecHead title={c.storyTitle} />
          <div className="story rv">{c.story.map((p) => <p key={p}><Rich s={p} /></p>)}</div>
        </div>
      </section>
      <section className="sec tight alt">
        <div className="wrap">
          <SecHead title={c.valuesTitle} />
          <IconCards items={c.values} icons={['verified_user', 'diversity_3', 'handyman', 'location_city']} />
        </div>
      </section>
      <section className="sec tight">
        <div className="wrap split2">
          <div className="box rv">
            <Ic n="apartment" /><h3><Rich s={c.companyTitle} /></h3><p>{c.company}</p>
            <p><a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></p>
          </div>
          <div className="box tint rv">
            <Ic n="handshake" /><h3><Rich s={c.partnerTitle} /></h3><p>{c.partner}</p>
            <Link className="morelink" to="/contact?topic=partnership" onClick={() => track('partner_cta')}>{c.partnerCta}<Ic n="arrow_forward" /></Link>
          </div>
        </div>
      </section>
      <JoinBand />
    </Page>
  )
}
