import gsap from 'gsap'
import { $, $$, reduce, finePointer } from './env'

/**
 * Scroll reveals for a page or section (call inside useGSAP so they're reverted
 * on unmount): .rv blocks rise in, trust cards stagger, dashboard bars grow.
 * Also makes .btn elements gently follow the pointer, like the prototype.
 */
export function mountReveal(root) {
  if (!root) return () => {}
  if (!reduce) {
    $$('.rv', root).forEach((el) => gsap.from(el, {
      y: 46, opacity: 0, duration: 1.1, ease: 'power3.out', clearProps: 'transform,opacity',
      scrollTrigger: { trigger: el, start: 'top 88%' },
    }))
    const dash = $('#dash', root)
    if (dash) gsap.from($$('.bars i', dash), { scaleY: 0, stagger: 0.08, duration: 0.9, ease: 'back.out(1.6)', scrollTrigger: { trigger: dash, start: 'top 80%' } })
    $$('.tgrid', root).forEach((g) => $$('.tc', g).forEach((el, j) => gsap.from(el, {
      y: 60, opacity: 0, duration: 1, delay: j * 0.08, ease: 'power3.out', clearProps: 'transform,opacity',
      scrollTrigger: { trigger: g, start: 'top 85%' },
    })))
  }
  if (!finePointer || reduce) return () => {}
  const offs = $$('.btn', root).map((b) => {
    const move = (e) => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px,${(e.clientY - r.top - r.height / 2) * 0.3}px)` }
    const leave = () => { b.style.transform = '' }
    b.addEventListener('pointermove', move)
    b.addEventListener('pointerleave', leave)
    return () => { b.removeEventListener('pointermove', move); b.removeEventListener('pointerleave', leave) }
  })
  return () => offs.forEach((f) => f())
}
