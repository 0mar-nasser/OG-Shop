import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { getNewProducts } from '@/lib/products';
import { BestSellerCard } from './BestSellerCard';

export async function NewArrivals() {
  const newProducts = await getNewProducts(8);

  return (
    <section className="py-8 sm:py-20 bg-[#FBF9F5]" dir="rtl">
      <div className="px-8">
        {/* Header */}
        <div className="flex items-end justify-between mb-6 sm:mb-6">
          <div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-stone-900 tracking-tight">
              وصل حديثاً
            </h2>
          </div>

          <Link
            href="/products"
            className="group flex items-center gap-1.5 text-xs sm:text-sm font-bold text-stone-900 hover:text-[#9E866C] transition-colors pb-1"
          >
            <span>عرض الكل</span>
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
          </Link>
        </div>

        {/* Products */}
        {newProducts.length === 0 ? (
          <div className="text-center py-12 text-sm text-stone-500">
            لا توجد منتجات مضافة حديثاً حالياً
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {newProducts.map((product) => (
              <BestSellerCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
