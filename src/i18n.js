import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import LanguageDetector from 'i18next-browser-languagedetector'

import en from './locales/en.json'
import ka from './locales/ka.json'
import ru from './locales/ru.json'
// Plans page copy lives in its own files (namespace "plans" inside translation).
import plansEn from './locales/plans.en.json'
import plansKa from './locales/plans.ka.json'
import plansRu from './locales/plans.ru.json'
import inviteEn from './locales/invite.en.json'
import inviteKa from './locales/invite.ka.json'
import inviteRu from './locales/invite.ru.json'

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: { ...en, plans: plansEn, invite: inviteEn } },
      ka: { translation: { ...ka, plans: plansKa, invite: inviteKa } },
      ru: { translation: { ...ru, plans: plansRu, invite: inviteRu } },
    },
    fallbackLng: 'en',
    supportedLngs: ['en', 'ka', 'ru'],
    detection: {
      order: ['querystring', 'localStorage', 'navigator'],
      lookupQuerystring: 'lng',
      caches: ['localStorage'],
      lookupLocalStorage: 'lifekit_lang',
    },
    interpolation: {
      escapeValue: false,
    },
  })

export default i18n
