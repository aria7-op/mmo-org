import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import Backend from 'i18next-http-backend';

// Try to load from public first (for production), fallback to src (for development)
const loadPath = import.meta.env.DEV 
  ? '/locales/{{lng}}.json' 
  : '/locales/{{lng}}.json';

i18n
  .use(Backend) // Load translations from public folder
  .use(LanguageDetector) // Detects user language
  .use(initReactI18next) // Passes i18n down to react-i18next
  .init({
    backend: {
      loadPath: loadPath,
    },
    fallbackLng: 'en', // Default language
    supportedLngs: ['en', 'dr', 'ps'], // Supported languages
    debug: false,
    
    interpolation: {
      escapeValue: false // React already escapes values
    },
    
    detection: {
      // Order of language detection methods
      order: ['localStorage', 'navigator', 'htmlTag'],
      // Cache user language on
      caches: ['localStorage'],
      // Keys used to store language preference
      lookupLocalStorage: 'i18nextLng'
    }
  });

export default i18n;


