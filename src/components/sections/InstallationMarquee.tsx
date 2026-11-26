'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { X, ZoomIn } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ScrollReveal } from '@/components/animations/ScrollReveal';

const INSTALLATION_IMAGES = [
  {
    src: '/ins/WhatsApp Image 2026-11-23 at 11.26.58 AM.jpeg',
    alt: 'Solar Rooftop Installation 1',
  },
  {
    src: '/ins/WhatsApp Image 2026-11-23 at 11.26.58 AM (1).jpeg',
    alt: 'Solar Rooftop Installation 2',
  },
  {
    src: '/ins/WhatsApp Image 2026-11-23 at 11.26.58 AM (2).jpeg',
    alt: 'Solar Rooftop Installation 3',
  },
  {
    src: '/ins/WhatsApp Image 2026-11-23 at 11.26.59 AM.jpeg',
    alt: 'Solar Rooftop Installation 4',
  },
  {
    src: '/ins/WhatsApp Image 2026-11-23 at 11.26.59 AM (1).jpeg',
    alt: 'Solar Rooftop Installation 5',
  },
  {
    src: '/ins/WhatsApp Image 2026-11-23 at 11.26.59 AM (2).jpeg',
    alt: 'Solar Rooftop Installation 6',
  },
  {
    src: '/ins/WhatsApp Image 2026-11-23 at 11.27.00 AM.jpeg',
    alt: 'Solar Rooftop Installation 7',
  },
  {
    src: '/ins/WhatsApp Image 2026-11-23 at 11.27.00 AM (1).jpeg',
    alt: 'Solar Rooftop Installation 8',
  },
  {
    src: '/ins/WhatsApp Image 2026-11-26 at 4.38.44 PM.jpeg',
    alt: 'Solar Rooftop Installation 9',
  },
  {
    src: '/ins/WhatsApp Image 2026-11-26 at 4.38.44 PM (1).jpeg',
    alt: 'Solar Rooftop Installation 10',
  },
  {
    src: '/ins/WhatsApp Image 2026-11-26 at 4.38.44 PM (2).jpeg',
    alt: 'Solar Rooftop Installation 11',
  },
  {
    src: '/ins/WhatsApp Image 2026-11-26 at 4.38.45 PM.jpeg',
    alt: 'Solar Rooftop Installation 12',
  },
];

export function InstallationMarquee() {
  const [selectedImage, setSelectedImage] = useState<{
    src: string;
    alt: string;
  } | null>(null);

  useEffect(() => {
    if (!selectedImage) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedImage(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedImage]);

  return (
    <section className="py-20 md:py-24 bg-white border-t border-[#DCE7F5]/60 overflow-hidden">
      <div className="container mx-auto px-4 mb-12 md:mb-14">
        <ScrollReveal className="text-center space-y-3 max-w-2xl mx-auto">
          <span className="inline-block text-[11px] font-bold uppercase tracking-[0.28em] text-[#2563EB] bg-[#EEF7FF] px-4 py-1.5 rounded-full">
            Installation Gallery
          </span>
          <h2 className="text-[28px] md:text-[38px] font-bold text-[#14213D] leading-tight tracking-tight font-headline">
            Recent Solar Installations
          </h2>
          <p className="text-[#64748B] text-[14px] md:text-[16px]">
            Real rooftop &amp; commercial solar installations completed by the Sky Renewable team.
          </p>
        </ScrollReveal>
      </div>

      {/* LEFT-TO-RIGHT CONTINUOUS MARQUEE */}
      <div className="relative w-full overflow-hidden">
        {/* Soft Edge Fades */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-12 md:w-28 bg-gradient-to-r from-white to-transparent z-10" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-12 md:w-28 bg-gradient-to-l from-white to-transparent z-10" />

        <div className="animate-marquee-reverse flex items-center py-2">
          {[...INSTALLATION_IMAGES, ...INSTALLATION_IMAGES].map((img, idx) => (
            <motion.button
              key={idx}
              type="button"
              onClick={() => setSelectedImage(img)}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 350, damping: 25 }}
              className="group relative mx-3 md:mx-4 shrink-0 w-[260px] sm:w-[300px] md:w-[340px] aspect-[4/3] rounded-2xl md:rounded-3xl overflow-hidden border border-[#DCE7F5] bg-[#F8FAFC] shadow-sm hover:shadow-xl transition-shadow duration-300 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              aria-label={`View ${img.alt}`}
            >
              <Image
                src={img.src}
                alt={img.alt}
                fill
                sizes="(max-width: 768px) 260px, 340px"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-[#14213D]/0 group-hover:bg-[#14213D]/20 transition-colors duration-300 flex items-center justify-center">
                <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-white/90 text-[#14213D] p-2.5 rounded-full shadow-lg">
                  <ZoomIn className="size-5" />
                </span>
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* LIGHTBOX MODAL */}
      <AnimatePresence>
        {selectedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setSelectedImage(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ type: 'spring', stiffness: 320, damping: 26 }}
              className="relative max-w-4xl w-full max-h-[85vh] aspect-[4/3] rounded-2xl overflow-hidden bg-black shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setSelectedImage(null)}
                className="absolute top-3 right-3 z-10 bg-white/90 hover:bg-white text-[#14213D] p-2 rounded-full shadow-lg transition-colors"
                aria-label="Close preview"
              >
                <X className="size-5" />
              </button>
              <Image
                src={selectedImage.src}
                alt={selectedImage.alt}
                fill
                className="object-contain"
                sizes="90vw"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
