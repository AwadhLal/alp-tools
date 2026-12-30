import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './en.json';
import hi from './hi.json';

const LANG_KEY = 'alp-tools-lang';

function getInitialLanguage() {
  if (typeof window === 'undefined') return 'en';
  const stored = localStorage.getItem(LANG_KEY);
  return stored === 'hi' ? 'hi' : 'en';
}

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    hi: { translation: hi },
  },
  lng: getInitialLanguage(),
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
});

i18n.on('languageChanged', (lng) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(LANG_KEY, lng);
    document.documentElement.lang = lng;
  }
});

export default i18n;
