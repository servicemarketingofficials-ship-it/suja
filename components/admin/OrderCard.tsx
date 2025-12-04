'use client';

import { Order } from '@/lib/supabase';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { MapPin, Phone, Clock, User } from 'lucide-react';
import { getTimeSince } from '@/lib/utils/time';

type OrderCardProps = {
  order: Order;
  onStatusChange: (orderId: string, newStatus: Order['status']) => void;
  onAssignCourier: (orderId: string) => void;
  onCancel: (orderId: string) => void;
};

const statusConfig: Record<Order['status'], { label: string; color: string; next?: Order['status'] }> = {
  EN_ATTENTE: { label: 'En attente', color: 'bg-yellow-500', next: 'EN_PREPARATION' },
  EN_PREPARATION: { label: 'En préparation', color: 'bg-blue-500', next: 'PRET_A_ENVOYER' },
  PRET_A_ENVOYER: { label: 'Livreur assigné', color: 'bg-indigo-500', next: 'PRETE' },
  PRETE: { label: 'Prêt', color: 'bg-orange-500', next: 'EN_LIVRAISON' },
  EN_LIVRAISON: { label: 'En livraison', color: 'bg-cyan-500', next: 'LIVREE' },
  LIVREE: { label: 'Livré', color: 'bg-green-500' },
  ANNULEE: { label: 'Annulé', color: 'bg-red-500' },
};

const nextActionLabels: Record<string, string> = {
  EN_PREPARATION: 'Démarrer préparation',
  PRET_A_ENVOYER: 'Chercher un livreur',
  PRETE: 'Valider pour envoi',
  EN_LIVRAISON: 'Envoyer au livreur',
  LIVREE: 'Marquer livré',
};

export function OrderCard({ order, onStatusChange, onAssignCourier, onCancel }: OrderCardProps) {
  const config = statusConfig[order.status] || { label: order.status, color: 'bg-gray-500' };
  const canCancel = order.status === 'EN_ATTENTE' || order.status === 'EN_PREPARATION';

  return (
    <Card className="overflow-hidden">
      <div className={`h-2 ${config.color}`} />
      <CardContent className="p-4 space-y-3">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-semibold text-lg">#{order.order_number}</h3>
            <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
              <Clock className="h-3 w-3" />
              {getTimeSince(order.created_at)}
            </div>
          </div>
          <Badge className={`${config.color} text-white`}>
            {config.label}
          </Badge>
        </div>

        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-muted-foreground" />
            <span className="font-medium">{order.customer_name}</span>
          </div>
          <div className="flex items-center gap-2">
            <Phone className="h-4 w-4 text-muted-foreground" />
            <span>{order.customer_phone}</span>
          </div>
          {order.address && (
            <div className="flex items-start gap-2">
              <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
              <span className="flex-1">{order.address}</span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between pt-2 border-t">
          <span className="font-semibold text-primary">
            {(order.total / 100).toFixed(2)} MAD
          </span>
          <Badge variant="outline">
            {order.delivery_type === 'delivery' ? '🚗 Livraison' : '🏪 À emporter'}
          </Badge>
        </div>

        {config.next && (
          <div className="flex gap-2 pt-2">
            {config.next === 'EN_LIVRAISON' ? (
              <Button
                onClick={() => onAssignCourier(order.id)}
                className="flex-1"
                size="sm"
              >
                {nextActionLabels[config.next]}
              </Button>
            ) : (
              <Button
                onClick={() => onStatusChange(order.id, config.next!)}
                className="flex-1"
                size="sm"
              >
                {nextActionLabels[config.next]}
              </Button>
            )}
            {canCancel && (
              <Button
                onClick={() => onCancel(order.id)}
                variant="destructive"
                size="sm"
              >
                Annuler
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
