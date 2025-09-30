import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

// Import all locale JSONs
import hi from './locales/hi.json';
import te from './locales/te.json';
import ta from './locales/ta.json';
import ml from './locales/ml.json';
import kn from './locales/kn.json';
import mr from './locales/mr.json';
import pa from './locales/pa.json';
import bn from './locales/bn.json';
import or from './locales/or.json';
import en from './locales/en.json';
import ur from './locales/ur.json';
import ar from './locales/ar.json';

const resources = {
  hi: { common: hi },
  te: { common: te },
  ta: { common: ta },
  ml: { common: ml },
  kn: { common: kn },
  mr: { common: mr },
  pa: { common: pa },
  bn: { common: bn },
  or: { common: or },
  en: { common: en },
  ur: { common: ur },
  ar: { common: ar },
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    lng: 'en', // Default to English
    fallbackLng: ['en', 'hi'], // Fallback to English, then Hindi
    ns: ['common'], // Default namespace
    defaultNS: 'common',
    interpolation: {
      escapeValue: false, // React handles XSS
    },
    detection: {
      order: ['querystring', 'localStorage', 'navigator', 'htmlTag'],
      caches: ['localStorage'],
      lookupQuerystring: 'lang',
    },
    debug: process.env.NODE_ENV !== 'production', // Enable debug in development
    missingKeyHandler: (lng, ns, key, fallbackValue) => {
      if (process.env.NODE_ENV !== 'production') {
        console.warn(`Missing translation for ${lng}:${ns}:${key}`);
      }
    },
  });

export default i18n;