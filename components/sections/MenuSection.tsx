'use client';

import { useState, useEffect } from 'react';
import { useApp } from '@/lib/context/AppContext';
import { getTranslations } from '@/lib/i18n/translations';
import { supabase, Category, Product } from '@/lib/supabase';

import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';
import { Label } from '../ui/label';
import { ShoppingCart, Sparkles, Minus, Plus, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/utils';

type CategoryWithMeta = Category & {
  option_group_json?: any;
  section_note_json?: any;
};

type ProductWithOptions = Product & {
  option_group_json?: any;
};

export function MenuSection() {
  const { locale, addToCart } = useApp();
  const t = getTranslations(locale);

  const [categories, setCategories] = useState<CategoryWithMeta[]>([]);
  const [products, setProducts] = useState<ProductWithOptions[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const [categoryOptions, setCategoryOptions] = useState<Record<string, string>>({});

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchData = async () => {
    try {
      const { data: cats } = await supabase
        .from('categories')
        .select('*')
        .order('sort_order');

      const { data: prods } = await supabase
        .from('products')
        .select('*')
        .eq('is_available', true)
        .order('created_at');

      if (cats) {
        setCategories(cats);
        if (cats.length > 0) {
          setExpandedCategory(cats[0].slug);
        }
      }

      if (prods) {
        // Filter out hidden products and temporarily out of stock products
        const filteredProds = prods.filter((p: any) => {
          // Hide if is_hidden is true
          if (p.is_hidden) return false;

          // Hide if out_of_stock_until is in the future
          if (p.out_of_stock_until) {
            const outOfStockDate = new Date(p.out_of_stock_until);
            if (outOfStockDate > new Date()) return false;
          }

          return true;
        });
        setProducts(filteredProds);
      }
    } catch (error) {
      console.error('Error fetching menu:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price: number) => {
    return `${(price / 100).toFixed(2)} ${t.common.mad}`;
  };

  const getCategoryProducts = (categoryId: string) => {
    return products.filter((p) => p.category_id === categoryId);
  };

  const toggleCategory = (slug: string) => {
    setExpandedCategory((prev) => (prev === slug ? null : slug));
  };

  const handleAddToCart = (
    product: ProductWithOptions,
    categorySlug: string,
    productOption?: string
  ) => {
    const category = categories.find((c) => c.slug === categorySlug);
    const categoryOptionGroup = category?.option_group_json?.[locale];

    if (categoryOptionGroup?.required && !categoryOptions[categorySlug]) {
      return;
    }

    const selectedOption = categoryOptions[categorySlug] || productOption;
    addToCart(product, selectedOption);
  };

  if (loading) {
    return (
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4 text-center">
          <p className="text-muted-foreground">{t.common.loading}</p>
        </div>
      </section>
    );
  }

  return (
    <section id="menu" className="py-12 sm:py-16 md:py-20 bg-background">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="text-center mb-8 sm:mb-12 md:mb-16 animate-slide-up">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-display text-primary mb-3 sm:mb-4">
            {t.menu.title}
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground">{t.menu.subtitle}</p>
        </div>

        {/* Category Chips */}
        <div className="mb-6 sm:mb-8 overflow-x-auto pb-4 scrollbar-hide -mx-4 px-4 sm:mx-0 sm:px-0">
          <div className="flex gap-2 sm:gap-3 min-w-max">
            {categories.map((cat) => {
              const isExpanded = expandedCategory === cat.slug;
              const productCount = getCategoryProducts(cat.id).length;

              if (productCount === 0) return null;

              return (
                <button
                  key={cat.id}
                  onClick={() => toggleCategory(cat.slug)}
                  className={cn(
                    'px-4 sm:px-6 py-2.5 sm:py-3 rounded-full text-xs sm:text-sm font-medium transition-all duration-200',
                    'border-2 whitespace-nowrap flex items-center gap-1.5 sm:gap-2 shadow-sm',
                    isExpanded
                      ? 'bg-primary text-primary-foreground border-primary scale-105'
                      : 'bg-card text-foreground border-border hover:border-primary/50 hover:scale-102'
                  )}
                >
                  {cat.name_json[locale]}
                  {isExpanded ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Category Sections */}
        <div className="space-y-6 sm:space-y-8">
          {categories.map((cat) => {
            const isExpanded = expandedCategory === cat.slug;
            const catProducts = getCategoryProducts(cat.id);

            if (catProducts.length === 0) return null;
            if (!isExpanded) return null;

            const optionGroup = cat.option_group_json?.[locale];
            const sectionNote = cat.section_note_json?.[locale];

            return (
              <div
                key={cat.id}
                className="animate-in fade-in-50 duration-300"
              >
                <div className="space-y-4 sm:space-y-6">
                  <div>
                    <h3 className="text-2xl sm:text-3xl font-display text-primary mb-2">
                      {cat.name_json[locale]}
                    </h3>
                    {sectionNote && (
                      <p className="text-sm text-muted-foreground italic">
                        {sectionNote}
                      </p>
                    )}
                  </div>

                  {/* Category-Level Option Group */}
                  {optionGroup && (
                    <Card className="border-primary/30 bg-card/50">
                      <CardContent className="p-4 sm:p-6">
                        <Label className="text-base font-semibold mb-4 block">
                          {optionGroup.title}{' '}
                          {optionGroup.required && (
                            <span className="text-destructive">*</span>
                          )}
                        </Label>
                        <RadioGroup
                          value={categoryOptions[cat.slug] || ''}
                          onValueChange={(value) => {
                            setCategoryOptions((prev) => ({
                              ...prev,
                              [cat.slug]: value,
                            }));
                          }}
                          className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4"
                        >
                          {optionGroup.options.map((option: any) => (
                            <div
                              key={option.value}
                              className="flex items-center space-x-2"
                            >
                              <RadioGroupItem
                                value={option.value}
                                id={`${cat.slug}-${option.value}`}
                              />
                              <Label
                                htmlFor={`${cat.slug}-${option.value}`}
                                className="font-normal cursor-pointer"
                              >
                                {option.label}
                              </Label>
                            </div>
                          ))}
                        </RadioGroup>
                        {optionGroup.required && !categoryOptions[cat.slug] && (
                          <p className="text-sm text-destructive mt-2">
                            {t.menu.pleaseChooseOption}
                          </p>
                        )}
                      </CardContent>
                    </Card>
                  )}

                  <ProductGrid
                    products={catProducts}
                    categorySlug={cat.slug}
                    locale={locale}
                    t={t}
                    addToCart={handleAddToCart}
                    formatPrice={formatPrice}
                    hasRequiredCategoryOption={!!(
                      optionGroup?.required && !categoryOptions[cat.slug]
                    )}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function ProductGrid({
  products,
  categorySlug,
  locale,
  t,
  addToCart,
  formatPrice,
  hasRequiredCategoryOption,
}: {
  products: ProductWithOptions[];
  categorySlug: string;
  locale: 'fr' | 'en' | 'nl' | 'ar';
  t: ReturnType<typeof getTranslations>;
  addToCart: (
    product: ProductWithOptions,
    categorySlug: string,
    productOption?: string
  ) => void;
  formatPrice: (price: number) => string;
  hasRequiredCategoryOption: boolean;
}) {
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [productOptions, setProductOptions] = useState<Record<string, string>>({});

  const getQuantity = (productId: string) => quantities[productId] || 1;

  const incrementQuantity = (productId: string) => {
    setQuantities((prev) => ({
      ...prev,
      [productId]: (prev[productId] || 1) + 1,
    }));
  };

  const decrementQuantity = (productId: string) => {
    setQuantities((prev) => ({
      ...prev,
      [productId]: Math.max(1, (prev[productId] || 1) - 1),
    }));
  };

  const calculateTotalPrice = (product: ProductWithOptions) => {
    const optionGroup = product.option_group_json?.[locale];
    if (!optionGroup) return product.price;

    const selectedOption = productOptions[product.id];
    if (!selectedOption) return product.price;

    const option = optionGroup.options.find(
      (opt: any) => opt.value === selectedOption
    );
    const priceModifier = option?.priceModifier || 0;

    return product.price + priceModifier;
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
      {products.map((product) => {
        const quantity = getQuantity(product.id);
        const optionGroup = product.option_group_json?.[locale];
        const hasRequiredProductOption =
          optionGroup?.required && !productOptions[product.id];
        const totalPrice = calculateTotalPrice(product);

        return (
          <Card
            key={product.id}
            className="group overflow-hidden hover:border-primary/50 transition-all duration-300"
          >
            <div className="relative h-48 sm:h-56 md:h-64 overflow-hidden">
              <img
                src={product.image_url}
                alt={product.name_json[locale]}
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              />

              {product.is_featured && (
                <Badge className="absolute top-4 right-4 bg-primary gap-1">
                  <Sparkles className="h-3 w-3" />
                  {t.menu.featured}
                </Badge>
              )}
            </div>

            <CardContent className="p-4 sm:p-5 md:p-6">
              <h3 className="text-lg sm:text-xl font-display mb-2">
                {product.name_json[locale]}
              </h3>

              {product.description_json[locale] && (
                <p className="text-xs sm:text-sm text-muted-foreground mb-3 sm:mb-4 line-clamp-2">
                  {product.description_json[locale]}
                </p>
              )}

              {optionGroup && (
                <div className="mb-3 sm:mb-4 p-2.5 sm:p-3 rounded-lg bg-muted/50 border border-border">
                  <Label className="text-sm font-semibold mb-2 block">
                    {optionGroup.title}{' '}
                    {optionGroup.required && (
                      <span className="text-destructive">*</span>
                    )}
                  </Label>
                  <RadioGroup
                    value={productOptions[product.id] || ''}
                    onValueChange={(value) => {
                      setProductOptions((prev) => ({
                        ...prev,
                        [product.id]: value,
                      }));
                    }}
                    className="space-y-2"
                  >
                    {optionGroup.options.map((option: any) => (
                      <div
                        key={option.value}
                        className="flex items-center space-x-2"
                      >
                        <RadioGroupItem
                          value={option.value}
                          id={`${product.id}-${option.value}`}
                        />
                        <Label
                          htmlFor={`${product.id}-${option.value}`}
                          className="font-normal cursor-pointer text-sm flex-1"
                        >
                          {option.label}
                          {option.priceModifier > 0 && (
                            <span className="text-primary ml-2">
                              +{formatPrice(option.priceModifier)}
                            </span>
                          )}
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                  {hasRequiredProductOption && (
                    <p className="text-xs text-destructive mt-2">
                      {t.menu.pleaseChooseOption}
                    </p>
                  )}
                </div>
              )}

              <div className="flex items-center justify-between mt-3 sm:mt-4">
                <span className="text-xl sm:text-2xl font-display text-primary">
                  {formatPrice(totalPrice)}
                </span>

                <div className="flex items-center gap-1.5 sm:gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-7 w-7 sm:h-8 sm:w-8"
                    onClick={() => decrementQuantity(product.id)}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="w-7 sm:w-8 text-center font-medium text-sm sm:text-base">
                    {quantity}
                  </span>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => incrementQuantity(product.id)}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <Button
                onClick={() => {
                  const selectedOption = productOptions[product.id];
                  for (let i = 0; i < quantity; i++) {
                    addToCart(product, categorySlug, selectedOption);
                  }
                  setQuantities((prev) => ({ ...prev, [product.id]: 1 }));
                }}
                className="w-full mt-3 sm:mt-4 gap-2 h-10 sm:h-11 text-sm sm:text-base"
                disabled={hasRequiredCategoryOption || !!hasRequiredProductOption}
              >
                <ShoppingCart className="h-4 w-4" />
                {t.menu.addToCart}
              </Button>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
