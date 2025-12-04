'use client';

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Loader2, User, Phone } from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface Courier {
  id: string;
  full_name: string;
  email: string;
  whatsapp_number: string | null;
  is_active: boolean;
  isBusy: boolean;
}

interface CourierAssignModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (courierId: string) => Promise<void>;
  t: any;
}

export function CourierAssignModal({
  isOpen,
  onClose,
  onConfirm,
  t,
}: CourierAssignModalProps) {
  const [couriers, setCouriers] = useState<Courier[]>([]);
  const [selectedCourierId, setSelectedCourierId] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchCouriers();
    }

    // Setup realtime subscription
    const subscription = supabase
      .channel('couriers-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'users' },
        () => {
          if (isOpen) {
            fetchCouriers();
          }
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [isOpen]);

  const fetchCouriers = async () => {
    setIsFetching(true);
    try {
      console.log('🔍 Fetching couriers from users table...');
      console.log('📍 Using Supabase client');

      // First test: fetch ALL users to see if we can read from users table
      const { data: allUsers, error: allUsersError } = await supabase
        .from('users')
        .select('id, full_name, email, role, is_active');

      console.log('🧪 Test - All users:', allUsers);
      console.log('🧪 Test - All users count:', allUsers?.length);
      console.log('🧪 Test - Error:', allUsersError);

      // Fetch users with role LIVREUR
      const { data: couriersData, error } = await supabase
        .from('users')
        .select('id, full_name, email, whatsapp_number, is_active, role')
        .eq('role', 'LIVREUR')
        .eq('is_active', true)
        .order('created_at', { ascending: true });

      console.log('📦 Couriers data:', couriersData);
      console.log('📦 Data length:', couriersData?.length);
      console.log('❌ Couriers error:', error);

      if (error) {
        console.error('❌ Failed to fetch couriers:', error);
        console.error('❌ Error details:', JSON.stringify(error, null, 2));
        return;
      }

      if (!couriersData || couriersData.length === 0) {
        console.warn('⚠️ No couriers found with role LIVREUR and is_active = true');
        setCouriers([]);
        setIsFetching(false);
        return;
      }

      // Check which couriers are currently busy (either delivering or have orders to pickup)
      const { data: busyOrders } = await supabase
        .from('orders')
        .select('assigned_courier_id')
        .in('status', ['PRETE', 'EN_LIVRAISON'])
        .not('assigned_courier_id', 'is', null);

      console.log('🚚 Busy orders:', busyOrders);

      const busyCourierIds = new Set(
        (busyOrders || []).map((o: any) => o.assigned_courier_id)
      );

      console.log('🔒 Busy courier IDs:', Array.from(busyCourierIds));

      const availableCouriers = (couriersData || []).map((courier: any) => ({
        id: courier.id,
        full_name: courier.full_name,
        email: courier.email,
        whatsapp_number: courier.whatsapp_number,
        is_active: courier.is_active,
        isBusy: busyCourierIds.has(courier.id),
      }));

      console.log('✅ Available couriers:', availableCouriers);
      setCouriers(availableCouriers);
    } catch (error) {
      console.error('Failed to fetch couriers:', error);
    } finally {
      setIsFetching(false);
    }
  };

  const handleConfirm = async () => {
    if (!selectedCourierId) return;

    setIsLoading(true);
    try {
      await onConfirm(selectedCourierId);
      setSelectedCourierId('');
      onClose();
    } catch (error) {
      console.error('Assign courier error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const availableCouriers = couriers.filter(c => !c.isBusy);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle style={{ color: '#000000' }}>{t.order.courier.assign}</DialogTitle>
          <DialogDescription style={{ color: '#374151' }}>
            {availableCouriers.length > 0
              ? t.order.courier.select
              : t.order.courier.noAvailable}
          </DialogDescription>
        </DialogHeader>

        {isFetching ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <ScrollArea className="max-h-[400px] pr-4">
            <div className="space-y-2">
              {availableCouriers.map((courier) => (
                <button
                  key={courier.id}
                  onClick={() => setSelectedCourierId(courier.id)}
                  className={`w-full p-4 rounded-lg border-2 transition-all hover:border-primary/50 ${
                    selectedCourierId === courier.id
                      ? 'border-primary bg-primary/10'
                      : 'border-border bg-card'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarFallback className="bg-primary/20">
                        <User className="w-5 h-5 text-primary" />
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 text-left">
                      <div className="flex items-center gap-2">
                        <p className="font-semibold" style={{ color: '#1f2937' }}>
                          {courier.full_name}
                        </p>
                        <Badge variant="outline" className="text-green-600 border-green-600 bg-green-50">
                          {t.order.courier.available}
                        </Badge>
                      </div>
                      {courier.whatsapp_number && (
                        <div className="flex items-center gap-1 text-sm mt-1">
                          <Phone className="w-3 h-3" style={{ color: '#374151' }} />
                          <span style={{ color: '#374151' }}>{courier.whatsapp_number}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </button>
              ))}

              {couriers.filter(c => c.isBusy).map((courier) => (
                <div
                  key={courier.id}
                  className="w-full p-4 rounded-lg border-2 border-border bg-muted/50 opacity-60"
                >
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarFallback className="bg-muted">
                        <User className="w-5 h-5 text-muted-foreground" />
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 text-left">
                      <div className="flex items-center gap-2">
                        <p className="font-semibold" style={{ color: '#1f2937' }}>
                          {courier.full_name}
                        </p>
                        <Badge variant="outline" className="text-orange-600 border-orange-600 bg-orange-50">
                          En livraison
                        </Badge>
                      </div>
                      {courier.whatsapp_number && (
                        <div className="flex items-center gap-1 text-sm mt-1">
                          <Phone className="w-3 h-3" style={{ color: '#374151' }} />
                          <span style={{ color: '#374151' }}>{courier.whatsapp_number}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {couriers.length === 0 && !isFetching && (
                <div className="text-center py-8">
                  <p className="font-semibold mb-2" style={{ color: '#374151' }}>Aucun livreur actif trouvé</p>
                  <p className="text-sm mb-1" style={{ color: '#374151' }}>Pour ajouter des livreurs:</p>
                  <ol className="text-sm text-left inline-block mt-2" style={{ color: '#374151' }}>
                    <li>1. Allez dans Admin → Utilisateurs & Roles</li>
                    <li>2. Créez un nouveau utilisateur avec rôle "LIVREUR"</li>
                    <li>3. Assurez-vous que le statut est "Actif"</li>
                  </ol>
                </div>
              )}

              {availableCouriers.length === 0 && couriers.length > 0 && !isFetching && (
                <div className="text-center py-8">
                  <p className="font-medium" style={{ color: '#374151' }}>Tous les livreurs sont occupés</p>
                  <p className="text-sm mt-2" style={{ color: '#374151' }}>Les livreurs apparaissent ci-dessus</p>
                </div>
              )}
            </div>
          </ScrollArea>
        )}

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isLoading}
          >
            {t.common.retry}
          </Button>
          <Button
            type="button"
            onClick={handleConfirm}
            disabled={!selectedCourierId || isLoading}
          >
            {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            {t.order.courier.select}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
