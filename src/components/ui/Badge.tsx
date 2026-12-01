import React from 'react';

type BadgeVariant = 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'demo' | 'active';

const badgeStyles: Record<BadgeVariant, string> = {
  neutral: 'bg-surface-container-low text-on-surface-variant border-border-strong',
  success: 'bg-success-container text-on-success-container border-success/25',
  warning: 'bg-warning-container text-on-warning-container border-warning/30',
  danger: 'bg-danger-container text-on-danger-container border-danger/25',
  info: 'bg-info-container text-info border-info/20',
  demo: 'bg-secondary-container text-on-secondary-container border-secondary/25',
  active: 'bg-primary-fixed text-on-primary-fixed border-primary-fixed-dim',
};

export function Badge({
  children,
  variant = 'neutral',
  className = '',
}: {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] leading-4 font-semibold tracking-[0.02em] ${badgeStyles[variant]} ${className}`}
    >
      {children}
    </span>
  );
}

export function DemoBadge({ show = true }: { show?: boolean }) {
  if (!show) return null;
  return (
    <Badge variant="demo">
      <span className="h-1.5 w-1.5 rounded-full bg-tertiary-container" />
      Demo Data
    </Badge>
  );
}
