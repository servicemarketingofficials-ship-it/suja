'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useApp } from '@/lib/context/AppContext';
import { getTranslations } from '@/lib/i18n/translations';
import { ShoppingBag, Menu, X } from 'lucide-react';
import { Button } from './ui/button';
import { LanguageSwitcher } from './LanguageSwitcher';
import { CartSheet } from './CartSheet';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from './ui/sheet';

export function Header() {
  const { locale, cartCount } = useApp();
  const t = getTranslations(locale);
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      setMobileMenuOpen(false);
    }
  };

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16 md:h-20">
            {/* Logo linksboven */}
            <button
              onClick={() => scrollToSection('hero')}
              className="flex items-center"
            >
              <span className="sr-only">Suja home</span>
              <div className="relative h-10 w-28 md:h-12 md:w-32">
                <Image
                  src="https://yfkvkwtzvwprcdhsxegl.supabase.co/storage/v1/object/public/menu-images/favicon_transparent.webp"
                  alt="Suja logo"
                  fill
                  className="object-contain"
                  priority
                />
              </div>
            </button>

            <nav className="hidden md:flex items-center gap-8">
              <button
                onClick={() => scrollToSection('menu')}
                className="text-sm hover:text-primary transition-colors"
              >
                {t.nav.menu}
              </button>
              <button
                onClick={() => scrollToSection('about')}
                className="text-sm hover:text-primary transition-colors"
              >
                {t.nav.about}
              </button>
              <button
                onClick={() => scrollToSection('gallery')}
                className="text-sm hover:text-primary transition-colors"
              >
                {t.nav.gallery}
              </button>
              <button
                onClick={() => scrollToSection('contact')}
                className="text-sm hover:text-primary transition-colors"
              >
                {t.nav.contact}
              </button>
            </nav>

            <div className="flex items-center gap-2">
              <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="md:hidden">
                    <Menu className="h-6 w-6" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-[280px] sm:w-[350px]">
                  <SheetHeader>
                    <SheetTitle>Menu</SheetTitle>
                  </SheetHeader>
                  <nav className="flex flex-col gap-4 mt-8">
                    <button
                      onClick={() => scrollToSection('menu')}
                      className="text-left text-lg py-3 px-4 hover:bg-accent rounded-md transition-colors"
                    >
                      {t.nav.menu}
                    </button>
                    <button
                      onClick={() => scrollToSection('about')}
                      className="text-left text-lg py-3 px-4 hover:bg-accent rounded-md transition-colors"
                    >
                      {t.nav.about}
                    </button>
                    <button
                      onClick={() => scrollToSection('gallery')}
                      className="text-left text-lg py-3 px-4 hover:bg-accent rounded-md transition-colors"
                    >
                      {t.nav.gallery}
                    </button>
                    <button
                      onClick={() => scrollToSection('contact')}
                      className="text-left text-lg py-3 px-4 hover:bg-accent rounded-md transition-colors"
                    >
                      {t.nav.contact}
                    </button>
                  </nav>
                </SheetContent>
              </Sheet>
              <LanguageSwitcher />
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setCartOpen(true)}
                className="relative gap-2"
              >
                <ShoppingBag className="h-5 w-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </Button>
            </div>
          </div>
        </div>
      </header>

      <CartSheet open={cartOpen} onOpenChange={setCartOpen} />
    </>
  );
}
