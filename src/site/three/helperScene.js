/**
 * "Have a service to offer?" in real 3D (three.js), loaded lazily by
 * sections/Helper3D.jsx. A phone runs the LifeKit Helper app; glossy objects
 * around it stand for what Helpers get: a verified shield, their own hours,
 * GEL paid directly, the 0% launch commission. A request card (HTML, so its text
 * stays crisp) pops out of the phone, is accepted and drops back in, and the
 * screen updates. Scroll assembles the scene; the pointer tilts it; hovering a
 * point on the left brings its object forward.
 */
import {
  ACESFilmicToneMapping, AdditiveBlending, CanvasTexture, ClampToEdgeWrapping, Color, CurvePath, CylinderGeometry,
  DirectionalLight, ExtrudeGeometry, Group, HemisphereLight, LineCurve3, Mesh, MeshBasicMaterial, MeshPhysicalMaterial,
  PerspectiveCamera, PMREMGenerator, QuadraticBezierCurve3, Scene, Shape, ShapeGeometry, SphereGeometry, Sprite,
  SpriteMaterial, SRGBColorSpace, TubeGeometry, Vector3, WebGLRenderer,
} from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import gsap from 'gsap'

const TAU = Math.PI * 2
const C = { maroon: '#89273B', rose: '#b3344f', pink: '#e0567f', gold: '#f2c27a', ink: '#1f1418', mute: '#7a666b', ok: '#1d7a50' }
const F = {
  ui: (w, px) => `${w} ${px}px Inter, "Segoe UI", system-ui, sans-serif`,
  head: (px) => `700 ${px}px Unbounded, Inter, sans-serif`,
  serif: (px) => `italic 400 ${px}px "Instrument Serif", Georgia, serif`,
  icon: (px) => `${px}px "Material Symbols Rounded"`,
}
const lerp = (a, b, t) => a + (b - a) * t
const clamp01 = (v) => Math.min(1, Math.max(0, v))
const outCubic = (t) => 1 - (1 - t) ** 3
const outBack = (t) => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt))

// ---------- phone proportions (world units) ----------
const PW = 0.92, PH = 1.94, PD = 0.07, PR = 0.135, BEV = 0.022
const SCW = PW - 0.08, SCH = PH - 0.08
const SW = 300, SH = Math.round((SW * SCH) / SCW) // phone screen, logical px (drawn at 2x)

// ---------- 2D canvas helpers for the textures ----------
const paper = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c.getContext('2d') }
function rr(x, X, Y, W, H, R) {
  x.beginPath()
  if (x.roundRect) x.roundRect(X, Y, W, H, R)
  else { x.moveTo(X + R, Y); x.arcTo(X + W, Y, X + W, Y + H, R); x.arcTo(X + W, Y + H, X, Y + H, R); x.arcTo(X, Y + H, X, Y, R); x.arcTo(X, Y, X + W, Y, R); x.closePath() }
}
function say(x, s, X, Y, font, fill, align = 'left', base = 'alphabetic', ls = 0) {
  x.font = font; x.fillStyle = fill; x.textAlign = align; x.textBaseline = base
  if ('letterSpacing' in x) x.letterSpacing = `${ls}px`
  x.fillText(s, X, Y)
  if ('letterSpacing' in x) x.letterSpacing = '0px'
}
// Icons are ligatures of the icon font: until it has loaded they would draw as words, so skip them (the scene repaints when fonts arrive).
let iconsIn = false
const iconFont = () => {
  if (!iconsIn) for (const f of document.fonts) if (f.status === 'loaded' && f.family.replace(/["']/g, '') === 'Material Symbols Rounded') { iconsIn = true; break }
  return iconsIn
}
const glyph = (x, name, X, Y, px, fill) => { if (iconFont()) say(x, name, X, Y, F.icon(px), fill, 'center', 'middle') }
function fit(x, s, max, font) {
  x.font = font
  if (x.measureText(s).width <= max) return s
  let t = s
  while (t.length > 1 && x.measureText(`${t}…`).width > max) t = t.slice(0, -1)
  return `${t.trimEnd()}…`
}
function wrap(x, s, max, font) {
  x.font = font
  const out = []
  let line = ''
  for (const w of String(s).split(' ')) {
    const t = line ? `${line} ${w}` : w
    if (line && x.measureText(t).width > max) { out.push(line); line = w } else line = t
  }
  if (line) out.push(line)
  return out
}
const grad = (x, x0, y0, x1, y1, stops) => { const g = x.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g }

/** The Helper app's home screen: requests this week, the new request, upcoming bookings. */
function drawScreen(x, c, st) {
  const W = SW
  x.setTransform(2, 0, 0, 2, 0, 0)
  x.fillStyle = grad(x, 0, 0, 0, SH, [[0, '#fdfaf8'], [1, '#f4e9e5']])
  x.fillRect(0, 0, W, SH)
  // status bar and the island
  say(x, '9:41', 44, 30, F.ui(600, 13.5), C.ink, 'center')
  x.fillStyle = C.ink
  ;[4, 6.5, 9, 11.5].forEach((h, i) => { rr(x, 214 + i * 4.6, 30 - h, 3, h, 1); x.fill() })
  x.strokeStyle = C.ink; x.lineWidth = 1.7; x.lineCap = 'round'
  ;[7.5, 4.6].forEach((r) => { x.beginPath(); x.arc(240, 30, r, -2.36, -0.78); x.stroke() })
  x.beginPath(); x.arc(240, 29, 1.4, 0, TAU); x.fill()
  rr(x, 252, 20.5, 21, 10.5, 3); x.globalAlpha = 0.4; x.lineWidth = 1.1; x.stroke(); x.globalAlpha = 1
  rr(x, 254, 22.5, 15, 6.5, 1.6); x.fill()
  x.fillStyle = '#0a0608'; rr(x, W / 2 - 44, 11, 88, 25, 12.5); x.fill()

  // header
  x.fillStyle = grad(x, 22, 58, 54, 90, [[0, '#c13c5c'], [1, '#6e1d30']])
  x.beginPath(); x.arc(38, 74, 17, 0, TAU); x.fill()
  glyph(x, 'storefront', 38, 75, 19, '#fff')
  say(x, c.hello, 64, 68, F.ui(500, 11), C.mute)
  say(x, fit(x, c.you, 160, F.ui(700, 15)), 64, 86, F.ui(700, 15), C.ink)
  glyph(x, 'notifications', 264, 74, 22, C.ink)
  if (!st.accepted) { x.fillStyle = C.pink; x.beginPath(); x.arc(272, 65, 4.2, 0, TAU); x.fill() }

  // requests this week
  x.save(); x.shadowColor = 'rgba(110, 29, 48, .35)'; x.shadowBlur = 18; x.shadowOffsetY = 8
  rr(x, 16, 102, 268, 138, 22); x.fillStyle = grad(x, 16, 102, 284, 240, [[0, '#ad3451'], [1, '#5e1828']]); x.fill(); x.restore()
  x.save(); rr(x, 16, 102, 268, 138, 22); x.clip()
  const hl = x.createRadialGradient(250, 104, 0, 250, 104, 150); hl.addColorStop(0, 'rgba(242,194,122,.38)'); hl.addColorStop(1, 'rgba(242,194,122,0)')
  x.fillStyle = hl; x.fillRect(16, 102, 268, 138); x.restore()
  say(x, c.week, 32, 127, F.ui(500, 11.5), 'rgba(255,255,255,.78)')
  say(x, c.sample.toUpperCase(), 268, 127, F.ui(700, 8), 'rgba(255,255,255,.5)', 'right', 'alphabetic', 1)
  const n = String(st.n)
  say(x, n, 31, 172, F.head(38), '#fff')
  x.font = F.head(38)
  const nw = x.measureText(n).width
  rr(x, 40 + nw, 148, 54, 22, 11); x.fillStyle = 'rgba(255,255,255,.16)'; x.fill()
  glyph(x, 'trending_up', 53 + nw, 159.5, 14, '#bff0d4')
  say(x, `+${st.n - 8}`, 63 + nw, 164, F.ui(700, 12), '#fff')
  ;[40, 62, 35, 80, st.accepted ? 74 : 55, 100, 70].forEach((v, i) => {
    const h = v * 0.4
    rr(x, 32 + i * 34.5, 226 - h, 22, h, 6)
    x.fillStyle = i === 5 ? C.gold : i === 4 && st.accepted ? 'rgba(255,255,255,.7)' : 'rgba(255,255,255,.3)'
    x.fill()
  })

  // the new request
  x.save(); x.shadowColor = 'rgba(80, 25, 40, .12)'; x.shadowBlur = 20; x.shadowOffsetY = 6
  rr(x, 16, 254, 268, 142, 22); x.fillStyle = '#fff'; x.fill(); x.restore()
  if (st.accepted) {
    glyph(x, 'check_circle', 36, 276, 16, C.ok)
    say(x, c.accepted.toUpperCase(), 50, 280, F.ui(700, 10), C.ok, 'left', 'alphabetic', 1.2)
  } else {
    x.fillStyle = C.pink; x.beginPath(); x.arc(35, 276, 4, 0, TAU); x.fill()
    say(x, c.req[0].toUpperCase(), 46, 280, F.ui(700, 10), '#c13c5c', 'left', 'alphabetic', 1.2)
    say(x, c.now, 266, 280, F.ui(500, 10.5), C.mute, 'right')
  }
  const lines = wrap(x, c.req[1], 232, F.ui(700, 15.5)).slice(0, 2)
  lines.forEach((l, i) => say(x, l, 32, 304 + i * 19, F.ui(700, 15.5), C.ink))
  const sy = 304 + lines.length * 19
  glyph(x, 'schedule', 39, sy - 4.5, 13, C.mute)
  say(x, fit(x, c.req[2], 210, F.ui(500, 12)), 50, sy, F.ui(500, 12), C.mute)
  const by = sy + 12
  if (st.accepted) {
    rr(x, 32, by, 236, 32, 16); x.fillStyle = '#e6f4ec'; x.fill()
    glyph(x, 'event_available', 52, by + 16, 16, C.ok)
    say(x, fit(x, c.added, 190, F.ui(600, 12)), 66, by + 20.5, F.ui(600, 12), C.ok)
  } else {
    rr(x, 32, by, 110, 32, 16); x.strokeStyle = '#e6d8db'; x.lineWidth = 1.4; x.stroke()
    say(x, c.decline, 87, by + 20.5, F.ui(600, 12.5), C.mute, 'center')
    rr(x, 150, by, 118, 32, 16); x.fillStyle = grad(x, 150, by, 268, by + 32, [[0, '#c13c5c'], [1, C.maroon]]); x.fill()
    say(x, c.accept, 209, by + 20.5, F.ui(700, 12.5), '#fff', 'center')
  }

  // upcoming
  say(x, c.upcoming, 20, 424, F.ui(700, 13.5), C.ink)
  const rows = st.accepted ? [[c.r1, 'translate', true], [c.r2, 'flight_land']] : [[c.r2, 'flight_land'], [c.r3, 'description']]
  rows.forEach(([[a, b, t], ic, fresh], i) => {
    const y = 436 + i * 54
    rr(x, 16, y, 268, 46, 15); x.fillStyle = fresh ? '#fff3f5' : '#fff'; x.fill()
    if (fresh) { x.strokeStyle = 'rgba(193,60,92,.4)'; x.lineWidth = 1.2; x.stroke() }
    rr(x, 26, y + 7, 32, 32, 10); x.fillStyle = '#f6e6ea'; x.fill()
    glyph(x, ic, 42, y + 23, 17, C.maroon)
    say(x, fit(x, a, 136, F.ui(700, 12.5)), 68, y + 20, F.ui(700, 12.5), C.ink)
    say(x, fit(x, b, 136, F.ui(500, 10.5)), 68, y + 35, F.ui(500, 10.5), C.mute)
    say(x, t, 272, y + 27, F.ui(600, 11), C.ink, 'right')
  })

  // the money facts
  const chip = (y, ic, s, bg, fg) => {
    const f = F.ui(600, 10.5), txt = fit(x, s, 226, f)
    x.font = f
    rr(x, 16, y, Math.min(268, x.measureText(txt).width + 40), 26, 13); x.fillStyle = bg; x.fill()
    glyph(x, ic, 30, y + 13, 14, fg)
    say(x, txt, 42, y + 17, f, fg)
  }
  chip(548, 'percent', c.comm, 'rgba(242,194,122,.32)', '#7a4a12')
  chip(580, 'payments', c.paid, 'rgba(137,39,59,.08)', C.maroon)

  // tab bar
  const ty = SH - 58
  x.fillStyle = 'rgba(255,255,255,.94)'; x.fillRect(0, ty, W, 58)
  x.fillStyle = 'rgba(80,25,40,.08)'; x.fillRect(0, ty, W, 1)
  ;['home', 'calendar_month', 'chat_bubble', 'person'].forEach((ic, i) => glyph(x, ic, 45 + i * 70, ty + 23, 21, i ? '#b9a7ac' : C.maroon))
  rr(x, W / 2 - 50, SH - 9, 100, 4, 2); x.fillStyle = C.ink; x.fill()
}

function drawCalendar(x, c) {
  const W = 512, H = 548
  x.fillStyle = '#fbf6f2'; x.fillRect(0, 0, W, H)
  x.fillStyle = grad(x, 0, 0, 0, 176, [[0, '#bf3a58'], [1, '#7d2338']]); x.fillRect(0, 0, W, 176)
  ;[150, 362].forEach((cx) => { x.fillStyle = 'rgba(40,6,16,.35)'; x.beginPath(); x.arc(cx, 44, 13, 0, TAU); x.fill() })
  say(x, String(c.day).toUpperCase(), W / 2, 136, F.head(62), '#fff', 'center', 'alphabetic', 4)
  say(x, c.time, W / 2, 348, F.head(100), C.ink, 'center')
  say(x, fit(x, c.hours, 440, F.ui(600, 48)), W / 2, 446, F.ui(600, 48), '#6a565b', 'center')
}

function drawToken(x, c) {
  const W = 512
  x.fillStyle = grad(x, 0, 0, W, W, [[0, '#c33d5d'], [1, '#5a1626']]); x.fillRect(0, 0, W, W)
  const g = x.createRadialGradient(150, 110, 0, 150, 110, 380); g.addColorStop(0, 'rgba(255,255,255,.24)'); g.addColorStop(1, 'rgba(255,255,255,0)')
  x.fillStyle = g; x.fillRect(0, 0, W, W)
  say(x, fit(x, String(c.rateTop).toUpperCase(), 420, F.ui(700, 30)), W / 2, 136, F.ui(700, 30), 'rgba(255,255,255,.74)', 'center', 'alphabetic', 6)
  say(x, c.rate, W / 2, 338, F.head(172), grad(x, 0, 190, 0, 340, [[0, '#fde7bd'], [1, '#e8a65a']]), 'center')
  say(x, fit(x, c.rateSub, 440, F.serif(72)), W / 2, 428, F.serif(72), '#f6cf8e', 'center')
}

function drawCoin(x) {
  const W = 512, r = W / 2
  const g = x.createRadialGradient(r * 0.72, r * 0.62, 10, r, r, r)
  g.addColorStop(0, '#fff2cf'); g.addColorStop(0.55, '#f1c27a'); g.addColorStop(1, '#c4863a')
  x.fillStyle = g; x.fillRect(0, 0, W, W)
  x.strokeStyle = 'rgba(150, 95, 30, .5)'; x.lineWidth = 12; x.beginPath(); x.arc(r, r, r - 44, 0, TAU); x.stroke()
  // cylinder caps map u along z and v along x: draw the sign a quarter-turn back so it stands upright
  x.save(); x.translate(r, r); x.rotate(-Math.PI / 2)
  say(x, '₾', 0, 8, F.ui(700, 250), 'rgba(132, 78, 22, .88)', 'center', 'middle')
  x.restore()
}

function drawGlow(x) {
  const g = x.createRadialGradient(128, 128, 0, 128, 128, 128)
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)')
  x.fillStyle = g; x.fillRect(0, 0, 256, 256)
}

function drawGlare(x) {
  x.fillStyle = grad(x, 0, 0, 512, 512, [[0, 'rgba(255,255,255,0)'], [0.4, 'rgba(255,255,255,0)'], [0.47, 'rgba(255,255,255,.5)'], [0.52, 'rgba(255,255,255,.14)'], [0.62, 'rgba(255,255,255,0)'], [1, 'rgba(255,255,255,0)']])
  x.fillRect(0, 0, 512, 512)
}

// ---------- geometry ----------
function rrShape(w, h, r) {
  const s = new Shape(), x = -w / 2, y = -h / 2
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0)
  s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2)
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI)
  s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5)
  return s
}
/** ShapeGeometry UVs are raw coordinates; map them onto 0..1 so a texture covers the shape. */
function unitUV(geo) {
  geo.computeBoundingBox()
  const b = geo.boundingBox, p = geo.attributes.position, uv = geo.attributes.uv
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - b.min.x) / (b.max.x - b.min.x), (p.getY(i) - b.min.y) / (b.max.y - b.min.y))
  uv.needsUpdate = true
  return geo
}
function shieldShape() {
  const s = new Shape()
  s.moveTo(0, 0.5)
  s.bezierCurveTo(0.16, 0.42, 0.32, 0.4, 0.44, 0.39)
  s.bezierCurveTo(0.45, 0.02, 0.38, -0.3, 0, -0.56)
  s.bezierCurveTo(-0.38, -0.3, -0.45, 0.02, -0.44, 0.39)
  s.bezierCurveTo(-0.32, 0.4, -0.16, 0.42, 0, 0.5)
  return s
}
function checkPath() {
  const a = new Vector3(-0.19, 0.0, 0), b1 = new Vector3(-0.085, -0.1, 0), b = new Vector3(-0.06, -0.125, 0), b2 = new Vector3(-0.035, -0.1, 0), c = new Vector3(0.2, 0.16, 0)
  const p = new CurvePath()
  p.add(new LineCurve3(a, b1)); p.add(new QuadraticBezierCurve3(b1, b, b2)); p.add(new LineCurve3(b2, c))
  return p
}

/**
 * @param {{ canvas: HTMLCanvasElement, card?: HTMLElement, copy: object, reduce?: boolean }} o
 */
export async function createHelperScene({ canvas, card, copy, reduce = false }) {
  const own = [] // everything to dispose
  const keep = (o) => (own.push(o), o)
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.02
  const scene = new Scene()
  const pmrem = new PMREMGenerator(renderer)
  const envMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environment = envMap
  scene.environmentIntensity = 0.62
  const camera = new PerspectiveCamera(28, 1, 0.1, 60)

  // lights: warm key, rose and gold rims from behind for the edges
  scene.add(new HemisphereLight(0xffe8ef, 0x1a0710, 0.55))
  const key = new DirectionalLight(0xfff0e2, 2.3); key.position.set(2.5, 3.5, 5)
  const rim = new DirectionalLight(0xff4d85, 4.2); rim.position.set(-4, 1.5, -2.5)
  const rim2 = new DirectionalLight(0xf2c27a, 2.6); rim2.position.set(4, -1.5, -2)
  scene.add(key, rim, rim2)

  // fonts first, so the canvases draw with Inter / Unbounded / the icon font
  const want = [F.ui(400, 20), F.ui(500, 20), F.ui(600, 20), F.ui(700, 20), F.head(20), F.serif(20), F.icon(24)]
  const fontsIn = Promise.all(want.map((f) => document.fonts.load(f).catch(() => null)))
  await Promise.race([fontsIn, new Promise((r) => setTimeout(r, 2500))])

  const aniso = renderer.capabilities.getMaxAnisotropy()
  const canvasTex = (x) => { const t = keep(new CanvasTexture(x.canvas)); t.colorSpace = SRGBColorSpace; t.anisotropy = aniso; return t }
  const st = { accepted: false, n: 12 }
  let c = copy
  const sx = paper(SW * 2, SH * 2), calx = paper(512, 548), tokx = paper(512, 512), coinx = paper(512, 512), glowx = paper(256, 256), glarex = paper(512, 512)
  const screenTex = canvasTex(sx), calTex = canvasTex(calx), tokTex = canvasTex(tokx), coinTex = canvasTex(coinx), glowTex = canvasTex(glowx), glareTex = canvasTex(glarex)
  glareTex.wrapS = glareTex.wrapT = ClampToEdgeWrapping
  const paint = () => {
    drawScreen(sx, c, st); screenTex.needsUpdate = true
    drawCalendar(calx, c.tile); calTex.needsUpdate = true
    drawToken(tokx, c.tile); tokTex.needsUpdate = true
  }
  drawCoin(coinx); drawGlow(glowx); drawGlare(glarex)
  paint()

  // ---------- materials ----------
  const M = {
    frame: keep(new MeshPhysicalMaterial({ color: 0x8a3a4e, metalness: 0.88, roughness: 0.24, clearcoat: 0.7, clearcoatRoughness: 0.16 })),
    glass: keep(new MeshPhysicalMaterial({ color: 0x050304, roughness: 0.1, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.04 })),
    rose: keep(new MeshPhysicalMaterial({ color: 0xb3344f, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1, sheen: 0.5, sheenColor: new Color(0xff8fa8), sheenRoughness: 0.4 })),
    gold: keep(new MeshPhysicalMaterial({ color: 0xf0bd6a, metalness: 1, roughness: 0.22, clearcoat: 0.5, clearcoatRoughness: 0.15 })),
    ivory: keep(new MeshPhysicalMaterial({ color: 0xfbf5f1, roughness: 0.38, clearcoat: 0.9, clearcoatRoughness: 0.18 })),
    coinFace: keep(new MeshPhysicalMaterial({ map: coinTex, metalness: 1, roughness: 0.28, clearcoat: 0.5 })),
    cal: keep(new MeshPhysicalMaterial({ map: calTex, roughness: 0.38, clearcoat: 0.9, clearcoatRoughness: 0.18 })),
    tok: keep(new MeshPhysicalMaterial({ map: tokTex, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1 })),
    screen: keep(new MeshBasicMaterial({ map: screenTex, toneMapped: false })),
    glare: keep(new MeshBasicMaterial({ map: glareTex, transparent: true, opacity: 0.28, blending: AdditiveBlending, depthWrite: false, toneMapped: false })),
  }
  const mesh = (geo, mat) => new Mesh(keep(geo), mat)

  const root = new Group()
  scene.add(root)
  const glow = (color, size, pos, opacity) => {
    const s = new Sprite(keep(new SpriteMaterial({ map: glowTex, color, transparent: true, opacity, blending: AdditiveBlending, depthWrite: false, toneMapped: false })))
    s.scale.set(size, size, 1); s.position.set(...pos)
    return s
  }
  root.add(glow(0xb3344f, 3.8, [0.15, 0.1, -1.3], 0.5), glow(0xf2c27a, 1.7, [1.15, -0.85, -0.5], 0.22), glow(0xe0567f, 1.5, [-1.2, 0.1, -0.4], 0.2))

  // ---------- the phone ----------
  const phone = new Group()
  const body = new ExtrudeGeometry(rrShape(PW - BEV * 2, PH - BEV * 2, PR - BEV), { depth: PD, bevelEnabled: true, bevelThickness: BEV, bevelSize: BEV, bevelSegments: 8, curveSegments: 40 })
  body.translate(0, 0, -PD / 2)
  phone.add(mesh(body, M.frame))
  const zf = PD / 2 + BEV
  const front = unitUV(new ShapeGeometry(rrShape(PW - 0.014, PH - 0.014, PR - 0.008), 40)); front.translate(0, 0, zf + 0.0008)
  phone.add(mesh(front, M.glass))
  const scr = unitUV(new ShapeGeometry(rrShape(SCW, SCH, PR - 0.04), 40)); scr.translate(0, 0, zf + 0.0016)
  phone.add(mesh(scr, M.screen))
  const glare = scr.clone(); glare.translate(0, 0, 0.001)
  phone.add(mesh(glare, M.glare))
  // side buttons
  const side = (h, y, right) => { const b = mesh(new RoundedBoxGeometry(0.016, h, 0.034, 3, 0.007), M.frame); b.position.set(right ? PW / 2 + 0.004 : -PW / 2 - 0.004, y, 0); phone.add(b) }
  side(0.22, 0.36, true); side(0.08, 0.6, false); side(0.15, 0.4, false); side(0.15, 0.2, false)
  root.add(phone)

  // ---------- what Helpers get ----------
  const shield = new Group()
  const sg = new ExtrudeGeometry(shieldShape(), { depth: 0.1, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.06, bevelSegments: 10, curveSegments: 48 })
  sg.center()
  shield.add(mesh(sg, M.rose))
  const ck = new Group()
  ck.add(mesh(new TubeGeometry(checkPath(), 48, 0.052, 16, false), M.gold))
  const cap = keep(new SphereGeometry(0.052, 20, 12))
  ;[[-0.19, 0], [0.2, 0.16]].forEach(([x, y]) => { const m = new Mesh(cap, M.gold); m.position.set(x, y, 0); ck.add(m) })
  ck.position.set(0.01, 0.02, 0.14)
  shield.add(ck)

  const cal = mesh(new RoundedBoxGeometry(0.56, 0.6, 0.11, 5, 0.05), [M.ivory, M.ivory, M.ivory, M.ivory, M.cal, M.ivory])
  const calG = new Group(); calG.add(cal)

  const tok = mesh(new RoundedBoxGeometry(0.52, 0.52, 0.12, 5, 0.055), [M.rose, M.rose, M.rose, M.rose, M.tok, M.rose])
  const tokG = new Group(); tokG.add(tok)

  const coins = new Group()
  const cg = keep(new CylinderGeometry(0.2, 0.2, 0.055, 64, 1))
  const coin = (x, y, z) => { const m = new Mesh(cg, [M.gold, M.coinFace, M.coinFace]); m.position.set(x, y, z); coins.add(m); return m }
  coin(0, 0, 0); coin(0.022, 0.06, -0.012)
  const hop = coin(-0.014, 0.12, 0.01)
  const stand = coin(0.34, 0.16, 0.06); stand.rotation.set(Math.PI / 2 - 0.05, 0, 0.32)

  // a few glossy beads for depth
  const bead = keep(new SphereGeometry(1, 32, 16))
  const beads = [[-0.36, -1.28, 0.35, 0.055, M.rose], [0.62, 1.24, 0.2, 0.045, M.gold], [-1.38, 0.9, -0.35, 0.07, M.rose], [1.45, -0.18, -0.55, 0.06, M.ivory], [0.18, -1.38, 0.6, 0.035, M.gold]].map(([x, y, z, r, m]) => {
    const b = new Mesh(bead, m); b.position.set(x, y, z); b.scale.setScalar(r); root.add(b); return b
  })

  // rest poses (root space); d = when it arrives as the scene assembles
  const SAT = [
    { o: shield, p: [-1.0, 0.0, 0.32], r: [0.12, 0.5, 0.14], s: 0.54, d: 0.16 },
    { o: calG, p: [1.0, 0.66, -0.1], r: [0.1, -0.55, 0.07], s: 0.9, d: 0.24 },
    { o: coins, p: [0.84, -0.88, 0.42], r: [0.42, -0.35, 0.06], s: 0.86, d: 0.32 },
    { o: tokG, p: [-0.86, -0.98, 0.48], r: [-0.12, 0.44, -0.12], s: 0.86, d: 0.4 },
  ]
  SAT.forEach((s) => root.add(s.o))
  const FOCUS = [[phone], [shield], [calG, coins], [tokG]] // the four points on the left, in order
  const fw = new Map([phone, shield, calG, coins, tokG].map((o) => [o, 0]))

  // ---------- state ----------
  const ptr = { x: 0, y: 0, tx: 0, ty: 0 }
  let intro = reduce ? 1 : 0, introT = intro, focus = -1, w = 0, h = 0, running = false, last = 0, storyOn = false
  const S = { show: 0, press: 0, flip: 0, home: 0, coin: 0 }
  const setScreen = (accepted) => { st.accepted = accepted; st.n = accepted ? 13 : 12; paint() }

  const story = gsap.timeline({ repeat: -1, repeatDelay: 1, paused: true })
  story.call(() => setScreen(false))
    .set(S, { show: 0, press: 0, flip: 0, home: 0, coin: 0 })
    .to(S, { show: 1, duration: 0.9, ease: 'back.out(1.4)' }, 0.5)
    .to(S, { press: 1, duration: 0.12, ease: 'power2.in' }, 2.4)
    .to(S, { press: 0, duration: 0.25, ease: 'power2.out' }, 2.52)
    .to(S, { flip: 1, duration: 0.75, ease: 'power3.inOut' }, 2.6)
    .to(S, { home: 1, duration: 0.6, ease: 'power3.in' }, 4.5)
    .call(() => setScreen(true), null, 5.05)
    .to(S, { coin: 1, duration: 1.2, ease: 'none' }, 5.15)
    .to({}, { duration: 2.4 })

  // the request card follows two 3D anchors: the phone's island and its spot in front
  const v = new Vector3(), island = new Vector3(), spot = new Vector3()
  const ISLAND = new Vector3(0, PH / 2 - 0.1, PD / 2 + 0.05), SPOT = new Vector3(-0.5, 1.12, 0.7)
  let cw = 0, ch = 0
  const project = (p, out) => { v.copy(p).project(camera); out.x = (v.x * 0.5 + 0.5) * w; out.y = (0.5 - v.y * 0.5) * h; return out }
  const a2 = { x: 0, y: 0 }, b2 = { x: 0, y: 0 }
  const placeCard = () => {
    if (!card) return
    const k = reduce ? 1 : S.show * (1 - S.home)
    if (k < 0.001) { card.style.opacity = '0'; return }
    phone.updateWorldMatrix(true, false)
    project(phone.localToWorld(island.copy(ISLAND)), a2)
    project(root.localToWorld(spot.copy(SPOT)), b2)
    const t = reduce ? 1 : lerp(S.show, 0, S.home)
    // keep the card inside the scene: past its edge it would cover the text column
    const x = Math.min(Math.max(lerp(a2.x, b2.x, t), cw / 2 + 6), w - cw / 2 - 6), y = Math.max(lerp(a2.y, b2.y, t), ch / 2 + 6), sc = lerp(0.3, 1, t)
    card.style.opacity = String(Math.min(1, k * 1.8))
    card.style.transform = `translate3d(${(x - cw / 2).toFixed(1)}px, ${(y - ch / 2).toFixed(1)}px, 0) perspective(900px) rotateY(${(ptr.x * 14).toFixed(2)}deg) rotateX(${(-ptr.y * 10).toFixed(2)}deg) scale(${sc.toFixed(3)})`
    card.style.setProperty('--flip', `${(S.flip * 180).toFixed(1)}deg`)
    card.style.setProperty('--press', S.press.toFixed(3))
  }

  const frame = (now) => {
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016), t = now / 1000
    last = now
    intro = reduce ? 1 : damp(intro, introT, 5, dt)
    ptr.x = damp(ptr.x, ptr.tx, 3.2, dt); ptr.y = damp(ptr.y, ptr.ty, 3.2, dt)
    const e = outCubic(clamp01(intro)), bob = reduce ? 0 : 1
    root.rotation.set(-0.02 + ptr.y * 0.22, ptr.x * 0.42, 0)

    for (const [o, f] of fw) {
      const want = focus < 0 ? 0 : FOCUS[focus].includes(o) ? 1 : -1
      fw.set(o, damp(f, want, 7, dt))
    }
    const lift = (o) => { const f = fw.get(o); return { s: 1 + 0.16 * Math.max(f, 0) - 0.1 * Math.max(-f, 0), z: 0.2 * Math.max(f, 0) } }

    // phone: rises and turns toward you as the section scrolls in, then floats
    const pf = lift(phone)
    phone.position.set(0.06, lerp(-1.1, 0, e) + Math.sin(t * 0.8) * 0.03 * bob, lerp(-0.8, 0, e) + pf.z)
    phone.rotation.set(lerp(0.75, 0.07, e) + Math.sin(t * 0.5) * 0.015 * bob, lerp(-1.5, -0.44, e) + Math.sin(t * 0.42) * 0.05 * bob, lerp(0.12, 0.025, e))
    phone.scale.setScalar(lerp(0.85, 1, e) * pf.s)
    M.glare.map.offset.set(-(phone.rotation.y + root.rotation.y) * 0.55 - 0.05, 0)

    SAT.forEach((s, i) => {
      const k = clamp01((intro - s.d) / 0.5), q = outBack(k), lf = lift(s.o)
      const ph = i * 1.7
      s.o.position.set(
        lerp(phone.position.x, s.p[0], q),
        lerp(phone.position.y, s.p[1], q) + Math.sin(t * 1.05 + ph) * 0.045 * bob,
        lerp(-0.6, s.p[2], q) + lf.z,
      )
      s.o.rotation.set(s.r[0] + Math.cos(t * 0.6 + ph) * 0.06 * bob, s.r[1] + (1 - q) * 2.6 + Math.sin(t * 0.7 + ph) * 0.12 * bob, s.r[2])
      s.o.scale.setScalar(Math.max(0.001, s.s * lerp(0.15, 1, q) * lf.s))
    })
    beads.forEach((b, i) => { b.position.y += Math.sin(t * 0.9 + i * 2.1) * 0.0009 * bob; b.visible = intro > 0.5 })

    // the top coin hops and flips once per request
    hop.position.y = 0.12 + Math.sin(Math.PI * S.coin) * 0.42
    hop.rotation.x = S.coin * TAU

    placeCard()
    if (!storyOn && !reduce && intro > 0.8 && running) { storyOn = true; story.restart() }
    renderer.render(scene, camera)
  }

  const resize = () => {
    w = canvas.clientWidth; h = canvas.clientHeight
    if (!w || !h) return
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, w < 700 ? 1.5 : 2))
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    const tn = Math.tan((camera.fov * Math.PI) / 360)
    camera.position.set(0, 0, Math.max(2.95 / (2 * tn), 3.0 / (2 * tn * camera.aspect)) + 0.35)
    camera.lookAt(0, 0, 0)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    if (card) { cw = card.offsetWidth; ch = card.offsetHeight }
    if (!running) frame(performance.now())
  }
  resize()
  if (reduce) { S.show = 1; setScreen(false) }
  let gone = false
  fontsIn.then(() => { if (!gone) { paint(); if (!running) frame(performance.now()) } }) // a slow font finished after the first paint

  return {
    setIntro(p) { introT = p; if (!running) frame(performance.now()) },
    setPointer(x, y) { ptr.tx = x; ptr.ty = y },
    setFocus(i) { focus = i },
    setCopy(next) { c = next; paint(); if (card) { cw = card.offsetWidth; ch = card.offsetHeight } },
    resize,
    play() {
      if (running || reduce) return
      running = true; last = 0
      renderer.setAnimationLoop(frame)
      if (storyOn) story.resume()
    },
    pause() {
      running = false
      renderer.setAnimationLoop(null)
      story.pause()
    },
    dispose() {
      gone = true
      this.pause()
      story.kill()
      own.forEach((o) => o.dispose?.())
      envMap.dispose(); pmrem.dispose()
      renderer.dispose()
    },
  }
}
