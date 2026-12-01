import React from 'react';
import { Volume2, Loader2 } from 'lucide-react';

/**
 * Mobile primitives shared by the farmer app screens (crops, farm, sell, financing).
 * Mirrors the "Verdant Ledger" reference: rounded-xl surface cards, 3-up stat
 * tiles and inline voice-read buttons.
 */

export function MobileCard({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-xl bg-[#FFFFFF] shadow-[0_4px_16px_rgba(31,41,55,0.06)] ${className}`}
    >
      {children}
    </section>
  );
}

export function MobileCardHeader({
  icon,
  title,
  subtitle,
  action,
}: {
  icon?: React.ReactNode;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3 p-4 pb-3">
      <div className="flex min-w-0 items-center gap-3">
        {icon && (
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#A3F69C] text-[#002204]">
            {icon}
          </div>
        )}
        <div className="min-w-0">
          <h2 className="truncate text-lg leading-6 font-semibold text-[#121C2A]">{title}</h2>
          {subtitle && (
            <p className="truncate text-sm leading-5 text-[#40493D]">{subtitle}</p>
          )}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

/**
 * Round voice-read button. Pressing it flips to a "speaking" state for the
 * duration of the simulated read-out.
 */
export function VoiceButton({
  label,
  onRead,
  tone = 'light',
  size = 'md',
  reading,
}: {
  label: string;
  onRead?: () => void;
  tone?: 'light' | 'filled';
  size?: 'sm' | 'md' | 'lg';
  reading?: boolean;
}) {
  const sizeClass =
    size === 'lg'
      ? 'h-14 w-14'
      : size === 'sm'
        ? 'h-10 w-10'
        : 'h-12 w-12';
  const iconClass =
    size === 'lg' ? 'h-7 w-7' : size === 'sm' ? 'h-4 w-4' : 'h-6 w-6';

  const toneClass =
    tone === 'filled'
      ? 'bg-[#2E7D32] text-white'
      : 'bg-[#EFF4FF] text-[#0D631B]';

  return (
    <button
      type="button"
      onClick={onRead}
      aria-label={label}
      aria-pressed={reading}
      className={`flex ${sizeClass} shrink-0 items-center justify-center rounded-full transition-transform active:scale-95 ${toneClass}`}
    >
      {reading ? (
        <Loader2 className={`${iconClass} animate-spin`} />
      ) : (
        <Volume2 className={iconClass} />
      )}
    </button>
  );
}

export function StatTile({
  icon,
  iconClass,
  label,
  value,
}: {
  icon: React.ReactNode;
  iconClass: string;
  label: string;
  value: string;
}) {
  return (
    <div className="flex flex-col items-center gap-1 rounded-xl bg-[#EFF4FF] p-3 text-center">
      <div
        className={`flex h-10 w-10 items-center justify-center rounded-full ${iconClass}`}
      >
        {icon}
      </div>
      <span className="text-[11px] leading-4 font-medium text-[#40493D]">{label}</span>
      <span className="font-tabular text-sm leading-5 font-semibold text-[#121C2A]">
        {value}
      </span>
    </div>
  );
}

/** Numbered step marker used by the sell and financing flows. */
export function StepMarker({
  index,
  children,
  action,
}: {
  index: number;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-2">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#0D631B] text-sm font-semibold text-white">
          {index}
        </span>
        <h2 className="truncate text-lg leading-6 font-semibold text-[#121C2A]">{children}</h2>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

/** Pill badge used for statuses, crop names and offer labels. */
export function Pill({
  children,
  tone = 'primary',
  className = '',
}: {
  children: React.ReactNode;
  tone?: 'primary' | 'secondary' | 'tertiary' | 'neutral';
  className?: string;
}) {
  const toneClass = {
    primary: 'bg-[#A3F69C] text-[#002204]',
    secondary: 'bg-[#FED7CA] text-[#2B160F]',
    tertiary: 'bg-[#FFDCC3] text-[#2F1500]',
    neutral: 'bg-[#EFF4FF] text-[#40493D]',
  }[tone];

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${toneClass} ${className}`}
    >
      {children}
    </span>
  );
}
