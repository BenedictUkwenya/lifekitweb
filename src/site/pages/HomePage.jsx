import { useGSAP } from '@gsap/react'
import { useCopy, useMeta } from '../lib/copy'
import { Page } from '../components/ui'
import Hero from '../sections/Hero'
import Services from '../sections/Services'
import GeorgiaFlight from '../sections/GeorgiaFlight'
import { FinalSection, HelpersSection, HowSection, MeetGracy, Needs, SwapSection, TrustSection } from '../sections/Sections'
import { mountTeleport } from '../sections/teleport'

/** Home: the full scroll story. Every section links out to its own page. */
export default function HomePage() {
  const c = useCopy()
  useMeta(c.meta['/'], '/')
  // Gracy's hero-to-services teleport. Runs after the sections' own effects (children first).
  useGSAP(() => mountTeleport(), [])
  return (
    <Page className="home">
      <canvas id="tp" aria-hidden="true" />
      <Hero />
      <Services />
      <Needs />
      <HowSection />
      <MeetGracy />
      <SwapSection />
      <GeorgiaFlight />
      <TrustSection />
      <HelpersSection />
      <FinalSection />
    </Page>
  )
}
