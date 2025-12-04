'use client';

import { useState, useEffect } from 'react';
import { Locale } from '../i18n/locales';

export function useLocale() {
  const [locale, setLocaleState] = useState<Locale>('fr');

  useEffect(() => {
    const stored = localStorage.getItem('suja-locale') as Locale;
    if (stored) {
      setLocaleState(stored);
    }

    const handleLocaleChange = () => {
      const newLocale = localStorage.getItem('suja-locale') as Locale;
      if (newLocale) {
        setLocaleState(newLocale);
      }
    };

    window.addEventListener('storage', handleLocaleChange);
    window.addEventListener('locale-change', handleLocaleChange);

    return () => {
      window.removeEventListener('storage', handleLocaleChange);
      window.removeEventListener('locale-change', handleLocaleChange);
    };
  }, []);

  const setLocale = (newLocale: Locale) => {
    setLocaleState(newLocale);
    localStorage.setItem('suja-locale', newLocale);
    window.dispatchEvent(new Event('locale-change'));
  };

  return { locale, setLocale };
}
