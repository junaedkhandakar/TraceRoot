import React from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-[#0D2818] text-white hover:bg-[#1B3E29] focus:ring-[#10B981]/40 shadow-[0_1px_2px_rgba(13,40,24,0.12)]',
  secondary:
    'bg-[#10B981] text-white hover:bg-[#059669] focus:ring-[#10B981]/40 shadow-[0_1px_2px_rgba(16,185,129,0.2)]',
  outline:
    'border border-[#E7E5E0] bg-white text-[#0D2818] hover:bg-[#FAF8F5] hover:border-[#64748B]/50 focus:ring-[#0D2818]/20',
  danger: 'bg-[#BA1A1A] text-white hover:bg-[#93000A] focus:ring-red-400',
  ghost: 'text-[#424843] hover:bg-[#FAF8F5] hover:text-[#0D2818] focus:ring-stone-300',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2 text-sm',
  lg: 'px-5 py-2.5 text-sm',
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  className = '',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-all focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50 ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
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
