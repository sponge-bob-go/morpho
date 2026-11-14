import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { messages } from '../content/messages';
import type { Language, MessageKey } from '../content/messages';

type LanguageContextValue = {
  language: Language;
  toggleLanguage: () => void;
  t: (key: MessageKey) => string;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);
const storageKey = 'morpho-language';

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>('ru');
  const [restored, setRestored] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(storageKey) === 'en') setLanguage('en');
    } catch {
      /* Storage is optional in private browsing. */
    }
    setRestored(true);
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = language === 'ru' ? 'Morpho — исследуйте глубже' : 'Morpho — research deeper';
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (description) description.content = messages[language].heroDescription;
    if (restored) {
      try {
        localStorage.setItem(storageKey, language);
      } catch {
        /* Keep the current session usable. */
      }
    }
  }, [language, restored]);

  const t = useCallback((key: MessageKey) => messages[language][key], [language]);
  const toggleLanguage = useCallback(
    () => setLanguage((value) => (value === 'ru' ? 'en' : 'ru')),
    [],
  );
  const value = useMemo(() => ({ language, toggleLanguage, t }), [language, toggleLanguage, t]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used inside LanguageProvider');
  return context;
}
