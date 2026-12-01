import React from 'react';
import { Volume2, Loader2 } from 'lucide-react';

/**
 * Mobile primitives shared by the farmer app screens (crops, farm, sell, financing).
 *
 * Shape language follows the Verdant Ledger spec: `rounded-2xl` for content
 * cards, `rounded-xl` for compact controls, `rounded-full` reserved for
 * status chips and circular icon buttons.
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
      className={`overflow-hidden rounded-2xl border border-border bg-surface-container-lowest shadow-raised ${className}`}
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
          <div
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary-fixed text-on-primary-fixed"
            aria-hidden="true"
          >
            {icon}
          </div>
        )}
        <div className="min-w-0">
          <h2 className="truncate text-lg leading-6 font-semibold text-on-surface">{title}</h2>
          {subtitle && (
            <p className="truncate text-sm leading-5 text-on-surface-variant">{subtitle}</p>
          )}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

/**
 * Round voice-read button. Pressing it flips to a "speaking" state for the
 * duration of the read-out.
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
      ? 'bg-primary-container text-white'
      : 'bg-surface-container-low text-primary';

  return (
    <button
      type="button"
      onClick={onRead}
      aria-label={label}
      aria-pressed={reading}
      className={`flex ${sizeClass} shrink-0 items-center justify-center rounded-full transition-transform active:scale-95 ${toneClass}`}
    >
      {reading ? (
        <Loader2 className={`${iconClass} animate-spin`} aria-hidden="true" />
      ) : (
        <Volume2 className={iconClass} aria-hidden="true" />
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
    <div className="flex flex-col items-center gap-1 rounded-xl bg-surface-container-low p-3 text-center">
      <div
        className={`flex h-10 w-10 items-center justify-center rounded-full ${iconClass}`}
        aria-hidden="true"
      >
        {icon}
      </div>
      <span className="text-[11px] leading-4 font-medium text-on-surface-variant">{label}</span>
      <span className="font-tabular text-sm leading-5 font-semibold text-on-surface">{value}</span>
    </div>
  );
}

/** Numbered step marker used by the sell and financing flows. */
export function StepMarker({
  index,
  children,
  action,
  state = 'active',
}: {
  index: number;
  children: React.ReactNode;
  action?: React.ReactNode;
  state?: 'active' | 'done' | 'upcoming';
}) {
  const markerClass =
    state === 'done'
      ? 'bg-primary-fixed text-on-primary-fixed'
      : state === 'upcoming'
        ? 'bg-surface-container text-on-surface-muted'
        : 'bg-primary text-white';

  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-2">
        <span
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${markerClass}`}
          aria-hidden="true"
        >
          {index}
        </span>
        <h2
          className={`truncate text-lg leading-6 font-semibold ${
            state === 'upcoming' ? 'text-on-surface-muted' : 'text-on-surface'
          }`}
        >
          {children}
        </h2>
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
  tone?: 'primary' | 'secondary' | 'tertiary' | 'neutral' | 'success' | 'warning' | 'danger';
  className?: string;
}) {
  const toneClass = {
    primary: 'bg-primary-fixed text-on-primary-fixed',
    secondary: 'bg-secondary-fixed text-on-secondary-fixed',
    tertiary: 'bg-tertiary-fixed text-on-tertiary-fixed',
    neutral: 'bg-surface-container text-on-surface-variant',
    success: 'bg-success-container text-on-success-container',
    warning: 'bg-warning-container text-on-warning-container',
    danger: 'bg-danger-container text-on-danger-container',
  }[tone];

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${toneClass} ${className}`}
    >
      {children}
    </span>
  );
}
