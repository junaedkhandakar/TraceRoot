import React from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost' | 'tertiary' | 'accent';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  /** Stretch to the container width. Use for full-width mobile CTAs. */
  block?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-primary-container text-white hover:bg-primary-container-hover active:bg-primary shadow-inset',
  secondary: 'bg-primary text-white hover:bg-primary-hover active:bg-primary-active shadow-inset',
  tertiary:
    'bg-tertiary text-white hover:bg-tertiary-container active:bg-tertiary shadow-inset',
  outline:
    'border border-border-strong bg-surface-container-lowest text-on-surface hover:bg-surface-container-low hover:border-primary-container',
  danger: 'bg-danger text-white hover:opacity-90 active:opacity-80',
  ghost: 'text-primary hover:bg-success-container active:bg-success-container',
  accent:
    'bg-tertiary-fixed text-on-tertiary-fixed hover:bg-tertiary-fixed-dim active:bg-tertiary-fixed',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'min-h-[36px] px-3 py-1.5 text-xs',
  md: 'min-h-[44px] px-4 py-2 text-sm',
  lg: 'min-h-[52px] px-6 py-3 text-base',
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  block = false,
  className = '',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${variantClasses[variant]} ${sizeClasses[size]} ${block ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {loading && (
        <span
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
          aria-hidden="true"
        />
      )}
      {children}
    </button>
  );
}
