import React from 'react';
import { Sprout } from 'lucide-react';

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-stone-300 bg-stone-50/70 px-6 py-10 text-center">
      <div className="mb-3 rounded-full bg-emerald-100 p-3 text-emerald-800">
        <Sprout className="h-6 w-6" />
      </div>
      <h4 className="text-sm font-semibold text-stone-900">{title}</h4>
      <p className="mt-1 max-w-sm text-xs text-stone-500">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function LoadingSpinner({ label = 'Loading...' }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 py-10 text-sm text-stone-500">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-emerald-700 border-t-transparent" />
      <span>{label}</span>
    </div>
  );
}
