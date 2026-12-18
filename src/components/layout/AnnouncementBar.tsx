'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Sparkles,
  Truck,
  X,
} from 'lucide-react';

interface AnnouncementItem {
  id: string;
  text: string;
  ctaLabel: string;
  href: string;
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
}

const ANNOUNCEMENTS: AnnouncementItem[] = [
  {
    id: 'free-shipping',
    text: 'شحن مجاني للطلبات فوق 300 درهم',
    ctaLabel: 'تسوق الآن',
    href: '/products',
    icon: Truck,
  },
  {
    id: 'new-collection',
    text: 'تشكيلة الموسم الجديد متوفرة الآن',
    ctaLabel: 'اكتشف التشكيلة',
    href: '/products',
    icon: Sparkles,
  },
  {
    id: 'secure-payment',
    text: 'الدفع عند الاستلام أو بالبطاقة بأمان تام',
    ctaLabel: 'تصفح المنتجات',
    href: '/products',
    icon: ShieldCheck,
  },
];

const ROTATION_INTERVAL_MS = 4500;

export function AnnouncementBar() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    if (isPaused || isDismissed || ANNOUNCEMENTS.length <= 1) return;

    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % ANNOUNCEMENTS.length);
    }, ROTATION_INTERVAL_MS);

    return () => clearInterval(timer);
  }, [isPaused, isDismissed]);

  if (isDismissed) return null;

  const current = ANNOUNCEMENTS[activeIndex];
  const Icon = current.icon;

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + ANNOUNCEMENTS.length) % ANNOUNCEMENTS.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % ANNOUNCEMENTS.length);
  };

  return (
    <div
      role="region"
      aria-label="إعلانات المتجر"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      className="relative bg-gradient-to-l from-[#1C1917] via-[#2B2826] to-[#1C1917] text-stone-100 border-b border-[#9E866C]/25"
    >
      <div className="max-w-7xl mx-auto px-9 sm:px-12 py-2 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={handlePrev}
          aria-label="الإعلان السابق"
          className="hidden sm:inline-flex items-center justify-center w-6 h-6 rounded-full text-stone-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
        >
          <ChevronRight className="w-3.5 h-3.5" aria-hidden={true} />
        </button>

        <div
          key={current.id}
          className="flex items-center justify-center gap-2 sm:gap-2.5 text-[11px] sm:text-xs font-medium tracking-wide animate-fade-in min-w-0"
        >
          <Icon
            className="w-3.5 h-3.5 text-[#C8B297] shrink-0"
            aria-hidden={true}
          />
          <span className="truncate text-stone-100">{current.text}</span>
          <span className="text-stone-500 hidden sm:inline" aria-hidden="true">
            •
          </span>
          <Link
            href={current.href}
            className="shrink-0 inline-flex items-center gap-1 rounded-full bg-white/10 hover:bg-[#9E866C] px-2.5 py-0.5 text-[11px] font-semibold text-[#E7D8C5] hover:text-white transition-colors"
          >
            <span>{current.ctaLabel}</span>
          </Link>
        </div>

        <button
          type="button"
          onClick={handleNext}
          aria-label="الإعلان التالي"
          className="hidden sm:inline-flex items-center justify-center w-6 h-6 rounded-full text-stone-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-3.5 h-3.5" aria-hidden={true} />
        </button>
      </div>

      <button
        type="button"
        onClick={() => setIsDismissed(true)}
        aria-label="إغلاق شريط الإعلانات"
        className="absolute left-2.5 sm:left-4 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-6 h-6 rounded-full text-stone-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
      >
        <X className="w-3.5 h-3.5" aria-hidden={true} />
      </button>
    </div>
  );
}
