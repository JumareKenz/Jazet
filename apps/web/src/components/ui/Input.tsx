'use client';

import { forwardRef, useState, useId } from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, className = '', id: propId, ...props }, ref) => {
    const generatedId = useId();
    const id = propId ?? generatedId;
    const [focused, setFocused] = useState(false);
    const hasValue = Boolean(props.value ?? props.defaultValue);
    const isFloated = focused || hasValue;

    return (
      <div className={`relative w-full ${className}`}>
        {/* Floating label */}
        <label
          htmlFor={id}
          className={[
            'absolute left-0 font-body pointer-events-none transition-all',
            'duration-200 ease-luxury select-none',
            isFloated
              ? 'top-0 text-2xs tracking-widest uppercase text-gold-pure'
              : 'top-3 text-sm text-muted',
          ].join(' ')}
        >
          {label}
        </label>

        <input
          ref={ref}
          id={id}
          onFocus={(e) => { setFocused(true); props.onFocus?.(e); }}
          onBlur={(e) => { setFocused(false); props.onBlur?.(e); }}
          className={[
            'input-underline w-full pt-5 pb-2',
            error ? '!border-rose-dust' : '',
          ].join(' ')}
          {...props}
        />

        {/* Bottom line focus indicator */}
        <span
          className={[
            'absolute bottom-0 left-0 h-px bg-gold-pure transition-all duration-350 ease-luxury',
            focused ? 'w-full' : 'w-0',
          ].join(' ')}
        />

        {error && (
          <p className="mt-1.5 text-2xs text-rose-dust font-body tracking-wide">{error}</p>
        )}
        {hint && !error && (
          <p className="mt-1.5 text-2xs text-muted font-body">{hint}</p>
        )}
      </div>
    );
  },
);

Input.displayName = 'Input';
