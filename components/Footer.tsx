'use client';

import { useApp } from '@/lib/context/AppContext';
import { getTranslations } from '@/lib/i18n/translations';
import Link from 'next/link';
import { Lock } from 'lucide-react';

export function Footer() {
  const { locale } = useApp();
  const t = getTranslations(locale);

  return (
    <footer className="relative bg-card border-t border-border py-8">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-center md:text-left">
            <h3 className="text-2xl font-display text-primary mb-1">Suja</h3>
            <p className="text-sm text-muted-foreground">
              © 2024 Suja Restaurant. {t.footer.rights}
            </p>
          </div>

          <div className="flex items-center gap-6">
            <a
              href="mailto:suja.tanger@gmail.com"
              className="text-sm text-muted-foreground hover:text-primary transition-colors"
            >
              {t.footer.franchise}
            </a>
          </div>
        </div>
      </div>

      <Link
        href="/login"
        className="fixed bottom-4 right-4 p-2 rounded-full bg-muted/50 hover:bg-muted transition-all opacity-30 hover:opacity-100"
        aria-label="Staff login"
      >
        <Lock className="h-4 w-4 text-muted-foreground" />
      </Link>
    </footer>
  );
}
