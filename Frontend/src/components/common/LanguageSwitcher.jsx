import React from 'react';
import { useTranslation } from 'react-i18next';

const LanguageSwitcher = () => {
  const { i18n } = useTranslation();

  const languages = [
    { code: 'en', name: 'EN' },
    { code: 'dr', name: 'دری' },
    { code: 'ps', name: 'پښتو' }
  ];

  const currentLanguageName = languages.find(lang => lang.code === i18n.language)?.name || 'EN';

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
        gap: '3px',
        padding: '4px 8px',
        background: 'rgba(255, 255, 255, 0.1)',
        borderRadius: '8px',
        cursor: 'pointer',
        fontSize: '10px',
        fontWeight: '500',
        color: '#ffffff',
        border: '1px solid rgba(255, 255, 255, 0.3)',
        transition: 'all 0.3s ease',
        minWidth: '60px',
        maxWidth: '80px',
        width: '70px'
      }}>
        <i className="fas fa-globe" style={{ fontSize: '9px', color: '#ffffff' }}></i>
        <select 
          value={i18n.language || 'en'} 
          onChange={(e) => changeLanguage(e.target.value)}
          className="language-select"
          aria-label="Select language"
          style={{
            border: 'none',
            background: 'transparent',
            cursor: 'pointer',
            fontSize: '10px',
            fontWeight: '500',
            color: '#ffffff',
            padding: '0',
            appearance: 'none',
            WebkitAppearance: 'none',
            outline: 'none',
            minWidth: '35px',
            maxWidth: '45px',
            width: '40px'
          }}
        >
          {languages.map((lang) => (
            <option key={lang.code} value={lang.code} style={{ 
              color: '#0a4f9d',
              backgroundColor: '#f8fafc',
              padding: '6px 8px',
              fontSize: '11px',
              fontWeight: '500',
              border: '1px solid #e2e8f0',
              borderRadius: '4px',
              margin: '2px 0',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}>
              {lang.name}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

export default LanguageSwitcher;

