'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { CaisseSidebar } from '@/components/CaisseSidebar';
import { OrderCardNew } from '@/components/OrderCardNew';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LogOut, RefreshCw } from 'lucide-react';
import { getTranslations } from '@/lib/i18n/translations';
import { Locale } from '@/lib/i18n/locales';
import { getPanelTranslations } from '@/lib/i18n/panel-translations';
import { useLocale } from '@/lib/hooks/useLocale';
import { supabase } from '@/lib/supabase';

const STATUS_TABS = [
  { key: 'all' as const, statuses: ['EN_ATTENTE', 'EN_PREPARATION', 'PRET_A_ENVOYER', 'PRETE'] },
  { key: 'pending' as const, statuses: ['EN_ATTENTE'] },
  { key: 'preparation' as const, statuses: ['EN_PREPARATION'] },
  { key: 'courier_search' as const, statuses: ['PRET_A_ENVOYER'] },
  { key: 'ready' as const, statuses: ['PRETE'] },
] as const;

export default function CaissePageNew() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const { locale } = useLocale();

  const t = getTranslations(locale);
  const pt = getPanelTranslations(locale);

  useEffect(() => {
    const storedUser = localStorage.getItem('suja-user');
    if (!storedUser) {
      router.push('/login');
      return;
    }

    const userData = JSON.parse(storedUser);
    if (userData.role !== 'CAISSE' && userData.role !== 'ADMIN') {
      router.push('/login');
      return;
    }

    setUser(userData);

    fetchOrders();

    const interval = setInterval(fetchOrders, 2000);
    return () => clearInterval(interval);
  }, [router]);

  const fetchOrders = useCallback(async () => {
    try {
      const { data: ordersData, error } = await supabase
        .from('orders')
        .select(`
          *,
          order_items (
            id,
            quantity,
            unit_price,
            item_total,
            product_id,
            products (
              id,
              name_json,
              image_url
            )
          )
        `)
        .in('status', ['EN_ATTENTE', 'EN_PREPARATION', 'PRET_A_ENVOYER'])
        .order('created_at', { ascending: false });

      // Fetch courier data separately for orders that have one assigned
      if (ordersData && ordersData.length > 0) {
        const courierIds = ordersData
          .filter(o => o.assigned_courier_id)
          .map(o => o.assigned_courier_id);

        if (courierIds.length > 0) {
          const { data: couriers } = await supabase
            .from('users')
            .select('id, full_name, email')
            .in('id', courierIds);

          // Merge courier data into orders
          if (couriers) {
            ordersData.forEach(order => {
              if (order.assigned_courier_id) {
                order.assigned_courier = couriers.find(c => c.id === order.assigned_courier_id);
              }
            });
          }
        }
      }

      if (error) {
        console.error('Supabase error:', error);
      } else {
        setOrders(ordersData || []);
      }
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('suja-user');
    router.push('/login');
  };

  const filteredOrders = orders.filter(order => {
    const tab = STATUS_TABS.find(t => t.key === activeTab);
    if (!tab) return true;
    return (tab.statuses as readonly string[]).includes(order.status);
  });

  if (!user) return null;

  return (
    <div className="flex flex-col lg:flex-row h-screen">
      <CaisseSidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-card border-b border-border">
          <div className="container mx-auto px-4 lg:px-6 py-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="pl-14 lg:pl-0">
                <h1 className="text-xl sm:text-2xl font-display text-primary">{pt.caisse.title}</h1>
                <p className="text-sm text-muted-foreground">{user?.name || user?.email}</p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={fetchOrders}
                  disabled={loading}
                >
                  <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                </Button>
                <Button variant="outline" size="sm" onClick={handleLogout} className="gap-2">
                  <LogOut className="h-4 w-4" />
                  <span className="hidden sm:inline">{pt.common.logout}</span>
                </Button>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          <div className="container mx-auto px-4 lg:px-6 py-4 lg:py-6">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
            <TabsList className="grid grid-cols-3 sm:grid-cols-5 w-full h-auto">
              {STATUS_TABS.map(tab => (
                <TabsTrigger key={tab.key} value={tab.key} className="text-xs sm:text-sm py-2">
                  <span className="truncate">{pt.caisse[tab.key]}</span>
                  <span className="ml-1 sm:ml-2 text-xs bg-gray-200 px-1.5 sm:px-2 py-0.5 rounded-full">
                    {orders.filter(o => (tab.statuses as readonly string[]).includes(o.status)).length}
                  </span>
                </TabsTrigger>
              ))}
            </TabsList>

            <TabsContent value={activeTab} className="space-y-4">
              {loading ? (
                <div className="text-center py-12 text-gray-500">
                  <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-2" />
                  <p>{pt.common.loading}</p>
                </div>
              ) : filteredOrders.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <p>{pt.caisse.noOrders}</p>
                </div>
              ) : (
                <div className="space-y-3 max-w-4xl mx-auto">
                  {filteredOrders.map(order => (
                    <OrderCardNew
                      key={order.id}
                      order={order}
                      actorRole="CAISSE"
                      t={t}
                      locale={locale}
                      onRefresh={fetchOrders}
                    />
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
          </div>
        </main>
      </div>
    </div>
  );
}
