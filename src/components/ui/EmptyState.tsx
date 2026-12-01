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
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border-strong bg-surface-container-low px-6 py-10 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-on-primary-container text-primary">
        <Sprout className="h-6 w-6" aria-hidden="true" />
      </div>
      <h4 className="text-sm font-semibold text-on-surface">{title}</h4>
      <p className="mt-1 max-w-sm text-xs leading-5 text-on-surface-variant">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function LoadingSpinner({ label = 'Loading...' }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 py-10 text-sm text-on-surface-variant">
      <span
        className="h-5 w-5 animate-spin rounded-full border-2 border-primary-container border-t-transparent"
        aria-hidden="true"
      />
      <span role="status">{label}</span>
    </div>
  );
}
