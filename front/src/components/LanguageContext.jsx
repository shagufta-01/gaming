import React, { useContext, useEffect, useState } from 'react';
import en from "../components/translate/en.json"
import hi from "../components/translate/hi.json"


const LanguageContext = React.createContext();

export const useLanguage = () => {
  return useContext(LanguageContext);
};

export const LanguageProvider = ({ children }) => {
  const initialLanguage = localStorage.getItem('language') || 'hi';

  const [language, setLanguage] = useState(initialLanguage);

  const toggleLanguage = () => {
    setLanguage(prevLanguage => prevLanguage === 'en' ? 'hi' : 'en');
  };
  const changeLanguage = (lang) => {
    setLanguage(lang);
    localStorage.setItem('language', lang);
  };

  useEffect(() => {
    localStorage.setItem('language', language);
  }, [language]);

  const translate = (key, lang) => {
    switch (lang) {
      case 'en':
        return en[key] || key;
      case 'hi':
        return hi[key] || key;
      default:
        return key;
    }
  };

  return (
    <LanguageContext.Provider value={{ language, changeLanguage, toggleLanguage, translate }}>
      {children}
    </LanguageContext.Provider>
  );
};



export default LanguageContext;
