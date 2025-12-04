'use client';

import { useApp } from '@/lib/context/AppContext';
import { getTranslations } from '@/lib/i18n/translations';
import { MapPin, Phone, Mail, Clock, Facebook, Instagram } from 'lucide-react';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

export function Contact() {
  const { locale } = useApp();
  const t = getTranslations(locale);
  const [socialLinks, setSocialLinks] = useState({
    facebook: '',
    instagram: '',
    tiktok: '',
  });

  useEffect(() => {
    fetchSocialLinks();
  }, []);

  const fetchSocialLinks = async () => {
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
  };

  return (
    <section id="contact" className="py-12 sm:py-16 md:py-20 bg-secondary/30">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8 sm:mb-10 md:mb-12 animate-slide-up">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-display text-primary mb-3 sm:mb-4">
              {t.contact.title}
            </h2>
            <p className="text-base sm:text-lg text-muted-foreground">{t.contact.subtitle}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
            <div className="space-y-4 sm:space-y-5 md:space-y-6">
              <div className="flex items-start gap-3 sm:gap-4">
                <div className="p-2.5 sm:p-3 rounded-lg bg-primary/10 flex-shrink-0">
                  <MapPin className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-semibold mb-1 text-sm sm:text-base">{t.contact.address}</h3>
                  <p className="text-muted-foreground text-xs sm:text-sm">
                    Rue Canada, 69 La Plage, Tangier 90060
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 sm:gap-4">
                <div className="p-2.5 sm:p-3 rounded-lg bg-primary/10 flex-shrink-0">
                  <Phone className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-semibold mb-1 text-sm sm:text-base">{t.contact.phone}</h3>
                  <p className="text-muted-foreground text-xs sm:text-sm">+212 123 456 789</p>
                </div>
              </div>

              <div className="flex items-start gap-3 sm:gap-4">
                <div className="p-2.5 sm:p-3 rounded-lg bg-primary/10 flex-shrink-0">
                  <Mail className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-semibold mb-1 text-sm sm:text-base">{t.contact.email}</h3>
                  <p className="text-muted-foreground text-xs sm:text-sm break-all">suja.tanger@gmail.com</p>
                </div>
              </div>

              <div className="flex items-start gap-3 sm:gap-4">
                <div className="p-2.5 sm:p-3 rounded-lg bg-primary/10 flex-shrink-0">
                  <Clock className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-semibold mb-1 text-sm sm:text-base">{t.contact.hours}</h3>
                  <p className="text-muted-foreground text-xs sm:text-sm">{t.contact.hoursInfo}</p>
                </div>
              </div>

              <div className="pt-4 border-t">
                <h3 className="font-semibold mb-3 text-sm sm:text-base">Suivez-nous</h3>
                <div className="flex gap-3">
                  <a
                    href={socialLinks.facebook || '#'}
                    target={socialLinks.facebook ? "_blank" : "_self"}
                    rel="noopener noreferrer"
                    className="p-2.5 sm:p-3 rounded-lg bg-primary/10 hover:bg-primary/20 transition-colors"
                    aria-label="Facebook"
                    onClick={(e) => {
                      if (!socialLinks.facebook) {
                        e.preventDefault();
                      }
                    }}
                  >
                    <Facebook className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                  </a>
                  <a
                    href={socialLinks.instagram || '#'}
                    target={socialLinks.instagram ? "_blank" : "_self"}
                    rel="noopener noreferrer"
                    className="p-2.5 sm:p-3 rounded-lg bg-primary/10 hover:bg-primary/20 transition-colors"
                    aria-label="Instagram"
                    onClick={(e) => {
                      if (!socialLinks.instagram) {
                        e.preventDefault();
                      }
                    }}
                  >
                    <Instagram className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                  </a>
                  <a
                    href={socialLinks.tiktok || '#'}
                    target={socialLinks.tiktok ? "_blank" : "_self"}
                    rel="noopener noreferrer"
                    className="p-2.5 sm:p-3 rounded-lg bg-primary/10 hover:bg-primary/20 transition-colors"
                    aria-label="TikTok"
                    onClick={(e) => {
                      if (!socialLinks.tiktok) {
                        e.preventDefault();
                      }
                    }}
                  >
                    <svg className="h-5 w-5 sm:h-6 sm:w-6 text-primary" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
                    </svg>
                  </a>
                </div>
              </div>
            </div>

            <div className="relative h-[280px] sm:h-[320px] md:h-[400px] rounded-lg overflow-hidden">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3237.1!2d-5.8098!3d35.7595!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMzXCsDQ1JzM0LjIiTiA1wrA0OCczNS4zIlc!5e0!3m2!1sen!2sma!4v1234567890"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
