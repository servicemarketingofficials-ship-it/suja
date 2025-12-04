'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AdminSidebar } from '@/components/AdminSidebar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { LogOut, Truck, Package, Clock, Star, Image as ImageIcon, ChevronDown, ChevronRight, Pencil } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';

interface Courier {
  id: string;
  full_name: string;
  email: string;
  whatsapp_number?: string;
  role: string;
  is_active: boolean;
  created_at: string;
  current_status?: 'available' | 'busy';
}

interface CourierStats {
  total_deliveries: number;
  completed_deliveries: number;
  avg_delivery_time: number;
}

interface DeliveryHistory {
  id: string;
  order_number: string;
  customer_name: string;
  delivered_at: string;
  lead_time_minutes: number;
}

interface DeliveryPhoto {
  id: string;
  photo_url: string;
  notes?: string;
  uploaded_at: string;
  orders: {
    order_number: string;
    customer_name: string;
  };
}

export default function CouriersPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [couriers, setCouriers] = useState<Courier[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedCourier, setExpandedCourier] = useState<string | null>(null);
  const [courierStats, setCourierStats] = useState<Record<string, CourierStats>>({});
  const [deliveryHistory, setDeliveryHistory] = useState<Record<string, DeliveryHistory[]>>({});
  const [deliveryPhotos, setDeliveryPhotos] = useState<Record<string, DeliveryPhoto[]>>({});
  const [selectedPhotos, setSelectedPhotos] = useState<DeliveryPhoto[]>([]);
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingCourier, setEditingCourier] = useState<Courier | null>(null);
  const [editForm, setEditForm] = useState({
    full_name: '',
    whatsapp_number: '',
  });

  useEffect(() => {
    const storedUser = localStorage.getItem('suja-user');
    if (!storedUser) {
      router.push('/login');
      return;
    }

    const userData = JSON.parse(storedUser);
    if (userData.role !== 'ADMIN') {
      router.push('/login');
      return;
    }

    setUser(userData);
    fetchCouriers();

    const usersSubscription = supabase
      .channel('users-admin-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'users' },
        () => {
          console.log('Users changed, refetching couriers...');
          fetchCouriers();
        }
      )
      .subscribe();

    const ordersSubscription = supabase
      .channel('orders-status-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders' },
        () => {
          fetchCouriers();
        }
      )
      .subscribe();

    return () => {
      usersSubscription.unsubscribe();
      ordersSubscription.unsubscribe();
    };
  }, [router]);

  const fetchCouriers = async () => {
    setLoading(true);

    console.log('🔍 [Admin Couriers] Fetching LIVREUR users...');

    const { data: couriersData, error } = await supabase
      .from('users')
      .select('id, full_name, email, whatsapp_number, is_active, created_at, role')
      .eq('role', 'LIVREUR')
      .order('created_at', { ascending: false });

    console.log('📦 [Admin Couriers] Data:', couriersData);
    console.log('📦 [Admin Couriers] Count:', couriersData?.length);
    console.log('❌ [Admin Couriers] Error:', error);

    if (error) {
      console.error('❌ Failed to fetch couriers:', error);
      setLoading(false);
      return;
    }

    if (couriersData) {
      const { data: activeDeliveries } = await supabase
        .from('orders')
        .select('assigned_courier_id')
        .in('status', ['EN_LIVRAISON']);

      const busyCourierIds = new Set(
        (activeDeliveries || []).map((o: any) => o.assigned_courier_id)
      );

      const couriersWithStatus = couriersData.map((courier: any) => ({
        ...courier,
        current_status: busyCourierIds.has(courier.id) ? 'busy' : 'available',
      }));

      setCouriers(couriersWithStatus as any);
      couriersWithStatus.forEach((courier: any) => {
        fetchCourierStats(courier.id);
      });
    }
    setLoading(false);
  };

  const fetchCourierStats = async (courierId: string) => {
    const { data: orders } = await supabase
      .from('orders')
      .select('id, status, lead_time_minutes')
      .eq('assigned_courier_id', courierId);

    if (orders) {
      const completed = orders.filter(o => o.status === 'LIVREE');
      const avgTime = completed.length > 0
        ? completed.reduce((sum, o) => sum + (o.lead_time_minutes || 0), 0) / completed.length
        : 0;

      setCourierStats(prev => ({
        ...prev,
        [courierId]: {
          total_deliveries: orders.length,
          completed_deliveries: completed.length,
          avg_delivery_time: Math.round(avgTime),
        },
      }));
    }
  };

  const fetchDeliveryHistory = async (courierId: string) => {
    const { data } = await supabase
      .from('orders')
      .select('id, order_number, customer_name, delivered_at, lead_time_minutes')
      .eq('assigned_courier_id', courierId)
      .eq('status', 'LIVREE')
      .order('delivered_at', { ascending: false })
      .limit(20);

    if (data) {
      setDeliveryHistory(prev => ({ ...prev, [courierId]: data }));
    }
  };

  const fetchDeliveryPhotos = async (courierId: string) => {
    const { data } = await supabase
      .from('delivery_photos')
      .select(`
        id,
        photo_url,
        notes,
        uploaded_at,
        orders (
          order_number,
          customer_name
        )
      `)
      .eq('courier_id', courierId)
      .order('uploaded_at', { ascending: false });

    if (data) {
      setDeliveryPhotos(prev => ({ ...prev, [courierId]: data as any }));
    }
  };

  const toggleCourierStatus = async (courierId: string, currentStatus: boolean) => {
    await supabase
      .from('users')
      .update({ is_active: !currentStatus })
      .eq('id', courierId);

    fetchCouriers();
  };

  const handleExpandCourier = (courierId: string) => {
    const isExpanding = expandedCourier !== courierId;
    setExpandedCourier(isExpanding ? courierId : null);

    if (isExpanding) {
      fetchDeliveryHistory(courierId);
      fetchDeliveryPhotos(courierId);
    }
  };

  const handleViewPhotos = (photos: DeliveryPhoto[]) => {
    setSelectedPhotos(photos);
    setShowPhotoModal(true);
  };

  const handleEditCourier = (courier: Courier) => {
    setEditingCourier(courier);
    setEditForm({
      full_name: courier.full_name,
      whatsapp_number: courier.whatsapp_number || '',
    });
    setEditDialogOpen(true);
  };

  const handleSaveCourier = async () => {
    if (!editingCourier) return;

    const { error } = await supabase
      .from('users')
      .update({
        full_name: editForm.full_name,
        whatsapp_number: editForm.whatsapp_number || null,
      })
      .eq('id', editingCourier.id);

    if (error) {
      console.error('Failed to update courier:', error);
      alert('Erreur lors de la mise à jour');
      return;
    }

    setEditDialogOpen(false);
    setEditingCourier(null);
    fetchCouriers();
  };

  const handleLogout = () => {
    localStorage.removeItem('suja-user');
    router.push('/login');
  };

  if (!user) return null;

  return (
    <div className="flex flex-col lg:flex-row h-screen">
      <AdminSidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-card border-b border-border">
          <div className="container mx-auto px-4 lg:px-6 py-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="pl-14 lg:pl-0">
                <h1 className="text-xl sm:text-2xl font-display text-primary">Gestion des Livreurs</h1>
                <p className="text-sm text-muted-foreground">
                  Statut, historique et photos de livraison
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={handleLogout} className="gap-2">
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Déconnexion</span>
              </Button>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium">Total Livreurs</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{couriers.length}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium">Actifs</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-green-600">
                    {couriers.filter(c => c.is_active).length}
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium">Inactifs</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-gray-400">
                    {couriers.filter(c => !c.is_active).length}
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Liste des Livreurs</CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <p className="text-center py-8 text-muted-foreground">Chargement...</p>
                ) : couriers.length === 0 ? (
                  <p className="text-center py-8 text-muted-foreground">Aucun livreur trouvé</p>
                ) : (
                  <div className="space-y-2">
                    {couriers.map((courier) => {
                      const stats = courierStats[courier.id];
                      const isExpanded = expandedCourier === courier.id;
                      const history = deliveryHistory[courier.id] || [];
                      const photos = deliveryPhotos[courier.id] || [];

                      return (
                        <div key={courier.id} className="border rounded-lg">
                          <div className="p-4">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-4 flex-1">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleExpandCourier(courier.id)}
                                >
                                  {isExpanded ? (
                                    <ChevronDown className="h-4 w-4" />
                                  ) : (
                                    <ChevronRight className="h-4 w-4" />
                                  )}
                                </Button>
                                <div className="flex-1">
                                  <div className="flex items-center gap-3 flex-wrap">
                                    <h3 className="font-semibold text-lg">{courier.full_name}</h3>
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() => handleEditCourier(courier)}
                                      className="h-8 gap-2 hover:bg-primary hover:text-primary-foreground"
                                    >
                                      <Pencil className="h-4 w-4" />
                                      <span>Modifier</span>
                                    </Button>
                                    <Badge variant={courier.is_active ? 'default' : 'secondary'}>
                                      {courier.is_active ? 'Actif' : 'Inactif'}
                                    </Badge>
                                    {courier.current_status && (
                                      <Badge variant={courier.current_status === 'available' ? 'outline' : 'destructive'}>
                                        {courier.current_status === 'available' ? 'Disponible' : 'En livraison'}
                                      </Badge>
                                    )}
                                  </div>
                                  <p className="text-sm text-muted-foreground mt-1">{courier.email}</p>
                                  {courier.whatsapp_number && (
                                    <p className="text-sm text-muted-foreground">
                                      📱 {courier.whatsapp_number}
                                    </p>
                                  )}
                                </div>
                              </div>

                              {stats && (
                                <div className="flex items-center gap-6 mr-4">
                                  <div className="text-center">
                                    <div className="text-2xl font-bold">{stats.completed_deliveries}</div>
                                    <div className="text-xs text-muted-foreground">Livrées</div>
                                  </div>
                                  <div className="text-center">
                                    <div className="text-2xl font-bold">{stats.avg_delivery_time}m</div>
                                    <div className="text-xs text-muted-foreground">Temps moy.</div>
                                  </div>
                                  <div className="text-center">
                                    <div className="text-2xl font-bold">{photos.length}</div>
                                    <div className="text-xs text-muted-foreground">Photos</div>
                                  </div>
                                </div>
                              )}

                              <Switch
                                checked={courier.is_active}
                                onCheckedChange={() => toggleCourierStatus(courier.id, courier.is_active)}
                              />
                            </div>
                          </div>

                          {isExpanded && (
                            <div className="border-t p-4 bg-muted/20">
                              <Tabs defaultValue="history" className="w-full">
                                <TabsList className="grid w-full grid-cols-2">
                                  <TabsTrigger value="history">
                                    <Package className="h-4 w-4 mr-2" />
                                    Historique ({history.length})
                                  </TabsTrigger>
                                  <TabsTrigger value="photos">
                                    <ImageIcon className="h-4 w-4 mr-2" />
                                    Photos ({photos.length})
                                  </TabsTrigger>
                                </TabsList>

                                <TabsContent value="history" className="mt-4">
                                  {history.length === 0 ? (
                                    <p className="text-center py-8 text-muted-foreground">
                                      Aucune livraison complétée
                                    </p>
                                  ) : (
                                    <Table>
                                      <TableHeader>
                                        <TableRow>
                                          <TableHead>Commande</TableHead>
                                          <TableHead>Client</TableHead>
                                          <TableHead>Livré le</TableHead>
                                          <TableHead>Durée</TableHead>
                                        </TableRow>
                                      </TableHeader>
                                      <TableBody>
                                        {history.map((delivery) => (
                                          <TableRow key={delivery.id}>
                                            <TableCell className="font-medium">
                                              #{delivery.order_number}
                                            </TableCell>
                                            <TableCell>{delivery.customer_name}</TableCell>
                                            <TableCell className="text-sm">
                                              {formatDistanceToNow(new Date(delivery.delivered_at), {
                                                addSuffix: true,
                                                locale: fr,
                                              })}
                                            </TableCell>
                                            <TableCell>
                                              <Badge variant="outline">
                                                {delivery.lead_time_minutes || 0}m
                                              </Badge>
                                            </TableCell>
                                          </TableRow>
                                        ))}
                                      </TableBody>
                                    </Table>
                                  )}
                                </TabsContent>

                                <TabsContent value="photos" className="mt-4">
                                  {photos.length === 0 ? (
                                    <p className="text-center py-8 text-muted-foreground">
                                      Aucune photo uploadée
                                    </p>
                                  ) : (
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                      {photos.map((photo) => (
                                        <div
                                          key={photo.id}
                                          className="relative aspect-square rounded-lg overflow-hidden border cursor-pointer hover:opacity-75 transition-opacity"
                                          onClick={() => handleViewPhotos([photo])}
                                        >
                                          <img
                                            src={photo.photo_url}
                                            alt="Delivery proof"
                                            className="w-full h-full object-cover"
                                          />
                                          <div className="absolute bottom-0 left-0 right-0 bg-black/60 p-2">
                                            <p className="text-white text-xs truncate">
                                              #{photo.orders.order_number}
                                            </p>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </TabsContent>
                              </Tabs>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>

      <Dialog open={showPhotoModal} onOpenChange={setShowPhotoModal}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Photo de Livraison</DialogTitle>
          </DialogHeader>
          {selectedPhotos.map((photo) => (
            <div key={photo.id} className="space-y-4">
              <img
                src={photo.photo_url}
                alt="Delivery proof"
                className="w-full rounded-lg"
              />
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Commande</p>
                  <p className="font-medium">#{photo.orders.order_number}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Client</p>
                  <p className="font-medium">{photo.orders.customer_name}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Uploadé</p>
                  <p className="font-medium">
                    {formatDistanceToNow(new Date(photo.uploaded_at), {
                      addSuffix: true,
                      locale: fr,
                    })}
                  </p>
                </div>
                {photo.notes && (
                  <div className="col-span-2">
                    <p className="text-muted-foreground">Notes</p>
                    <p className="font-medium">{photo.notes}</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </DialogContent>
      </Dialog>

      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Modifier Livreur</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="edit-name">Nom complet</Label>
              <Input
                id="edit-name"
                value={editForm.full_name}
                onChange={(e) => setEditForm({ ...editForm, full_name: e.target.value })}
                placeholder="Jean Dupont"
              />
            </div>
            <div>
              <Label htmlFor="edit-whatsapp">WhatsApp</Label>
              <Input
                id="edit-whatsapp"
                value={editForm.whatsapp_number}
                onChange={(e) => setEditForm({ ...editForm, whatsapp_number: e.target.value })}
                placeholder="+32 123 45 67 89"
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
                Annuler
              </Button>
              <Button onClick={handleSaveCourier}>
                Enregistrer
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
