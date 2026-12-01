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
        <label htmlFor={textareaId} className="block text-sm leading-5 font-semibold text-[#121C2A]">
          {label}
          {props.required && <span className="ml-0.5 text-[#DC2626]">*</span>}
        </label>
      )}
      <textarea
        id={textareaId}
        rows={3}
        className={`block w-full rounded-xl border bg-white px-3 py-2.5 text-sm text-[#121C2A] placeholder:text-[#40493D]/60 focus:outline-none focus:ring-2 ${
          error
            ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
            : 'border-[rgba(31,41,55,0.20)] focus:border-[#2E7D32] focus:ring-[#2E7D32]/15'
        } ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-[#DC2626]">{error}</p>}
    </div>
  );
}
