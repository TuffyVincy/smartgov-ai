import { useState } from 'react';
import { LanguageContext, TRANSLATIONS } from './languageConfig';

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState('en');
  const copy = TRANSLATIONS[language] || TRANSLATIONS.en;

  return (
    <LanguageContext.Provider value={{ language, setLanguage, copy }}>
      {children}
    </LanguageContext.Provider>
  );
}
