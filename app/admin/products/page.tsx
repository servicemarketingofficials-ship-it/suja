'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase, Product, Category } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LogOut, Plus, Pencil, Trash2, Check, X, Upload, Clock, Eye, EyeOff } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AdminSidebar } from '@/components/AdminSidebar';
import Image from 'next/image';

export default function AdminProductsPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');

  const [formData, setFormData] = useState({
    name_fr: '',
    name_en: '',
    name_nl: '',
    name_ar: '',
    description_fr: '',
    description_en: '',
    description_nl: '',
    description_ar: '',
    price: '',
    category_id: '',
    image_url: '',
    is_available: true,
    is_featured: false,
    allergens: [] as string[],
  });

  useEffect(() => {
    checkAuth();
  }, [router]);

  const checkAuth = async () => {
    const storedUser = localStorage.getItem('suja-user');
    if (!storedUser) {
      router.push('/login');
      return;
    }

    const userData = JSON.parse(storedUser);
    // Only SUPERADMIN can access products management
    if (userData.role !== 'SUPERADMIN') {
      router.push('/admin');
      return;
    }

    // Check Supabase session
    const { data: { session } } = await supabase.auth.getSession();
    console.log('Current Supabase session:', session);

    if (!session) {
      console.warn('No Supabase session found, user may need to re-login');
    }

    setUser(userData);
    fetchData();
  };

  const fetchData = async () => {
    setLoading(true);
    const [productsData, categoriesData] = await Promise.all([
      supabase.from('products').select('*').order('created_at', { ascending: false }),
      supabase.from('categories').select('*').order('sort_order'),
    ]);

    if (productsData.data) setProducts(productsData.data);
    if (categoriesData.data) setCategories(categoriesData.data);
    setLoading(false);
  };

  const handleOpenDialog = (product?: Product) => {
    if (product) {
      setEditingProduct(product);
      setFormData({
        name_fr: product.name_json.fr,
        name_en: product.name_json.en,
        name_nl: product.name_json.nl,
        name_ar: product.name_json.ar,
        description_fr: product.description_json.fr,
        description_en: product.description_json.en,
        description_nl: product.description_json.nl,
        description_ar: product.description_json.ar,
        price: (product.price / 100).toString(),
        category_id: product.category_id,
        image_url: product.image_url,
        is_available: product.is_available,
        is_featured: product.is_featured,
        allergens: product.allergens || [],
      });
    } else {
      setEditingProduct(null);
      setFormData({
        name_fr: '',
        name_en: '',
        name_nl: '',
        name_ar: '',
        description_fr: '',
        description_en: '',
        description_nl: '',
        description_ar: '',
        price: '',
        category_id: '',
        image_url: '',
        is_available: true,
        is_featured: false,
        allergens: [],
      });
    }
    setDialogOpen(true);
  };

  const handleSave = async () => {
    try {
      // Generate slug - keep existing slug if editing, or create new one
      let slug = formData.name_en.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');

      // For new products or if slug changed, ensure uniqueness
      if (!editingProduct || slug !== editingProduct.slug) {
        const { data: existingProducts } = await supabase
          .from('products')
          .select('slug')
          .like('slug', `${slug}%`);

        if (existingProducts && existingProducts.length > 0) {
          // If editing and the only match is the current product, keep the slug
          if (editingProduct && existingProducts.length === 1 && existingProducts[0].slug === editingProduct.slug) {
            slug = editingProduct.slug;
          } else {
            // Add a number suffix to make it unique
            slug = `${slug}-${Date.now()}`;
          }
        }
      } else {
        // Keep existing slug when editing
        slug = editingProduct.slug;
      }

      const productData = {
        name_json: {
          fr: formData.name_fr,
          en: formData.name_en,
          nl: formData.name_nl,
          ar: formData.name_ar,
        },
        description_json: {
          fr: formData.description_fr,
          en: formData.description_en,
          nl: formData.description_nl,
          ar: formData.description_ar,
        },
        price: Math.round(parseFloat(formData.price) * 100),
        category_id: formData.category_id,
        image_url: formData.image_url,
        is_available: formData.is_available,
        is_featured: formData.is_featured,
        allergens: formData.allergens,
        slug: slug,
      };

      console.log('Saving product with price:', productData.price, 'from input:', formData.price);

      // Check session before update
      const { data: { session } } = await supabase.auth.getSession();
      console.log('Session at save time:', session ? 'exists' : 'missing');

      let result;
      if (editingProduct) {
        result = await supabase
          .from('products')
          .update({ ...productData, updated_at: new Date().toISOString() })
          .eq('id', editingProduct.id)
          .select();

        console.log('Update result:', result);
      } else {
        result = await supabase.from('products').insert(productData).select();
        console.log('Insert result:', result);
      }

      if (result.error) {
        console.error('Error saving product:', result.error);
        alert('Erreur lors de la sauvegarde: ' + result.error.message);
        return;
      }

      setDialogOpen(false);
      await fetchData();
    } catch (error) {
      console.error('Exception saving product:', error);
      alert('Erreur: ' + (error as Error).message);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce produit ?')) return;
    await supabase.from('products').delete().eq('id', id);
    fetchData();
  };

  const toggleAvailability = async (product: Product) => {
    await supabase
      .from('products')
      .update({
        is_available: !product.is_available,
        updated_at: new Date().toISOString()
      })
      .eq('id', product.id);
    fetchData();
  };

  const toggleHidden = async (product: Product) => {
    await supabase
      .from('products')
      .update({
        is_hidden: !(product as any).is_hidden,
        updated_at: new Date().toISOString()
      })
      .eq('id', product.id);
    fetchData();
  };

  const setOutOfStockForToday = async (product: Product) => {
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    await supabase
      .from('products')
      .update({
        out_of_stock_until: endOfDay.toISOString(),
        updated_at: new Date().toISOString()
      })
      .eq('id', product.id);
    fetchData();
  };

  const clearOutOfStock = async (product: Product) => {
    await supabase
      .from('products')
      .update({
        out_of_stock_until: null,
        updated_at: new Date().toISOString()
      })
      .eq('id', product.id);
    fetchData();
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('type', 'product');

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (data.success) {
        setFormData((prev) => ({ ...prev, image_url: data.url }));
      } else {
        alert(data.error || 'Upload failed');
      }
    } catch (error) {
      console.error('Upload error:', error);
      alert('Upload failed');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('suja-user');
    router.push('/');
  };

  if (!user) return null;

  const filteredProducts = selectedCategoryFilter === 'all'
    ? products
    : products.filter(p => p.category_id === selectedCategoryFilter);

  return (
    <div className="flex flex-col lg:flex-row h-screen">
      <AdminSidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-card border-b border-border">
        <div className="container mx-auto px-4 lg:px-6 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="pl-14 lg:pl-0">
              <h1 className="text-xl sm:text-2xl font-display text-primary">Gestion des Produits</h1>
              <p className="text-sm text-muted-foreground">{user.full_name}</p>
            </div>
            <div className="flex gap-2">
              <Button onClick={() => handleOpenDialog()} size="sm" className="gap-2">
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline">Nouveau produit</span>
              </Button>
              <Button variant="outline" size="sm" onClick={() => router.push('/admin/dashboard')} className="hidden sm:flex">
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
            <div className="mb-6 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
              <div className="flex items-center gap-2">
                <Label className="text-sm font-medium">Filtrer par catégorie:</Label>
                <Select value={selectedCategoryFilter} onValueChange={setSelectedCategoryFilter}>
                  <SelectTrigger className="w-[200px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Toutes les catégories</SelectItem>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {cat.name_json.fr}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="text-sm text-muted-foreground">
                {filteredProducts.length} produit{filteredProducts.length !== 1 ? 's' : ''} affiché{filteredProducts.length !== 1 ? 's' : ''}
              </div>
            </div>

        {loading ? (
          <p className="text-center text-muted-foreground">Chargement...</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredProducts.map((product) => (
              <Card key={product.id}>
                <div className="relative h-48">
                  <Image
                    src={product.image_url}
                    alt={product.name_json.fr}
                    fill
                    className={cn(
                      "object-cover rounded-t-lg transition-opacity",
                      !product.is_available && "opacity-50"
                    )}
                  />
                  <div className="absolute top-2 right-2 flex flex-col gap-2">
                    {product.is_featured && (
                      <Badge className="bg-yellow-500">⭐ Featured</Badge>
                    )}
                    <Badge
                      variant={product.is_available ? "default" : "destructive"}
                      className="cursor-pointer hover:opacity-80 transition-opacity"
                      onClick={() => toggleAvailability(product)}
                    >
                      {product.is_available ? '✓ En stock' : '✗ Stock épuisé'}
                    </Badge>
                    {(product as any).is_hidden && (
                      <Badge variant="secondary" className="bg-gray-600">
                        👁️ Caché
                      </Badge>
                    )}
                    {(product as any).out_of_stock_until && new Date((product as any).out_of_stock_until) > new Date() && (
                      <Badge variant="outline" className="bg-orange-500 text-white border-orange-600">
                        ⏰ Temporaire
                      </Badge>
                    )}
                  </div>
                  {(!product.is_available || (product as any).is_hidden || ((product as any).out_of_stock_until && new Date((product as any).out_of_stock_until) > new Date())) && (
                    <div className="absolute inset-0 bg-black/30 flex items-center justify-center rounded-t-lg">
                      <span className="text-white font-bold text-lg">
                        {!product.is_available ? 'HORS STOCK' : (product as any).is_hidden ? 'CACHÉ' : 'TEMP. INDISPONIBLE'}
                      </span>
                    </div>
                  )}
                </div>
                <CardContent className="p-4 space-y-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-lg">{product.name_json.fr}</h3>
                    </div>
                    <Badge variant="outline" className="mb-2">
                      {categories.find(c => c.id === product.category_id)?.name_json.fr || 'N/A'}
                    </Badge>
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {product.description_json.fr}
                    </p>
                  </div>
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-bold text-primary">
                        {(product.price / 100).toFixed(2)} MAD
                      </span>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleOpenDialog(product)}
                        >
                          <Pencil className="h-3 w-3" />
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleDelete(product.id)}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {(product as any).out_of_stock_until && new Date((product as any).out_of_stock_until) > new Date() ? (
                        <Button
                          size="sm"
                          variant="outline"
                          className="flex-1 gap-1 text-xs"
                          onClick={() => clearOutOfStock(product)}
                        >
                          <Clock className="h-3 w-3" />
                          Réactiver
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          className="flex-1 gap-1 text-xs"
                          onClick={() => setOutOfStockForToday(product)}
                        >
                          <Clock className="h-3 w-3" />
                          Hors stock today
                        </Button>
                      )}

                      <Button
                        size="sm"
                        variant={(product as any).is_hidden ? "default" : "outline"}
                        className="flex-1 gap-1 text-xs"
                        onClick={() => toggleHidden(product)}
                      >
                        {(product as any).is_hidden ? (
                          <><Eye className="h-3 w-3" /> Afficher</>
                        ) : (
                          <><EyeOff className="h-3 w-3" /> Cacher</>
                        )}
                      </Button>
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
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingProduct ? 'Modifier le produit' : 'Nouveau produit'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Nom (Français)</Label>
                <Input
                  value={formData.name_fr}
                  onChange={(e) => setFormData({ ...formData, name_fr: e.target.value })}
                />
              </div>
              <div>
                <Label>Name (English)</Label>
                <Input
                  value={formData.name_en}
                  onChange={(e) => setFormData({ ...formData, name_en: e.target.value })}
                />
              </div>
              <div>
                <Label>Naam (Nederlands)</Label>
                <Input
                  value={formData.name_nl}
                  onChange={(e) => setFormData({ ...formData, name_nl: e.target.value })}
                />
              </div>
              <div>
                <Label>الاسم (العربية)</Label>
                <Input
                  value={formData.name_ar}
                  onChange={(e) => setFormData({ ...formData, name_ar: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Prix (MAD)</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                />
              </div>
              <div>
                <Label>Catégorie</Label>
                <Select value={formData.category_id} onValueChange={(v) => setFormData({ ...formData, category_id: v })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choisir une catégorie" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {cat.name_json.fr}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label>Image du produit</Label>
              <div className="space-y-3">
                <div className="flex gap-2">
                  <Input
                    value={formData.image_url}
                    onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                    placeholder="URL de l'image ou téléchargez ci-dessous"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => document.getElementById('image-upload')?.click()}
                    disabled={uploadingImage}
                    className="gap-2"
                  >
                    {uploadingImage ? (
                      <>
                        <span className="animate-spin">⏳</span>
                        Upload...
                      </>
                    ) : (
                      <>
                        <Upload className="h-4 w-4" />
                        Upload
                      </>
                    )}
                  </Button>
                  <input
                    id="image-upload"
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/webp"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </div>
                {formData.image_url && (
                  <div className="relative h-32 w-full rounded-lg overflow-hidden border">
                    <Image
                      src={formData.image_url}
                      alt="Preview"
                      fill
                      className="object-cover"
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Description (Français)</Label>
                <Textarea
                  value={formData.description_fr}
                  onChange={(e) => setFormData({ ...formData, description_fr: e.target.value })}
                  rows={3}
                />
              </div>
              <div>
                <Label>Description (English)</Label>
                <Textarea
                  value={formData.description_en}
                  onChange={(e) => setFormData({ ...formData, description_en: e.target.value })}
                  rows={3}
                />
              </div>
            </div>

            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <Switch
                  checked={formData.is_available}
                  onCheckedChange={(v) => setFormData({ ...formData, is_available: v })}
                />
                <Label>Disponible</Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  checked={formData.is_featured}
                  onCheckedChange={(v) => setFormData({ ...formData, is_featured: v })}
                />
                <Label>Produit vedette</Label>
              </div>
            </div>

            <div className="flex gap-2">
              <Button onClick={handleSave} className="flex-1 gap-2">
                <Check className="h-4 w-4" />
                Enregistrer
              </Button>
              <Button variant="outline" onClick={() => setDialogOpen(false)} className="gap-2">
                <X className="h-4 w-4" />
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
