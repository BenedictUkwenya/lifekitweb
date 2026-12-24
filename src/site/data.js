// Visual data for the website. Words live in src/locales/site.en.json; this file
// holds what doesn't get translated: icons, photos, colours, routes, timings.

/** Service categories ("What do you need today?") and their pages under /explore/:slug. */
export const CATS = [
  { slug: 'accommodation', icon: 'apartment', ka: 'საცხოვრებელი', c1: '#3a7d8c', c2: '#1d3f4a', for: ['new', 'student'],
    find: ['home', 'hotel', 'visibility', 'contract', 'local_shipping', 'groups'] },
  { slug: 'documentation', icon: 'description', ka: 'დოკუმენტები', c1: '#b07a3a', c2: '#4a2d14', for: ['new', 'student'],
    find: ['badge', 'translate', 'verified', 'event_available', 'person_raised_hand', 'edit_document'] },
  { slug: 'interpreters', icon: 'translate', ka: 'თარჯიმანი', c1: '#5b6fd0', c2: '#232a5c', for: ['new'],
    find: ['account_balance', 'local_hospital', 'call', 'key', 'article', 'record_voice_over'] },
  { slug: 'transportation', icon: 'directions_car', ka: 'ტრანსპორტი', c1: '#3f9a6a', c2: '#173d2a', for: ['new', 'local'], soon: true,
    find: ['flight_land', 'airport_shuttle', 'local_shipping', 'landscape', 'shopping_bag', 'event_repeat'] },
  { slug: 'legal', icon: 'gavel', ka: 'იურისტი', c1: '#a3426a', c2: '#45142b', for: ['local'], soon: true,
    find: ['contract', 'business_center', 'badge', 'forum', 'fact_check', 'balance'] },
  { slug: 'communities', icon: 'groups', ka: 'ჯგუფები', for: ['student', 'local'], community: true,
    find: ['school', 'waving_hand', 'forum', 'hiking', 'family_restroom', 'restaurant'] },
]
export const catBySlug = (s) => CATS.find((c) => c.slug === s)
export const catPhoto = (slug) => `/site/cat-${slug}.webp`

/** Search words that point to a category (until real listings exist, search routes to the interest form). */
export const SEARCH_KEYS = [
  ['accommodation', /flat|apartment|room|house|rent|accommodation|stay|hostel|housing|ბინ|кварт|жиль/i],
  ['interpreters', /interpret|translator|language|თარჯიმ|перевод/i],
  ['documentation', /document|residen|visa|permit|paper|notary|apostil|translat|დოკუმენტ|документ/i],
  ['transportation', /taxi|driver|airport|transport|car|bus|moving|van|pickup|ტრანსპორტ|такси|трансфер/i],
  ['legal', /lawyer|legal|contract|court|company|იურისტ|юрист/i],
  ['communities', /community|group|friend|student|meetup|ჯგუფ|сообщест/i],
]

/** The six features in the "One platform" orbit (copy: features[]). */
export const FEATURES = [
  { i: 'travel_explore', ka: 'სერვისები', to: '/explore', sub: ['apartment', 'description', 'translate', 'directions_car', 'gavel', 'home_repair_service'], a1: 'rgba(242,194,122,.26)', a2: 'rgba(176,51,81,.24)' },
  { i: 'groups', ka: 'ჯგუფები', to: '/explore/communities', sub: ['school', 'flight_land', 'forum', 'sports_soccer', 'family_restroom', 'restaurant'], a1: 'rgba(224,86,127,.32)', a2: 'rgba(242,194,122,.16)' },
  { i: 'location_on', ka: 'ადგილები', to: '/georgia', sub: ['local_cafe', 'park', 'local_hospital', 'local_pharmacy', 'work', 'storefront'], a1: 'rgba(99,179,107,.28)', a2: 'rgba(58,166,160,.18)' },
  { i: 'sync_alt', ka: 'გაცვლა', to: '/skill-swap', sub: ['translate', 'palette', 'code', 'music_note', 'restaurant', 'fitness_center'], a1: 'rgba(91,123,224,.32)', a2: 'rgba(176,51,81,.2)' },
  { i: 'support_agent', ka: 'დამხმარეები', to: '/trust', sub: ['cleaning_services', 'handyman', 'menu_book', 'content_cut', 'child_care', 'local_shipping'], a1: 'rgba(240,138,75,.30)', a2: 'rgba(224,86,127,.16)' },
  { i: 'dynamic_feed', ka: 'ლენტები', to: '/how-it-works', sub: ['event', 'campaign', 'lightbulb', 'newspaper', 'storefront', 'work'], a1: 'rgba(126,196,232,.28)', a2: 'rgba(99,179,107,.16)' },
]

/** Hero: Gracy's minute. Lines come from home.hero.script[] in the same order. */
export const SCRIPT = [
  { d: 4.8, act: 'wave' },
  { d: 7.4, act: 'explain' },
  { d: 5.2, me: 1 },
  { d: 8.6, act: 'thumbs', ad: 2.6, fx: 'card' },
  { d: 6.4, act: 'point', fx: 'langs' },
  { d: 6.8 },
  { d: 7.4, act: 'wave', fx: 'cue' },
  { d: 7, hide: 1, act: 'turn', ad: 0.6 },
]
export const HERO_CHIPS = ['apartment', 'description', 'translate', 'groups']

/** Hero reel: every Georgia clip (about a minute). Labels: home.hero.reel[]. */
export const REEL = [
  { v: 'g0', ka: 'გერგეტი' }, { v: 'g1', ka: 'ძველი თბილისი' }, { v: 'g2', ka: 'ყაზბეგი' }, { v: 'g3', ka: 'ბათუმი' },
  { v: 'g4', ka: 'თბილისი' }, { v: 'g5', ka: 'კახეთი' }, { v: 'g6', ka: 'კავკასია' },
]
export const REEL_MOBILE = [0, 1, 3]

/** Georgia flight: clips per stop (stops copy: home.georgia.stops[]). */
export const GEO_CLIPS = ['g1', 'g2', 'g3', 'g5', 'g6']

/** Gracy demo answers link to real pages (copy: demo.items[].l). */
export const DEMO_LINKS = [
  [['apartment', '/explore/accommodation'], ['description', '/explore/documentation'], ['checklist', '/guides/georgia-arrival-checklist']],
  [['translate', '/explore/interpreters'], ['description', '/explore/documentation']],
  [['groups', '/explore/communities'], ['dynamic_feed', '/explore/communities']],
]

/** Interests a visitor can pick in the waitlist questionnaire. */
/** Waitlist "Where are you based?" answers, in the order of forms.places in the copy. */
export const PLACES = ['tbilisi', 'batumi', 'kutaisi', 'georgia_other', 'abroad']

export const INTERESTS = ['accommodation', 'documentation', 'interpreters', 'transportation', 'legal', 'communities', 'places', 'skills', 'opportunities']

/** Guides hub. Copy: guides.list[] in the same order. */
export const GUIDES = [
  { icon: 'apartment', topic: 'accommodation' },
  { icon: 'translate', topic: 'everyday' },
  { icon: 'directions_bus', topic: 'transport' },
  { icon: 'description', topic: 'documents' },
  { icon: 'school', topic: 'community' },
  { icon: 'gpp_maybe', topic: 'accommodation' },
]
export const GUIDE_TOPICS = ['moving', 'accommodation', 'documents', 'transport', 'community', 'everyday']

export const SWAP_IDEAS = [
  ['translate', 'palette'], ['music_note', 'restaurant'], ['code', 'fitness_center'],
  ['photo_camera', 'edit_note'], ['school', 'forum'], ['yard', 'handyman'],
]

export const CONTACT_EMAIL = 'hello@lifekithub.com'

/** The legal entity behind LifeKit (registry wording; Flitt and Apple compare it). */
export const COMPANY = {
  name: 'Rosclan LLC',
  idCode: '400486755',
  phone: '+995 574 007 342',
  phoneHref: 'tel:+995574007342',
}
