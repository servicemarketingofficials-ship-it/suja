'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { SuperAdminSidebar } from '@/components/SuperAdminSidebar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LogOut, Facebook, Instagram, Music2, Save } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/hooks/use-toast';

const PLATFORMS = [
  { id: 'facebook', label: 'Facebook', icon: Facebook, placeholder: 'https://facebook.com/votrepagina', key: 'social_facebook' },
  { id: 'instagram', label: 'Instagram', icon: Instagram, placeholder: 'https://instagram.com/votreprofiel', key: 'social_instagram' },
  { id: 'tiktok', label: 'TikTok', icon: Music2, placeholder: 'https://tiktok.com/@votreprofiel', key: 'social_tiktok' },
];

export default function SocialPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [user, setUser] = useState<any>(null);
  const [socialLinks, setSocialLinks] = useState({
    facebook: '',
    instagram: '',
    tiktok: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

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
    fetchSocialLinks();
  }, [router]);

  const fetchSocialLinks = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('settings')
      .select('key, value')
      .in('key', ['social_facebook', 'social_instagram', 'social_tiktok']);

    if (!error && data) {
      const parseValue = (val: any) => {
        if (!val) return '';
        try {
          return typeof val === 'string' && val.startsWith('"') ? JSON.parse(val) : val;
        } catch {
          return val;
        }
      };

      const links = {
        facebook: parseValue(data.find(s => s.key === 'social_facebook')?.value),
        instagram: parseValue(data.find(s => s.key === 'social_instagram')?.value),
        tiktok: parseValue(data.find(s => s.key === 'social_tiktok')?.value),
      };
      setSocialLinks(links);
    }
    setLoading(false);
  };

  const handleUpdate = (platform: string, value: string) => {
    setSocialLinks(prev => ({ ...prev, [platform]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const updates = [
        { key: 'social_facebook', value: socialLinks.facebook },
        { key: 'social_instagram', value: socialLinks.instagram },
        { key: 'social_tiktok', value: socialLinks.tiktok },
      ];

      for (const update of updates) {
        const { error } = await supabase
          .from('settings')
          .update({ value: update.value })
          .eq('key', update.key);

        if (error) {
          console.error('Error updating setting:', update.key, error);
          throw error;
        }
      }

      toast({
        title: 'Succès',
        description: 'Liens sociaux mis à jour avec succès',
      });
      await fetchSocialLinks();
    } catch (error) {
      console.error('Error saving social links:', error);
      toast({
        title: 'Erreur',
        description: 'Échec de la mise à jour',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('suja-user');
    router.push('/login');
  };

  if (!user) return null;

  return (
    <div className="flex flex-col lg:flex-row h-screen">
      <SuperAdminSidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-card border-b border-border">
          <div className="container mx-auto px-4 lg:px-6 py-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="pl-14 lg:pl-0">
                <h1 className="text-xl sm:text-2xl font-display text-primary">Réseaux Sociaux</h1>
                <p className="text-sm text-muted-foreground">
                  Gérez vos liens de réseaux sociaux visibles sur la page d'accueil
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
          <div className="max-w-3xl mx-auto space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Configuration des Réseaux Sociaux</CardTitle>
                <CardDescription>
                  Ajoutez vos liens de réseaux sociaux. Ils apparaîtront dans la section Contact sur la page d'accueil.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {loading ? (
                  <p className="text-center py-8 text-muted-foreground">Chargement...</p>
                ) : (
                  <>
                    {PLATFORMS.map((platform) => {
                      const Icon = platform.icon;
                      const value = socialLinks[platform.id as keyof typeof socialLinks];

                      return (
                        <div key={platform.id} className="space-y-3 pb-6 border-b last:border-0">
                          <div className="flex items-center gap-3">
                            <Icon className="h-5 w-5 text-primary" />
                            <Label htmlFor={platform.id} className="text-base font-semibold">
                              {platform.label}
                            </Label>
                          </div>
                          <Input
                            id={platform.id}
                            type="url"
                            placeholder={platform.placeholder}
                            value={value}
                            onChange={(e) => handleUpdate(platform.id, e.target.value)}
                          />
                        </div>
                      );
                    })}

                    <Button onClick={handleSave} disabled={saving} className="w-full gap-2">
                      <Save className="h-4 w-4" />
                      {saving ? 'Enregistrement...' : 'Enregistrer les modifications'}
                    </Button>
                  </>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Aperçu</CardTitle>
                <CardDescription>
                  Voici comment vos liens apparaîtront sur le site
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex gap-4 justify-center p-6 bg-muted rounded-lg">
                  {PLATFORMS.map((platform) => {
                    const Icon = platform.icon;
                    const value = socialLinks[platform.id as keyof typeof socialLinks];

                    if (!value) return null;

                    return (
                      <a
                        key={platform.id}
                        href={value}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-3 bg-primary/10 rounded-lg hover:bg-primary/20 transition-colors"
                      >
                        <Icon className="h-5 w-5 text-primary" />
                      </a>
                    );
                  })}
                  {!socialLinks.facebook && !socialLinks.instagram && !socialLinks.tiktok && (
                    <p className="text-muted-foreground text-sm">
                      Aucun lien actif à afficher
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
