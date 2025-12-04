'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Package,
  CheckCircle2,
  MapPin,
  Clock,
  Euro,
  ShoppingBag,
  Phone,
} from 'lucide-react';
import { getTranslations } from '@/lib/i18n/translations';
import { getPanelTranslations } from '@/lib/i18n/panel-translations';
import { useLocale } from '@/lib/hooks/useLocale';
import { supabase } from '@/lib/supabase';
import { generateWhatsAppLink } from '@/lib/utils/whatsapp';
import { formatDistanceToNow } from 'date-fns';
import { fr, nl } from 'date-fns/locale';

interface Order {
  id: string;
  order_number: string;
  status: string;
  customer_name: string;
  customer_phone: string;
  address: string;
  total: number;
  payment_method: string;
  created_at: string;
  picked_up_at?: string;
  delivered_at?: string;
  payment_received?: boolean;
  payment_received_at?: string;
  order_items: any[];
}

export default function LivreurPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('available');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showPickupDialog, setShowPickupDialog] = useState(false);
  const [showDeliveryDialog, setShowDeliveryDialog] = useState(false);
  const [previousOrderCount, setPreviousOrderCount] = useState<number>(0);
  const [previousAvailableCount, setPreviousAvailableCount] = useState<number>(0);
  const { locale } = useLocale();

  const t = getTranslations(locale);
  const pt = getPanelTranslations(locale);
  const dateLocale = locale === 'fr' ? fr : nl;

  const showNewOrderNotification = async (count: number, type: 'available' | 'assigned' = 'assigned') => {
    const message = type === 'available'
      ? count === 1
        ? '🎯 NIEUWE BESTELLING KLAAR! Klik om als eerste te claimen!'
        : `🎯 ${count} NIEUWE BESTELLINGEN KLAAR! Klik om te claimen!`
      : count === 1
        ? 'Je hebt een nieuwe bestelling toegewezen gekregen!'
        : `Je hebt ${count} nieuwe bestellingen toegewezen gekregen!`;

    if ('serviceWorker' in navigator && 'Notification' in window && Notification.permission === 'granted') {
      const registration = await navigator.serviceWorker.ready;

      if (document.visibilityState === 'hidden' || !document.hasFocus()) {
        registration.showNotification(type === 'available' ? '🎯 NIEUWE BESTELLING!' : '🚗 Nieuwe commande !', {
          body: message,
          icon: '/icon.svg',
          badge: '/icon.svg',
          tag: type === 'available' ? 'new-available-order' : 'new-order',
          requireInteraction: true,
          vibrate: [200, 100, 200, 100, 200],
          data: {
            url: '/livreur'
          }
        });
      } else {
        const notification = document.createElement('div');
        notification.style.cssText = `
          position: fixed;
          top: 20px;
          right: 20px;
          background: ${type === 'available' ? 'linear-gradient(135deg, #a855f7 0%, #9333ea 100%)' : 'linear-gradient(135deg, #10b981 0%, #059669 100%)'};
          color: white;
          padding: 16px 24px;
          border-radius: 12px;
          box-shadow: ${type === 'available' ? '0 10px 25px rgba(168, 85, 247, 0.5)' : '0 10px 25px rgba(16, 185, 129, 0.3)'};
          z-index: 10000;
          font-weight: 600;
          font-size: 16px;
          animation: slideIn 0.3s ease-out;
          cursor: pointer;
        `;
        notification.textContent = message;
        notification.onclick = () => {
          if (type === 'available') {
            setActiveTab('available');
          }
          notification.remove();
        };
        document.body.appendChild(notification);

        setTimeout(() => {
          notification.style.animation = 'slideOut 0.3s ease-in';
          setTimeout(() => notification.remove(), 300);
        }, type === 'available' ? 8000 : 5000);
      }
    }
  };

  const playNotificationSound = () => {
    const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBShvveza');
    audio.volume = 0.5;
    audio.play().catch(e => console.log('Could not play notification sound:', e));
  };

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').then((registration) => {
        console.log('Service Worker registered:', registration);

        if ('Notification' in window && Notification.permission === 'default') {
          Notification.requestPermission().then((permission) => {
            if (permission === 'granted') {
              subscribeUserToPush(registration);
            }
          });
        } else if (Notification.permission === 'granted') {
          subscribeUserToPush(registration);
        }
      }).catch((error) => {
        console.error('Service Worker registration failed:', error);
      });
    }
  }, []);

  const subscribeUserToPush = async (registration: ServiceWorkerRegistration) => {
    try {
      const existingSubscription = await registration.pushManager.getSubscription();

      if (!existingSubscription && user) {
        console.log('Setting up push notifications for courier:', user.id);
      }
    } catch (error) {
      console.error('Failed to subscribe to push notifications:', error);
    }
  };

  useEffect(() => {
    const storedUser = localStorage.getItem('suja-user');
    if (!storedUser) {
      router.push('/login');
      return;
    }

    const userData = JSON.parse(storedUser);
    if (userData.role !== 'LIVREUR') {
      router.push('/login');
      return;
    }

    setUser(userData);
  }, [router]);

  const fetchOrders = useCallback(async () => {
    if (!user) return;

    if (orders.length === 0) {
      setLoading(true);
    }

    console.log('🔍 [Livreur] Fetching orders for courier:', user.id);

    const { data: myOrdersData, error: myOrdersError } = await supabase
      .from('orders')
      .select(`
        id,
        order_number,
        status,
        customer_name,
        customer_phone,
        address,
        total,
        payment_method,
        created_at,
        picked_up_at,
        delivered_at,
        payment_received,
        payment_received_at,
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
      .eq('assigned_courier_id', user.id)
      .in('status', ['PRET_A_ENVOYER', 'PRETE', 'EN_LIVRAISON', 'LIVREE'])
      .order('created_at', { ascending: false });

    const { data: availableOrdersData, error: availableOrdersError } = await supabase
      .from('orders')
      .select(`
        id,
        order_number,
        status,
        customer_name,
        customer_phone,
        address,
        total,
        payment_method,
        created_at,
        picked_up_at,
        delivered_at,
        payment_received,
        payment_received_at,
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
      .eq('status', 'PRET_A_ENVOYER')
      .is('assigned_courier_id', null)
      .order('created_at', { ascending: true });

    console.log('📦 [Livreur] My orders:', myOrdersData);
    console.log('🆕 [Livreur] Available orders:', availableOrdersData);

    if (myOrdersError) {
      console.error('Failed to fetch my orders:', myOrdersError);
    }
    if (availableOrdersError) {
      console.error('Failed to fetch available orders:', availableOrdersError);
    }

    const myOrders = myOrdersData || [];
    const availableOrders = availableOrdersData || [];
    const allOrders = [...availableOrders, ...myOrders];

    const newAssignedOrders = myOrders.filter(o => o.status === 'PRET_A_ENVOYER' || o.status === 'PRETE');

    if (previousAvailableCount > 0 && availableOrders.length > previousAvailableCount) {
      const newAvailableCount = availableOrders.length - previousAvailableCount;
      showNewOrderNotification(newAvailableCount, 'available');
      playNotificationSound();
      setActiveTab('available');
    }

    if (previousOrderCount > 0 && newAssignedOrders.length > previousOrderCount) {
      const newOrdersCount = newAssignedOrders.length - previousOrderCount;
      showNewOrderNotification(newOrdersCount, 'assigned');
      playNotificationSound();
    }

    setPreviousAvailableCount(availableOrders.length);
    setPreviousOrderCount(newAssignedOrders.length);
    setOrders(allOrders);

    if (orders.length === 0) {
      setLoading(false);
    }
  }, [user, previousOrderCount, previousAvailableCount, orders.length]);

  useEffect(() => {
    if (user) {
      fetchOrders();

      const myOrdersSubscription = supabase
        .channel('livreur-my-orders')
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'orders',
            filter: `assigned_courier_id=eq.${user.id}`
          },
          (payload) => {
            console.log('My order changed:', payload);
            fetchOrders();
          }
        )
        .subscribe();

      const availableOrdersSubscription = supabase
        .channel('livreur-available-orders')
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'orders',
            filter: 'status=eq.PRET_A_ENVOYER'
          },
          (payload) => {
            console.log('Available order changed:', payload);
            fetchOrders();
          }
        )
        .subscribe();

      return () => {
        myOrdersSubscription.unsubscribe();
        availableOrdersSubscription.unsubscribe();
      };
    }
  }, [user, fetchOrders]);

  const handlePickupOrder = (order: Order) => {
    setSelectedOrder(order);
    setShowPickupDialog(true);
  };

  const confirmPickup = async () => {
    if (!selectedOrder) return;

    if (selectedOrder.status !== 'PRETE') {
      alert('Cette commande doit d\'abord être validée par l\'admin.');
      setShowPickupDialog(false);
      return;
    }

    const { error } = await supabase
      .from('orders')
      .update({
        status: 'EN_LIVRAISON',
        picked_up_at: new Date().toISOString(),
      })
      .eq('id', selectedOrder.id);

    if (error) {
      console.error('Failed to confirm pickup:', error);
      alert('Erreur lors de la confirmation');
    } else {
      await supabase.from('order_status_logs').insert({
        order_id: selectedOrder.id,
        old_status: selectedOrder.status,
        new_status: 'EN_LIVRAISON',
        changed_by_user_id: user.id,
        actor_role: 'LIVREUR',
        notes: 'Commande récupérée au restaurant',
      });

      setShowPickupDialog(false);
      setSelectedOrder(null);
      fetchOrders();
    }
  };

  const handleDeliverOrder = (order: Order) => {
    setSelectedOrder(order);
    setShowDeliveryDialog(true);
  };

  const confirmDelivery = async () => {
    if (!selectedOrder) return;

    const now = new Date().toISOString();

    const { error } = await supabase
      .from('orders')
      .update({
        status: 'LIVREE',
        delivered_at: now,
        payment_received: true,
        payment_received_at: now,
      })
      .eq('id', selectedOrder.id);

    if (error) {
      console.error('Failed to confirm delivery:', error);
      alert('Erreur lors de la confirmation');
    } else {
      await supabase.from('order_status_logs').insert({
        order_id: selectedOrder.id,
        old_status: selectedOrder.status,
        new_status: 'LIVREE',
        changed_by_user_id: user.id,
        actor_role: 'LIVREUR',
        notes: 'Livraison terminée et paiement reçu',
      });

      setShowDeliveryDialog(false);
      setSelectedOrder(null);
      fetchOrders();
    }
  };

  const handleClaimOrder = async (order: Order) => {
    if (!user) return;

    const confirmed = window.confirm(
      `Voulez-vous vraiment prendre la commande #${order.order_number}?\n\nMontant: ${(order.total / 100).toFixed(2)} MAD\nClient: ${order.customer_name}`
    );

    if (!confirmed) return;

    try {
      const now = new Date().toISOString();

      const { data, error } = await supabase
        .from('orders')
        .update({
          assigned_courier_id: user.id,
          status: 'PRET_A_ENVOYER',
          sent_to_courier_at: now,
          last_updated_by: 'LIVREUR',
          updated_at: now,
        })
        .eq('id', order.id)
        .is('assigned_courier_id', null)
        .select('id, assigned_courier_id')
        .maybeSingle();

      if (error) {
        console.error('Failed to claim order:', error);
        alert('Erreur: ' + error.message);
        return;
      }

      if (!data) {
        alert('❌ Trop tard! Cette commande a déjà été prise par un autre livreur.');
        fetchOrders();
        return;
      }

      await supabase.from('status_logs').insert({
        order_id: order.id,
        from_status: 'PRET_A_ENVOYER',
        to_status: 'PRET_A_ENVOYER',
        actor_role: 'LIVREUR',
        changed_at: now,
      });

      alert('✅ Vous avez pris la commande! Attendez la validation de l\'admin.');
      fetchOrders();
    } catch (error) {
      console.error('Claim order error:', error);
      alert('Erreur: ' + (error as Error).message);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PRET_A_ENVOYER':
        return 'bg-yellow-500';
      case 'PRETE':
        return 'bg-blue-500';
      case 'EN_LIVRAISON':
        return 'bg-orange-500';
      case 'LIVREE':
        return 'bg-green-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'PRET_A_ENVOYER':
        return 'En attente de validation';
      case 'PRETE':
        return 'Prête à récupérer';
      case 'EN_LIVRAISON':
        return 'En livraison';
      case 'LIVREE':
        return 'Livrée';
      default:
        return status;
    }
  };

  const availableOrders = orders.filter(o => o.status === 'PRET_A_ENVOYER');
  const assignedOrders = orders.filter(o => (o.status === 'PRET_A_ENVOYER' || o.status === 'PRETE') && !o.picked_up_at);
  const inDeliveryOrders = orders.filter(o => o.status === 'EN_LIVRAISON');
  const completedOrders = orders.filter(o => o.status === 'LIVREE');

  if (!user) return null;

  return (
    <div className="flex flex-col h-screen">
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-card border-b border-border">
          <div className="container mx-auto px-4 lg:px-6 py-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h1 className="text-xl sm:text-2xl font-display text-primary">
                  Mes Livraisons
                </h1>
                <p className="text-sm text-muted-foreground">
                  {user.full_name || user.email}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 text-green-600">
                  <div className="w-2 h-2 rounded-full bg-green-600 animate-pulse"></div>
                  <span className="text-xs font-medium">Live</span>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-4 sm:mb-6">
            <Card className={`border-purple-200 ${availableOrders.length > 0 ? 'bg-purple-50 animate-pulse shadow-lg shadow-purple-200' : ''}`}>
              <CardContent className="p-3 sm:p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs sm:text-sm font-semibold text-purple-700">
                      {availableOrders.length > 0 ? '🎯 NIEUWE BESTELLINGEN!' : 'Disponibles'}
                    </p>
                    <p className="text-2xl sm:text-3xl font-bold text-purple-600">{availableOrders.length}</p>
                  </div>
                  <Package className={`w-8 h-8 sm:w-10 sm:h-10 text-purple-600 ${availableOrders.length > 0 ? 'animate-bounce' : ''}`} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-3 sm:p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs sm:text-sm text-muted-foreground">À récupérer</p>
                    <p className="text-2xl sm:text-3xl font-bold text-blue-600">{assignedOrders.length}</p>
                  </div>
                  <ShoppingBag className="w-8 h-8 sm:w-10 sm:h-10 text-blue-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-3 sm:p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs sm:text-sm text-muted-foreground">En cours</p>
                    <p className="text-2xl sm:text-3xl font-bold text-orange-600">{inDeliveryOrders.length}</p>
                  </div>
                  <Package className="w-8 h-8 sm:w-10 sm:h-10 text-orange-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-3 sm:p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs sm:text-sm text-muted-foreground">Livrées</p>
                    <p className="text-2xl sm:text-3xl font-bold text-green-600">{completedOrders.length}</p>
                  </div>
                  <CheckCircle2 className="w-8 h-8 sm:w-10 sm:h-10 text-green-600" />
                </div>
              </CardContent>
            </Card>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4 sm:space-y-6">
            <TabsList className="grid grid-cols-2 sm:grid-cols-4 w-full h-auto">
              <TabsTrigger value="available" className="text-xs sm:text-sm py-2 px-1 sm:px-3 relative">
                <span className="hidden sm:inline">Disponibles ({availableOrders.length})</span>
                <span className="sm:hidden">Dispo. ({availableOrders.length})</span>
                {availableOrders.length > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-purple-500"></span>
                  </span>
                )}
              </TabsTrigger>
              <TabsTrigger value="assigned" className="text-xs sm:text-sm py-2 px-1 sm:px-3">
                <span className="hidden sm:inline">Mes commandes ({assignedOrders.length})</span>
                <span className="sm:hidden">Miennes ({assignedOrders.length})</span>
              </TabsTrigger>
              <TabsTrigger value="delivery" className="text-xs sm:text-sm py-2 px-1 sm:px-3">
                <span className="hidden sm:inline">En cours ({inDeliveryOrders.length})</span>
                <span className="sm:hidden">En cours ({inDeliveryOrders.length})</span>
              </TabsTrigger>
              <TabsTrigger value="completed" className="text-xs sm:text-sm py-2 px-1 sm:px-3">
                <span className="hidden sm:inline">Livrées ({completedOrders.length})</span>
                <span className="sm:hidden">Livrées ({completedOrders.length})</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="available">
              {loading ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Package className="w-8 h-8 animate-pulse mx-auto mb-2" />
                  <p>Chargement...</p>
                </div>
              ) : availableOrders.length === 0 ? (
                <div className="text-center py-12">
                  <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-xl text-muted-foreground">Aucune commande disponible</p>
                  <p className="text-sm text-muted-foreground mt-2">Les nouvelles commandes apparaîtront ici</p>
                </div>
              ) : (
                <div className="space-y-3 sm:space-y-4 max-w-4xl mx-auto">
                  {availableOrders.map(order => (
                    <Card key={order.id} className="border-purple-300 bg-purple-50 shadow-lg shadow-purple-100 hover:shadow-purple-200 transition-all">
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <CardTitle className="text-base sm:text-lg">#{order.order_number}</CardTitle>
                            <Badge className="bg-purple-500 text-xs animate-pulse">🎯 CLAIM NU!</Badge>
                          </div>
                          <div className="text-right flex-shrink-0">
                            <div className="text-xl sm:text-2xl font-bold text-primary">
                              {(order.total / 100).toFixed(2)} MAD
                            </div>
                            <div className="text-xs sm:text-sm text-muted-foreground">
                              {order.payment_method === 'CASH' ? 'Espèces' : 'Carte'}
                            </div>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-3 sm:space-y-4 pt-3">
                        <div className="flex items-start gap-2">
                          <MapPin className="w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                          <div className="min-w-0">
                            <p className="font-medium text-sm sm:text-base">{order.customer_name}</p>
                            <p className="text-xs sm:text-sm text-muted-foreground break-words">{order.address}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <Phone className="w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground flex-shrink-0" />
                          <span className="text-xs sm:text-sm text-muted-foreground">{order.customer_phone}</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground flex-shrink-0" />
                          <p className="text-xs sm:text-sm text-muted-foreground">
                            Commandé {formatDistanceToNow(new Date(order.created_at), {
                              addSuffix: true,
                              locale: dateLocale,
                            })}
                          </p>
                        </div>

                        <div className="border-t pt-3">
                          <p className="text-sm font-medium mb-2">Articles:</p>
                          <div className="space-y-1">
                            {order.order_items.map((item: any) => {
                              const productName = typeof item.products.name_json === 'string'
                                ? JSON.parse(item.products.name_json)[locale]
                                : item.products.name_json[locale];
                              return (
                                <div key={item.id} className="text-sm text-muted-foreground">
                                  {item.quantity}x {productName}
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        <Button
                          className="w-full bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-sm sm:text-base font-bold py-6 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all"
                          size="lg"
                          onClick={() => handleClaimOrder(order)}
                        >
                          <ShoppingBag className="w-5 h-5 mr-2" />
                          🏆 IK NEEM DEZE BESTELLING!
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="assigned">
              {loading ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Package className="w-8 h-8 animate-pulse mx-auto mb-2" />
                  <p>Chargement...</p>
                </div>
              ) : assignedOrders.length === 0 ? (
                <div className="text-center py-12">
                  <ShoppingBag className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-xl text-muted-foreground">Aucune commande à récupérer</p>
                </div>
              ) : (
                <div className="space-y-3 sm:space-y-4 max-w-4xl mx-auto">
                  {assignedOrders.map(order => (
                    <Card key={order.id} className="border-blue-200">
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <CardTitle className="text-base sm:text-lg">#{order.order_number}</CardTitle>
                            <Badge className={`${getStatusColor(order.status)} text-xs`}>
                              {getStatusLabel(order.status)}
                            </Badge>
                          </div>
                          <div className="text-right flex-shrink-0">
                            <div className="text-xl sm:text-2xl font-bold text-primary">
                              {(order.total / 100).toFixed(2)} MAD
                            </div>
                            <div className="text-xs sm:text-sm text-muted-foreground">
                              {order.payment_method === 'CASH' ? 'Espèces' : 'Carte'}
                            </div>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-3 sm:space-y-4 pt-3">
                        <div className="flex items-start gap-2">
                          <MapPin className="w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                          <div className="min-w-0">
                            <p className="font-medium text-sm sm:text-base">{order.customer_name}</p>
                            <p className="text-xs sm:text-sm text-muted-foreground break-words">{order.address}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <Phone className="w-4 h-4 sm:w-5 sm:h-5 text-green-600 flex-shrink-0" />
                          <a
                            href={generateWhatsAppLink(order.customer_phone, `Bonjour ${order.customer_name}, je suis en route avec votre commande #${order.order_number}. Pourriez-vous m'envoyer votre localisation exacte via WhatsApp s'il vous plaît ? J'arriverai le plus vite possible. Merci !`)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs sm:text-sm text-green-600 hover:underline font-medium"
                          >
                            {order.customer_phone}
                          </a>
                        </div>

                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground flex-shrink-0" />
                          <p className="text-xs sm:text-sm text-muted-foreground">
                            Commandé {formatDistanceToNow(new Date(order.created_at), {
                              addSuffix: true,
                              locale: dateLocale,
                            })}
                          </p>
                        </div>

                        <div className="border-t pt-3">
                          <p className="text-sm font-medium mb-2">Articles:</p>
                          <div className="space-y-1">
                            {order.order_items.map((item: any) => {
                              const productName = typeof item.products.name_json === 'string'
                                ? JSON.parse(item.products.name_json)[locale]
                                : item.products.name_json[locale];
                              return (
                                <div key={item.id} className="text-sm text-muted-foreground">
                                  {item.quantity}x {productName}
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {order.status === 'PRET_A_ENVOYER' ? (
                          <div className="w-full bg-yellow-100 border border-yellow-300 p-3 rounded text-center">
                            <p className="text-sm font-medium text-yellow-800">
                              ⏳ En attente de validation par l'admin
                            </p>
                          </div>
                        ) : (
                          <Button
                            className="w-full text-sm sm:text-base"
                            size="sm"
                            onClick={() => handlePickupOrder(order)}
                          >
                            <ShoppingBag className="w-4 h-4 mr-2" />
                            Confirmer récupération
                          </Button>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="delivery">
              {inDeliveryOrders.length === 0 ? (
                <div className="text-center py-12">
                  <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-xl text-muted-foreground">Aucune livraison en cours</p>
                </div>
              ) : (
                <div className="space-y-3 sm:space-y-4 max-w-4xl mx-auto">
                  {inDeliveryOrders.map(order => (
                    <Card key={order.id} className="border-orange-200">
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <CardTitle className="text-base sm:text-lg">#{order.order_number}</CardTitle>
                            <Badge className={`${getStatusColor(order.status)} text-xs`}>
                              {getStatusLabel(order.status)}
                            </Badge>
                          </div>
                          <div className="text-right flex-shrink-0">
                            <div className="text-xl sm:text-2xl font-bold text-primary">
                              €{(order.total / 100).toFixed(2)}
                            </div>
                            <div className="text-xs sm:text-sm text-muted-foreground">
                              {order.payment_method === 'CASH' ? 'À encaisser' : 'Payé en ligne'}
                            </div>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-3 sm:space-y-4 pt-3">
                        <div className="flex items-start gap-2">
                          <MapPin className="w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                          <div className="min-w-0">
                            <p className="font-medium text-sm sm:text-base">{order.customer_name}</p>
                            <p className="text-xs sm:text-sm text-muted-foreground break-words">{order.address}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <Phone className="w-4 h-4 sm:w-5 sm:h-5 text-green-600 flex-shrink-0" />
                          <a
                            href={generateWhatsAppLink(order.customer_phone, `Bonjour ${order.customer_name}, je suis en route avec votre commande #${order.order_number}. Pourriez-vous m'envoyer votre localisation exacte via WhatsApp s'il vous plaît ? J'arriverai le plus vite possible. Merci !`)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs sm:text-sm text-green-600 hover:underline font-medium"
                          >
                            {order.customer_phone}
                          </a>
                        </div>

                        {order.picked_up_at && (
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-green-600 flex-shrink-0" />
                            <p className="text-xs sm:text-sm text-green-600">
                              Récupéré {formatDistanceToNow(new Date(order.picked_up_at), {
                                addSuffix: true,
                                locale: dateLocale,
                              })}
                            </p>
                          </div>
                        )}

                        <div className="border-t pt-2 sm:pt-3">
                          <p className="text-xs sm:text-sm font-medium mb-2">Articles:</p>
                          <div className="space-y-1">
                            {order.order_items.map((item: any) => {
                              const productName = typeof item.products.name_json === 'string'
                                ? JSON.parse(item.products.name_json)[locale]
                                : item.products.name_json[locale];
                              return (
                                <div key={item.id} className="text-xs sm:text-sm text-muted-foreground">
                                  {item.quantity}x {productName}
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        <Button
                          className="w-full bg-green-600 hover:bg-green-700 text-sm sm:text-base"
                          size="sm"
                          onClick={() => handleDeliverOrder(order)}
                        >
                          <CheckCircle2 className="w-4 h-4 mr-2" />
                          Confirmer livraison et paiement
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="completed">
              {completedOrders.length === 0 ? (
                <div className="text-center py-12">
                  <CheckCircle2 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-xl text-muted-foreground">Aucune livraison complétée</p>
                </div>
              ) : (
                <div className="space-y-3 sm:space-y-4 max-w-4xl mx-auto">
                  {completedOrders.map(order => (
                    <Card key={order.id} className="border-green-200 bg-green-50/50">
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <CardTitle className="text-base sm:text-lg">#{order.order_number}</CardTitle>
                            <Badge className={`${getStatusColor(order.status)} text-xs`}>
                              {getStatusLabel(order.status)}
                            </Badge>
                          </div>
                          <div className="text-right flex-shrink-0">
                            <div className="text-xl sm:text-2xl font-bold text-green-600">
                              {(order.total / 100).toFixed(2)} MAD
                            </div>
                            <div className="text-xs sm:text-sm text-green-600 flex items-center gap-1 justify-end">
                              <CheckCircle2 className="w-3 h-3" />
                              Paiement reçu
                            </div>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-2 sm:space-y-3 pt-3">
                        <div className="flex items-start gap-2">
                          <MapPin className="w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                          <div className="min-w-0">
                            <p className="font-medium text-sm sm:text-base">{order.customer_name}</p>
                            <p className="text-xs sm:text-sm text-muted-foreground break-words">{order.address}</p>
                          </div>
                        </div>

                        {order.delivered_at && (
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-green-600 flex-shrink-0" />
                            <p className="text-xs sm:text-sm text-green-600">
                              Livré {formatDistanceToNow(new Date(order.delivered_at), {
                                addSuffix: true,
                                locale: dateLocale,
                              })}
                            </p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </main>
      </div>

      <Dialog open={showPickupDialog} onOpenChange={setShowPickupDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmer la récupération</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <p>Confirmez-vous avoir récupéré la commande <strong>#{selectedOrder?.order_number}</strong> au restaurant?</p>
            <div className="bg-muted p-4 rounded-lg space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Client:</span>
                <span className="font-medium">{selectedOrder?.customer_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Montant:</span>
                <span className="font-medium">{((selectedOrder?.total ?? 0) / 100).toFixed(2)} MAD</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Paiement:</span>
                <span className="font-medium">
                  {selectedOrder?.payment_method === 'CASH' ? 'À encaisser' : 'Payé en ligne'}
                </span>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPickupDialog(false)}>
              Annuler
            </Button>
            <Button onClick={confirmPickup}>
              Confirmer récupération
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showDeliveryDialog} onOpenChange={setShowDeliveryDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmer la livraison</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <p>Confirmez-vous avoir livré la commande <strong>#{selectedOrder?.order_number}</strong> et reçu le paiement?</p>
            <div className="bg-muted p-4 rounded-lg space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Client:</span>
                <span className="font-medium">{selectedOrder?.customer_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Adresse:</span>
                <span className="font-medium text-right flex-1 ml-4">{selectedOrder?.address}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Montant:</span>
                <span className="font-bold text-lg text-green-600">
                  {((selectedOrder?.total ?? 0) / 100).toFixed(2)} MAD
                </span>
              </div>
              {selectedOrder?.payment_method === 'CASH' && (
                <div className="bg-yellow-100 border border-yellow-300 p-3 rounded mt-2">
                  <p className="text-sm font-medium text-yellow-800">
                    ⚠️ Assurez-vous d'avoir encaissé le montant en espèces!
                  </p>
                </div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeliveryDialog(false)}>
              Annuler
            </Button>
            <Button className="bg-green-600 hover:bg-green-700" onClick={confirmDelivery}>
              <CheckCircle2 className="w-4 h-4 mr-2" />
              Confirmer livraison et paiement
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
