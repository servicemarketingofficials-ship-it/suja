'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SuperAdminSidebar } from '@/components/SuperAdminSidebar';
import { LogOut, TrendingUp, Clock, Award, BarChart3 } from 'lucide-react';
import {
  getOrderStats,
  getCancellationStats,
  getPreparationTimes,
  getBestsellers,
  DateRange,
} from '@/lib/utils/analytics';

export default function AdminDashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [dateRange, setDateRange] = useState<DateRange>('today');
  const [stats, setStats] = useState({
    count: 0,
    revenue: 0,
    avgOrderValue: 0,
  });
  const [cancellations, setCancellations] = useState<any>({ cancellations: [], reasonCounts: {} });
  const [times, setTimes] = useState({ avgPreparationTime: 0, avgDeliveryTime: 0 });
  const [bestsellers, setBestsellers] = useState<any[]>([]);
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
    fetchAllData();
  }, [router, dateRange]);

  const fetchAllData = async () => {
    setLoading(true);
    const [statsData, cancellationsData, timesData, bestsellersData] = await Promise.all([
      getOrderStats(dateRange),
      getCancellationStats(),
      getPreparationTimes(),
      getBestsellers(),
    ]);

    setStats(statsData);
    setCancellations(cancellationsData);
    setTimes(timesData);
    setBestsellers(bestsellersData);
    setLoading(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('suja-user');
    router.push('/');
  };

  if (!user) return null;

  const rangeLabels = {
    today: "Aujourd'hui",
    week: 'Cette semaine',
    month: 'Ce mois',
    year: 'Cette année',
  };

  return (
    <div className="flex flex-col lg:flex-row h-screen">
      <SuperAdminSidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-card border-b border-border">
          <div className="container mx-auto px-4 lg:px-6 py-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="pl-14 lg:pl-0">
                <h1 className="text-xl sm:text-2xl font-display text-primary">Dashboard Admin</h1>
                <p className="text-sm text-muted-foreground">{user.full_name}</p>
              </div>
              <Button variant="outline" size="sm" onClick={handleLogout} className="gap-2">
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Déconnexion</span>
              </Button>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-auto">
          <div className="container mx-auto px-4 lg:px-6 py-4 lg:py-8">
        <Tabs value={dateRange} onValueChange={(v) => setDateRange(v as DateRange)} className="mb-6">
          <TabsList className="grid grid-cols-4 w-full max-w-md">
            <TabsTrigger value="today">Aujourd'hui</TabsTrigger>
            <TabsTrigger value="week">Semaine</TabsTrigger>
            <TabsTrigger value="month">Mois</TabsTrigger>
            <TabsTrigger value="year">Année</TabsTrigger>
          </TabsList>
        </Tabs>

        {loading ? (
          <p className="text-center text-muted-foreground">Chargement...</p>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Commandes</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{stats.count}</div>
                  <p className="text-xs text-muted-foreground mt-1">{rangeLabels[dateRange]}</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Chiffre d'affaires</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{stats.revenue.toFixed(2)} MAD</div>
                  <p className="text-xs text-muted-foreground mt-1">{rangeLabels[dateRange]}</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Panier moyen</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{stats.avgOrderValue.toFixed(2)} MAD</div>
                  <p className="text-xs text-muted-foreground mt-1">{rangeLabels[dateRange]}</p>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Temps moyens</CardTitle>
                  <Clock className="h-5 w-5 text-muted-foreground" />
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-sm font-medium">Préparation</span>
                      <span className="text-sm text-muted-foreground">
                        {times.avgPreparationTime} min
                      </span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-500"
                        style={{ width: `${Math.min((times.avgPreparationTime / 60) * 100, 100)}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-sm font-medium">Livraison</span>
                      <span className="text-sm text-muted-foreground">
                        {times.avgDeliveryTime} min
                      </span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-green-500"
                        style={{ width: `${Math.min((times.avgDeliveryTime / 60) * 100, 100)}%` }}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Annulations</CardTitle>
                  <BarChart3 className="h-5 w-5 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {Object.entries(cancellations.reasonCounts).map(([reason, count]) => (
                      <div key={reason} className="flex justify-between items-center">
                        <span className="text-sm">{reason.replace(/_/g, ' ')}</span>
                        <span className="text-sm font-medium">{count as number}</span>
                      </div>
                    ))}
                    {Object.keys(cancellations.reasonCounts).length === 0 && (
                      <p className="text-sm text-muted-foreground text-center py-4">
                        Aucune annulation récente
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Meilleures ventes (30 derniers jours)</CardTitle>
                <Award className="h-5 w-5 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {bestsellers.map((item, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-bold text-sm">
                          {index + 1}
                        </div>
                        <div>
                          <p className="font-medium">{item.name}</p>
                          <p className="text-xs text-muted-foreground">{item.category}</p>
                        </div>
                      </div>
                      <span className="text-lg font-semibold text-primary">{item.quantity}</span>
                    </div>
                  ))}
                  {bestsellers.length === 0 && (
                    <p className="text-sm text-muted-foreground text-center py-4">
                      Aucune donnée disponible
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

          </div>
        )}
          </div>
        </main>
      </div>
    </div>
  );
}
