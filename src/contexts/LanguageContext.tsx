import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Language, TranslationKey, translations } from '@/i18n/translations';
import { useAuth } from '@/contexts/AuthContext';

interface LanguageContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  t: (key: TranslationKey) => string;
}

const LANG_KEY = 'traceroot_mvp_lang_v1';

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [lang, setLangState] = useState<Language>(() => {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === 'bn' || saved === 'en') return saved;
    return 'en';
  });

  useEffect(() => {
    const saved = localStorage.getItem(LANG_KEY);
    if (!saved && user) {
      setLangState(user.role === 'farmer' ? 'bn' : 'en');
    }
  }, [user]);

  const setLang = useCallback((next: Language) => {
    localStorage.setItem(LANG_KEY, next);
    setLangState(next);
  }, []);

  const toggleLang = useCallback(() => {
    setLang(lang === 'bn' ? 'en' : 'bn');
  }, [lang, setLang]);

  const t = useCallback(
    (key: TranslationKey) => {
      return translations[lang][key] ?? translations.en[key];
    },
    [lang],
  );

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
