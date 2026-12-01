import React from 'react';

type BadgeVariant = 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'demo';

const badgeStyles: Record<BadgeVariant, string> = {
  neutral: 'bg-[#EFF4FF] text-[#40493D] border-[rgba(31,41,55,0.12)]',
  success: 'bg-[#E8F5E9] text-[#2E7D32] border-[rgba(46,125,50,0.25)]',
  warning: 'bg-[#FEF3C7] text-[#D97706] border-[rgba(217,119,6,0.28)]',
  danger: 'bg-[#FEE2E2] text-[#DC2626] border-[rgba(220,38,38,0.25)]',
  info: 'bg-[#E6EEFF] text-[#1B432B] border-[rgba(31,67,43,0.18)]',
  demo: 'bg-[#FED7CA] text-[#795C51] border-[rgba(117,88,77,0.22)]',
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
      <span className="h-1.5 w-1.5 rounded-full bg-[#A75A00]" />
      Demo Data
    </Badge>
  );
}
