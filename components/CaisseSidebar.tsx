'use client';

import { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  ShoppingBag,
  Truck,
  Menu,
  Calendar,
} from 'lucide-react';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { getPanelTranslations } from '@/lib/i18n/panel-translations';
import { useLocale } from '@/lib/hooks/useLocale';

type SidebarItem = {
  key: keyof ReturnType<typeof getPanelTranslations>['sidebar'] | 'reservations';
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  customLabel?: string;
};

const caisseItems: SidebarItem[] = [
  { key: 'ordersLive', href: '/caisse', icon: ShoppingBag },
  { key: 'reservations', href: '/caisse/reservations', icon: Calendar },
  { key: 'couriers', href: '/caisse/couriers', icon: Truck },
];

function SidebarContent({ pathname, onNavigate }: { pathname: string; onNavigate?: (href: string) => void }) {
  const router = useRouter();
  const { locale } = useLocale();

  const pt = getPanelTranslations(locale);

  const handleClick = (href: string) => {
    if (onNavigate) {
      onNavigate(href);
    } else {
      router.push(href);
    }
  };

  return (
    <>
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {caisseItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          const label = item.customLabel || pt.sidebar[item.key as keyof typeof pt.sidebar];

          return (
            <button
              key={item.href}
              onClick={() => handleClick(item.href)}
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors',
                'hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <Icon className="h-5 w-5" />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>
      <div className="p-4 border-t border-border">
        <LanguageSwitcher />
      </div>
    </>
  );
}

export function CaisseSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleMobileNavigate = (href: string) => {
    router.push(href);
    setMobileOpen(false);
  };

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden fixed top-4 left-4 z-50 bg-background/80 backdrop-blur-sm border border-border"
        onClick={() => setMobileOpen(true)}
      >
        <Menu className="h-6 w-6" />
        <span className="sr-only">Open menu</span>
      </Button>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-[280px] p-0">
          <SheetHeader className="p-6 border-b border-border">
            <SheetTitle className="text-xl font-display text-primary">Suja Caisse</SheetTitle>
          </SheetHeader>
          <div className="flex flex-col h-[calc(100vh-88px)]">
            <SidebarContent pathname={pathname} onNavigate={handleMobileNavigate} />
          </div>
        </SheetContent>
      </Sheet>

      <aside className="hidden lg:flex flex-col w-[280px] border-r border-border bg-card h-screen sticky top-0">
        <div className="p-6 border-b border-border">
          <h2 className="text-xl font-display text-primary">Suja Caisse</h2>
        </div>
        <SidebarContent pathname={pathname} />
      </aside>
    </>
  );
}
