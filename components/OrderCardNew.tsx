'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { OrderStepper } from './OrderStepper';
import { CancelOrderModal } from './CancelOrderModal';
import { CourierAssignModal } from './CourierAssignModal';
import {
  MapPin,
  Phone,
  Clock,
  User,
  Package,
  X,
  ChevronRight,
  ExternalLink,
  Truck,
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { fr, enUS, nl, ar } from 'date-fns/locale';
import { supabase } from '@/lib/supabase';
import {
  generateWhatsAppLink,
  generatePreparationStartedMessage,
} from '@/lib/utils/whatsapp';

const LOCALE_MAP = {
  fr: fr,
  en: enUS,
  nl: nl,
  ar: ar,
};

interface OrderItem {
  id: string;
  quantity: number;
  unit_price: number;
  products?: {
    name_json: any;
  };
}

interface Order {
  id: string;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  address?: string;
  maps_url?: string;
  total: number;
  status: string;
  notes?: string;
  source_channel?: string;
  source_label?: string;
  created_at: string;
  started_at?: string;
  last_updated_by?: string;
  lead_time_minutes?: number;
  order_items?: OrderItem[];
  assigned_courier?: {
    id: string;
    full_name: string;
    email: string;
  };
  assigned_courier_id?: string;
}

interface OrderCardProps {
  order: Order;
  actorRole: 'ADMIN' | 'CAISSE' | 'KITCHEN' | 'LIVREUR';
  t: any;
  locale: string;
  onRefresh: () => void;
}

export function OrderCardNew({ order, actorRole, t, locale, onRefresh }: OrderCardProps) {
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showCourierModal, setShowCourierModal] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const canAdvance = () => {
    const result = (() => {
      if (order.status === 'LIVREE' || order.status === 'ANNULEE') return false;
      if (order.status === 'EN_ATTENTE' && (actorRole === 'ADMIN' || actorRole === 'CAISSE')) return true;
      if (order.status === 'EN_PREPARATION' && (actorRole === 'ADMIN' || actorRole === 'CAISSE')) return true;
      if (order.status === 'PRET_A_ENVOYER' && (actorRole === 'ADMIN' || actorRole === 'CAISSE')) return true;
      if (order.status === 'PRETE' && actorRole === 'LIVREUR') return true;
      if (order.status === 'EN_LIVRAISON' && actorRole === 'LIVREUR') return true;
      return false;
    })();
    console.log('🔍 canAdvance?', { orderId: order.id, status: order.status, actorRole, result });
    return result;
  };

  const canCancel = () => {
    if (order.status === 'LIVREE' || order.status === 'ANNULEE') return false;
    return true;
  };

  const getActionLabel = () => {
    // ADMIN / CAISSE: voorbereidingsflow + chauffeur
    if (order.status === 'EN_ATTENTE') {
      // Start keuken
      return t.order.actions.startPrep; // ex: "Démarrer la préparation"
    }

    if (order.status === 'EN_PREPARATION') {
      // Keuken bezig, nu direct chauffeur zoeken (jouw wens)
      return 'Chercher un livreur';
    }

    if (order.status === 'PRET_A_ENVOYER') {
      // Chauffeur gevonden, admin/caisse bevestigt
      return 'Confirmer chauffeur';
    }

    // LIVREUR: pickup & levering
    if (order.status === 'PRETE') {
      // Chauffeur start levering
      return 'Démarrer la livraison';
    }

    if (order.status === 'EN_LIVRAISON') {
      // Levering afgerond
      return t.order.actions.markDelivered;
    }

    return '';
  };

  const handleAdvance = async () => {
    console.log('🔄 handleAdvance called', { orderId: order.id, status: order.status, actorRole });

    setIsProcessing(true);
    try {
      const STATUS_FLOW: Record<string, string> = {
        EN_ATTENTE: 'EN_PREPARATION',
        EN_PREPARATION: 'PRET_A_ENVOYER',
        PRET_A_ENVOYER: 'PRETE',
        PRETE: 'EN_LIVRAISON',
        EN_LIVRAISON: 'LIVREE',
      };

      const TIMESTAMP_FIELDS: Record<string, string> = {
        EN_PREPARATION: 'started_at',
        PRET_A_ENVOYER: 'ready_at',
        PRETE: 'sent_to_courier_at',
        EN_LIVRAISON: 'picked_up_at',
        LIVREE: 'delivered_at',
      };

      const nextStatus = STATUS_FLOW[order.status];
      if (!nextStatus) {
        alert('Cette commande ne peut pas être avancée');
        setIsProcessing(false);
        return;
      }

      const now = new Date().toISOString();
      const timestampField = TIMESTAMP_FIELDS[nextStatus];

      const updateData: any = {
        status: nextStatus,
        last_updated_by: actorRole,
        updated_at: now,
        [timestampField]: now,
      };

      console.log('💾 Updating order:', updateData);

      const { error } = await supabase
        .from('orders')
        .update(updateData)
        .eq('id', order.id);

      if (error) {
        console.error('❌ Error updating order:', error);
        alert(`Erreur: ${error.message}`);
        setIsProcessing(false);
        return;
      }

      await supabase.from('status_logs').insert({
        order_id: order.id,
        from_status: order.status,
        to_status: nextStatus,
        actor_role: actorRole,
        changed_at: now,
      });

      // WhatsApp naar klant wanneer voorbereiding start
      if (nextStatus === 'EN_PREPARATION') {
        const message = generatePreparationStartedMessage(order.order_number, order.customer_name);
        const whatsappLink = generateWhatsAppLink(order.customer_phone, message);
        window.open(whatsappLink, '_blank');
      }

      // WhatsApp naar groep wanneer we in "En attente du chauffeur" komen
      if (nextStatus === 'PRET_A_ENVOYER' && (actorRole === 'ADMIN' || actorRole === 'CAISSE')) {
        const message = `📦 Bestelling #${order.order_number} is klaar in de zaak.\n\nGelieve via de livreurapp te bevestigen wie deze bestelling ophaalt.`;

        const encodedMessage = encodeURIComponent(message);
        const whatsappWebUrl = `https://chat.whatsapp.com/DiVvOP92EEqEHLmCbsEAoS?text=${encodedMessage}`;

        window.open(whatsappWebUrl, '_blank');

        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(message);
            console.log('✅ Message copied to clipboard as backup');
          }
        } catch (clipboardError) {
          console.warn('⚠️ Could not copy to clipboard:', clipboardError);
        }
      }

      console.log('✅ Order advanced successfully');
      onRefresh();
    } catch (error) {
      console.error('❌ Advance order error:', error);
      alert(`Erreur: ${(error as Error).message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleAssignCourier = async (courierId: string) => {
    setIsProcessing(true);
    try {
      const now = new Date().toISOString();

      const updateData = {
        status: 'PRETE',
        assigned_courier_id: courierId,
        sent_to_courier_at: now,
        last_updated_by: actorRole,
        updated_at: now,
      };

      const { error } = await supabase
        .from('orders')
        .update(updateData)
        .eq('id', order.id);

      if (error) {
        console.error('Failed to assign courier:', error);
        alert(`Erreur: ${error.message}`);
        setIsProcessing(false);
        return;
      }

      await supabase.from('order_status_logs').insert({
        order_id: order.id,
        old_status: order.status,
        new_status: 'PRETE',
        changed_by_user_id: null,
        actor_role: actorRole,
        notes: `Commande assignée au livreur`,
      });

      setShowCourierModal(false);
      onRefresh();
    } catch (error) {
      console.error('Assign courier error:', error);
      alert(`Erreur: ${(error as Error).message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCancel = async (reason: string) => {
    setIsProcessing(true);
    try {
      const now = new Date().toISOString();

      const updateData = {
        status: 'ANNULEE',
        cancel_reason: reason,
        cancelled_by: actorRole,
        cancelled_at: now,
        last_updated_by: actorRole,
        updated_at: now,
      };

      const { error } = await supabase
        .from('orders')
        .update(updateData)
        .eq('id', order.id);

      if (error) {
        console.error('Failed to cancel order:', error);
        alert(`Erreur: ${error.message}`);
        setIsProcessing(false);
        return;
      }

      await supabase.from('status_logs').insert({
        order_id: order.id,
        from_status: order.status,
        to_status: 'ANNULEE',
        actor_role: actorRole,
        changed_at: now,
      });

      setShowCancelModal(false);
      onRefresh();
    } catch (error) {
      console.error('Cancel order error:', error);
      alert(`Erreur: ${(error as Error).message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const timeSince = formatDistanceToNow(new Date(order.started_at || order.created_at), {
    addSuffix: true,
    locale: LOCALE_MAP[locale as keyof typeof LOCALE_MAP] || fr,
  });

  const itemCount =
    order.order_items?.reduce((sum, item) => sum + item.quantity, 0) || 0;

  // Debug logging
  if (order.order_items && order.order_items.length > 0) {
    console.log(
      `📦 Order #${order.order_number} has ${order.order_items.length} items:`,
      order.order_items
    );
  } else {
    console.warn(`⚠️ Order #${order.order_number} has NO items!`, {
      order_items: order.order_items,
      full_order: order,
    });
  }

  return (
    <>
      <Card className="hover:shadow-lg transition-shadow">
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
            <div className="flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-bold text-base sm:text-lg">
                  #{order.order_number}
                </h3>
                <Badge variant="outline" className="text-xs">
                  {t.order.source[order.source_channel || 'web']}
                </Badge>
              </div>
              <p className="text-xs sm:text-sm text-gray-500 mt-1">{timeSince}</p>
            </div>
            {order.lead_time_minutes && (
              <Badge variant="secondary" className="self-start">
                {order.lead_time_minutes} min
              </Badge>
            )}
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <OrderStepper currentStatus={order.status as any} t={t} locale={locale} />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-gray-400" />
              <span className="font-medium">{order.customer_name}</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-gray-400" />
              <span>{order.customer_phone}</span>
            </div>
            {order.address && (
              <div className="sm:col-span-2 flex items-start gap-2">
                <MapPin className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <span className="text-xs break-words">{order.address}</span>
                  {order.maps_url && (
                    <a
                      href={order.maps_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ml-2 text-blue-600 hover:underline inline-flex items-center gap-1"
                    >
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            )}
            <div className="flex items-center gap-2">
              <Package className="w-4 h-4 text-gray-400" />
              <span>
                {itemCount} {t.order.details.items}
              </span>
            </div>
            <div className="flex items-center gap-2 font-bold">
              <span>{t.order.details.total}:</span>
              <span>
                {(order.total / 100).toFixed(2)} {t.common.mad}
              </span>
            </div>
          </div>

          {order.assigned_courier && (
            <div className="border-t pt-3">
              <div className="flex items-center gap-2 bg-blue-50 p-3 rounded-lg">
                <Truck className="w-5 h-5 text-blue-600" />
                <div>
                  <p className="text-xs text-blue-600 font-medium">
                    Livreur assigné:
                  </p>
                  <p className="font-semibold text-blue-900">
                    {order.assigned_courier.full_name ||
                      order.assigned_courier.email}
                  </p>
                </div>
              </div>
            </div>
          )}

          {order.order_items && order.order_items.length > 0 && (
            <div className="border-t pt-3">
              <h4 className="font-semibold text-sm mb-2">
                {t.order.details.items}:
              </h4>
              <div className="space-y-2">
                {order.order_items.map((item) => {
                  const productName =
                    item.products?.name_json?.[locale] ||
                    item.products?.name_json?.fr ||
                    'Produit';
                  return (
                    <div
                      key={item.id}
                      className="flex justify-between items-center text-sm bg-gray-50 p-2 rounded"
                    >
                      <div className="flex-1">
                        <span className="font-medium">{item.quantity}x</span>
                        <span className="ml-2">{productName}</span>
                      </div>
                      <span className="text-gray-600">
                        {(item.unit_price / 100).toFixed(2)} {t.common.mad}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {order.notes && (
            <div className="p-3 bg-gray-50 rounded-lg text-sm">
              <p className="text-gray-600">{order.notes}</p>
            </div>
          )}

          {order.last_updated_by && (
            <div className="text-xs text-gray-400">
              {t.order.details.updatedBy}: {order.last_updated_by}
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-2 pt-2">
            {canAdvance() && (
              <Button
                onClick={handleAdvance}
                disabled={isProcessing}
                className="flex-1 text-sm"
              >
                {getActionLabel()}
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            )}
            {canCancel() && (
              <Button
                variant="destructive"
                onClick={() => setShowCancelModal(true)}
                disabled={isProcessing}
                size="icon"
                className="sm:w-auto w-full"
              >
                <X className="w-4 h-4" />
                <span className="ml-2 sm:hidden">Annuler</span>
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <CancelOrderModal
        isOpen={showCancelModal}
        onClose={() => setShowCancelModal(false)}
        onConfirm={handleCancel}
        t={t}
      />

      <CourierAssignModal
        isOpen={showCourierModal}
        onClose={() => setShowCourierModal(false)}
        onConfirm={handleAssignCourier}
        t={t}
      />
    </>
  );
}
