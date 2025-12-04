'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { CaisseSidebar } from '@/components/CaisseSidebar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  RefreshCw,
  Calendar,
  Clock,
  Users,
  Phone,
  Mail,
  PartyPopper,
  CheckCircle2,
  XCircle,
  AlertCircle,
  MessageSquare,
  Edit2,
  Send,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { format, parseISO, isBefore, isToday, isFuture, startOfDay } from 'date-fns';
import { fr, nl } from 'date-fns/locale';
import { generateWhatsAppLink, generateReservationConfirmationMessage } from '@/lib/utils/whatsapp';

interface Reservation {
  id: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  reservation_date: string;
  reservation_time: string;
  number_of_guests: number;
  reservation_type: 'TABLE' | 'EVENT';
  event_details?: string;
  special_requests?: string;
  admin_notes?: string;
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED';
  created_at: string;
  confirmed_at?: string;
}

export default function ReservationsPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('upcoming');
  const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [editForm, setEditForm] = useState({
    reservation_date: '',
    reservation_time: '',
    number_of_guests: 0,
    admin_notes: '',
  });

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
  }, [router]);

  useEffect(() => {
    if (user) {
      fetchReservations();

      const subscription = supabase
        .channel('reservations-changes')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'reservations' },
          () => {
            fetchReservations();
          }
        )
        .subscribe();

      return () => {
        subscription.unsubscribe();
      };
    }
  }, [user]);

  const fetchReservations = useCallback(async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from('reservations')
      .select('*')
      .order('reservation_date', { ascending: true })
      .order('reservation_time', { ascending: true });

    if (error) {
      console.error('Failed to fetch reservations:', error);
    } else {
      setReservations(data || []);
    }

    setLoading(false);
  }, []);

  const handleConfirm = async () => {
    if (!selectedReservation) return;

    const { error } = await supabase
      .from('reservations')
      .update({
        status: 'CONFIRMED',
        confirmed_at: new Date().toISOString(),
        confirmed_by_user_id: user.id,
      })
      .eq('id', selectedReservation.id);

    if (error) {
      alert('Erreur lors de la confirmation');
      console.error(error);
    } else {
      setShowConfirmDialog(false);
      setShowDetailsDialog(false);
      fetchReservations();
    }
  };

  const handleCancel = async () => {
    if (!selectedReservation) return;

    const { error } = await supabase
      .from('reservations')
      .update({
        status: 'CANCELLED',
      })
      .eq('id', selectedReservation.id);

    if (error) {
      alert('Erreur lors de l\'annulation');
      console.error(error);
    } else {
      setShowCancelDialog(false);
      setShowDetailsDialog(false);
      fetchReservations();
    }
  };

  const handleComplete = async (reservation: Reservation) => {
    const { error } = await supabase
      .from('reservations')
      .update({
        status: 'COMPLETED',
      })
      .eq('id', reservation.id);

    if (error) {
      alert('Erreur');
      console.error(error);
    } else {
      fetchReservations();
    }
  };

  const handleEditOpen = (reservation: Reservation) => {
    setEditForm({
      reservation_date: reservation.reservation_date,
      reservation_time: reservation.reservation_time,
      number_of_guests: reservation.number_of_guests,
      admin_notes: reservation.admin_notes || '',
    });
    setShowDetailsDialog(false);
    setShowEditDialog(true);
  };

  const handleEditSave = async () => {
    if (!selectedReservation) return;

    const { error } = await supabase
      .from('reservations')
      .update({
        reservation_date: editForm.reservation_date,
        reservation_time: editForm.reservation_time,
        number_of_guests: editForm.number_of_guests,
        admin_notes: editForm.admin_notes,
        updated_at: new Date().toISOString(),
      })
      .eq('id', selectedReservation.id);

    if (error) {
      alert('Erreur lors de la modification');
      console.error(error);
    } else {
      setShowEditDialog(false);
      fetchReservations();
    }
  };

  const handleSendWhatsApp = () => {
    if (!selectedReservation) return;

    const formattedDate = format(parseISO(selectedReservation.reservation_date), 'dd MMMM yyyy', { locale: fr });
    const message = generateReservationConfirmationMessage(
      selectedReservation.customer_name,
      formattedDate,
      selectedReservation.reservation_time,
      selectedReservation.number_of_guests
    );

    const whatsappLink = generateWhatsAppLink(selectedReservation.customer_phone, message);
    window.open(whatsappLink, '_blank');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'bg-yellow-500';
      case 'CONFIRMED':
        return 'bg-green-500';
      case 'CANCELLED':
        return 'bg-red-500';
      case 'COMPLETED':
        return 'bg-gray-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'En attente';
      case 'CONFIRMED':
        return 'Confirmée';
      case 'CANCELLED':
        return 'Annulée';
      case 'COMPLETED':
        return 'Terminée';
      default:
        return status;
    }
  };

  const today = startOfDay(new Date());

  const upcomingReservations = reservations.filter(r => {
    const resDate = startOfDay(parseISO(r.reservation_date));
    return (r.status === 'PENDING' || r.status === 'CONFIRMED') &&
           (isToday(resDate) || isFuture(resDate));
  });

  const pendingReservations = reservations.filter(r => r.status === 'PENDING');
  const pastReservations = reservations.filter(r => {
    const resDate = startOfDay(parseISO(r.reservation_date));
    return isBefore(resDate, today) || r.status === 'COMPLETED' || r.status === 'CANCELLED';
  });

  if (!user) return null;

  return (
    <div className="flex h-screen">
      <CaisseSidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-card border-b border-border">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-display text-primary flex items-center gap-2">
                  <Calendar className="w-7 h-7" />
                  Réservations
                </h1>
                <p className="text-sm text-muted-foreground">
                  Gérer les réservations de tables et événements
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={fetchReservations}>
                <RefreshCw className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">À venir</p>
                    <p className="text-3xl font-bold text-blue-600">{upcomingReservations.length}</p>
                  </div>
                  <Calendar className="w-10 h-10 text-blue-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">En attente</p>
                    <p className="text-3xl font-bold text-yellow-600">{pendingReservations.length}</p>
                  </div>
                  <AlertCircle className="w-10 h-10 text-yellow-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total</p>
                    <p className="text-3xl font-bold text-primary">{reservations.length}</p>
                  </div>
                  <Users className="w-10 h-10 text-primary" />
                </div>
              </CardContent>
            </Card>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid grid-cols-3 w-full">
              <TabsTrigger value="upcoming">
                À venir ({upcomingReservations.length})
              </TabsTrigger>
              <TabsTrigger value="pending">
                En attente ({pendingReservations.length})
              </TabsTrigger>
              <TabsTrigger value="past">
                Historique ({pastReservations.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="upcoming">
              {loading ? (
                <div className="text-center py-12">
                  <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-2 text-muted-foreground" />
                </div>
              ) : upcomingReservations.length === 0 ? (
                <div className="text-center py-12">
                  <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-xl text-muted-foreground">Aucune réservation à venir</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {upcomingReservations.map((reservation) => (
                    <Card
                      key={reservation.id}
                      className="cursor-pointer hover:shadow-lg transition-shadow"
                      onClick={() => {
                        setSelectedReservation(reservation);
                        setShowDetailsDialog(true);
                      }}
                    >
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-2">
                            {reservation.reservation_type === 'EVENT' ? (
                              <PartyPopper className="w-5 h-5 text-primary" />
                            ) : (
                              <Users className="w-5 h-5 text-primary" />
                            )}
                            <CardTitle className="text-lg">{reservation.customer_name}</CardTitle>
                          </div>
                          <Badge className={getStatusColor(reservation.status)}>
                            {getStatusLabel(reservation.status)}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-2">
                        <div className="flex items-center gap-2 text-sm">
                          <Calendar className="w-4 h-4 text-muted-foreground" />
                          <span>{format(parseISO(reservation.reservation_date), 'dd MMMM yyyy', { locale: fr })}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Clock className="w-4 h-4 text-muted-foreground" />
                          <span>{reservation.reservation_time}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Users className="w-4 h-4 text-muted-foreground" />
                          <span>{reservation.number_of_guests} personnes</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Phone className="w-4 h-4 text-muted-foreground" />
                          <span>{reservation.customer_phone}</span>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="pending">
              {pendingReservations.length === 0 ? (
                <div className="text-center py-12">
                  <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-xl text-muted-foreground">Aucune réservation en attente</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {pendingReservations.map((reservation) => (
                    <Card
                      key={reservation.id}
                      className="cursor-pointer hover:shadow-lg transition-shadow border-yellow-200"
                      onClick={() => {
                        setSelectedReservation(reservation);
                        setShowDetailsDialog(true);
                      }}
                    >
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-2">
                            {reservation.reservation_type === 'EVENT' ? (
                              <PartyPopper className="w-5 h-5 text-primary" />
                            ) : (
                              <Users className="w-5 h-5 text-primary" />
                            )}
                            <CardTitle className="text-lg">{reservation.customer_name}</CardTitle>
                          </div>
                          <Badge className={getStatusColor(reservation.status)}>
                            {getStatusLabel(reservation.status)}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-2">
                        <div className="flex items-center gap-2 text-sm">
                          <Calendar className="w-4 h-4 text-muted-foreground" />
                          <span>{format(parseISO(reservation.reservation_date), 'dd MMMM yyyy', { locale: fr })}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Clock className="w-4 h-4 text-muted-foreground" />
                          <span>{reservation.reservation_time}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Users className="w-4 h-4 text-muted-foreground" />
                          <span>{reservation.number_of_guests} personnes</span>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="past">
              {pastReservations.length === 0 ? (
                <div className="text-center py-12">
                  <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-xl text-muted-foreground">Aucun historique</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {pastReservations.map((reservation) => (
                    <Card
                      key={reservation.id}
                      className="cursor-pointer hover:shadow-md transition-shadow"
                      onClick={() => {
                        setSelectedReservation(reservation);
                        setShowDetailsDialog(true);
                      }}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div>
                              <p className="font-semibold">{reservation.customer_name}</p>
                              <p className="text-sm text-muted-foreground">
                                {format(parseISO(reservation.reservation_date), 'dd MMM yyyy', { locale: fr })} • {reservation.reservation_time} • {reservation.number_of_guests} pers.
                              </p>
                            </div>
                          </div>
                          <Badge className={getStatusColor(reservation.status)}>
                            {getStatusLabel(reservation.status)}
                          </Badge>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </main>
      </div>

      {/* Details Dialog */}
      <Dialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedReservation?.reservation_type === 'EVENT' ? (
                <PartyPopper className="w-6 h-6 text-primary" />
              ) : (
                <Users className="w-6 h-6 text-primary" />
              )}
              Détails de la réservation
            </DialogTitle>
          </DialogHeader>

          {selectedReservation && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Statut</span>
                <Badge className={getStatusColor(selectedReservation.status)}>
                  {getStatusLabel(selectedReservation.status)}
                </Badge>
              </div>

              <div className="border-t pt-4 space-y-3">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Client</p>
                  <p className="font-medium">{selectedReservation.customer_name}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1 flex items-center gap-1">
                      <Phone className="w-3 h-3" />
                      Téléphone
                    </p>
                    <a
                      href={`tel:${selectedReservation.customer_phone}`}
                      className="text-sm text-blue-600 hover:underline"
                    >
                      {selectedReservation.customer_phone}
                    </a>
                  </div>

                  <div>
                    <p className="text-sm text-muted-foreground mb-1 flex items-center gap-1">
                      <Mail className="w-3 h-3" />
                      Email
                    </p>
                    <a
                      href={`mailto:${selectedReservation.customer_email}`}
                      className="text-sm text-blue-600 hover:underline"
                    >
                      {selectedReservation.customer_email}
                    </a>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1 flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      Date
                    </p>
                    <p className="font-medium">
                      {format(parseISO(selectedReservation.reservation_date), 'dd MMMM yyyy', { locale: fr })}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-muted-foreground mb-1 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      Heure
                    </p>
                    <p className="font-medium">{selectedReservation.reservation_time}</p>
                  </div>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground mb-1 flex items-center gap-1">
                    <Users className="w-3 h-3" />
                    Nombre de personnes
                  </p>
                  <p className="font-medium">{selectedReservation.number_of_guests} personnes</p>
                </div>

                {selectedReservation.event_details && (
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Détails de l'événement</p>
                    <p className="text-sm bg-muted p-3 rounded">{selectedReservation.event_details}</p>
                  </div>
                )}

                {selectedReservation.special_requests && (
                  <div>
                    <p className="text-sm text-muted-foreground mb-1 flex items-center gap-1">
                      <MessageSquare className="w-3 h-3" />
                      Demandes spéciales
                    </p>
                    <p className="text-sm bg-muted p-3 rounded">{selectedReservation.special_requests}</p>
                  </div>
                )}

                {selectedReservation.admin_notes && (
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Notes internes</p>
                    <p className="text-sm bg-blue-50 p-3 rounded border border-blue-200">{selectedReservation.admin_notes}</p>
                  </div>
                )}
              </div>

              {(selectedReservation.status === 'PENDING' || selectedReservation.status === 'CONFIRMED') && (
                <div className="flex gap-2 pt-4 border-t">
                  <Button
                    variant="outline"
                    onClick={() => handleEditOpen(selectedReservation)}
                    className="flex-1"
                  >
                    <Edit2 className="w-4 h-4 mr-2" />
                    Modifier
                  </Button>
                  <Button
                    variant="outline"
                    onClick={handleSendWhatsApp}
                    className="flex-1 text-green-600 border-green-600 hover:bg-green-50"
                  >
                    <Send className="w-4 h-4 mr-2" />
                    WhatsApp
                  </Button>
                </div>
              )}

              {selectedReservation.status === 'PENDING' && (
                <div className="flex gap-2 pt-4 border-t">
                  <Button
                    variant="outline"
                    className="flex-1 text-red-600 border-red-600 hover:bg-red-50"
                    onClick={() => {
                      setShowDetailsDialog(false);
                      setShowCancelDialog(true);
                    }}
                  >
                    <XCircle className="w-4 h-4 mr-2" />
                    Refuser
                  </Button>
                  <Button
                    className="flex-1 bg-green-600 hover:bg-green-700"
                    onClick={() => {
                      setShowDetailsDialog(false);
                      setShowConfirmDialog(true);
                    }}
                  >
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    Confirmer
                  </Button>
                </div>
              )}

              {selectedReservation.status === 'CONFIRMED' && (
                <div className="pt-4 border-t space-y-2">
                  {isFuture(startOfDay(parseISO(selectedReservation.reservation_date))) === false && (
                    <Button
                      className="w-full"
                      onClick={() => handleComplete(selectedReservation)}
                    >
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                      Marquer comme terminée
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    className="w-full text-red-600 border-red-600 hover:bg-red-50"
                    onClick={() => {
                      setShowDetailsDialog(false);
                      setShowCancelDialog(true);
                    }}
                  >
                    <XCircle className="w-4 h-4 mr-2" />
                    Annuler la réservation
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Confirm Dialog */}
      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmer la réservation</DialogTitle>
            <DialogDescription>
              Êtes-vous sûr de vouloir confirmer cette réservation pour {selectedReservation?.customer_name}?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowConfirmDialog(false)}>
              Annuler
            </Button>
            <Button className="bg-green-600 hover:bg-green-700" onClick={handleConfirm}>
              <CheckCircle2 className="w-4 h-4 mr-2" />
              Confirmer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Cancel Dialog */}
      <Dialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {selectedReservation?.status === 'PENDING' ? 'Refuser la réservation' : 'Annuler la réservation'}
            </DialogTitle>
            <DialogDescription>
              {selectedReservation?.status === 'PENDING'
                ? `Êtes-vous sûr de vouloir refuser cette réservation pour ${selectedReservation?.customer_name}?`
                : `Êtes-vous sûr de vouloir annuler cette réservation confirmée pour ${selectedReservation?.customer_name}?`
              }
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCancelDialog(false)}>
              Retour
            </Button>
            <Button variant="destructive" onClick={handleCancel}>
              <XCircle className="w-4 h-4 mr-2" />
              {selectedReservation?.status === 'PENDING' ? 'Refuser' : 'Annuler'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Edit2 className="w-5 h-5 text-primary" />
              Modifier la réservation
            </DialogTitle>
            <DialogDescription>
              Modifiez les détails de la réservation pour {selectedReservation?.customer_name}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="date">Date</Label>
                <Input
                  id="date"
                  type="date"
                  value={editForm.reservation_date}
                  onChange={(e) => setEditForm({ ...editForm, reservation_date: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="time">Heure</Label>
                <Input
                  id="time"
                  type="time"
                  value={editForm.reservation_time}
                  onChange={(e) => setEditForm({ ...editForm, reservation_time: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="guests">Nombre de personnes</Label>
              <Input
                id="guests"
                type="number"
                min="1"
                value={editForm.number_of_guests}
                onChange={(e) => setEditForm({ ...editForm, number_of_guests: parseInt(e.target.value) || 0 })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="admin_notes">Notes internes</Label>
              <Textarea
                id="admin_notes"
                placeholder="Ajoutez des notes internes (non visibles par le client)..."
                value={editForm.admin_notes}
                onChange={(e) => setEditForm({ ...editForm, admin_notes: e.target.value })}
                rows={4}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>
              Annuler
            </Button>
            <Button onClick={handleEditSave}>
              <CheckCircle2 className="w-4 h-4 mr-2" />
              Enregistrer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
