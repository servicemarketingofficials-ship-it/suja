'use client';

import { useApp } from '@/lib/context/AppContext';
import { getTranslations } from '@/lib/i18n/translations';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from './ui/sheet';
import { Button } from './ui/button';
import { Minus, Plus, Trash2 } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';
import { EnhancedCheckout } from './EnhancedCheckout';

type CartSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function CartSheet({ open, onOpenChange }: CartSheetProps) {
  const { locale, cart, updateQuantity, removeFromCart, cartTotal } = useApp();
  const t = getTranslations(locale);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const formatPrice = (price: number) => {
    return `${(price / 100).toFixed(2)} ${t.common.mad}`;
  };

  const handleCheckout = () => {
    onOpenChange(false);
    setCheckoutOpen(true);
  };

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent className="w-full sm:max-w-lg">
          <SheetHeader>
            <SheetTitle className="text-2xl font-display">{t.cart.title}</SheetTitle>
          </SheetHeader>

          <div className="mt-8 flex flex-col h-[calc(100vh-12rem)]">
            {cart.length === 0 ? (
              <div className="flex-1 flex items-center justify-center text-muted-foreground">
                {t.cart.empty}
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto space-y-4">
                  {cart.map((item, index) => (
                    <div
                      key={`${item.product.id}-${item.selectedOption || 'none'}-${index}`}
                      className="flex gap-4 p-4 rounded-lg bg-card border border-border"
                    >
                      <div className="relative w-20 h-20 rounded-md overflow-hidden flex-shrink-0">
                        <Image
                          src={item.product.image_url}
                          alt={item.product.name_json[locale]}
                          fill
                          className="object-cover"
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium truncate">
                          {item.product.name_json[locale]}
                        </h4>
                        {item.selectedOption && (
                          <p className="text-xs text-muted-foreground mt-0.5">
                            Choice: {item.selectedOption.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase())}
                          </p>
                        )}
                        <p className="text-sm text-primary font-medium mt-1">
                          {formatPrice(item.product.price)}
                        </p>

                        <div className="flex items-center gap-2 mt-3">
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() =>
                              updateQuantity(item.product.id, item.quantity - 1, item.selectedOption)
                            }
                          >
                            <Minus className="h-3 w-3" />
                          </Button>
                          <span className="text-sm w-8 text-center">
                            {item.quantity}
                          </span>
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() =>
                              updateQuantity(item.product.id, item.quantity + 1, item.selectedOption)
                            }
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 ml-auto text-destructive"
                            onClick={() => removeFromCart(item.product.id, item.selectedOption)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border-t border-border pt-4 mt-4 space-y-3">
                  <div className="flex justify-between text-lg font-semibold">
                    <span>{t.cart.total}</span>
                    <span className="text-primary">{formatPrice(cartTotal)}</span>
                  </div>
                  <Button
                    onClick={handleCheckout}
                    className="w-full h-12 text-base"
                  >
                    {t.cart.checkout}
                  </Button>
                </div>
              </>
            )}
          </div>
        </SheetContent>
      </Sheet>

      <EnhancedCheckout open={checkoutOpen} onOpenChange={setCheckoutOpen} />
    </>
  );
}
