import { Link } from 'react-router-dom'
import { Rich, useCopy, useMeta } from '../lib/copy'
import { track } from '../lib/api'
import { ProviderForm } from '../components/Forms'
import { Checks, CtaBand, FaqList, Ic, IconCards, Page, PageHead, SecHead, Steps } from '../components/ui'
import { HelperShowcase } from '../sections/Sections'
import Helper3D from '../sections/Helper3D'

/** /providers: why join, onboarding, who can join, fees, FAQ. */
export function ProvidersPage() {
  const all = useCopy()
  const c = all.providersPage
  useMeta(all.meta['/providers'], '/providers')
  const apply = (from) => () => track('provider_cta', { from })
  return (
    <Page>
      <PageHead dark crumbs={[[null, all.nav.providers]]} eyebrow={<><Ic n="workspace_premium" />{all.common.founding}</>} title={c.title} lead={c.lead} aside={<Helper3D auto className="in-head"><HelperShowcase className="in-head" /></Helper3D>}>
        <Link className="btn main" to="/providers/apply" onClick={apply('providers_head')}>{all.common.founding}</Link>
        <span className="note"><Rich s={c.login} /></span>
      </PageHead>
      <section className="sec tight alt">
        <div className="wrap">
          <SecHead title={c.whyTitle} />
          <IconCards items={c.why} icons={['rocket_launch', 'percent', 'payments', 'inbox']} />
        </div>
      </section>
      <section className="sec tight">
        <div className="wrap">
          <SecHead title={c.stepsTitle} />
          <Steps items={c.steps} icons={['edit_note', 'person', 'verified_user', 'notifications_active']} />
        </div>
      </section>
      <section className="sec tight alt">
        <div className="wrap split2">
          <div className="box rv"><Ic n="groups" /><h3><Rich s={c.whoTitle} /></h3><Checks items={c.who} /></div>
          <div className="box tint rv"><Ic n="receipt_long" /><h3><Rich s={c.feesTitle} /></h3><Checks items={c.fees} icon="check" /></div>
        </div>
      </section>
      <section className="sec tight">
        <div className="wrap narrow">
          <SecHead title={c.faqTitle} />
          <FaqList items={[6, 4, 5, 7].map((i) => all.faq.items[i])} />
        </div>
      </section>
      <CtaBand title={c.ctaTitle} lead={c.ctaLead} gracy="present">
        <Link className="btn main" to="/providers/apply" onClick={apply('providers_band')}>{all.common.founding}</Link>
        <Link className="btn ghost" to="/login">{c.loginCta}</Link>
      </CtaBand>
    </Page>
  )
}

/** /providers/apply: the Founding Provider interest form. */
export function ProviderApplyPage() {
  const all = useCopy()
  const c = all.apply
  useMeta(all.meta['/providers/apply'], '/providers/apply')
  return (
    <Page>
      <PageHead crumbs={[['/providers', all.nav.providers], [null, all.common.founding]]} title={c.title} lead={c.lead} />
      <section className="sec tight">
        <div className="wrap split2">
          <div className="rv"><ProviderForm /></div>
          <div className="perks">
            {c.side.map(([t, d], i) => (
              <div className="perk rv" key={t}>
                <Ic n={['volunteer_activism', 'percent', 'verified_user'][i]} />
                <div><b>{t}</b><p><Rich s={d} /></p></div>
              </div>
            ))}
            <p className="flinks2 rv"><Rich s={all.providersPage.login} /></p>
          </div>
        </div>
      </section>
    </Page>
  )
}
