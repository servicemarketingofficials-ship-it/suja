'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase, User } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LogOut, Plus, Pencil, Trash2, Key } from 'lucide-react';
import { SuperAdminSidebar } from '@/components/SuperAdminSidebar';

export default function AdminUsersPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  const [formData, setFormData] = useState({
    email: '',
    full_name: '',
    role: 'CAISSE' as User['role'],
    whatsapp_number: '',
    is_active: true,
    password: '',
  });

  useEffect(() => {
    const storedUser = localStorage.getItem('suja-user');
    if (!storedUser) {
      router.push('/login');
      return;
    }

    const userData = JSON.parse(storedUser);
    // Allow ADMIN and SUPERADMIN (but SUPERADMIN has more privileges)
    if (userData.role !== 'ADMIN' && userData.role !== 'SUPERADMIN') {
      router.push('/login');
      return;
    }

    setUser(userData);
    fetchUsers();

    // Setup realtime subscription for users table
    const usersSubscription = supabase
      .channel('users-admin-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'users' },
        (payload) => {
          console.log('Users table changed:', payload);
          fetchUsers();
        }
      )
      .subscribe();

    return () => {
      usersSubscription.unsubscribe();
    };
  }, [router]);

  const fetchUsers = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('users')
      .select('id, email, full_name, role, is_active, whatsapp_number, created_at, updated_at')
      .order('created_at', { ascending: false });

    if (data) setUsers(data as any);
    setLoading(false);
  };

  const handleOpenDialog = (userData?: User) => {
    if (userData) {
      setEditingUser(userData);
      setFormData({
        email: userData.email,
        full_name: userData.full_name,
        role: userData.role,
        whatsapp_number: userData.whatsapp_number || '',
        is_active: userData.is_active,
        password: '',
      });
    } else {
      setEditingUser(null);
      setFormData({
        email: '',
        full_name: '',
        role: 'CAISSE',
        whatsapp_number: '',
        is_active: true,
        password: '',
      });
    }
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!formData.email || !formData.full_name) {
      alert('Email et nom sont requis');
      return;
    }

    if (!editingUser && !formData.password) {
      alert('Mot de passe requis pour les nouveaux utilisateurs');
      return;
    }

    try {
      const apiUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/manage-users`;
      const headers = {
        'Authorization': `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
      };

      const payload = {
        action: editingUser ? 'update' : 'create',
        userData: {
          id: editingUser?.id,
          email: formData.email,
          full_name: formData.full_name,
          role: formData.role,
          whatsapp_number: formData.whatsapp_number || null,
          is_active: formData.is_active,
          password: formData.password,
        },
      };

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Erreur lors de la sauvegarde');
      }

      setDialogOpen(false);
      fetchUsers();
    } catch (error: any) {
      console.error('Error saving user:', error);
      alert(`Erreur lors de l'enregistrement: ${error.message || 'Erreur inconnue'}`);
    }
  };

  const handleDelete = async (id: string, userToDelete?: User) => {
    // Check permissions
    if (user?.role !== 'SUPERADMIN' && (userToDelete?.role === 'ADMIN' || userToDelete?.role === 'SUPERADMIN')) {
      alert('❌ Alleen SuperAdmin kan Admin of SuperAdmin gebruikers verwijderen!');
      return;
    }

    if (!confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur ?')) return;

    try {
      const apiUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/manage-users`;
      const headers = {
        'Authorization': `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
      };

      const payload = {
        action: 'delete',
        userData: { id },
      };

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Erreur lors de la suppression');
      }

      fetchUsers();
    } catch (error: any) {
      console.error('Error deleting user:', error);
      alert(`Erreur lors de la suppression: ${error.message || 'Erreur inconnue'}`);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('suja-user');
    router.push('/');
  };

  if (!user) return null;

  const roleLabels = {
    SUPERADMIN: 'Super Admin',
    ADMIN: 'Administrateur',
    CAISSE: 'Caisse',
    KITCHEN: 'Cuisine',
    LIVREUR: 'Livreur',
  };

  const roleBadgeColors = {
    SUPERADMIN: 'bg-yellow-600',
    ADMIN: 'bg-red-500',
    CAISSE: 'bg-blue-500',
    KITCHEN: 'bg-green-500',
    LIVREUR: 'bg-purple-500',
  };

  return (
    <div className="flex flex-col lg:flex-row h-screen">
      <SuperAdminSidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-card border-b border-border">
        <div className="container mx-auto px-4 lg:px-6 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="pl-14 lg:pl-0">
              <h1 className="text-xl sm:text-2xl font-display text-primary">Gestion des Utilisateurs</h1>
              <p className="text-sm text-muted-foreground">{user.full_name}</p>
            </div>
            <div className="flex gap-2">
              <Button onClick={() => handleOpenDialog()} size="sm" className="gap-2">
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline">Nouvel utilisateur</span>
              </Button>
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
            <div className="mb-4 flex items-center justify-between">
              <div className="text-sm text-muted-foreground">
                {users.length} utilisateur{users.length !== 1 ? 's' : ''} trouvé{users.length !== 1 ? 's' : ''}
              </div>
              <Badge variant="outline" className="gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                </span>
                En temps réel
              </Badge>
            </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Chargement des utilisateurs...</p>
            </div>
          </div>
        ) : users.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Plus className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-lg font-medium mb-2">Aucun utilisateur</p>
              <p className="text-sm text-muted-foreground mb-4">Commencez par créer un utilisateur</p>
              <Button onClick={() => handleOpenDialog()} className="gap-2">
                <Plus className="h-4 w-4" />
                Nouvel utilisateur
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {users.map((userData) => (
              <Card key={userData.id}>
                <CardContent className="p-6 space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg">{userData.full_name}</h3>
                      <p className="text-sm text-muted-foreground">{userData.email}</p>
                    </div>
                    <Badge className={`${roleBadgeColors[userData.role]} text-white`}>
                      {roleLabels[userData.role]}
                    </Badge>
                  </div>

                  {userData.whatsapp_number && (
                    <div className="text-sm">
                      <span className="text-muted-foreground">WhatsApp: </span>
                      <span>{userData.whatsapp_number}</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2 border-t">
                    <Badge variant={userData.is_active ? 'default' : 'secondary'}>
                      {userData.is_active ? 'Actif' : 'Inactif'}
                    </Badge>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleOpenDialog(userData)}
                      >
                        <Pencil className="h-3 w-3" />
                      </Button>
                      {/* Show delete button based on hierarchy */}
                      {(user?.role === 'SUPERADMIN' || (userData.role !== 'ADMIN' && userData.role !== 'SUPERADMIN')) && (
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleDelete(userData.id, userData)}
                          disabled={user?.role !== 'SUPERADMIN' && (userData.role === 'ADMIN' || userData.role === 'SUPERADMIN')}
                          title={user?.role !== 'SUPERADMIN' && (userData.role === 'ADMIN' || userData.role === 'SUPERADMIN') ? 'Alleen SuperAdmin kan dit doen' : ''}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
          </div>
        </main>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingUser ? 'Modifier l\'utilisateur' : 'Nouvel utilisateur'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Email</Label>
              <Input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                disabled={!!editingUser}
              />
            </div>

            <div>
              <Label>Nom complet</Label>
              <Input
                value={formData.full_name}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
              />
            </div>

            <div>
              <Label>Rôle</Label>
              <Select
                value={formData.role}
                onValueChange={(v) => setFormData({ ...formData, role: v as User['role'] })}
                disabled={
                  // SUPERADMIN en ADMIN kunnen niet worden bewerkt, tenzij je SUPERADMIN bent
                  (editingUser?.role === 'ADMIN' && user?.role !== 'SUPERADMIN') ||
                  (editingUser?.role === 'SUPERADMIN' && user?.role !== 'SUPERADMIN')
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {/* Alleen SUPERADMIN kan SUPERADMIN role toewijzen */}
                  {user?.role === 'SUPERADMIN' && (
                    <SelectItem value="SUPERADMIN">Super Admin</SelectItem>
                  )}
                  {/* Alleen SUPERADMIN kan ADMIN role toewijzen */}
                  {user?.role === 'SUPERADMIN' && (
                    <SelectItem value="SUPERADMIN">Administrateur</SelectItem>
                  )}
                  <SelectItem value="CAISSE">Caisse</SelectItem>
                  <SelectItem value="KITCHEN">Cuisine</SelectItem>
                  <SelectItem value="LIVREUR">Livreur</SelectItem>
                </SelectContent>
              </Select>
              {user?.role !== 'SUPERADMIN' && (
                <p className="text-xs text-muted-foreground mt-1">
                  ℹ️ Alleen SuperAdmin kan Admin en SuperAdmin rollen toewijzen
                </p>
              )}
            </div>

            {formData.role === 'LIVREUR' && (
              <div>
                <Label>Numéro WhatsApp</Label>
                <Input
                  type="tel"
                  placeholder="+212..."
                  value={formData.whatsapp_number}
                  onChange={(e) => setFormData({ ...formData, whatsapp_number: e.target.value })}
                />
              </div>
            )}

            <div>
              <Label className="flex items-center gap-2">
                <Key className="h-4 w-4" />
                {editingUser ? 'Nouveau mot de passe (optionnel)' : 'Mot de passe'}
              </Label>
              <Input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder={editingUser ? 'Laisser vide pour ne pas changer' : ''}
              />
            </div>

            <div className="flex items-center gap-2">
              <Switch
                checked={formData.is_active}
                onCheckedChange={(v) => setFormData({ ...formData, is_active: v })}
              />
              <Label>Compte actif</Label>
            </div>

            <div className="flex gap-2 pt-4">
              <Button onClick={handleSave} className="flex-1">
                Enregistrer
              </Button>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                Annuler
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      </div>
    </div>
  );
}
