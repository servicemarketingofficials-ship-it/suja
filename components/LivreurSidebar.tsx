'use client';

import { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Truck, Package, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { getPanelTranslations } from '@/lib/i18n/panel-translations';
import { useLocale } from '@/lib/hooks/useLocale';

type SidebarItem = {
  key: 'ordersLive';
  href: string;
  icon: React.ComponentType<{ className?: string }>;
};

const livreurItems: SidebarItem[] = [
  { key: 'ordersLive', href: '/livreur', icon: Package },
];

export function LivreurSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { locale } = useLocale();

  const pt = getPanelTranslations(locale);

  const handleLogout = () => {
    localStorage.removeItem('suja-user');
    router.push('/login');
  };

  return (
    <aside className="flex flex-col w-[280px] border-r border-border bg-card h-screen sticky top-0">
      <div className="p-6 border-b border-border">
        <div className="flex items-center gap-3">
          <Truck className="h-8 w-8 text-primary" />
          <div>
            <h2 className="text-xl font-display text-primary">Suja Livraison</h2>
            <p className="text-xs text-muted-foreground">Panneau Livreur</p>
          </div>
        </div>
      </div>
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {livreurItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          const label = pt.sidebar[item.key];

          return (
            <button
              key={item.href}
              onClick={() => router.push(item.href)}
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
      <div className="p-4 border-t border-border space-y-2">
        <LanguageSwitcher />
        <Button
          variant="outline"
          className="w-full gap-2"
          onClick={handleLogout}
        >
          <LogOut className="h-4 w-4" />
          {pt.common.logout}
        </Button>
      </div>
    </aside>
  );
}
