import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

export function Card({ children, className = '' }: CardProps) {
  return (
    <div
      className={`rounded-2xl border border-[rgba(31,41,55,0.08)] bg-white shadow-[0_4px_16px_rgba(31,41,55,0.06)] ${className}`}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-4 sm:px-6">
      <div>
        <h3 className="text-base leading-6 font-semibold tracking-[-0.01em] text-[#121C2A]">{title}</h3>
        {subtitle && <p className="mt-0.5 text-xs leading-5 text-[#40493D]">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function CardBody({ children, className = '' }: CardProps) {
  return <div className={`px-4 pb-4 sm:px-6 sm:pb-6 ${className}`}>{children}</div>;
}
