'use client';

import { useApp } from '@/lib/context/AppContext';
import { getTranslations } from '@/lib/i18n/translations';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Checkbox } from './ui/checkbox';
import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Loader2, CheckCircle2 } from 'lucide-react';

type CheckoutDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function CheckoutDialog({ open, onOpenChange }: CheckoutDialogProps) {
  const { locale, cart, cartTotal, clearCart } = useApp();
  const t = getTranslations(locale);

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    deliveryType: 'pickup' as 'pickup' | 'delivery',
    locationUrl: '',
    notes: '',
    whatsappOptIn: true,
  });

  const formatPrice = (price: number) => {
    return `${(price / 100).toFixed(2)} ${t.common.mad}`;
  };

  const generateOrderNumber = () => {
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const random = Math.floor(Math.random() * 9999).toString().padStart(4, '0');
    return `SJ${year}${month}${day}${random}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const orderNum = generateOrderNumber();

      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          order_number: orderNum,
          customer_name: formData.name,
          customer_phone: formData.phone,
          delivery_type: formData.deliveryType,
          location_url: formData.locationUrl || null,
          notes: formData.notes || null,
          subtotal: cartTotal,
          total: cartTotal,
          status: 'EN_ATTENTE',
          whatsapp_sent: false,
          source_channel: 'web',
          source_label: 'Online order',
          referrer_url: typeof document !== 'undefined' ? document.referrer : null,
          created_from_locale: locale,
        })
        .select()
        .maybeSingle();

      if (orderError) throw orderError;

      if (order) {
        const orderItems = cart.map((item) => ({
          order_id: order.id,
          product_id: item.product.id,
          quantity: item.quantity,
          unit_price: item.product.price,
          item_total: item.product.price * item.quantity,
        }));

        const { error: itemsError } = await supabase
          .from('order_items')
          .insert(orderItems);

        if (itemsError) throw itemsError;
      }

      setOrderNumber(orderNum);
      setSuccess(true);
      clearCart();

      setTimeout(() => {
        setSuccess(false);
        onOpenChange(false);
        setFormData({
          name: '',
          phone: '',
          deliveryType: 'pickup',
          locationUrl: '',
          notes: '',
          whatsappOptIn: true,
        });
      }, 3000);
    } catch (error) {
      console.error('Order error:', error);
      alert(t.common.error);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md">
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <CheckCircle2 className="h-16 w-16 text-primary mb-4" />
            <h2 className="text-2xl font-display mb-2">
              {t.checkout.orderSuccess}
            </h2>
            <p className="text-muted-foreground mb-4">{t.checkout.thankYou}</p>
            <div className="bg-muted px-4 py-2 rounded-md">
              <p className="text-sm text-muted-foreground">
                {t.checkout.orderNumber}
              </p>
              <p className="text-xl font-display text-primary">{orderNumber}</p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-display">
            {t.checkout.title}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 mt-4">
          <div className="space-y-4">
            <div>
              <Label htmlFor="name">{t.checkout.name}</Label>
              <Input
                id="name"
                required
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
              />
            </div>

            <div>
              <Label htmlFor="phone">{t.checkout.phone}</Label>
              <Input
                id="phone"
                type="tel"
                required
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
              />
            </div>

            <div>
              <Label>{t.checkout.deliveryType}</Label>
              <RadioGroup
                value={formData.deliveryType}
                onValueChange={(value: 'pickup' | 'delivery') =>
                  setFormData({ ...formData, deliveryType: value })
                }
                className="mt-2"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="pickup" id="pickup" />
                  <Label htmlFor="pickup" className="font-normal">
                    {t.checkout.pickup}
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="delivery" id="delivery" />
                  <Label htmlFor="delivery" className="font-normal">
                    {t.checkout.delivery}
                  </Label>
                </div>
              </RadioGroup>
            </div>

            {formData.deliveryType === 'delivery' && (
              <div>
                <Label htmlFor="location">{t.checkout.location}</Label>
                <Input
                  id="location"
                  placeholder="https://maps.google.com/?q=..."
                  value={formData.locationUrl}
                  onChange={(e) =>
                    setFormData({ ...formData, locationUrl: e.target.value })
                  }
                />
              </div>
            )}

            <div>
              <Label htmlFor="notes">{t.checkout.notes}</Label>
              <Textarea
                id="notes"
                rows={3}
                value={formData.notes}
                onChange={(e) =>
                  setFormData({ ...formData, notes: e.target.value })
                }
              />
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="whatsapp"
                checked={formData.whatsappOptIn}
                onCheckedChange={(checked) =>
                  setFormData({ ...formData, whatsappOptIn: checked as boolean })
                }
              />
              <Label htmlFor="whatsapp" className="font-normal">
                {t.checkout.whatsappOptIn}
              </Label>
            </div>
          </div>

          <div className="border-t pt-4">
            <div className="flex justify-between text-lg font-semibold mb-4">
              <span>{t.cart.total}</span>
              <span className="text-primary">{formatPrice(cartTotal)}</span>
            </div>
            <Button type="submit" className="w-full h-12" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t.common.loading}
                </>
              ) : (
                t.checkout.placeOrder
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
