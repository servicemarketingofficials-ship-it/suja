'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { AdminSidebar } from '@/components/AdminSidebar';
import { OrderCardNew } from '@/components/OrderCardNew';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LogOut, RefreshCw } from 'lucide-react';
import { getTranslations } from '@/lib/i18n/translations';
import { Locale } from '@/lib/i18n/locales';
import { supabase } from '@/lib/supabase';

const STATUS_TABS = [
  { key: 'all', label: 'Tous', statuses: ['EN_ATTENTE', 'EN_PREPARATION', 'PRET_A_ENVOYER', 'PRETE', 'EN_LIVRAISON'] },
  { key: 'EN_ATTENTE', label: 'En attente', statuses: ['EN_ATTENTE'] },
  { key: 'EN_PREPARATION', label: 'Préparation', statuses: ['EN_PREPARATION'] },
  { key: 'PRET_A_ENVOYER', label: 'Cherche livreur', statuses: ['PRET_A_ENVOYER'] },
  { key: 'PRETE', label: 'Prêt', statuses: ['PRETE'] },
  { key: 'EN_LIVRAISON', label: 'Livraison', statuses: ['EN_LIVRAISON'] },
  { key: 'LIVREE', label: 'Livrées', statuses: ['LIVREE'] },
] as const;

export default function AdminOrdersPageNew() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [locale, setLocale] = useState<Locale>('fr');

  const t = getTranslations(locale);

  useEffect(() => {
    const storedUser = localStorage.getItem('suja-user');
    if (!storedUser) {
      router.push('/login');
      return;
    }

    const userData = JSON.parse(storedUser);
    if (userData.role !== 'ADMIN' && userData.role !== 'CAISSE') {
      router.push('/login');
      return;
    }

    setUser(userData);

    const storedLocale = localStorage.getItem('suja-locale') as Locale;
    if (storedLocale) {
      setLocale(storedLocale);
    }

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
        .order('created_at', { ascending: false })
        .limit(50);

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
        console.log('Fetched orders:', ordersData?.length || 0, ordersData);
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

  return (
    <div className="flex flex-col lg:flex-row h-screen">
      <AdminSidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-card border-b border-border">
          <div className="container mx-auto px-4 lg:px-6 py-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="pl-14 lg:pl-0">
                <h1 className="text-xl sm:text-2xl font-display text-primary">Orders</h1>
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
                  <span className="hidden sm:inline">Déconnexion</span>
                </Button>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          <div className="container mx-auto px-4 lg:px-6 py-4 lg:py-6">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
            <TabsList className="grid grid-cols-4 sm:grid-cols-7 w-full h-auto">
              {STATUS_TABS.map(tab => (
                <TabsTrigger key={tab.key} value={tab.key} className="text-xs sm:text-sm py-2">
                  <span className="truncate">{tab.label}</span>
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
                  <p>Chargement...</p>
                </div>
              ) : filteredOrders.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <p>Aucune commande</p>
                </div>
              ) : (
                <div className="space-y-3 max-w-full lg:max-w-4xl">
                  {filteredOrders.map(order => (
                    <OrderCardNew
                      key={order.id}
                      order={order}
                      actorRole={user?.role || 'ADMIN'}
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
