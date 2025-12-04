'use client';

import { useApp } from '@/lib/context/AppContext';
import { getTranslations } from '@/lib/i18n/translations';
import Image from 'next/image';
import { useState } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { X } from 'lucide-react';

const aboutImages = [
  'https://yfkvkwtzvwprcdhsxegl.supabase.co/storage/v1/object/public/Gallerij/image00016.webp',
  'https://yfkvkwtzvwprcdhsxegl.supabase.co/storage/v1/object/public/Gallerij/image00055.webp',
  'https://yfkvkwtzvwprcdhsxegl.supabase.co/storage/v1/object/public/Gallerij/image00084.webp',
];

export function About() {
  const { locale } = useApp();
  const t = getTranslations(locale);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  return (
    <section id="about" className="py-12 sm:py-16 md:py-20 bg-secondary/30">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8 sm:mb-10 md:mb-12 animate-slide-up">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-display text-primary mb-3 sm:mb-4">
              {t.about.title}
            </h2>
            <div className="h-1 w-24 sm:w-32 mx-auto gold-gradient mb-4 sm:mb-6" />
            <p className="text-base sm:text-lg leading-relaxed text-muted-foreground px-4 sm:px-0">
              {t.about.description}
            </p>
          </div>

          {/* GRID MET MANUELE AFMETINGEN */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-5 md:gap-6 mt-8 sm:mt-10 md:mt-12">

            {/* FOTO 1 */}
            <div
              className="relative aspect-[4/3] w-full cursor-pointer group"
              onClick={() => setSelectedImage(aboutImages[0])}
            >
              <Image
                src={aboutImages[0]}
                alt="Bar"
                fill
                className="rounded-lg object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300 rounded-lg" />
            </div>

            {/* FOTO 2 */}
            <div
              className="relative aspect-[4/3] w-full cursor-pointer group"
              onClick={() => setSelectedImage(aboutImages[1])}
            >
              <Image
                src={aboutImages[1]}
                alt="restroom"
                fill
                className="rounded-lg object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300 rounded-lg" />
            </div>

            {/* FOTO 3 */}
            <div
              className="relative aspect-[4/3] w-full sm:col-span-2 md:col-span-1 cursor-pointer group"
              onClick={() => setSelectedImage(aboutImages[2])}
            >
              <Image
                src={aboutImages[2]}
                alt="Interior"
                fill
                className="rounded-lg object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300 rounded-lg" />
            </div>

          </div>
        </div>
      </div>

      <Dialog open={!!selectedImage} onOpenChange={() => setSelectedImage(null)}>
        <DialogContent className="max-w-7xl w-full p-0 bg-black/95 border-none">
          <button
            onClick={() => setSelectedImage(null)}
            className="absolute top-4 right-4 z-50 p-2 rounded-full bg-black/50 hover:bg-black/70 transition-colors"
          >
            <X className="w-6 h-6 text-white" />
          </button>
          {selectedImage && (
            <div className="relative w-full h-[90vh]">
              <Image
                src={selectedImage}
                alt="About image enlarged"
                fill
                className="object-contain"
                priority
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
