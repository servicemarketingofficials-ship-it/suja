'use client';

import { useApp } from '@/lib/context/AppContext';
import { getTranslations } from '@/lib/i18n/translations';
import Image from 'next/image';
import { useState } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { X } from 'lucide-react';

const galleryImages = [
  'https://yfkvkwtzvwprcdhsxegl.supabase.co/storage/v1/object/public/Gallerij/image00048.webp?auto=compress&cs=tinysrgb&w=800',
  'https://yfkvkwtzvwprcdhsxegl.supabase.co/storage/v1/object/public/Gallerij/image00049.webp?auto=compress&cs=tinysrgb&w=800',
  'https://yfkvkwtzvwprcdhsxegl.supabase.co/storage/v1/object/public/Gallerij/image00047.webp?auto=compress&cs=tinysrgb&w=800',
  'https://yfkvkwtzvwprcdhsxegl.supabase.co/storage/v1/object/public/Gallerij/image00002.webp?auto=compress&cs=tinysrgb&w=800',
  'https://yfkvkwtzvwprcdhsxegl.supabase.co/storage/v1/object/public/Gallerij/image00003.webp?auto=compress&cs=tinysrgb&w=800',
  'https://yfkvkwtzvwprcdhsxegl.supabase.co/storage/v1/object/public/Gallerij/image00064.webp?auto=compress&cs=tinysrgb&w=800',
];

export function Gallery() {
  const { locale } = useApp();
  const t = getTranslations(locale);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  return (
    <section id="gallery" className="py-12 sm:py-16 md:py-20 bg-background">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="text-center mb-8 sm:mb-10 md:mb-12 animate-slide-up">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-display text-primary mb-3 sm:mb-4">
            {t.gallery.title}
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground">{t.gallery.subtitle}</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
          {galleryImages.map((src, index) => (
            <div
              key={index}
              className="relative aspect-square rounded-lg overflow-hidden group cursor-pointer"
              onClick={() => setSelectedImage(src)}
            >
              <Image
                src={src}
                alt={`Gallery image ${index + 1}`}
                fill
                className="object-cover group-hover:scale-110 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300" />
            </div>
          ))}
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
                alt="Gallery image enlarged"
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
