import React from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost' | 'tertiary';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-[#2E7D32] text-white hover:bg-[#388E3C] active:bg-[#1B6D24] shadow-[0_1px_2px_rgba(31,41,55,0.12)]',
  secondary:
    'bg-[#0D631B] text-white hover:bg-[#1B6D24] active:bg-[#0D631B] shadow-[0_1px_2px_rgba(31,41,55,0.12)]',
  tertiary:
    'bg-[#844500] text-white hover:bg-[#A75A00] active:bg-[#844500] shadow-[0_1px_2px_rgba(31,41,55,0.12)]',
  outline:
    'border border-[rgba(31,41,55,0.20)] bg-white text-[#121C2A] hover:bg-[#EFF4FF] hover:border-[#2E7D32]',
  danger: 'bg-[#DC2626] text-white hover:bg-[#B91C1C]',
  ghost: 'text-[#0D631B] hover:bg-[#E8F5E9] active:bg-[#D8EFD9]',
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
  className = '',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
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
