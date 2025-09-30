import { useEffect, useState } from 'react';

const useDetectLanguage = () => {
  const [language, setLanguage] = useState('en');

  useEffect(() => {
    const deviceLang = navigator.language?.substring(0, 2) || 'en';

    fetch('https://ipapi.co/json/')
      .then(res => res.json())
      .then(data => {
        if (data?.languages) {
          const langCode = data.languages.split(',')[0].substring(0, 2);
          setLanguage(langCode || deviceLang);
        } else {
          setLanguage(deviceLang);
        }
      })
      .catch(() => setLanguage(deviceLang));
  }, []);

  return language;
};

export default useDetectLanguage;
