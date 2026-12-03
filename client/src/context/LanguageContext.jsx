import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import translations, { SUPPORTED_LANGUAGES } from '../translations';
import { useAuth } from './AuthContext';

const STORAGE_KEY = 'kisansetu_language';
const DEFAULT_LANGUAGE = 'en';
const VALID_LANGUAGES = SUPPORTED_LANGUAGES.map(l => l.code);

const LanguageContext = createContext();

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

export const LanguageProvider = ({ children }) => {
  const { user } = useAuth();

  const [language, setLanguageState] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && VALID_LANGUAGES.includes(saved)) {
      return saved;
    }
    return DEFAULT_LANGUAGE;
  });

  // If user has a preferredLanguage and no localStorage override has been explicitly chosen, sync with it
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved && user?.preferredLanguage && VALID_LANGUAGES.includes(user.preferredLanguage)) {
      setLanguageState(user.preferredLanguage);
    }
  }, [user]);

  const setLanguage = useCallback((lang) => {
    if (VALID_LANGUAGES.includes(lang)) {
      setLanguageState(lang);
      localStorage.setItem(STORAGE_KEY, lang);
    }
  }, []);

  const getNestedValue = (obj, path) => {
    if (!obj || !path) return undefined;
    const parts = path.split('.');
    let current = obj;
    for (const part of parts) {
      if (current && typeof current === 'object' && part in current) {
        current = current[part];
      } else {
        return undefined;
      }
    }
    return current;
  };

  const t = useCallback((path, params = {}) => {
    // Look in selected language first
    let text = getNestedValue(translations[language], path);

    // Fall back to English
    if (text === undefined && language !== 'en') {
      text = getNestedValue(translations.en, path);
    }

    // Fall back to path itself if not found
    if (text === undefined) {
      return path;
    }

    if (typeof text !== 'string') {
      return text;
    }

    // Interpolate params if any (e.g. {name})
    if (params && Object.keys(params).length > 0) {
      return Object.entries(params).reduce((str, [key, val]) => {
        return str.replace(new RegExp(`\\{${key}\\}`, 'g'), String(val));
      }, text);
    }

    return text;
  }, [language]);

  const currentLangConfig = SUPPORTED_LANGUAGES.find(l => l.code === language) || SUPPORTED_LANGUAGES[0];

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        t,
        currentSymbol: currentLangConfig?.symbol || currentLangConfig?.code?.toUpperCase() || 'EN',
        currentLabel: currentLangConfig?.label || currentLangConfig?.nativeName || 'English',
        supportedLanguages: SUPPORTED_LANGUAGES,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};