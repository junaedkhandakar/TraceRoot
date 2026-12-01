import React from 'react';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';

type AlertVariant = 'info' | 'success' | 'warning' | 'error';

const styles: Record<AlertVariant, string> = {
  info: 'border-[rgba(31,67,43,0.16)] bg-[#E6EEFF] text-[#121C2A]',
  success: 'border-[rgba(46,125,50,0.24)] bg-[#E8F5E9] text-[#1B432B]',
  warning: 'border-[rgba(217,119,6,0.28)] bg-[#FEF3C7] text-[#6B3A00]',
  error: 'border-[rgba(220,38,38,0.25)] bg-[#FEE2E2] text-[#93000A]',
};

export function Alert({
  variant = 'info',
  title,
  children,
}: {
  variant?: AlertVariant;
  title?: string;
  children: React.ReactNode;
}) {
  const Icon = variant === 'success' ? CheckCircle2 : variant === 'info' ? Info : AlertCircle;
  return (
    <div className={`flex gap-3 rounded-2xl border p-4 text-sm ${styles[variant]}`}>
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <div className="space-y-0.5">
        {title && <p className="font-semibold">{title}</p>}
        <div>{children}</div>
      </div>
    </div>
  );
}
