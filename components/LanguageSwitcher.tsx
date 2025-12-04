'use client';

import { locales, Locale } from '@/lib/i18n/locales';
import { Button } from './ui/button';
import { Globe } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import { useLocale } from '@/lib/hooks/useLocale';

const localeNames: Record<Locale, string> = {
  fr: 'Français',
  en: 'English',
  nl: 'Nederlands',
  ar: 'العربية',
};

const localeFlags: Record<Locale, string> = {
  fr: '🇫🇷',
  en: '🇬🇧',
  nl: '🇳🇱',
  ar: '🇸🇦',
};

export function LanguageSwitcher() {
  const { locale, setLocale } = useLocale();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="gap-2 w-full justify-start">
          <Globe className="h-4 w-4" />
          <span className="text-lg">{localeFlags[locale]}</span>
          <span className="flex-1 text-left">{localeNames[locale]}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        {locales.map((loc) => (
          <DropdownMenuItem
            key={loc}
            onClick={() => setLocale(loc)}
            className={locale === loc ? 'bg-primary/10' : ''}
          >
            <span className="text-lg mr-2">{localeFlags[loc]}</span>
            {localeNames[loc]}
            {locale === loc && <span className="ml-auto">✓</span>}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
