import React from 'react';
import { IconInbox } from './icons';
import { statusLabel } from '@/lib/order-status';

/* ------------------------------------------------------------------ *
 * Kelas utilitas bersama
 * ------------------------------------------------------------------ */
export const inputClass =
  'w-full rounded-xl border border-[#E3E6D8] bg-white px-3.5 py-2.5 text-[13px] text-[#0C0F0A] outline-none transition placeholder:text-[#9CA3AF] focus:border-[#E0115E] focus:ring-2 focus:ring-[#E0115E]/15 disabled:bg-[#F6F7F0] disabled:text-[#6B7280]';

export const labelClass = 'mb-1.5 block text-[13px] font-semibold text-[#0C0F0A]';

export const btnPrimary =
  'inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#FF206E] px-4 py-2.5 text-[13px] font-semibold text-white transition hover:bg-[#DC2626] focus:outline-none focus:ring-2 focus:ring-[#FF206E]/30 disabled:cursor-not-allowed disabled:opacity-60';

export const btnSecondary =
  'inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E3E6D8] bg-white px-4 py-2.5 text-[13px] font-semibold text-[#0C0F0A] transition hover:border-[#0C0F0A]/25 hover:bg-[#F6F7F0] focus:outline-none focus:ring-2 focus:ring-[#0C0F0A]/10 disabled:cursor-not-allowed disabled:opacity-60';

export const btnDanger =
  'inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#FF206E]/25 bg-white px-3 py-2 text-[12px] font-semibold text-[#FF206E] transition hover:bg-[#FF206E] hover:text-white disabled:opacity-60';

export const btnGhost =
  'inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-[12px] font-semibold text-[#374151] transition hover:bg-[#F6F7F0] disabled:opacity-60';

/* ------------------------------------------------------------------ *
 * Card + section
 * ------------------------------------------------------------------ */
interface CardProps {
  title?: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
}

export function Card({ title, description, action, children, className = '', bodyClassName = '' }: CardProps) {
  return (
    <section className={`rounded-2xl border border-[#E3E6D8] bg-white shadow-sm ${className}`}>
      {(title || action) && (
        <header className="flex flex-wrap items-start justify-between gap-3 border-b border-[#ECEFE2] px-5 py-4">
          <div>
            {title && <h2 className="text-[15px] font-bold text-[#0C0F0A]">{title}</h2>}
            {description && <p className="mt-0.5 text-[12px] text-[#6B7280]">{description}</p>}
          </div>
          {action}
        </header>
      )}
      <div className={`px-5 py-5 ${bodyClassName}`}>{children}</div>
    </section>
  );
}

interface StatCardProps {
  label: string;
  value: string;
  hint?: string;
  accent?: 'neutral' | 'red' | 'blue' | 'green' | 'yellow';
}

const ACCENTS: Record<NonNullable<StatCardProps['accent']>, string> = {
  neutral: 'text-[#0C0F0A]',
  red: 'text-[#FF206E]',
  blue: 'text-[#E0115E]',
  green: 'text-[#16803C]',
  yellow: 'text-[#B45309]',
};

export function StatCard({ label, value, hint, accent = 'neutral' }: StatCardProps) {
  return (
    <div className="rounded-2xl border border-[#E3E6D8] bg-white px-5 py-4 shadow-sm">
      <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#6B7280]">{label}</p>
      <p className={`num-tabular mt-1.5 text-2xl font-extrabold ${ACCENTS[accent]}`}>{value}</p>
      {hint && <p className="mt-1 text-[11px] text-[#6B7280]">{hint}</p>}
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * Badge
 * ------------------------------------------------------------------ */
export type BadgeTone = 'neutral' | 'red' | 'blue' | 'green' | 'yellow' | 'gray';

const TONES: Record<BadgeTone, string> = {
  neutral: 'bg-[#0C0F0A] text-white',
  red: 'bg-[#FF206E]/10 text-[#FF206E]',
  blue: 'bg-[#E0115E]/10 text-[#E0115E]',
  green: 'bg-[#16803C]/10 text-[#16803C]',
  yellow: 'bg-[#FBFF12] text-[#0C0F0A]',
  gray: 'bg-[#F3F4F6] text-[#4B5563]',
};

export function Badge({ children, tone = 'gray' }: { children: React.ReactNode; tone?: BadgeTone }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] ${TONES[tone]}`}
    >
      {children}
    </span>
  );
}

const STATUS_TONES: Record<string, BadgeTone> = {
  PENDING_PAYMENT: 'gray',
  WAITING_VERIFICATION: 'yellow',
  VERIFIED: 'blue',
  PROCESSING: 'blue',
  SUCCESS: 'green',
  FAILED: 'red',
  EXPIRED: 'gray',
  // Status lama (kompatibilitas data).
  PENDING: 'yellow',
};

export function StatusBadge({ status }: { status: string }) {
  const normalized = status.toUpperCase();
  return <Badge tone={STATUS_TONES[normalized] ?? 'gray'}>{statusLabel(normalized)}</Badge>;
}

/* ------------------------------------------------------------------ *
 * Lain-lain
 * ------------------------------------------------------------------ */
export function EmptyState({
  title,
  description,
  icon = <IconInbox className="h-7 w-7" />,
}: {
  title: string;
  description?: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-[#E3E6D8] bg-[#F6F7F0] px-6 py-12 text-center">
      <span
        className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#6B7280] ring-1 ring-[#E3E6D8]"
        aria-hidden="true"
      >
        {icon}
      </span>
      <p className="text-[14px] font-bold text-[#0C0F0A]">{title}</p>
      {description && <p className="max-w-md text-[12px] text-[#6B7280]">{description}</p>}
    </div>
  );
}

export function Field({
  label,
  hint,
  htmlFor,
  children,
}: {
  label: string;
  hint?: string;
  htmlFor?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className={labelClass}>
        {label}
        {hint && <span className="ml-2 text-[11px] font-normal text-[#6B7280]">{hint}</span>}
      </label>
      {children}
    </div>
  );
}

export function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-[22px] font-extrabold tracking-[-0.01em] text-[#0C0F0A]">{title}</h1>
        {description && <p className="mt-1 text-[13px] text-[#6B7280]">{description}</p>}
      </div>
      {action}
    </div>
  );
}
