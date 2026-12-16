import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Rich, useCopy, useMeta } from '../lib/copy'
import { Page } from '../components/ui'

/** 404 inside the site layout. Tells crawlers not to index it (the host answers 200 for SPA routes). */
export default function NotFoundPage() {
  const all = useCopy()
  const c = all.notFound
  useMeta(all.meta['404'])
  useEffect(() => {
    const m = document.createElement('meta')
    m.name = 'robots'
    m.content = 'noindex'
    document.head.appendChild(m)
    return () => m.remove()
  }, [])
  return (
    <Page>
      <section className="sec nf">
        <div>
          <div className="eyebrow">404</div>
          <h1 className="h1"><Rich s={c.title} /></h1>
          <p className="lead">{c.lead}</p>
          <div className="row">
            <Link className="btn main" to="/">{c.home}</Link>
            <Link className="btn ghost" to="/explore">{c.explore}</Link>
          </div>
        </div>
      </section>
    </Page>
  )
}
