'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { ArrowLeftIcon } from '../common/Icons';

export function GenderSection() {
  const sections = [
    {
      id: 'men',
      tag: "MEN'S COLLECTION",
      title: 'تشكيلة الرجال',
      href: '/category/men',
      image: '/mens-fashion.jpg'
    },
    {
      id: 'women',
      tag: "WOMEN'S COLLECTION",
      title: 'تشكيلة النساء',
      href: '/category/women',
      image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=1200&auto=format&fit=crop'
    },
    {
      id: 'unisex',
      tag: "UNISEX ATELIER",
      title: 'تشكيلة للجنسين',
      href: '/category/unisex',
      image: '/unisex-fashion.jpg'
    },
    {
      id: 'perfumes',
      tag: "PERFUMES & OUD",
      title: ' تشكيلة عطور',
      href: '/category/perfumes',
      image: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?q=80&w=1200&auto=format&fit=crop'
    }
  ];

  return (
    <section className="pt-8 sm:pt-16 lg:pt-16 bg-[#FAF7F2]">
      <div className="mx-auto">

        {/* Classic Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="flex flex-col md:flex-row justify-center text-center px-6 mb-4 sm:mb-8 border-b border-stone-300/70 pb-6 gap-4"
        >
          <div className="space-y-1.5">
            <span className="text-xs font-bold text-[#9E866C] tracking-wide uppercase block mb-1">
              الفئات الأساسية
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-stone-900 tracking-tight">
              تسوق حسب الفئة
            </h2>
          </div>
        </motion.div>

        {/* Full-Height Editorial 4-Column Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {sections.map((item, index) => (
            <Link
              key={item.id}
              href={item.href}
              className="group relative h-[480px] sm:h-[560px] lg:h-[620px] overflow-hidden shadow-lg transition-all duration-500 block  border-r border-stone-800/60 last:border-r-0"
            >
              {/* Main Image with smooth zoom */}
              <Image
                src={item.image}
                alt={item.title}
                fill
                className="object-cover object-center transition-transform duration-1000 ease-out"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              />

              {/* Luxury Overlays */}
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950/55 via-stone-950/40 to-black/10 transition-opacity duration-500" />


              {/* Bottom Content Area */}
              <motion.div
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.25 + index * 0.15, ease: 'easeOut' }}
                className="absolute bottom-0 right-0 left-0 p-6 sm:p-8 lg:p-10 text-white space-y-3.5 z-10"
              >
                <h3 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight transition-transform duration-300 ">
                  {item.title}
                </h3>

                {/* Classic Button */}
                <div className="pt-2">
                  <motion.div
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.96 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 17 }}
                    className="inline-flex items-center gap-2.5 px-6 py-3 rounded-2xl bg-white text-stone-900 text-xs sm:text-sm font-bold shadow-md group-hover:bg-[#9E866C] group-hover:text-white transition-colors duration-300 group-hover:shadow-xl"
                  >
                    <span>تسوق الآن</span>
                    <ArrowLeftIcon size={16} className="transition-transform duration-300 group-hover:-translate-x-1" />
                  </motion.div>
                </div>
              </motion.div>
            </Link>
          ))}
        </div>

      </div>
    </section>
  );
}
