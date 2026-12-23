"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Autoplay, Pagination, EffectFade } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import { ArrowLeftIcon } from "../common/Icons";

import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/effect-fade";

const slides = [
  {
    id: 1,
    image: "/uploads/Hoodie.jpeg",
    title: "هوديز وسويت بانتس",
    primaryLink: "/category/men",
    primaryText: "تسوق للرجال",
    secondaryLink: "/products",
    secondaryText: "كل المنتجات",
  },
  {
    id: 2,
    image: "/uploads/Hoodie.jpeg",
    title: "ستايل مريح يناسب كل يوم",
    primaryLink: "/category/women",
    primaryText: "تسوق للنساء",
    secondaryLink: "/products",
    secondaryText: "كل المنتجات",
  },
  {
    id: 3,
    image: "/uploads/classic-pants.jpeg",
    title: "تصاميم أوفر سايز تناسب الجميع",
    primaryLink: "/category/unisex",
    primaryText: "تسوق تشكيلة للجنسين",
    secondaryLink: "/products",
    secondaryText: "كل المنتجات",
  },
];

export default function HeroSlider() {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <section
      className="relative h-[90vh] w-full overflow-hidden "
      aria-label="عروض السلايدر الرئيسية"
    >
      <Swiper
        modules={[Autoplay, Pagination, EffectFade]}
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
        onSlideChange={(swiper) => setActiveIndex(swiper.realIndex)}
        className="h-full w-full hero-slider-swiper"
      >
        {slides.map((slide, index) => {
          const isActive = activeIndex === index;
          return (
            <SwiperSlide key={slide.id}>
              <div className="relative h-full w-full overflow-hidden bg-[#141210] text-white">
                <Image
                  src={slide.image}
                  alt={slide.title}
                  fill
                  priority={slide.id === 1}
                  sizes="100vw"
                  className={`object-cover object-center transition-transform duration-[7000ms] ease-out`}
                />

                <div className="absolute inset-0 bg-gradient-to-r from-[#141210]/75 via-[#141210]/50 to-[#141210]/10 z-[1]" />

                <div
                  className="absolute inset-x-0 bottom-0 z-[2] grid grid-cols-2 px-6 pb-10 sm:px-10 sm:pb-16 lg:pb-32"
                  dir="ltr"
                >
                  <div className="flex justify-center items-start">
                    <div
                      className={`max-w-xl ${
                        isActive ? "hero-content-active" : "opacity-0"
                      }`}
                    >
                      <h1 className="hero-content-item hero-content-delay-2 mt-5 text-[2.5rem] font-extrabold text-white tracking-tight leading-[1.12] text-balance">
                        {slide.title}
                      </h1>

                      <div className="hero-content-item hero-content-delay-4 flex flex-wrap items-center gap-3 mt-7 justify-end">
                        <Link
                          href={slide.secondaryLink}
                          className="min-h-12 px-6 sm:px-7 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white text-xs sm:text-sm font-semibold rounded-full border border-white/30 transition-all duration-300 flex items-center justify-center active:scale-[0.97]"
                        >
                          {slide.secondaryText}
                        </Link>

                        <Link
                          href={slide.primaryLink}
                          className="group min-h-12 px-6 sm:px-7 bg-[#E7D8C5] text-[#1C1917] text-xs sm:text-sm font-bold rounded-full hover:bg-white transition-all duration-300 flex items-center justify-center gap-2 shadow-[0_14px_35px_rgba(0,0,0,0.22)] active:scale-[0.97]"
                        >
                          <ArrowLeftIcon
                            size={16}
                            className="transition-transform duration-300 group-hover:-translate-x-1"
                          />
                          <span>{slide.primaryText}</span>
                        </Link>
                      </div>
                    </div>
                  </div>
                  <div aria-hidden="true" />
                </div>
              </div>
            </SwiperSlide>
          );
        })}
      </Swiper>
    </section>
  );
}
