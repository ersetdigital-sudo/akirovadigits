'use client';

import React from 'react';
import { ProductCategory } from '../types';

import { Icon, IconName } from './icons';

interface CategoriesGridProps {
  onSelectCategory: (category: ProductCategory, providerId?: string) => void;
}

type Variant = 'feature-dark' | 'feature-lemon' | 'regular';

interface CategoryItem {
  id: ProductCategory;
  providerId?: string;
  title: string;
  description: string;
  icon: IconName;
  variant: Variant;
  /** Warna kotak ikon pada kartu biasa. */
  tile?: string;
  /** Teks ajakan pada kartu besar. */
  cta?: string;
}

const ITEMS: CategoryItem[] = [
  {
    id: 'pulsa',
    title: 'Pulsa',
    description: 'Semua operator, nominal dari Rp5.000 sampai Rp200.000.',
    icon: 'call',
    variant: 'feature-dark',
    cta: 'Isi pulsa sekarang',
  },
  {
    id: 'data',
    title: 'Paket Data',
    description: 'Kuota internet bulanan',
    icon: 'language',
    variant: 'regular',
    tile: 'bg-rose-50 text-brand-blue group-hover:bg-brand-red group-hover:text-white',
  },
  {
    id: 'pln',
    title: 'Token PLN',
    description: 'Token & tagihan listrik',
    icon: 'electric_bolt',
    variant: 'regular',
    tile: 'bg-brand-yellow/40 text-brand-navy group-hover:bg-brand-yellow',
  },
  {
    id: 'tagihan',
    providerId: 'pdam',
    title: 'PDAM',
    description: 'Tagihan air bersih daerah',
    icon: 'water_drop',
    variant: 'regular',
    tile: 'bg-stone-100 text-brand-navy group-hover:bg-brand-navy group-hover:text-brand-yellow',
  },
  {
    id: 'tagihan',
    providerId: 'bpjs',
    title: 'BPJS',
    description: 'Kesehatan & Ketenagakerjaan',
    icon: 'health_and_safety',
    variant: 'regular',
    tile: 'bg-rose-50 text-brand-blue group-hover:bg-brand-red group-hover:text-white',
  },
  {
    id: 'tagihan',
    providerId: 'indihome',
    title: 'Internet',
    description: 'IndiHome, Biznet, FirstMedia',
    icon: 'router',
    variant: 'regular',
    tile: 'bg-brand-yellow/40 text-brand-navy group-hover:bg-brand-yellow',
  },
  {
    id: 'tagihan',
    providerId: 'multifinance',
    title: 'Multifinance',
    description: 'Angsuran & cicilan kredit',
    icon: 'payments',
    variant: 'regular',
    tile: 'bg-stone-100 text-brand-navy group-hover:bg-brand-navy group-hover:text-brand-yellow',
  },
  {
    id: 'ewallet',
    title: 'Uang Elektronik',
    description: 'Top up GoPay, DANA, OVO, ShopeePay, dan LinkAja.',
    icon: 'account_balance_wallet',
    variant: 'feature-lemon',
    cta: 'Top up saldo',
  },
];

/** Posisi di grid: kartu besar memakai col-span/row-span, sisanya satu sel. */
const SPAN: Record<Variant, string> = {
  'feature-dark': 'col-span-2 lg:row-span-2 min-h-[210px] lg:min-h-[320px]',
  'feature-lemon': 'col-span-2 min-h-[150px]',
  regular: 'min-h-[150px]',
};

export const CategoriesGrid: React.FC<CategoriesGridProps> = ({ onSelectCategory }) => {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="mb-8 sm:mb-10 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-brand-blue">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-red" />
            Layanan
          </span>
          <h2 className="mt-2 text-2xl sm:text-4xl font-extrabold text-brand-navy tracking-tight">
            Mulai dari kebutuhanmu
          </h2>
          <p className="text-sm sm:text-base text-stone-500 mt-1.5">
            Pilih layanan, isi nomor tujuan, bayar dengan QRIS.
          </p>
        </div>
        <p className="text-xs font-semibold text-stone-400 num-tabular">{ITEMS.length} layanan tersedia</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {ITEMS.map((item, index) => {
          const base = `group relative overflow-hidden rounded-3xl text-left cursor-pointer transition-all duration-300 ${SPAN[item.variant]}`;

          if (item.variant === 'feature-dark') {
            return (
              <button
                key={index}
                onClick={() => onSelectCategory(item.id, item.providerId)}
                className={`${base} bg-brand-navy text-white p-6 sm:p-8 flex flex-col justify-between hover:-translate-y-1 hover:shadow-2xl`}
              >
                <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-brand-red/30 blur-3xl transition-opacity duration-300 group-hover:opacity-100 opacity-70" />
                <div className="pointer-events-none absolute -bottom-24 -left-10 h-56 w-56 rounded-full bg-brand-yellow/10 blur-3xl" />
                <Icon
                  name={item.icon}
                  className="pointer-events-none absolute -right-6 -bottom-6 h-44 w-44 text-white/[0.05] sm:h-56 sm:w-56"
                />
                <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-yellow text-brand-navy">
                  <Icon name={item.icon} className="h-6 w-6" />
                </div>
                <div className="relative mt-8">
                  <h3 className="text-2xl sm:text-4xl font-extrabold tracking-tight">{item.title}</h3>
                  <p className="mt-2 max-w-xs text-sm text-white/65 leading-relaxed">{item.description}</p>
                  <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-bold text-brand-yellow ring-1 ring-white/15 transition-all group-hover:bg-brand-yellow group-hover:text-brand-navy">
                    {item.cta}
                    <Icon name="arrow_forward" className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </button>
            );
          }

          if (item.variant === 'feature-lemon') {
            return (
              <button
                key={index}
                onClick={() => onSelectCategory(item.id, item.providerId)}
                className={`${base} bg-brand-yellow text-brand-navy p-6 sm:p-7 flex items-center justify-between gap-4 hover:-translate-y-1 hover:shadow-xl`}
              >
                <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-white/40 blur-2xl" />
                <div className="relative min-w-0">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-navy text-brand-yellow">
                    <Icon name={item.icon} className="h-6 w-6" />
                  </div>
                  <h3 className="mt-5 text-xl sm:text-2xl font-extrabold tracking-tight">{item.title}</h3>
                  <p className="mt-1 text-sm text-brand-navy/70 leading-relaxed">{item.description}</p>
                </div>
                <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-navy text-brand-yellow transition-transform group-hover:translate-x-1">
                  <Icon name="arrow_forward" className="h-5 w-5" />
                </span>
              </button>
            );
          }

          return (
            <button
              key={index}
              onClick={() => onSelectCategory(item.id, item.providerId)}
              className={`${base} bg-white border border-stone-200/90 p-5 flex flex-col justify-between hover:-translate-y-1 hover:border-brand-navy/20 hover:shadow-xl`}
            >
              <div className="flex items-start justify-between">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl transition-colors duration-300 ${item.tile}`}
                >
                  <Icon name={item.icon} className="h-6 w-6" />
                </div>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-stone-100 text-stone-400 opacity-0 -translate-x-1 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0 group-hover:bg-brand-navy group-hover:text-brand-yellow max-lg:opacity-100 max-lg:translate-x-0">
                  <Icon name="arrow_forward" className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-6">
                <h3 className="text-base sm:text-lg font-extrabold text-brand-navy tracking-tight">{item.title}</h3>
                <p className="mt-0.5 text-xs sm:text-[13px] text-stone-500 leading-snug line-clamp-2">
                  {item.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
