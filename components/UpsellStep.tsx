'use client';

import { useState, useEffect } from 'react';
import { useApp } from '@/lib/context/AppContext';
import { getTranslations } from '@/lib/i18n/translations';
import { supabase, Product } from '@/lib/supabase';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import Image from 'next/image';
import { Plus } from 'lucide-react';

type UpsellStepProps = {
  onContinue: () => void;
};

export function UpsellStep({ onContinue }: UpsellStepProps) {
  const { locale, addToCart } = useApp();
  const t = getTranslations(locale);
  const [drinks, setDrinks] = useState<Product[]>([]);
  const [desserts, setDesserts] = useState<Product[]>([]);
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetchUpsellProducts();
  }, []);

  const fetchUpsellProducts = async () => {
    const { data: categories } = await supabase
      .from('categories')
      .select('id, slug')
      .in('slug', [
        'surinamese-drinks',
        'iced-matcha',
        'soft-drinks',
        'hot-drinks',
        'fresh-juices',
        'mocktails',
        'desserts-new'
      ]);

    if (categories) {
      const drinkSlugs = ['surinamese-drinks', 'iced-matcha', 'soft-drinks', 'hot-drinks', 'fresh-juices', 'mocktails'];
      const drinkCategories = categories.filter((c) => drinkSlugs.includes(c.slug));
      const dessertsCategory = categories.find((c) => c.slug === 'desserts-new');

      if (drinkCategories.length > 0) {
        const drinkCategoryIds = drinkCategories.map((c) => c.id);
        const { data } = await supabase
          .from('products')
          .select('*')
          .in('category_id', drinkCategoryIds)
          .eq('is_available', true)
          .limit(8);
        if (data) setDrinks(data);
      }

      if (dessertsCategory) {
        const { data } = await supabase
          .from('products')
          .select('*')
          .eq('category_id', dessertsCategory.id)
          .eq('is_available', true)
          .limit(6);
        if (data) setDesserts(data);
      }
    }
  };

  const handleAddItem = (product: Product) => {
    addToCart(product);
    setSelectedItems((prev) => new Set(prev).add(product.id));
    setTimeout(() => {
      setSelectedItems((prev) => {
        const newSet = new Set(prev);
        newSet.delete(product.id);
        return newSet;
      });
    }, 1000);
  };

  const formatPrice = (price: number) => {
    return `${(price / 100).toFixed(2)} ${t.common.mad}`;
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-2xl font-display text-primary mb-2">
          Complétez votre commande
        </h3>
        <p className="text-muted-foreground">
          Ajoutez une boisson ou un dessert à votre commande
        </p>
      </div>

      {drinks.length > 0 && (
        <div>
          <h4 className="text-lg font-semibold mb-4">🥤 Boissons</h4>
          <div className="grid grid-cols-2 gap-4">
            {drinks.map((product) => (
              <Card key={product.id} className="overflow-hidden">
                <div className="relative h-32">
                  <Image
                    src={product.image_url}
                    alt={product.name_json[locale]}
                    fill
                    className="object-cover"
                  />
                </div>
                <CardContent className="p-3">
                  <h5 className="font-medium text-sm truncate">
                    {product.name_json[locale]}
                  </h5>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-primary font-semibold text-sm">
                      {formatPrice(product.price)}
                    </span>
                    <Button
                      size="sm"
                      onClick={() => handleAddItem(product)}
                      className="h-7 w-7 p-0"
                      disabled={selectedItems.has(product.id)}
                    >
                      {selectedItems.has(product.id) ? '✓' : <Plus className="h-4 w-4" />}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {desserts.length > 0 && (
        <div>
          <h4 className="text-lg font-semibold mb-4">🍰 Desserts</h4>
          <div className="grid grid-cols-2 gap-4">
            {desserts.map((product) => (
              <Card key={product.id} className="overflow-hidden">
                <div className="relative h-32">
                  <Image
                    src={product.image_url}
                    alt={product.name_json[locale]}
                    fill
                    className="object-cover"
                  />
                </div>
                <CardContent className="p-3">
                  <h5 className="font-medium text-sm truncate">
                    {product.name_json[locale]}
                  </h5>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-primary font-semibold text-sm">
                      {formatPrice(product.price)}
                    </span>
                    <Button
                      size="sm"
                      onClick={() => handleAddItem(product)}
                      className="h-7 w-7 p-0"
                      disabled={selectedItems.has(product.id)}
                    >
                      {selectedItems.has(product.id) ? '✓' : <Plus className="h-4 w-4" />}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      <div className="flex gap-3 pt-4">
        <Button onClick={onContinue} className="w-full">
          Finaliser la commande
        </Button>
      </div>
    </div>
  );
}
