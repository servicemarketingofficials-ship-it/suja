'use client';

import { useState } from 'react';
import { useApp } from '@/lib/context/AppContext';
import { getTranslations } from '@/lib/i18n/translations';
import { Button } from '../ui/button';
import { ReservationDialog } from '../ReservationDialog';
import Image from 'next/image';

export function Hero() {
  const { locale } = useApp();
  const t = getTranslations(locale);
  const [reservationOpen, setReservationOpen] = useState(false);

  const scrollToMenu = () => {
    document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="hero"
      className="relative min-h-[60vh] sm:min-h-[70vh] md:min-h-screen flex items-center justify-center overflow-hidden dark-wood-bg pt-20 sm:pt-0"
    >
      {/* Background Image */}
      <div className="absolute inset-0 opacity-20 md:opacity-30">
        <img
          src="https://yfkvkwtzvwprcdhsxegl.supabase.co/storage/v1/object/public/menu-images/suja_background.webp"
          alt="Suja interior"
          className="w-full h-full object-cover object-center"
        />
      </div>

      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-background/20 via-background/60 to-background" />

      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 sm:px-6 text-center animate-fade-in">
        <div className="max-w-4xl mx-auto flex flex-col items-center space-y-4 sm:space-y-6">
          {/* LOGO */}
          <div className="w-full max-w-[240px] sm:max-w-[320px] md:max-w-[400px] mx-auto">
            <Image
              src="https://yfkvkwtzvwprcdhsxegl.supabase.co/storage/v1/object/public/menu-images/logo_transparent.webp"
              alt="Suja"
              width={400}
              height={400}
              priority
              className="w-full h-auto"
            />
          </div>

          {/* Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center w-full max-w-md px-4 sm:px-0">
            <Button
              size="lg"
              onClick={scrollToMenu}
              className="text-base sm:text-lg h-12 sm:h-14 px-6 sm:px-8 w-full sm:w-auto"
            >
              {t.hero.orderNow}
            </Button>

            <Button
              size="lg"
              variant="outline"
              onClick={() => setReservationOpen(true)}
              className="text-base sm:text-lg h-12 sm:h-14 px-6 sm:px-8 w-full sm:w-auto"
            >
              {t.hero.reserve}
            </Button>
          </div>
        </div>
      </div>

      <ReservationDialog
        isOpen={reservationOpen}
        onClose={() => setReservationOpen(false)}
        locale={locale}
      />
    </section>
  );
}
