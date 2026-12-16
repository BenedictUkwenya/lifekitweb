import { MARK, MARK_VIEWBOX } from '../data/logo'

/** The LifeKit petal mark (same as the app icon). Takes its colour from `color`. */
export const Mark = ({ className = '' }) => (
  <svg className={`lkmark ${className}`.trim()} viewBox={MARK_VIEWBOX} aria-hidden="true" focusable="false">
    <path fill="currentColor" d={MARK} />
  </svg>
)

/** Logo lockup used in the nav and footer: the mark on a maroon tile, then the wordmark. */
export const Logo = () => (
  <>
    <span className="lkbadge"><Mark /></span>
    <span className="lkword">LifeKit</span>
  </>
)
