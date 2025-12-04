'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LogOut, TrendingUp, Truck, Clock, BarChart3, History, FileText, ShoppingBag, Package, Users } from 'lucide-react';
import { getPanelTranslations } from '@/lib/i18n/panel-translations';
import { useLocale } from '@/lib/hooks/useLocale';
import { supabase } from '@/lib/supabase';
import { SuperAdminSidebar } from '@/components/SuperAdminSidebar';

export default function AdminPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const { locale } = useLocale();
  const [stats, setStats] = useState({
    totalOrders: 0,
    dailyRevenue: 0,
    pendingDeliveries: 0,
    inProgressDeliveries: 0,
  });
  const [loading, setLoading] = useState(true);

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
    fetchStats();
  }, [router]);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayStr = today.toISOString();

      const [ordersRes, revenueRes, pendingRes, inProgressRes] = await Promise.all([
        supabase
          .from('orders')
          .select('id', { count: 'exact', head: true })
          .neq('status', 'ANNULE'),
        supabase
          .from('orders')
          .select('total')
          .gte('created_at', todayStr)
          .neq('status', 'ANNULE'),
        supabase
          .from('orders')
          .select('id', { count: 'exact', head: true })
          .eq('delivery_type', 'delivery')
          .eq('status', 'PRET_A_ENVOYER'),
        supabase
          .from('orders')
          .select('id', { count: 'exact', head: true })
          .eq('delivery_type', 'delivery')
          .eq('status', 'EN_LIVRAISON'),
      ]);

      const dailyRevenue = (revenueRes.data?.reduce((sum, order) => sum + order.total, 0) || 0) / 100;

      setStats({
        totalOrders: ordersRes.count || 0,
        dailyRevenue,
        pendingDeliveries: pendingRes.count || 0,
        inProgressDeliveries: inProgressRes.count || 0,
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const pt = getPanelTranslations(locale);

  const handleLogout = () => {
    localStorage.removeItem('suja-user');
    router.push('/');
  };

  if (!user) {
    return null;
  }

  return (
    <div className="flex flex-col lg:flex-row h-screen">
      <SuperAdminSidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-card border-b border-border">
          <div className="container mx-auto px-4 lg:px-6 py-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="pl-14 lg:pl-0">
                <h1 className="text-xl sm:text-2xl font-display text-primary">
                  {pt.admin.title}
                </h1>
                <p className="text-sm text-muted-foreground">
                  {pt.admin.welcome}, {user.full_name}
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={handleLogout} className="gap-2">
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">{pt.common.logout}</span>
              </Button>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-auto">
          <div className="container mx-auto px-4 lg:px-6 py-4 lg:py-8">
        {loading ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground">Chargement...</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">
                    Totale bestellingen
                  </CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalOrders}</div>
                  <p className="text-xs text-muted-foreground">
                    Alle actieve bestellingen
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">
                    Dagomzet
                  </CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.dailyRevenue.toFixed(2)} MAD</div>
                  <p className="text-xs text-muted-foreground">
                    Vandaag
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">
                    Leveringen in wacht
                  </CardTitle>
                  <Truck className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.pendingDeliveries}</div>
                  <p className="text-xs text-muted-foreground">
                    Klaar om te verzenden
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">
                    Leveringen in behandeling
                  </CardTitle>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.inProgressDeliveries}</div>
                  <p className="text-xs text-muted-foreground">
                    Onderweg
                  </p>
                </CardContent>
              </Card>
            </div>
          </>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => router.push('/superadmin/dashboard')}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-primary/10">
                  <BarChart3 className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">{pt.admin.dashboardStats}</h3>
                  <p className="text-sm text-muted-foreground">{pt.admin.analysisReports}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => router.push('/superadmin/orders')}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-primary/10">
                  <ShoppingBag className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">{pt.admin.orderManagement}</h3>
                  <p className="text-sm text-muted-foreground">{pt.admin.liveTracking}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => router.push('/superadmin/products')}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-primary/10">
                  <Package className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">{pt.sidebar.products}</h3>
                  <p className="text-sm text-muted-foreground">{pt.admin.fullCrud}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => router.push('/superadmin/users')}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-primary/10">
                  <Users className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">{pt.sidebar.usersRoles}</h3>
                  <p className="text-sm text-muted-foreground">{pt.admin.roleManagement}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => router.push('/superadmin/history')}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-primary/10">
                  <History className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">{pt.admin.history}</h3>
                  <p className="text-sm text-muted-foreground">{pt.admin.exportCleanup}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
          </div>
        </main>
      </div>
    </div>
  );
}
