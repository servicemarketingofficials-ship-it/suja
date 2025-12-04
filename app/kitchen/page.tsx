'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { OrderCardNew } from '@/components/OrderCardNew';
import { KitchenSidebar } from '@/components/KitchenSidebar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { RefreshCw } from 'lucide-react';
import { getTranslations } from '@/lib/i18n/translations';
import { Locale } from '@/lib/i18n/locales';
import { getPanelTranslations } from '@/lib/i18n/panel-translations';
import { useLocale } from '@/lib/hooks/useLocale';
import { supabase } from '@/lib/supabase';

export default function KitchenPageNew() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastOrderCount, setLastOrderCount] = useState(0);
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
    if (userData.role !== 'KITCHEN') {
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
        .eq('status', 'EN_PREPARATION')
        .order('created_at', { ascending: true });

      // Fetch courier data separately for orders that have one assigned
      if (ordersData && ordersData.length > 0) {
        const courierIds = ordersData
          .filter((o: any) => o.assigned_courier_id)
          .map((o: any) => o.assigned_courier_id);

        if (courierIds.length > 0) {
          const { data: couriers } = await supabase
            .from('users')
            .select('id, full_name, email')
            .in('id', courierIds);

          // Merge courier data into orders
          if (couriers) {
            ordersData.forEach((order: any) => {
              if (order.assigned_courier_id) {
                order.assigned_courier = couriers.find((c: any) => c.id === order.assigned_courier_id);
              }
            });
          }
        }
      }

      if (error) {
        console.error('Supabase error:', error);
      } else {
        const orders = ordersData || [];
        if (orders.length > lastOrderCount) {
          playNotificationSound();
        }
        setOrders(orders);
        setLastOrderCount(orders.length);
      }
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    } finally {
      setLoading(false);
    }
  }, [lastOrderCount]);

  const playNotificationSound = () => {
    const audio = new Audio('/notification.mp3');
    audio.play().catch(() => {});
  };

  if (!user) return null;

  return (
    <div className="flex h-screen">
      <KitchenSidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-card border-b border-border">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-display text-primary">
                  {pt.kitchen.title}
                </h1>
                <p className="text-sm text-muted-foreground">
                  {user.name || user.email}
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={fetchOrders}>
                <RefreshCw className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6">
        <div className="mb-6">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">{pt.kitchen.inPreparation}</p>
                  <p className="text-3xl font-bold text-gray-900">{orders.length}</p>
                </div>
                <div className="text-4xl">👨‍🍳</div>
              </div>
            </CardContent>
          </Card>
        </div>

        {loading ? (
          <p className="text-center text-muted-foreground">{pt.common.loading}</p>
        ) : orders.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-xl text-muted-foreground">✅ {pt.kitchen.noPending}</p>
          </div>
        ) : (
          <div className="space-y-3 max-w-4xl">
            {orders.map(order => (
              <OrderCardNew
                key={order.id}
                order={order}
                actorRole="KITCHEN"
                t={t}
                locale={locale}
                onRefresh={fetchOrders}
              />
            ))}
          </div>
        )}
        </main>
      </div>
    </div>
  );
}
