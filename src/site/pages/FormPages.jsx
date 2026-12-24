import { Link, useSearchParams } from 'react-router-dom'
import { Rich, useCopy, useMeta } from '../lib/copy'
import { COMPANY, CONTACT_EMAIL } from '../data'
import WaitlistForm from '../components/WaitlistForm'
import { CityRequestForm, ContactForm, ServiceRequestForm } from '../components/Forms'
import { Ic, Page, PageHead } from '../components/ui'

const PERK_ICONS = ['mark_email_unread', 'tune', 'share']

/** /early-access: the waitlist (email, then the optional questionnaire, then a referral link). */
export function EarlyAccessPage() {
  const all = useCopy()
  const c = all.early
  useMeta(all.meta['/early-access'], '/early-access')
  return (
    <Page>
      <PageHead crumbs={[[null, all.common.earlyAccess]]} title={c.title} lead={c.lead} />
      <section className="sec tight">
        <div className="wrap split2">
          <div className="eabox rv"><WaitlistForm /></div>
          <div className="perks">
            {c.perks.map(([t, d], i) => (
              <div className="perk rv" key={t}><Ic n={PERK_ICONS[i]} /><div><b>{t}</b><p>{d}</p></div></div>
            ))}
            <p className="flinks2 rv"><Rich s={c.provider} /></p>
          </div>
        </div>
      </section>
    </Page>
  )
}

/** /contact: form + email. ?topic= preselects the topic (concern, partnership, guide...). */
export function ContactPage() {
  const all = useCopy()
  const c = all.contact
  useMeta(all.meta['/contact'], '/contact')
  return (
    <Page>
      <PageHead crumbs={[[null, all.footer.contact]]} title={c.title} lead={c.lead} />
      <section className="sec tight">
        <div className="wrap split2">
          <div className="rv"><ContactForm /></div>
          <div className="stack">
            <div className="box rv"><Ic n="mail" /><h3>{c.emailUs}</h3><p><a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></p></div>
            <div className="box rv"><Ic n="call" /><h3>{c.callUs}</h3><p><a href={COMPANY.phoneHref}>{COMPANY.phone}</a></p></div>
            <div className="box rv"><Ic n="apartment" /><h3>{c.companyTitle}</h3>
              <p className="cobox"><b>{COMPANY.name}</b><br />{all.footer.idCode} {COMPANY.idCode}<br />{all.footer.address}</p>
            </div>
            <div className="box rv"><Ic n="smartphone" /><p>{c.app}</p></div>
            <div className="box tint rv"><Ic n="emergency" /><p>{c.urgent}</p></div>
          </div>
        </div>
      </section>
    </Page>
  )
}

/** /request?type=service|city: request a service, or LifeKit in your city. */
export function RequestPage() {
  const all = useCopy()
  const c = all.request
  useMeta(all.meta['/request'], '/request')
  const [params] = useSearchParams()
  const city = params.get('type') === 'city'
  return (
    <Page>
      <PageHead crumbs={[[null, city ? c.cityTab : c.serviceTab]]} title={city ? c.cityTitle : c.serviceTitle} lead={city ? c.cityLead : c.serviceLead} />
      <section className="sec tight">
        <div className="wrap narrow">
          <nav className="rtabs" aria-label={all.common.cantFind}>
            <Link to="/request?type=service" replace className={city ? undefined : 'on'} aria-current={city ? undefined : 'page'}>{c.serviceTab}</Link>
            <Link to="/request?type=city" replace className={city ? 'on' : undefined} aria-current={city ? 'page' : undefined}>{c.cityTab}</Link>
          </nav>
          {city ? <CityRequestForm key="city" /> : <ServiceRequestForm key="service" />}
        </div>
      </section>
    </Page>
  )
}
