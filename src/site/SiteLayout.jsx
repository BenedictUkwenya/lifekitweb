import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Nav from './components/Nav'
import Footer from './components/Footer'
import Dock from './components/Dock'
import { getLenis, scrollToTarget } from './lib/lenis'
import { isSafari } from './lib/env'
import { useCopy, useLang } from './lib/copy'
import { sourceTag } from './lib/api'
import { SiteCtx } from './lib/site'
import './styles/proto.css'
import './styles/pages.css'
import './styles/sections.css'


/** Runs before the new page's own effects (it renders first), so scroll scenes measure from the top. */
function ScrollReset({ path }) {
  useLayoutEffect(() => {
    const l = getLenis()
    if (l) l.scrollTo(0, { immediate: true, force: true })
    else window.scrollTo(0, 0)
  }, [path])
  return null
}

export default function SiteLayout() {
  const { pathname, hash } = useLocation()
  const [go, setGo] = useState(() => pathname !== '/')
  const rootRef = useRef(null)
  const lang = useLang()
  const c = useCopy().common

  useLayoutEffect(() => {
    document.body.classList.add('lk-body')
    return () => document.body.classList.remove('lk-body')
  }, [])

  useEffect(() => { document.documentElement.lang = lang }, [lang])

  // Remember ?ref= and utm_source from the landing URL for the waitlist forms.
  useEffect(() => { sourceTag() }, [])

  // After a page renders: re-measure the scroll scenes, then honour #hash links.
  useEffect(() => {
    const t = setTimeout(() => {
      ScrollTrigger.refresh()
      if (hash) {
        const el = document.getElementById(decodeURIComponent(hash.slice(1)))
        if (el) scrollToTarget(el, { duration: 1 })
      }
    }, 90)
    return () => clearTimeout(t)
  }, [pathname, hash])

  // Images and fonts change the page height after mount; keep the scenes in step.
  useEffect(() => {
    const el = rootRef.current
    if (!el || !window.ResizeObserver) return
    let h = 0, t
    const ro = new ResizeObserver(([e]) => {
      const nh = Math.round(e.contentRect.height)
      if (Math.abs(nh - h) > 2) { h = nh; clearTimeout(t); t = setTimeout(() => ScrollTrigger.refresh(), 220) }
    })
    ro.observe(el)
    document.fonts?.ready.then(() => ScrollTrigger.refresh())
    return () => { ro.disconnect(); clearTimeout(t) }
  }, [])

  return (
    <SiteCtx.Provider value={{ go, setGo }}>
      <div ref={rootRef} className={`lk-root${go ? ' go' : ''}${isSafari ? ' still-mode' : ''}`}>
        <a className="skip" href="#main">{c.skip}</a>
        <div className="prog" id="prog" />
        <Nav />
        <ScrollReset path={pathname} />
        <main id="main" key={pathname}>
          <Outlet />
        </main>
        <Footer />
        <Dock />
      </div>
    </SiteCtx.Provider>
  )
}
