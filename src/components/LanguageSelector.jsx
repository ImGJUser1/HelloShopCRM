import React from 'react';
import { useTranslation } from 'react-i18next';

const languages = [
  { code: 'hi', label: 'हिन्दी' },
  { code: 'te', label: 'తెలుగు' },
  { code: 'ta', label: 'தமிழ்' },
  { code: 'bn', label: 'বাংলা' },
  { code: 'gu', label: 'ગુજરાતી' },
  { code: 'kn', label: 'ಕನ್ನಡ' },
  { code: 'ml', label: 'മലയാളം' },
  { code: 'mr', label: 'मराठी' },
  { code: 'or', label: 'ଓଡ଼ିଆ' },
  { code: 'pa', label: 'ਪੰਜਾਬੀ' },
  { code: 'as', label: 'অসমীয়া' },
  { code: 'sd', label: 'سنڌي' },
  { code: 'ur', label: 'اردو' },
  { code: 'ne', label: 'नेपाली' },
  { code: 'bh', label: 'भोजपुरी' },
  { code: 'mai', label: 'मइथिली' },
  { code: 'sa', label: 'संस्कृतम्' },
  { code: 'ks', label: 'کٲشُر' },
  { code: 'sdh', label: 'سورانی' },
  { code: 'kha', label: 'खासी' },
  { code: 'kok', label: 'कोंकणी' },
  { code: 'gon', label: 'गोंडी' },
  { code: 'bho', label: 'भोजपुरी' },
  { code: 'raj', label: 'राजस्थानी' },
  { code: 'dog', label: 'डोगरी' },
  { code: 'sat', label: 'संताली' },
  { code: 'mni', label: 'মণিপুরী' },
  { code: 'lus', label: 'लुशाई' }
];

export default function LanguageSelector() {
  const { i18n, t } = useTranslation();

  const handleChange = (e) => {
    const selectedLang = e.target.value;
    i18n.changeLanguage(selectedLang);
    localStorage.setItem('selectedLanguage', selectedLang);
  };

  return (
    <div className="language-selector">
      <label htmlFor="language-select" className="mr-2">{t('languageSelectLabel') || 'Select Language:'}</label>
      <select id="language-select" onChange={handleChange} value={i18n.language}>
        {languages.map(({ code, label }) => (
          <option key={code} value={code}>
            {label}
          </option>
        ))}
      </select>
    </div>
  );
}
