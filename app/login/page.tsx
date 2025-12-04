'use client';

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { supabase } from '@/lib/supabase';
import { Loader2, Lock } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      console.log('🔵 START LOGIN', formData.email);

      // 1) Inloggen via Supabase Auth
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: formData.email,
        password: formData.password,
      });

      console.log('🔵 signIn result:', { data, signInError });

      if (signInError || !data.user) {
        // Toon de échte fout van Supabase
        setError(signInError?.message || 'Ongeldige inloggegevens');
        setLoading(false);
        return;
      }

      const user = data.user;

      // 2) Gebruikersprofiel ophalen uit users table
      const { data: userProfile, error: profileError } = await supabase
        .from('users')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();

      console.log('🔵 user profile result:', { userProfile, profileError });

      if (profileError) {
        setError('Profiel fout: ' + profileError.message);
        setLoading(false);
        return;
      }

      if (!userProfile) {
        setError('Geen profiel gevonden voor gebruiker: ' + user.id);
        setLoading(false);
        return;
      }

      if (!userProfile.role) {
        setError('Geen role gevonden in profiel');
        setLoading(false);
        return;
      }

      const appUser = {
        id: userProfile.id,
        email: userProfile.email,
        full_name: userProfile.full_name || userProfile.email,
        role: userProfile.role,
      };

      console.log('🔵 appUser saved:', appUser);

      localStorage.setItem('suja-user', JSON.stringify(appUser));

      switch (userProfile.role.toUpperCase()) {
        case 'SUPERADMIN':
          router.push('/superadmin');
          break;
        case 'ADMIN':
          router.push('/admin');
          break;
        case 'CAISSE':
          router.push('/caisse');
          break;
        case 'LIVREUR':
          router.push('/livreur');
          break;
        case 'KITCHEN':
          router.push('/kitchen');
          break;
        default:
          setError('Ongeldige role: ' + userProfile.role + '. Alleen SUPERADMIN, ADMIN, CAISSE, LIVREUR en KITCHEN rollen zijn toegestaan.');
          localStorage.removeItem('suja-user');
          break;
      }
    } catch (err: any) {
      console.error('🔴 Login crash:', err);
      setError('Er is een fout opgetreden: ' + (err.message || 'onbekend'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen dark-wood-bg flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="p-3 rounded-full bg-primary/10">
              <Lock className="h-8 w-8 text-primary" />
            </div>
          </div>
          <CardTitle className="text-3xl font-display text-primary">
            Suja Login
          </CardTitle>
          <p className="text-sm text-muted-foreground mt-2">
            Log in met je account
          </p>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="email">E-mail</Label>
              <Input
                id="email"
                type="email"
                required
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                disabled={loading}
              />
            </div>

            <div>
              <Label htmlFor="password">Wachtwoord</Label>
              <Input
                id="password"
                type="password"
                required
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                disabled={loading}
              />
            </div>

            {error && (
              <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-md whitespace-pre-line">
                {error}
              </div>
            )}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Bezig met inloggen...
                </>
              ) : (
                'Inloggen'
              )}
            </Button>

            <div className="text-center mt-4">
              <Button
                type="button"
                variant="ghost"
                onClick={() => router.push('/')}
                className="text-sm"
              >
                Terug naar website
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
