'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase, Order } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { LogOut, Download, Trash2, Search, CheckSquare, Square } from 'lucide-react';
import { SuperAdminSidebar } from '@/components/SuperAdminSidebar';
import { exportOrdersToCSV } from '@/lib/utils/analytics';
import { formatDateTime } from '@/lib/utils/time';

export default function AdminHistoryPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedOrders, setSelectedOrders] = useState<Set<string>>(new Set());

  useEffect(() => {
    const storedUser = localStorage.getItem('suja-user');
    if (!storedUser) {
      router.push('/login');
      return;
    }

    const userData = JSON.parse(storedUser);
    if (userData.role !== 'SUPERADMIN') {
      router.push('/login');
      return;
    }

    setUser(userData);
    fetchOrders();
  }, [router]);

  useEffect(() => {
    filterOrders();
  }, [searchTerm, startDate, endDate, orders]);

  const fetchOrders = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(500);

    if (data) {
      setOrders(data);
      setFilteredOrders(data);
    }
    setLoading(false);
  };

  const filterOrders = () => {
    let filtered = [...orders];

    if (searchTerm) {
      filtered = filtered.filter(
        (order) =>
          order.order_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
          order.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          order.customer_phone.includes(searchTerm)
      );
    }

    if (startDate) {
      filtered = filtered.filter((order) => new Date(order.created_at) >= new Date(startDate));
    }

    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59);
      filtered = filtered.filter((order) => new Date(order.created_at) <= end);
    }

    setFilteredOrders(filtered);
  };

  const handleExportCSV = async () => {
    const start = startDate ? new Date(startDate) : new Date(Date.now() - 365 * 24 * 60 * 60 * 1000);
    const end = endDate ? new Date(endDate) : new Date();

    const csv = await exportOrdersToCSV(start, end);

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `orders_${start.toISOString().split('T')[0]}_${end.toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  const handleBulkDelete = async () => {
    if (!startDate || !endDate) {
      alert('Veuillez sélectionner une période');
      return;
    }

    const count = filteredOrders.length;
    if (!confirm(`Êtes-vous sûr de vouloir supprimer ${count} commandes ?`)) return;

    const orderIds = filteredOrders.map((o) => o.id);

    try {
      console.log('Deleting orders:', orderIds);

      const { error: itemsError } = await supabase.from('order_items').delete().in('order_id', orderIds);
      if (itemsError) console.error('Error deleting order_items:', itemsError);

      const { error: logsError } = await supabase.from('status_logs').delete().in('order_id', orderIds);
      if (logsError) console.error('Error deleting status_logs:', logsError);

      const { error: deliveriesError } = await supabase.from('deliveries').delete().in('order_id', orderIds);
      if (deliveriesError) console.error('Error deleting deliveries:', deliveriesError);

      const { error: cancellationsError } = await supabase.from('cancellations').delete().in('order_id', orderIds);
      if (cancellationsError) console.error('Error deleting cancellations:', cancellationsError);

      const { error: ordersError } = await supabase.from('orders').delete().in('id', orderIds);
      if (ordersError) {
        console.error('Error deleting orders:', ordersError);
        alert(`Erreur lors de la suppression: ${ordersError.message}`);
        return;
      }

      alert(`${count} commande(s) supprimée(s) avec succès!`);
      fetchOrders();
    } catch (error) {
      console.error('Unexpected error:', error);
      alert('Une erreur inattendue s\'est produite');
    }
  };

  const handleDeleteSelected = async () => {
    if (selectedOrders.size === 0) {
      alert('Veuillez sélectionner au moins une commande');
      return;
    }

    if (!confirm(`Êtes-vous sûr de vouloir supprimer ${selectedOrders.size} commande(s) ?`)) return;

    const orderIds = Array.from(selectedOrders);

    try {
      console.log('Deleting selected orders:', orderIds);

      const { error: itemsError } = await supabase.from('order_items').delete().in('order_id', orderIds);
      if (itemsError) console.error('Error deleting order_items:', itemsError);

      const { error: logsError } = await supabase.from('status_logs').delete().in('order_id', orderIds);
      if (logsError) console.error('Error deleting status_logs:', logsError);

      const { error: deliveriesError } = await supabase.from('deliveries').delete().in('order_id', orderIds);
      if (deliveriesError) console.error('Error deleting deliveries:', deliveriesError);

      const { error: cancellationsError } = await supabase.from('cancellations').delete().in('order_id', orderIds);
      if (cancellationsError) console.error('Error deleting cancellations:', cancellationsError);

      const { error: ordersError } = await supabase.from('orders').delete().in('id', orderIds);
      if (ordersError) {
        console.error('Error deleting orders:', ordersError);
        alert(`Erreur lors de la suppression: ${ordersError.message}`);
        return;
      }

      alert(`${selectedOrders.size} commande(s) supprimée(s) avec succès!`);
      setSelectedOrders(new Set());
      fetchOrders();
    } catch (error) {
      console.error('Unexpected error:', error);
      alert('Une erreur inattendue s\'est produite');
    }
  };

  const toggleOrderSelection = (orderId: string) => {
    const newSelected = new Set(selectedOrders);
    if (newSelected.has(orderId)) {
      newSelected.delete(orderId);
    } else {
      newSelected.add(orderId);
    }
    setSelectedOrders(newSelected);
  };

  const toggleSelectAll = () => {
    if (selectedOrders.size === filteredOrders.length) {
      setSelectedOrders(new Set());
    } else {
      setSelectedOrders(new Set(filteredOrders.map(o => o.id)));
    }
  };

  const isAllSelected = filteredOrders.length > 0 && selectedOrders.size === filteredOrders.length;

  const handleLogout = () => {
    localStorage.removeItem('suja-user');
    router.push('/');
  };

  if (!user) return null;

  const statusLabels: Record<string, string> = {
    EN_ATTENTE: 'En attente',
    EN_PREPARATION: 'En préparation',
    PRET_A_ENVOYER: 'Prêt',
    EN_LIVRAISON: 'En livraison',
    LIVRE: 'Livré',
    ANNULE: 'Annulé',
  };

  const statusColors: Record<string, string> = {
    EN_ATTENTE: 'bg-yellow-500',
    EN_PREPARATION: 'bg-blue-500',
    PRET_A_ENVOYER: 'bg-orange-500',
    EN_LIVRAISON: 'bg-purple-500',
    LIVRE: 'bg-green-500',
    ANNULE: 'bg-red-500',
  };

  return (
    <div className="flex flex-col lg:flex-row h-screen">
      <SuperAdminSidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-card border-b border-border">
        <div className="container mx-auto px-4 lg:px-6 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="pl-14 lg:pl-0">
              <h1 className="text-xl sm:text-2xl font-display text-primary">Historique des Commandes</h1>
              <p className="text-sm text-muted-foreground">{user.full_name}</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => router.push('/superadmin/dashboard')} className="hidden sm:flex">
                Dashboard
              </Button>
              <Button variant="outline" size="sm" onClick={handleLogout} className="gap-2">
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

        <main className="flex-1 overflow-auto">
          <div className="container mx-auto px-4 lg:px-6 py-4 lg:py-8">
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Filtres & Export</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <Label>Recherche</Label>
                <div className="relative">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="N° commande, client, tél..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-8"
                  />
                </div>
              </div>
              <div>
                <Label>Date de début</Label>
                <Input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <div>
                <Label>Date de fin</Label>
                <Input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
              <div className="flex items-end gap-2">
                <Button onClick={handleExportCSV} className="flex-1 gap-2">
                  <Download className="h-4 w-4" />
                  Export CSV
                </Button>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t flex flex-wrap gap-2">
              {selectedOrders.size > 0 && (
                <Button variant="destructive" onClick={handleDeleteSelected} className="gap-2">
                  <Trash2 className="h-4 w-4" />
                  Supprimer {selectedOrders.size} commande(s) sélectionnée(s)
                </Button>
              )}
              {startDate && endDate && (
                <Button variant="destructive" onClick={handleBulkDelete} className="gap-2">
                  <Trash2 className="h-4 w-4" />
                  Supprimer toutes les {filteredOrders.length} commandes (période)
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>
              {filteredOrders.length} commande(s) trouvée(s)
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-center text-muted-foreground py-8">Chargement...</p>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={toggleSelectAll}
                          className="h-8 w-8 p-0"
                        >
                          {isAllSelected ? (
                            <CheckSquare className="h-5 w-5" />
                          ) : (
                            <Square className="h-5 w-5" />
                          )}
                        </Button>
                      </TableHead>
                      <TableHead>N° Commande</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Client</TableHead>
                      <TableHead>Téléphone</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead>Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredOrders.map((order) => (
                      <TableRow key={order.id}>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => toggleOrderSelection(order.id)}
                            className="h-8 w-8 p-0"
                          >
                            {selectedOrders.has(order.id) ? (
                              <CheckSquare className="h-5 w-5 text-primary" />
                            ) : (
                              <Square className="h-5 w-5" />
                            )}
                          </Button>
                        </TableCell>
                        <TableCell className="font-medium">{order.order_number}</TableCell>
                        <TableCell className="text-sm">
                          {formatDateTime(order.created_at)}
                        </TableCell>
                        <TableCell>{order.customer_name}</TableCell>
                        <TableCell className="text-sm">{order.customer_phone}</TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {order.delivery_type === 'delivery' ? '🚗' : '🏪'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge className={`${statusColors[order.status]} text-white`}>
                            {statusLabels[order.status]}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-semibold">
                          {(order.total / 100).toFixed(2)} MAD
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
