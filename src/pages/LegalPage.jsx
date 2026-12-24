import { useEffect } from 'react'
import { Link } from 'react-router-dom'

// ── Company details (must match the Georgian business registry extract) ─────
const LEGAL_ENTITY = 'Rosclan LLC'
const CONTACT_EMAIL = 'hello@lifekithub.com'
const LAST_UPDATED = 'October 27, 2026'

const mail = <a href={`mailto:${CONTACT_EMAIL}`} className="text-[#89273B] underline">{CONTACT_EMAIL}</a>

// Text supplied by Rosclan (LifeKit_Privacy_Policy_EN.docx / LifeKit_Terms_of_Service_EN.docx, 24 Dec 2026).
// Keep wording in sync with those documents; change both together.
const ROSCLAN_ADDRESS = '16 Niko Ketskhoveli Street, Tbilisi, Georgia'

const contactList = [
  'Company: Rosclan LLC (operator of LifeKit)',
  'Identification code: 400486755',
  `Legal address: ${ROSCLAN_ADDRESS}`,
  <>Phone: <a href="tel:+995574007342" className="text-[#89273B] underline">+995 574 007 342</a></>,
  <>Email: {mail}</>,
  <>Website: <a href="https://lifekithub.com" className="text-[#89273B] underline">lifekithub.com</a></>,
]

const PRIVACY = {
  title: 'Privacy Policy',
  updated: '24 December 2026',
  sections: [
    {
      h: '1. Who we are',
      p: `This Privacy Policy explains how Rosclan LLC (identification code 400486755, legal address ${ROSCLAN_ADDRESS}), the operator of LifeKit, collects and uses personal data when you use the LifeKit app and the website lifekithub.com. Rosclan is the data controller, and we process personal data in line with the Law of Georgia on Personal Data Protection.`,
    },
    {
      h: '2. Data we collect',
      groups: [
        {
          h: 'Data you give us',
          list: [
            'Account details: name, email address, phone number, password and confirmation that you are 18 or over.',
            'Profile details you choose to add, such as a photo, bio, languages, interests and country of origin.',
            'Bookings: services booked, dates, locations, your chosen payment method to the Provider, cancellations and disputes.',
            'Messages in the app chat, community posts, comments and reviews.',
            'Conversations with Gracy, our AI assistant.',
            'Messages you send to our support team.',
          ],
        },
        {
          h: 'Extra data from Providers',
          list: [
            'Identity verification: an image of your identity document and a live selfie, processed by our identity verification partner to confirm the document is genuine and that the selfie matches it. This involves biometric data, which is processed only with your consent and only for verification.',
            'The verification result, proof of skills, licences and, where required, a certificate of no criminal record.',
            'Bank details, if you accept bank transfers from customers. These are shown to customers who book you.',
            'Listings, prices and availability.',
          ],
        },
        {
          h: 'Data collected automatically',
          list: [
            'Device and app information, such as device type, operating system, app version and crash reports.',
            'How you use LifeKit, such as pages viewed and features used.',
            'IP address and approximate location. Precise location is used only if you allow it in your device settings, to show nearby services and places.',
            'Cookies and similar technologies on our website (section 10).',
          ],
        },
        {
          h: 'Payment data',
          p: 'Card payments are processed by Flitt (Tpay LLC, a subsidiary of TBC Bank). We do not receive or store full card numbers. We receive the payment status, amount, date and a masked card number.',
        },
      ],
    },
    {
      h: '3. How we use your data',
      table: {
        head: ['Purpose', 'Legal basis'],
        rows: [
          ['Creating and running your account, bookings, chat and payments', 'Performing our contract with you'],
          ['Verifying Providers’ identity, skills and suitability', 'Your consent and our legitimate interest in keeping users safe'],
          ['Handling disputes, safety reports and support', 'Performing our contract and our legitimate interests'],
          ['Preventing fraud and misuse, and keeping LifeKit secure', 'Our legitimate interests and legal obligations'],
          ['Gracy’s personal guidance and recommendations', 'Performing our contract with you'],
          ['Improving LifeKit and understanding how it is used', 'Our legitimate interests'],
          ['Sending booking updates and service messages', 'Performing our contract with you'],
          ['Sending marketing messages', 'Your consent, which you can withdraw at any time'],
          ['Keeping accounting and tax records, and responding to authorities', 'Our legal obligations'],
        ],
      },
    },
    {
      h: '4. Who we share data with',
      p: 'We do not sell your personal data. We share it only as needed to run LifeKit:',
      list: [
        'Other users: when you book, the Provider sees your name, booking details and messages; you see the Provider’s profile and, if you choose bank transfer, their bank details. Reviews and community posts are visible to other users.',
        'Flitt (Tpay LLC, TBC Bank group): to process booking fee payments.',
        'Didit: our identity verification partner, to verify Providers and to send phone verification codes by SMS.',
        'Apple and Google: for app distribution, Apple Pay, Google Pay and push notifications on their devices.',
        'Namecheap: our business email provider.',
        'Supabase: our database, login and file storage provider (data stored in the European Union).',
        'Vercel: hosting for the LifeKit servers and website.',
        'Google (Gemini API): the AI provider for Gracy.',
        'Google Maps Platform (Places): to find places and services near a location you search for.',
        'PostHog: website analytics. The app does not use a separate analytics or crash-reporting service.',
        'Google Firebase Cloud Messaging: to deliver push notifications.',
        'Resend: to send booking and account emails.',
        'Professional advisers and authorities: where required by law, or to protect the rights and safety of our users and Rosclan.',
      ],
    },
    {
      h: '5. International transfers',
      p: 'Some of our service providers store or process data outside Georgia, for example in the European Union or the United States. Where this happens, we make sure appropriate safeguards are in place, as required by Georgian law.',
    },
    {
      h: '6. How long we keep data',
      list: [
        'Account and profile data: while your account is open, and deleted within 30 days after you close it, unless we must keep it for the reasons below.',
        'Booking and payment records: for as long as Georgian tax and accounting law requires.',
        'Dispute and safety records: up to 3 years after the booking, to handle claims.',
        'Provider verification data: while the Provider account is active, and deleted within 90 days after it is closed. Criminal record certificates are deleted once they expire or the account is closed.',
        'Messages and Gracy conversations: while your account is open.',
      ],
    },
    {
      h: '7. How we protect your data',
      p: 'We use encryption in transit, access controls and trusted service providers to protect your data. Only authorised people can access personal data, and only when needed. No system is completely secure, so please keep your login details safe and tell us if you think your account has been compromised.',
    },
    {
      h: '8. Your rights',
      p: 'Under the Law of Georgia on Personal Data Protection, you have the right to:',
      list: [
        'ask what personal data we hold about you and receive a copy;',
        'ask us to correct inaccurate data;',
        'ask us to delete your data, or to restrict how we use it;',
        'withdraw your consent at any time, without affecting processing already done;',
        'object to direct marketing at any time.',
      ],
      after: (
        <>
          To use your rights, email us at {mail}. We will respond within the time limits set by Georgian law. If you
          are not satisfied, you can complain to the Personal Data Protection Service of Georgia.
        </>
      ),
    },
    {
      h: '9. Children',
      p: 'LifeKit is only for people aged 18 and over. We do not knowingly collect personal data from anyone under 18. Where a parent or guardian books a service for a child, such as babysitting or tutoring, we only collect the information the parent or guardian chooses to share for the booking.',
    },
    {
      h: '10. Cookies',
      p: 'Our website uses essential storage to remember your language and keep providers signed in. With your permission, given through the cookie banner, we use PostHog analytics cookies to understand how the site is used. If you decline or don’t choose, analytics runs without cookies and nothing is stored on your device. You can change your choice at any time with the “Cookie settings” link in the website footer, or clear cookies in your browser settings.',
    },
    {
      h: '11. Changes to this policy',
      p: 'We may update this Privacy Policy. If we make important changes, we will tell you in the app or by email before they take effect.',
    },
    { h: '12. Contact us', plain: contactList },
  ],
}

const TERMS = {
  title: 'Terms of Service',
  updated: '24 December 2026',
  sections: [
    {
      h: '1. About LifeKit',
      p: `These Terms of Service (“Terms”) apply to your use of the LifeKit mobile app and the website lifekithub.com (together, “LifeKit”). LifeKit is operated by Rosclan LLC, a limited liability company registered in Georgia under identification code 400486755, with its legal address at ${ROSCLAN_ADDRESS} (“Rosclan”, “we”, “us”).`,
      after: (
        <>
          LifeKit helps international students, expats and other newcomers in Georgia find and book local services
          offered by independent providers, discover places, join community groups and get guidance from Gracy, our
          in-app assistant.
          <br /><br />
          By creating an account or using LifeKit, you agree to these Terms and to our{' '}
          <Link to="/privacy" className="text-[#89273B] underline">Privacy Policy</Link>. If you do not agree, please do
          not use LifeKit.
        </>
      ),
    },
    {
      h: '2. Who can use LifeKit',
      list: [
        'You must be at least 18 years old and legally able to enter into contracts.',
        'You must give accurate information, keep it up to date, and have only one account.',
        'You are responsible for keeping your login details safe and for all activity on your account.',
        'We may suspend or close accounts that break these Terms.',
      ],
    },
    {
      h: '3. Our role',
      p: 'LifeKit is a marketplace. Services listed on LifeKit are provided by independent service providers (“Providers”), not by Rosclan. When you book a service, the contract for that service is between you and the Provider. Rosclan is not a party to that contract and does not employ Providers.',
      after: 'We verify Providers (section 6), review listings and act on reports, but we cannot guarantee the quality or result of any service. Rosclan is not responsible for how a service is performed, except as stated in these Terms or as required by Georgian law.',
    },
    {
      h: '4. Services, prices and the LifeKit booking fee',
      list: [
        'Providers set their own prices in Georgian lari (GEL). Each listing shows a description of the service, what is included, how long it takes and its price.',
        'When you book, you pay LifeKit a booking fee of 5% of the service price. The booking fee is LifeKit’s charge for using the platform and is shown before you pay.',
        'You pay the service price directly to the Provider, by the method you choose in the app from the options the Provider accepts: cash or bank transfer. We recommend paying after the service is done.',
        'Any extra work or change in price must be agreed with the Provider in the app before the service.',
      ],
    },
    {
      h: '5. How the booking fee is paid',
      list: [
        'The booking fee is paid by card (Visa, Mastercard or American Express), Apple Pay or Google Pay. Payments are processed by Flitt (Tpay LLC), a licensed payment company and a subsidiary of TBC Bank.',
        'When you book, the booking fee is reserved on your card but not taken. It is only taken once the service has been completed: when you confirm it in the app, or 48 hours after the booking time if you have not opened a dispute.',
        'If the booking is cancelled in line with section 8, the reservation is released and you are not charged.',
        'You can book up to 25 days ahead. A reservation that is not taken within 30 days is released automatically.',
        'We never see or store your full card details.',
      ],
    },
    {
      h: '6. Providers and verification',
      p: 'Before a Provider’s listing goes live, the Provider must:',
      list: [
        'verify their identity by scanning a government-issued identity document and taking a live selfie, checked by our identity verification partner;',
        'confirm their email address and phone number;',
        'provide proof of skills for skilled services, and any licence required by Georgian law;',
        'for babysitting, or tutoring anyone under 18, provide a certificate of no criminal record, renewed every 12 months;',
        'accept the LifeKit Provider Agreement.',
      ],
      after: 'Every listing is reviewed by our team before it is published. Verification reduces risk but is not a guarantee, so please use your own judgement as well.',
    },
    {
      h: '7. How services are delivered',
      list: [
        'LifeKit does not sell or ship physical goods. Services are delivered in person by the Provider, or online where the listing says so, on the date, at the time and at the place confirmed in your booking.',
        'You receive a booking confirmation in the app showing the service, the Provider, the date and time, the location, the service price, your chosen payment method and the booking fee.',
        'You and the Provider can message each other in the app. Please keep communication in the app so that we can help if something goes wrong.',
        'If a Provider cannot attend, they must cancel in the app as soon as possible.',
      ],
    },
    {
      h: '8. Cancellations and refunds',
      table: {
        head: ['Situation', 'What happens to the booking fee'],
        rows: [
          ['You cancel 24 hours or more before the booking', 'The reservation is released. You are not charged.'],
          ['You cancel less than 24 hours before the booking', 'The booking fee is charged and is not refunded.'],
          ['The Provider cancels or does not attend', 'The reservation is released, or the booking fee is refunded in full.'],
          ['There is a problem with the service', 'Open a dispute (section 9).'],
        ],
      },
      after: (
        <>
          Refunds and released reservations go back to your original payment method. How long this takes depends on
          your bank, usually up to 10 business days.
          <br /><br />
          Because you pay the service price directly to the Provider, any refund of the service price is between you
          and the Provider. LifeKit does not hold or refund the service price, but we can help resolve the issue and
          take action against the Provider where appropriate.
        </>
      ),
    },
    {
      h: '9. Disputes',
      list: [
        'If the service was not provided, did not match its description, or you had a safety or conduct concern, report it in the app within 48 hours of the booking time.',
        'While a dispute is open, the booking fee stays reserved. We contact both you and the Provider, review the evidence (such as messages, photos and booking details) and aim to decide within 5 working days.',
        'We may refund the booking fee in full or in part, and we may warn, suspend or remove the Provider.',
        'Once you have confirmed that a service was completed, or 48 hours have passed without a dispute, the booking is complete and the booking fee is not refunded.',
        'You can report a safety concern at any time.',
      ],
    },
    {
      h: '10. Your conduct',
      p: 'When using LifeKit, you must not:',
      list: [
        'give false information or pretend to be someone else;',
        'harass, threaten, discriminate against or abuse anyone;',
        'post illegal, misleading or offensive content, or spam;',
        'copy, scrape or misuse LifeKit or other users’ data;',
        'use LifeKit to find Providers and then arrange bookings outside the app to avoid the booking fee. Support, reviews and dispute help are only available for bookings made in LifeKit.',
      ],
      after: 'The following services may not be listed or booked on LifeKit: financial, lending, currency exchange or investment services; gambling; adult, sexual or escort services of any kind; weapons, drugs, alcohol, tobacco or illegal goods; medical diagnosis or treatment; legal, visa or immigration advice from anyone not licensed to give it; and any service that is illegal in Georgia. Event companion and activity partner services are limited to platonic activities in public places.',
    },
    {
      h: '11. Community, reviews and your content',
      list: [
        'You keep ownership of the content you post (posts, messages, photos and reviews). You give Rosclan a free licence to host, display and share it as needed to run LifeKit.',
        'You are responsible for your content. We may remove content that breaks these Terms or the law.',
        'Reviews can only be left after a completed booking, and must be honest. Fake or paid reviews are not allowed.',
      ],
    },
    {
      h: '12. Gracy, the AI assistant',
      p: 'Gracy is an AI assistant that gives general guidance, suggestions and a personal plan for your first days in Georgia. AI can make mistakes. Gracy does not give legal, medical, financial or immigration advice, so please check important information with official sources.',
    },
    {
      h: '13. Provider fees',
      p: 'Providers can currently list on LifeKit for free. We may introduce paid plans or a commission for Providers in future. These are covered by the Provider Agreement, and we will give Providers at least 30 days’ notice.',
    },
    {
      h: '14. Intellectual property',
      p: 'LifeKit, its name, logo, design, software and content belong to Rosclan or its licensors. You may use LifeKit only for its intended purpose and may not copy, modify or resell it.',
    },
    {
      h: '15. Liability',
      p: 'To the extent permitted by Georgian law, Rosclan is not liable for the acts or omissions of Providers or other users, or for indirect or consequential losses. Our total liability to you for any claim is limited to the booking fees you paid to LifeKit in the 12 months before the claim. Nothing in these Terms limits any liability that cannot be limited under Georgian law, or your rights as a consumer.',
    },
    {
      h: '16. Suspending or closing your account',
      p: (
        <>
          You can close your account at any time in the app or by emailing us (see{' '}
          <Link to="/delete-account" className="text-[#89273B] underline">Delete your account</Link>). We may suspend or
          close your account if you break these Terms, if required by law, or to protect other users. Bookings already
          made will be handled under these Terms.
        </>
      ),
    },
    {
      h: '17. Changes to these Terms',
      p: 'We may update these Terms. If we make important changes, we will tell you in the app or by email at least 14 days before they take effect. If you keep using LifeKit after that, you accept the updated Terms.',
    },
    {
      h: '18. Governing law',
      p: 'These Terms are governed by the laws of Georgia. Any dispute will be settled by the courts of Tbilisi, without affecting any rights you have as a consumer.',
    },
    { h: '19. Contact us', plain: contactList },
  ],
}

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

const DOCS = { privacy: PRIVACY, terms: TERMS, 'delete-account': DELETE_ACCOUNT }

/** "8. Cancellations and refunds" -> "cancellations-and-refunds", so links like /terms#cancellations-and-refunds work. */
const anchor = (h) => h.replace(/^\d+\.\s*/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export default function LegalPage({ type }) {
  const doc = DOCS[type]

  useEffect(() => {
    document.title = `${doc.title} · LifeKit`
    window.scrollTo(0, 0)
  }, [doc.title])

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-gray-800">
      <header className="bg-white border-b border-gray-100">
        <div className="max-w-3xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="text-xl font-bold tracking-tight text-[#89273B]">LifeKit</Link>
          <nav className="flex gap-5 text-sm">
            <Link to="/privacy" className={type === 'privacy' ? 'text-[#89273B] font-semibold' : 'text-gray-500 hover:text-gray-900'}>Privacy</Link>
            <Link to="/terms" className={type === 'terms' ? 'text-[#89273B] font-semibold' : 'text-gray-500 hover:text-gray-900'}>Terms</Link>
            <Link to="/delete-account" className={type === 'delete-account' ? 'text-[#89273B] font-semibold' : 'text-gray-500 hover:text-gray-900'}>Delete account</Link>
          </nav>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-5 sm:px-8 py-12 sm:py-16">
        <p className="text-xs font-bold uppercase tracking-widest text-gray-400">Last updated {doc.updated || LAST_UPDATED}</p>
        <h1 className="mt-2 text-3xl sm:text-4xl font-bold text-gray-900">{doc.title}</h1>
        {doc.intro && <p className="mt-6 text-base leading-relaxed text-gray-600">{doc.intro}</p>}

        {/^\d+\./.test(doc.sections[0].h) && (
          <nav aria-label="Contents" className="mt-8 rounded-2xl border border-gray-100 bg-white p-5">
            <p className="text-xs font-bold uppercase tracking-widest text-gray-400">Contents</p>
            <ol className="mt-3 grid gap-x-6 gap-y-1.5 sm:grid-cols-2 text-sm">
              {doc.sections.map((s) => (
                <li key={s.h}><a href={`#${anchor(s.h)}`} className="text-gray-600 hover:text-[#89273B]">{s.h}</a></li>
              ))}
            </ol>
          </nav>
        )}

        {doc.sections.map((s) => (
          <section key={s.h} id={anchor(s.h)} className="mt-10 scroll-mt-6">
            <h2 className="text-lg font-bold text-gray-900">{s.h}</h2>
            {s.p && <p className="mt-3 leading-relaxed text-gray-600">{s.p}</p>}
            {s.groups && s.groups.map((g) => (
              <div key={g.h} className="mt-5">
                <h3 className="font-semibold text-gray-800">{g.h}</h3>
                {g.p && <p className="mt-2 leading-relaxed text-gray-600">{g.p}</p>}
                {g.list && (
                  <ul className="mt-2 space-y-2 list-disc pl-5 text-gray-600 leading-relaxed marker:text-[#89273B]">
                    {g.list.map((item, i) => <li key={i}>{item}</li>)}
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
                      <tr key={r[0]}>{r.map((c, i) => <td key={i} className="px-4 py-3 align-top leading-relaxed">{c}</td>)}</tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {s.plain && (
              <ul className="mt-3 space-y-1 text-gray-600 leading-relaxed">
                {s.plain.map((item, i) => <li key={i}>{item}</li>)}
              </ul>
            )}
            {s.steps && (
              <ol className="mt-3 space-y-2 list-decimal pl-5 text-gray-600 leading-relaxed marker:text-[#89273B]">
                {s.steps.map((item, i) => <li key={i}>{item}</li>)}
              </ol>
            )}
            {s.list && (
              <ul className="mt-3 space-y-2 list-disc pl-5 text-gray-600 leading-relaxed marker:text-[#89273B]">
                {s.list.map((item, i) => <li key={i}>{item}</li>)}
              </ul>
            )}
            {s.after && <p className="mt-3 leading-relaxed text-gray-600">{s.after}</p>}
          </section>
        ))}
      </main>

      <footer className="border-t border-gray-100 py-8 text-center text-sm text-gray-400">
        © {new Date().getFullYear()} {LEGAL_ENTITY} · LifeKit · <a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-gray-700">{CONTACT_EMAIL}</a>
      </footer>
    </div>
  )
}
