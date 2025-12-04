'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { Calendar, Clock, Users, PartyPopper, CheckCircle2, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { getTranslations } from '@/lib/i18n/translations';
import { Locale } from '@/lib/i18n/locales';
import { format } from 'date-fns';
import { fr, nl } from 'date-fns/locale';
import { cn } from '@/lib/utils';

interface ReservationDialogProps {
  isOpen: boolean;
  onClose: () => void;
  locale: Locale;
}

export function ReservationDialog({ isOpen, onClose, locale }: ReservationDialogProps) {
  const t = getTranslations(locale);
  const [step, setStep] = useState<'form' | 'success'>('form');
  const [loading, setLoading] = useState(false);
  const [reservationType, setReservationType] = useState<'TABLE' | 'EVENT'>('TABLE');
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);

  const [formData, setFormData] = useState({
    customer_name: '',
    customer_email: '',
    customer_phone: '',
    reservation_date: '',
    reservation_time: '',
    number_of_guests: '',
    event_details: '',
    special_requests: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedDate || !formData.reservation_date) {
      alert(locale === 'fr' ? 'Veuillez sélectionner une date' : 'Selecteer een datum');
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.from('reservations').insert({
        customer_name: formData.customer_name,
        customer_email: formData.customer_email,
        customer_phone: formData.customer_phone,
        reservation_date: formData.reservation_date,
        reservation_time: formData.reservation_time,
        number_of_guests: parseInt(formData.number_of_guests),
        reservation_type: reservationType,
        event_details: reservationType === 'EVENT' ? formData.event_details : null,
        special_requests: formData.special_requests || null,
        status: 'PENDING',
      });

      if (error) {
        console.error('Reservation error:', error);
        alert('Erreur lors de la réservation. Veuillez réessayer.');
        setLoading(false);
        return;
      }

      setStep('success');
    } catch (error) {
      console.error('Reservation failed:', error);
      alert('Erreur lors de la réservation. Veuillez réessayer.');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setStep('form');
    setFormData({
      customer_name: '',
      customer_email: '',
      customer_phone: '',
      reservation_date: '',
      reservation_time: '',
      number_of_guests: '',
      event_details: '',
      special_requests: '',
    });
    setReservationType('TABLE');
    setSelectedDate(undefined);
    onClose();
  };

  const handleDateSelect = (date: Date | undefined) => {
    setSelectedDate(date);
    if (date) {
      setFormData({ ...formData, reservation_date: format(date, 'yyyy-MM-dd') });
    }
  };

  const getMinDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow;
  };

  if (step === 'success') {
    return (
      <Dialog open={isOpen} onOpenChange={handleClose}>
        <DialogContent className="sm:max-w-md">
          <div className="text-center py-8">
            <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
              <CheckCircle2 className="w-10 h-10 text-green-600" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">
              {locale === 'fr' ? 'Réservation Reçue!' : 'Reservering Ontvangen!'}
            </h3>
            <p className="text-gray-600 mb-6">
              {locale === 'fr'
                ? 'Nous avons bien reçu votre demande de réservation. Notre équipe vous contactera sous peu pour confirmer les détails.'
                : 'We hebben uw reserveringsaanvraag ontvangen. Ons team zal u binnenkort contacteren om de details te bevestigen.'}
            </p>
            <Button onClick={handleClose} className="w-full">
              {locale === 'fr' ? 'Fermer' : 'Sluiten'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-3xl font-display text-primary">
            {locale === 'fr' ? 'Réserver une Table' : 'Reserveer een Tafel'}
          </DialogTitle>
          <DialogDescription>
            {locale === 'fr'
              ? 'Remplissez le formulaire ci-dessous pour réserver une table ou organiser un événement spécial.'
              : 'Vul het onderstaande formulier in om een tafel te reserveren of een speciaal evenement te organiseren.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 mt-4">
          {/* Reservation Type */}
          <div className="space-y-3">
            <Label className="text-base font-semibold">
              {locale === 'fr' ? 'Type de réservation' : 'Type reservering'}
            </Label>
            <RadioGroup
              value={reservationType}
              onValueChange={(value) => setReservationType(value as 'TABLE' | 'EVENT')}
              className="grid grid-cols-2 gap-4"
            >
              <Label
                htmlFor="table"
                className={`flex flex-col items-center justify-center p-4 border-2 rounded-lg cursor-pointer transition-all ${
                  reservationType === 'TABLE'
                    ? 'border-primary bg-primary/5'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <RadioGroupItem value="TABLE" id="table" className="sr-only" />
                <Users className="w-8 h-8 mb-2 text-primary" />
                <span className="font-medium">
                  {locale === 'fr' ? 'Table' : 'Tafel'}
                </span>
                <span className="text-xs text-muted-foreground mt-1">
                  {locale === 'fr' ? '2-12 personnes' : '2-12 personen'}
                </span>
              </Label>

              <Label
                htmlFor="event"
                className={`flex flex-col items-center justify-center p-4 border-2 rounded-lg cursor-pointer transition-all ${
                  reservationType === 'EVENT'
                    ? 'border-primary bg-primary/5'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <RadioGroupItem value="EVENT" id="event" className="sr-only" />
                <PartyPopper className="w-8 h-8 mb-2 text-primary" />
                <span className="font-medium">
                  {locale === 'fr' ? 'Événement' : 'Evenement'}
                </span>
                <span className="text-xs text-muted-foreground mt-1">
                  {locale === 'fr' ? 'Groupe, fête, etc.' : 'Groep, feest, etc.'}
                </span>
              </Label>
            </RadioGroup>
          </div>

          {/* Customer Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="name">
                {locale === 'fr' ? 'Nom complet' : 'Volledige naam'} *
              </Label>
              <Input
                id="name"
                required
                value={formData.customer_name}
                onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
                placeholder={locale === 'fr' ? 'Jean Dupont' : 'Jan Janssen'}
              />
            </div>

            <div>
              <Label htmlFor="phone">
                {locale === 'fr' ? 'Téléphone' : 'Telefoon'} *
              </Label>
              <Input
                id="phone"
                type="tel"
                required
                value={formData.customer_phone}
                onChange={(e) => setFormData({ ...formData, customer_phone: e.target.value })}
                placeholder="+32 4XX XX XX XX"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="email">Email *</Label>
            <Input
              id="email"
              type="email"
              required
              value={formData.customer_email}
              onChange={(e) => setFormData({ ...formData, customer_email: e.target.value })}
              placeholder="exemple@email.com"
            />
          </div>

          {/* Date and Time */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label className="flex items-center gap-2 mb-2">
                <Calendar className="w-4 h-4" />
                {locale === 'fr' ? 'Date' : 'Datum'} *
              </Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !selectedDate && "text-muted-foreground"
                    )}
                  >
                    <Calendar className="mr-2 h-4 w-4" />
                    {selectedDate ? (
                      format(selectedDate, 'dd MMMM yyyy', { locale: locale === 'fr' ? fr : nl })
                    ) : (
                      <span>{locale === 'fr' ? 'Choisir une date' : 'Kies een datum'}</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <CalendarComponent
                    mode="single"
                    selected={selectedDate}
                    onSelect={handleDateSelect}
                    disabled={(date) => date < getMinDate()}
                    initialFocus
                    locale={locale === 'fr' ? fr : nl}
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div>
              <Label htmlFor="time" className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                {locale === 'fr' ? 'Heure' : 'Tijd'} *
              </Label>
              <Input
                id="time"
                type="time"
                required
                value={formData.reservation_time}
                onChange={(e) => setFormData({ ...formData, reservation_time: e.target.value })}
              />
            </div>

            <div>
              <Label htmlFor="guests" className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                {locale === 'fr' ? 'Nombre de personnes' : 'Aantal personen'} *
              </Label>
              <Input
                id="guests"
                type="number"
                required
                min="1"
                max="100"
                value={formData.number_of_guests}
                onChange={(e) => setFormData({ ...formData, number_of_guests: e.target.value })}
                placeholder="4"
              />
            </div>
          </div>

          {/* Event Details (only for EVENT type) */}
          {reservationType === 'EVENT' && (
            <div>
              <Label htmlFor="event_details">
                {locale === 'fr' ? "Détails de l'événement" : 'Evenement details'} *
              </Label>
              <Textarea
                id="event_details"
                required
                rows={3}
                value={formData.event_details}
                onChange={(e) => setFormData({ ...formData, event_details: e.target.value })}
                placeholder={
                  locale === 'fr'
                    ? "Anniversaire, réunion d'entreprise, célébration, etc."
                    : 'Verjaardag, bedrijfsbijeenkomst, viering, etc.'
                }
              />
            </div>
          )}

          {/* Special Requests */}
          <div>
            <Label htmlFor="special_requests">
              {locale === 'fr' ? 'Demandes spéciales' : 'Speciale verzoeken'}
            </Label>
            <Textarea
              id="special_requests"
              rows={3}
              value={formData.special_requests}
              onChange={(e) => setFormData({ ...formData, special_requests: e.target.value })}
              placeholder={
                locale === 'fr'
                  ? 'Allergies, préférences de placement, décorations...'
                  : 'Allergieën, plaatsvoorkeur, decoraties...'
              }
            />
          </div>

          {/* Submit Button */}
          <div className="flex gap-3 pt-4">
            <Button type="button" variant="outline" onClick={handleClose} className="flex-1">
              {locale === 'fr' ? 'Annuler' : 'Annuleren'}
            </Button>
            <Button type="submit" disabled={loading} className="flex-1">
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  {locale === 'fr' ? 'Envoi...' : 'Verzenden...'}
                </>
              ) : (
                locale === 'fr' ? 'Envoyer la réservation' : 'Reservering versturen'
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
