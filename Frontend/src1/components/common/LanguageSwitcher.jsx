import React from 'react';
import { useTranslation } from 'react-i18next';

const LanguageSwitcher = () => {
  const { i18n } = useTranslation();

  const languages = [
    { code: 'en', name: 'English' },
    { code: 'dr', name: 'Dari' },
    { code: 'ps', name: 'Pashto' }
  ];

  const currentLanguageName = languages.find(lang => lang.code === i18n.language)?.name || 'English';

  const changeLanguage = (langCode) => {
    i18n.changeLanguage(langCode);
    // Update HTML lang and dir attributes
    document.documentElement.lang = langCode;
    document.documentElement.dir = (langCode === 'dr' || langCode === 'ps') ? 'rtl' : 'ltr';
    // Store preference
    localStorage.setItem('i18nextLng', langCode);
  };

  return (
    <div className="language-switcher">
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        padding: '4px 8px',
        background: 'transparent',
        cursor: 'pointer',
        fontSize: '13px',
        fontWeight: '500',
        color: '#333'
      }}>
        <i className="fas fa-globe" style={{ fontSize: '14px', color: '#0f68bb' }}></i>
        <select 
          value={i18n.language || 'en'} 
          onChange={(e) => changeLanguage(e.target.value)}
          className="language-select"
          aria-label="Select language"
          style={{
            border: 'none',
            background: 'transparent',
            cursor: 'pointer',
            fontSize: '13px',
            fontWeight: '500',
            color: '#333',
            padding: '0',
            appearance: 'none',
            WebkitAppearance: 'none',
            outline: 'none'
          }}
        >
          {languages.map((lang) => (
            <option key={lang.code} value={lang.code}>
              {lang.name}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

export default LanguageSwitcher;

