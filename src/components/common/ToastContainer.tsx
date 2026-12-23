'use client';

import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, CircleAlert, Info, TriangleAlert, X } from 'lucide-react';
import { useToast } from '@/context/ToastContext';
import type { ToastType } from '@/context/ToastContext';

const toastStyles: Record<ToastType, {
  icon: React.ComponentType<{ size?: number; strokeWidth?: number }>;
  iconClass: string;
  accentClass: string;
}> = {
  success: {
    icon: CheckCircle2,
    iconClass: 'bg-emerald-50 text-emerald-700 ring-emerald-600/10',
    accentClass: 'bg-emerald-500',
  },
  error: {
    icon: CircleAlert,
    iconClass: 'bg-red-50 text-red-700 ring-red-600/10',
    accentClass: 'bg-red-500',
  },
  warning: {
    icon: TriangleAlert,
    iconClass: 'bg-amber-50 text-amber-700 ring-amber-600/10',
    accentClass: 'bg-amber-500',
  },
  info: {
    icon: Info,
    iconClass: 'bg-sky-50 text-sky-700 ring-sky-600/10',
    accentClass: 'bg-sky-500',
  },
};

export function ToastContainer() {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed top-4 sm:top-6 left-1/2 -translate-x-1/2 z-[120] flex w-[calc(100%-2rem)] max-w-[420px] flex-col gap-2.5 pointer-events-none"
      aria-live="polite"
      aria-atomic="false"
    >
      <AnimatePresence mode="popLayout" initial={false}>
        {toasts.map((toast) => {
          const style = toastStyles[toast.type];
          const Icon = style.icon;

          return (
            <motion.div
              layout
              key={toast.id}
              initial={{ opacity: 0, y: -72, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -72, scale: 0.96 }}
              transition={{
                layout: { type: 'spring', stiffness: 420, damping: 34 },
                opacity: { duration: 0.2 },
                y: { type: 'spring', stiffness: 420, damping: 32 },
                scale: { type: 'spring', stiffness: 420, damping: 32 },
              }}
              className="pointer-events-auto relative flex min-h-[68px] items-center gap-3 overflow-hidden rounded-2xl border border-stone-200/90 bg-white/95 px-3.5 py-3.5 text-stone-900 shadow-[0_16px_40px_rgba(28,25,23,0.16),0_2px_8px_rgba(28,25,23,0.08)] backdrop-blur-xl"
            >
              <span className={`absolute inset-y-0 left-0 w-1 ${style.accentClass}`} />

              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ring-1 ${style.iconClass}`}>
                <Icon size={20} strokeWidth={2} />
              </span>

              <p className="min-w-0 flex-1 text-[13px] leading-5 font-semibold sm:text-sm">
                {toast.message}
              </p>

              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E866C]"
                aria-label="إغلاق الإشعار"
              >
                <X size={16} strokeWidth={2} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
