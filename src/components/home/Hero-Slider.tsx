'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import type { Swiper as SwiperType } from 'swiper';
import { Autoplay, Pagination, Navigation, EffectFade } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';
import { ArrowLeftIcon } from '../common/Icons';

import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';
import 'swiper/css/effect-fade';

const slides = [
  {
    id: 1,
    shortLabel: 'تشكيلة الرجال',
    image: '/uploads/Hoodie.jpeg',
    title: 'هوديز وسويت بانتس',
    primaryLink: '/category/men',
    primaryText: 'تسوق للرجال',
    secondaryLink: '/products',
    secondaryText: 'كل المنتجات',
  },
  {
    id: 2,
    shortLabel: 'تشكيلة النساء',
    image: '/uploads/Hoodie.jpeg',
    title: "ستايل مريح يناسب كل يوم",
    primaryLink: '/category/women',
    primaryText: 'تسوق للنساء',
    secondaryLink: '/products',
    secondaryText: 'كل المنتجات',
  },
  {
    id: 3,
    shortLabel: 'Unisex',
    image: '/uploads/classic-pants.jpeg',
    title: 'تصاميم أوفر سايز تناسب الجميع',
    primaryLink: '/category/unisex',
    primaryText: 'تسوق تشكيلة Unisex',
    secondaryLink: '/products',
    secondaryText: 'كل المنتجات',
  },
];

export default function HeroSlider() {
  const [swiperInstance, setSwiperInstance] = useState<SwiperType | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <section
      className="relative h-[90vh] w-full overflow-hidden "
      aria-label="عروض السلايدر الرئيسية"
    >
      <Swiper
        modules={[Autoplay, Pagination, Navigation, EffectFade]}
        effect="fade"
        fadeEffect={{ crossFade: true }}
        loop
        speed={850}
        autoplay={{
          delay: 5500,
          disableOnInteraction: false,
        }}
        pagination={{
          clickable: true,
          renderBullet: (index, className) =>
            `<button class="${className}" aria-label="عرض الشريحة ${index + 1}" type="button"></button>`,
        }}
        onSwiper={setSwiperInstance}
        onSlideChange={(swiper) => setActiveIndex(swiper.realIndex)}
        className="h-full w-full hero-slider-swiper"
      >
        {slides.map((slide, index) => {
          const isActive = activeIndex === index;
          return (
            <SwiperSlide key={slide.id}>
              <div className="relative h-full w-full overflow-hidden bg-[#141210] text-white flex items-center">
                <Image
                  src={slide.image}
                  alt={slide.title}
                  fill
                  priority={slide.id === 1}
                  sizes="100vw"
                  className={`object-cover object-center transition-transform duration-[7000ms] ease-out`}
                />

                <div className="absolute inset-0 bg-gradient-to-r from-[#141210]/75 via-[#141210]/50 to-[#141210]/10 z-[1]" />

                <div className="relative z-[2] w-full px-10 pt-12 pb-24 ">
                  <div
                    className={`max-w-xl ${isActive ? 'hero-content-active' : 'opacity-0'
                      }`}
                  >

                    <h1 className="hero-content-item hero-content-delay-2 mt-5 text-[2.5rem] font-extrabold text-white tracking-tight leading-[1.12] text-balance">
                      {slide.title}
                    </h1>

                    <div className="hero-content-item hero-content-delay-4 flex flex-wrap items-center gap-3 mt-7">
                      <Link
                        href={slide.primaryLink}
                        className="group min-h-12 px-6 sm:px-7 bg-[#E7D8C5] text-[#1C1917] text-xs sm:text-sm font-bold rounded-full hover:bg-white transition-all duration-300 flex items-center justify-center gap-2 shadow-[0_14px_35px_rgba(0,0,0,0.22)] active:scale-[0.97]"
                      >
                        <span>{slide.primaryText}</span>
                        <ArrowLeftIcon
                          size={16}
                          className="transition-transform duration-300 group-hover:-translate-x-1"
                        />
                      </Link>

                      <Link
                        href={slide.secondaryLink}
                        className="min-h-12 px-6 sm:px-7 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white text-xs sm:text-sm font-semibold rounded-full border border-white/30 transition-all duration-300 flex items-center justify-center active:scale-[0.97]"
                      >
                        {slide.secondaryText}
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </SwiperSlide>
          );
        })}
      </Swiper>

      {/* <div className="hidden md:flex items-center justify-between gap-4 absolute bottom-7 inset-x-0 max-w-7xl mx-auto px-8 lg:px-10 z-20 pointer-events-none">
        <div className="pointer-events-auto inline-flex items-center gap-1 rounded-full bg-[#141210]/60 backdrop-blur-xl border border-white/15 p-1.5 shadow-[0_12px_35px_rgba(0,0,0,0.18)]">
          {slides.map((slide, idx) => {
            const active = activeIndex === idx;
            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => swiperInstance?.slideToLoop(idx)}
                aria-label={`عرض ${slide.shortLabel}`}
                aria-current={active ? 'true' : undefined}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition-all duration-300 cursor-pointer ${active
                  ? 'bg-[#E7D8C5] text-[#1C1917] shadow-sm'
                  : 'text-stone-300 hover:text-white hover:bg-white/10'
                  }`}
              >
                <span className="opacity-60 ml-2 font-mono text-[9px]">
                  0{idx + 1}
                </span>
                {slide.shortLabel}
              </button>
            );
          })}
        </div>
      </div> */}
    </section>
  );
}
