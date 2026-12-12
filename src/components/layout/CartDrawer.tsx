'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Truck, CheckCircle2 } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import {
  CloseIcon,
  TrashIcon,
  PlusIcon,
  MinusIcon,
  ShoppingBagIcon,
  ArrowLeftIcon,
} from '../common/Icons';

export function CartDrawer() {
  const {
    isCartDrawerOpen,
    setIsCartDrawerOpen,
    cart,
    updateQuantity,
    removeFromCart,
    summary,
    totalItemsCount,
  } = useCart();

  // Lock background scroll and close on Escape when drawer is open
  React.useEffect(() => {
    if (!isCartDrawerOpen) {
      document.body.style.overflow = '';
      return;
    }

    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsCartDrawerOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isCartDrawerOpen, setIsCartDrawerOpen]);

  if (!isCartDrawerOpen) return null;

  const shippingProgress = Math.min(
    100,
    Math.round((summary.subtotal / summary.freeShippingThreshold) * 100)
  );

  return (
    <div
      className="fixed inset-0 z-[100] overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="سلة المشتريات"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-stone-950/55 backdrop-blur-xs transition-opacity duration-300 z-[100]"
        onClick={() => setIsCartDrawerOpen(false)}
      />

      <div className="fixed inset-y-0 left-0 max-w-full flex z-[101]">
        <div className="w-screen max-w-md bg-[#FAF9F6] shadow-2xl flex flex-col border-r border-stone-200/80 animate-fade-in">
          {/* Header */}
          <div className="px-5 py-4 bg-white border-b border-stone-200/80 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-full bg-[#9E866C]/15 text-[#9E866C] flex items-center justify-center">
                <ShoppingBagIcon size={17} />
              </span>
              <h2 className="text-base sm:text-lg font-bold text-stone-900">
                سلة المشتريات
              </h2>
              <span className="bg-stone-100 text-stone-700 text-[11px] px-2.5 py-0.5 rounded-full font-bold border border-stone-200/70">
                {totalItemsCount} {totalItemsCount === 1 ? 'قطعة' : 'قطع'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setIsCartDrawerOpen(false)}
              className="text-stone-400 hover:text-stone-800 p-2 rounded-full hover:bg-stone-100 transition-colors cursor-pointer"
              aria-label="إغلاق السلة"
            >
              <CloseIcon size={20} />
            </button>
          </div>

          {/* Free shipping progress */}
          <div className="bg-white/80 px-5 py-3.5 border-b border-stone-200/70 text-xs">
            {summary.amountNeededForFreeShipping > 0 ? (
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <p className="text-stone-600 font-medium flex items-center gap-1.5">
                    <Truck className="w-4 h-4 text-[#9E866C] shrink-0" aria-hidden="true" />
                    <span>
                      أضف بـ <strong className="text-stone-900">{summary.amountNeededForFreeShipping} درهم</strong> للحصول على{' '}
                      <strong className="text-[#9E866C]">شحن مجاني</strong>
                    </span>
                  </p>
                  <span className="text-[11px] font-bold text-[#9E866C] shrink-0">
                    {shippingProgress}%
                  </span>
                </div>
                <div className="w-full bg-stone-200/80 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-gradient-to-l from-[#9E866C] to-[#C8B297] h-full rounded-full transition-all duration-500 ease-out"
                    style={{ width: `${shippingProgress}%` }}
                  />
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2 rounded-xl bg-emerald-50/90 border border-emerald-200/70 px-3 py-2 text-emerald-800 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                <span>تهانينا! طلبك مؤهل للشحن المجاني</span>
              </div>
            )}
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4">
                <div className="w-20 h-20 rounded-full bg-white border border-stone-200/80 shadow-xs flex items-center justify-center text-[#9E866C] mb-5">
                  <ShoppingBagIcon size={30} />
                </div>
                <h3 className="text-base font-bold text-stone-900 mb-1.5">
                  سلة المشتريات فارغة حالياً
                </h3>
                <p className="text-xs text-stone-500 max-w-xs mb-6 leading-relaxed">
                  استكشف تشكيلتنا المختارة وأضف القطع التي تناسب ذوقك إلى السلة.
                </p>
                <Link
                  href="/products"
                  onClick={() => setIsCartDrawerOpen(false)}
                  className="px-7 py-2.5 bg-[#1C1917] text-white text-xs font-bold rounded-full hover:bg-[#9E866C] transition-colors shadow-xs"
                >
                  بدء التسوق
                </Link>
              </div>
            ) : (
              cart.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl p-3 border border-stone-200/75 shadow-2xs flex gap-3.5 items-start transition-colors hover:border-stone-300/80"
                >
                  <Link
                    href={`/products/${item.product.id}`}
                    onClick={() => setIsCartDrawerOpen(false)}
                    className="w-20 h-24 relative rounded-xl overflow-hidden bg-stone-100 shrink-0 border border-stone-200/60 group"
                  >
                    <Image
                      src={item.product.images[0] || '/logo.png'}
                      alt={item.product.name}
                      fill
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                      sizes="80px"
                    />
                  </Link>

                  <div className="flex-1 min-w-0 flex flex-col justify-between min-h-24">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/products/${item.product.id}`}
                          onClick={() => setIsCartDrawerOpen(false)}
                          className="text-sm font-bold text-stone-900 hover:text-[#9E866C] transition-colors line-clamp-1"
                        >
                          {item.product.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id)}
                          className="text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors p-1.5 -mt-1 -ml-1 cursor-pointer"
                          title="حذف المنتج"
                          aria-label={`حذف ${item.product.name}`}
                        >
                          <TrashIcon size={14} />
                        </button>
                      </div>

                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] text-stone-600">
                        <span className="bg-stone-100 px-2 py-0.5 rounded-md font-medium">
                          المقاس: <strong className="text-stone-800">{item.selectedSize}</strong>
                        </span>
                        <span className="bg-stone-100 px-2 py-0.5 rounded-md font-medium inline-flex items-center gap-1.5">
                          <span
                            className="w-2.5 h-2.5 rounded-full inline-block border border-stone-300 shrink-0"
                            style={{ backgroundColor: item.selectedColor.hex }}
                          />
                          <span>{item.selectedColor.name}</span>
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2.5 mt-1">
                      <div>
                        <span className="text-sm font-extrabold text-stone-900">
                          {item.product.price * item.quantity}{' '}
                          <span className="text-[11px] font-medium text-stone-500">درهم</span>
                        </span>
                        {item.quantity > 1 && (
                          <span className="block text-[10px] text-stone-400">
                            {item.product.price} درهم للقطعة
                          </span>
                        )}
                      </div>

                      {/* Quantity Controls */}
                      <div className="flex items-center border border-stone-200 rounded-full overflow-hidden bg-stone-50/80">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, -1)}
                          className="w-7 h-7 flex items-center justify-center text-stone-600 hover:bg-stone-200/70 hover:text-stone-900 transition-colors cursor-pointer"
                          aria-label="تقليل الكمية"
                        >
                          <MinusIcon size={12} />
                        </button>
                        <span className="px-2.5 text-xs font-bold text-stone-900 min-w-[24px] text-center">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, 1)}
                          className="w-7 h-7 flex items-center justify-center text-stone-600 hover:bg-stone-200/70 hover:text-stone-900 transition-colors cursor-pointer"
                          aria-label="زيادة الكمية"
                        >
                          <PlusIcon size={12} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer with Summary */}
          {cart.length > 0 && (
            <div className="p-4 sm:p-5 border-t border-stone-200/80 bg-white shadow-[0_-4px_20px_rgba(0,0,0,0.03)] space-y-3.5">
              <div className="space-y-2 text-xs text-stone-600">
                <div className="flex justify-between">
                  <span>المجموع الفرعي</span>
                  <span className="font-semibold text-stone-800">{summary.subtotal} درهم</span>
                </div>
                {summary.discount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>خصم الكوبون ({summary.appliedCoupon?.code})</span>
                    <span className="font-semibold">-{summary.discount} درهم</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>الشحن</span>
                  <span
                    className={`font-semibold ${
                      summary.shipping === 0 ? 'text-emerald-700' : 'text-stone-800'
                    }`}
                  >
                    {summary.shipping === 0 ? 'مجاني' : `${summary.shipping} درهم`}
                  </span>
                </div>
                <div className="flex justify-between items-baseline text-sm font-bold text-stone-900 pt-2.5 border-t border-stone-100">
                  <span>الإجمالي التقريبي</span>
                  <span className="text-base font-extrabold text-stone-950">
                    {summary.total}{' '}
                    <span className="text-xs font-semibold text-stone-500">درهم</span>
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <Link
                  href="/cart"
                  onClick={() => setIsCartDrawerOpen(false)}
                  className="py-3 px-4 rounded-xl border border-stone-300 text-stone-800 text-xs font-bold text-center hover:bg-stone-100 transition-colors flex items-center justify-center"
                >
                  عرض السلة
                </Link>
                <Link
                  href="/checkout"
                  onClick={() => setIsCartDrawerOpen(false)}
                  className="py-3 px-4 rounded-xl bg-[#1C1917] text-white text-xs font-bold text-center hover:bg-[#9E866C] transition-colors flex items-center justify-center gap-1.5 shadow-xs"
                >
                  <span>إتمام الشراء</span>
                  <ArrowLeftIcon size={14} />
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
