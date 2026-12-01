import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export function Input({ label, error, hint, id, className = '', ...props }: InputProps) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={inputId} className="block text-xs font-semibold tracking-wide text-[#0B1C30]">
          {label}
          {props.required && <span className="ml-0.5 text-[#BA1A1A]">*</span>}
        </label>
      )}
      <input
        id={inputId}
        className={`block w-full rounded-lg border bg-white px-3 py-2 text-sm text-[#0B1C30] placeholder:text-[#64748B]/60 focus:outline-none focus:ring-2 ${
          error
            ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
            : 'border-[#E7E5E0] focus:border-[#0D2818] focus:ring-[#10B981]/20'
        } disabled:bg-[#FAF8F5] ${className}`}
        {...props}
      />
      {hint && !error && <p className="text-xs text-[#64748B]">{hint}</p>}
      {error && <p className="text-xs text-[#BA1A1A]">{error}</p>}
    </div>
  );
}
