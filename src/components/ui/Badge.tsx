import React from 'react';

type BadgeVariant = 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'demo';

const badgeStyles: Record<BadgeVariant, string> = {
  neutral: 'bg-[#64748B]/10 text-[#475569] border-[#64748B]/20',
  success: 'bg-[#10B981]/10 text-[#047857] border-[#10B981]/25',
  warning: 'bg-[#D97706]/10 text-[#B45309] border-[#D97706]/25',
  danger: 'bg-red-50 text-[#BA1A1A] border-red-200',
  info: 'bg-sky-50 text-sky-800 border-sky-200',
  demo: 'bg-[#D97706]/10 text-[#B45309] border-[#D97706]/25',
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
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${badgeStyles[variant]} ${className}`}
    >
      {children}
    </span>
  );
}

export function DemoBadge({ show = true }: { show?: boolean }) {
  if (!show) return null;
  return (
    <Badge variant="demo">
      <span className="h-1.5 w-1.5 rounded-full bg-[#D97706]" />
      Demo Data
    </Badge>
  );
}
