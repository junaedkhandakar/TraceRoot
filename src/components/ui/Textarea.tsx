import React from 'react';

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export function Textarea({ label, error, id, className = '', ...props }: TextareaProps) {
  const textareaId = id ?? label?.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={textareaId} className="block text-xs font-semibold tracking-wide text-[#0B1C30]">
          {label}
          {props.required && <span className="ml-0.5 text-[#BA1A1A]">*</span>}
        </label>
      )}
      <textarea
        id={textareaId}
        rows={3}
        className={`block w-full rounded-lg border bg-white px-3 py-2 text-sm text-[#0B1C30] placeholder:text-[#64748B]/60 focus:outline-none focus:ring-2 ${
          error
            ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
            : 'border-[#E7E5E0] focus:border-[#0D2818] focus:ring-[#10B981]/20'
        } ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-[#BA1A1A]">{error}</p>}
    </div>
  );
}
