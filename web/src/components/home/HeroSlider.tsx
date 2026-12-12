'use client';

import React, { useState, useEffect } from 'react';
import { Link } from '@/lib/router';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import SmartImage from '../ui/SmartImage';
import { cn } from '../../lib/utils';

export interface Slide {
  image: string;
  alt: string;
  link: string;
}

// Shown only when no active hero banners exist in the admin panel (or the API is unreachable)
const fallbackSlides: Slide[] = [
  {
    image: '/uploads/hero-banners/banner-1.jpeg',
    alt: 'Scent Studio — Crafted for Every Moment',
    link: '/shop',
  },
  {
    image: '/uploads/hero-banners/banner-2.jpeg',
    alt: 'Scent Studio — Elevate Every Moment',
    link: '/shop',
  },
  {
    image: '/uploads/hero-banners/banner-3.jpeg',
    alt: 'Scent Studio — Discover Scents That Define You',
    link: '/shop',
  },
];

export default function HeroSlider({ slides: provided }: { slides?: Slide[] }) {
  // Banners are fetched on the server and passed in, so the hero image is in the first HTML
  // response and can be preloaded (no client-side fetch waterfall).
  const slides = provided && provided.length > 0 ? provided : fallbackSlides;
  const [current, setCurrent] = useState(0);
  const count = slides.length;

  useEffect(() => {
    if (count < 2) return;
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % count);
    }, 7000);
    return () => clearInterval(timer);
  }, [count]);

  const slide = slides[current] ?? slides[0];
  const isExternal = slide.link.startsWith('http://') || slide.link.startsWith('https://');

  return (
    <section className="relative w-full overflow-hidden bg-luxury-ink" style={{ aspectRatio: '16/7.5' }}>
      {(() => {
        const image = (
          <AnimatePresence mode="wait">
            <motion.div
              key={slide.image + current}
              initial={{ opacity: 0, scale: 1.02 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0"
            >
              <SmartImage src={slide.image} alt={slide.alt} width={1920} height={900} sizes="100vw" priority={current === 0} quality={75} className="absolute inset-0 h-full w-full object-cover" />
            </motion.div>
          </AnimatePresence>
        );
        return isExternal ? (
          <a href={slide.link} className="absolute inset-0 z-0">{image}</a>
        ) : (
          <Link to={slide.link} className="absolute inset-0 z-0">{image}</Link>
        );
      })()}

      {slides.length > 1 && (
      <>
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-3">
        {slides.map((_, idx) => (
          <button
            key={idx}
            type="button"
            aria-label={`Go to slide ${idx + 1}`}
            onClick={() => setCurrent(idx)}
            className={cn(
              'h-1.5 transition-all duration-300',
              idx === current ? 'w-10 bg-luxury-gold' : 'w-4 bg-white/40 hover:bg-white/70'
            )}
          />
        ))}
      </div>

      <button
        type="button"
        aria-label="Previous slide"
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); setCurrent((c) => (c - 1 + slides.length) % slides.length); }}
        className="absolute left-4 top-1/2 -translate-y-1/2 z-20 hidden md:flex h-11 w-11 items-center justify-center border border-white/30 text-white/80 hover:bg-white/10 transition-colors"
      >
        <ChevronLeft size={20} />
      </button>
      <button
        type="button"
        aria-label="Next slide"
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); setCurrent((c) => (c + 1) % slides.length); }}
        className="absolute right-4 top-1/2 -translate-y-1/2 z-20 hidden md:flex h-11 w-11 items-center justify-center border border-white/30 text-white/80 hover:bg-white/10 transition-colors"
      >
        <ChevronRight size={20} />
      </button>
      </>
      )}
    </section>
  );
}
