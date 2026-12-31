import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

import AuthHashHandler from './components/AuthHashHandler'
import { setLenis } from './site/lib/lenis'
import SiteLayout from './site/SiteLayout'
import HomePage from './site/pages/HomePage'
import { CategoryPage, ExplorePage } from './site/pages/ExplorePages'
import { BookDonePage, BookIndexPage, BookPage } from './site/pages/BookPages'
import PricesPage from './site/pages/PricesPage'
import { AboutPage, FaqPage, GeorgiaPage, GracyPage, HowItWorksPage, SkillSwapPage, TrustPage } from './site/pages/InfoPages'
import { ProviderApplyPage, ProvidersPage } from './site/pages/ProviderPages'
import { ChecklistPage, GuidesPage } from './site/pages/GuidePages'
import { ContactPage, EarlyAccessPage, RequestPage } from './site/pages/FormPages'
import NotFoundPage from './site/pages/NotFoundPage'

// Account, plans and legal pages load on demand so the public website stays light.
const LoginPage = lazy(() => import('./pages/LoginPage'))
const RegisterPage = lazy(() => import('./pages/RegisterPage'))
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage'))
const ResetPasswordPage = lazy(() => import('./pages/ResetPasswordPage'))
const LegalPage = lazy(() => import('./pages/LegalPage'))
const DashboardPage = lazy(() => import('./pages/DashboardPage'))
const PlansPage = lazy(() => import('./pages/PlansPage'))
const GroupInvitePage = lazy(() => import('./pages/GroupInvitePage'))

gsap.registerPlugin(ScrollTrigger)

const Motion = motion

/** Paths served by the account/legal app. Everything else is the website (SiteLayout). */
const APP_PATHS = /^\/(plans|g|login|register|forgot-password|reset-password|dashboard|privacy|terms|delete-account)(\/|$)/

/**
 * Initialise Lenis smooth scroll and drive it from GSAP's ticker so that
 * Lenis and ScrollTrigger stay perfectly in sync.
 *
 * NOTE: Animations intentionally run regardless of the OS "reduced motion"
 * setting (product decision). MotionConfig reducedMotion="never" below forces
 * Framer Motion to honour that too.
 */
function useSmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    })
    setLenis(lenis)

    lenis.on('scroll', ScrollTrigger.update)

    const onTick = (time) => lenis.raf(time * 1000)
    gsap.ticker.add(onTick)
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(onTick)
      setLenis(null)
      lenis.destroy()
    }
  }, [])
}

function AnimatedRoutes() {
  const location = useLocation()
  // One key for the whole website so its nav and scroll scenes persist between pages;
  // SiteLayout fades each page in itself.
  const key = APP_PATHS.test(location.pathname) ? location.pathname : 'site'

  return (
    <AnimatePresence mode="wait">
      <Motion.div
        key={key}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
      >
        <Suspense fallback={<div className="min-h-screen" />}>
          <Routes location={location}>
            <Route element={<SiteLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/explore" element={<ExplorePage />} />
              <Route path="/explore/:slug" element={<CategoryPage />} />
              <Route path="/how-it-works" element={<HowItWorksPage />} />
              <Route path="/gracy" element={<GracyPage />} />
              <Route path="/skill-swap" element={<SkillSwapPage />} />
              <Route path="/georgia" element={<GeorgiaPage />} />
              <Route path="/trust" element={<TrustPage />} />
              <Route path="/providers" element={<ProvidersPage />} />
              <Route path="/providers/apply" element={<ProviderApplyPage />} />
              <Route path="/guides" element={<GuidesPage />} />
              <Route path="/guides/georgia-arrival-checklist" element={<ChecklistPage />} />
              <Route path="/faq" element={<FaqPage />} />
              <Route path="/prices" element={<PricesPage />} />
              <Route path="/book" element={<BookIndexPage />} />
              <Route path="/book/done" element={<BookDonePage />} />
              <Route path="/book/:id" element={<BookPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/early-access" element={<EarlyAccessPage />} />
              <Route path="/request" element={<RequestPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
            <Route path="/plans" element={<PlansPage />} />
            <Route path="/g/:id" element={<GroupInvitePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/privacy" element={<LegalPage type="privacy" />} />
            <Route path="/terms" element={<LegalPage type="terms" />} />
            <Route path="/delete-account" element={<LegalPage type="delete-account" />} />
          </Routes>
        </Suspense>
      </Motion.div>
    </AnimatePresence>
  )
}

export default function App() {
  useSmoothScroll()

  return (
    <MotionConfig reducedMotion="never">
      <BrowserRouter>
        <AuthHashHandler>
          <AnimatedRoutes />
        </AuthHashHandler>
      </BrowserRouter>
    </MotionConfig>
  )
}
