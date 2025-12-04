'use client';

import { useApp } from '@/lib/context/AppContext';
import { getTranslations } from '@/lib/i18n/translations';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Loader2, CheckCircle2, MapPin } from 'lucide-react';
import { UpsellStep } from './UpsellStep';

type EnhancedCheckoutProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

type CheckoutStep = 'upsell' | 'form' | 'success';

export function EnhancedCheckout({ open, onOpenChange }: EnhancedCheckoutProps) {
  const { locale, cart, cartTotal, clearCart } = useApp();
  const t = getTranslations(locale);

  const [step, setStep] = useState<CheckoutStep>('upsell');
  const [loading, setLoading] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    deliveryType: 'pickup' as 'pickup' | 'delivery',
    address: '',
    latitude: null as number | null,
    longitude: null as number | null,
    mapsUrl: '',
    notes: '',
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
          address: formData.address || null,
          latitude: formData.latitude,
          longitude: formData.longitude,
          maps_url: formData.mapsUrl || null,
          notes: formData.notes || null,
          subtotal: cartTotal,
          total: cartTotal,
          status: 'EN_ATTENTE',
          payment_status: 'PENDING',
          payment_method: 'CASH',
          whatsapp_sent: false,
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

        await supabase.from('status_logs').insert({
          order_id: order.id,
          from_status: null,
          to_status: 'EN_ATTENTE',
          note: 'Order created',
        });
      }

      setOrderNumber(orderNum);
      setStep('success');
      clearCart();

      setTimeout(() => {
        setStep('upsell');
        onOpenChange(false);
        setFormData({
          name: '',
          phone: '',
          deliveryType: 'pickup',
          address: '',
          latitude: null,
          longitude: null,
          mapsUrl: '',
          notes: '',
        });
      }, 4000);
    } catch (error) {
      console.error('Order error:', error);
      alert(t.common.error);
    } finally {
      setLoading(false);
    }
  };

  if (step === 'success') {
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

  if (step === 'upsell') {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-display">
              Une dernière chose...
            </DialogTitle>
          </DialogHeader>
          <UpsellStep
            onContinue={() => setStep('form')}
          />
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
                placeholder="+212..."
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
              <div className="space-y-3">
                <div>
                  <Label htmlFor="address">Adresse</Label>
                  <Textarea
                    id="address"
                    rows={2}
                    value={formData.address}
                    onChange={(e) =>
                      setFormData({ ...formData, address: e.target.value })
                    }
                    placeholder="Entrez votre adresse complète"
                  />
                </div>

                {formData.mapsUrl && (
                  <a
                    href={formData.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm text-primary hover:underline"
                  >
                    <MapPin className="h-4 w-4" />
                    Voir sur Google Maps
                  </a>
                )}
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
