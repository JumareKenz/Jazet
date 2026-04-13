'use client';

import { forwardRef } from 'react';
import { motion } from 'framer-motion';

type Variant = 'primary' | 'secondary' | 'ghost' | 'destructive';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  fullWidth?: boolean;
  children?: React.ReactNode;
  className?: string;
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  'aria-label'?: string;
  'aria-expanded'?: boolean;
  form?: string;
  name?: string;
  value?: string;
}

const variantStyles: Record<Variant, string> = {
  primary:
    'bg-gold-pure text-obsidian border border-gold-pure hover:bg-transparent hover:text-gold-pure',
  secondary:
    'bg-transparent text-gold-pure border border-gold-pure hover:bg-gold-pure hover:text-obsidian',
  ghost:
    'bg-transparent text-ivory border border-transparent hover:border-gold hover:text-gold-pure',
  destructive:
    'bg-transparent text-rose-dust border border-rose-dust/40 hover:bg-rose-dust/10',
};

const sizeStyles: Record<Size, string> = {
  sm: 'px-4 py-2 text-xs tracking-widest',
  md: 'px-8 py-3 text-xs tracking-widest',
  lg: 'px-12 py-4 text-sm tracking-widest',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'secondary',
      size = 'md',
      loading = false,
      fullWidth = false,
      children,
      className = '',
      disabled,
      type = 'button',
      onClick,
      'aria-label': ariaLabel,
      'aria-expanded': ariaExpanded,
      form,
      name,
      value,
    },
    ref,
  ) => {
    return (
      <motion.button
        ref={ref}
        type={type}
        disabled={disabled || loading}
        onClick={onClick}
        aria-label={ariaLabel}
        aria-expanded={ariaExpanded}
        form={form}
        name={name}
        value={value}
        whileHover={{ scale: disabled || loading ? 1 : 1.02 }}
        whileTap={{ scale: disabled || loading ? 1 : 0.98 }}
        transition={{ duration: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
        className={[
          'relative inline-flex items-center justify-center font-body uppercase',
          'transition-all duration-350 ease-luxury select-none overflow-hidden',
          'disabled:opacity-40 disabled:cursor-not-allowed',
          variantStyles[variant],
          sizeStyles[size],
          fullWidth ? 'w-full' : '',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <span
          className="absolute inset-0 opacity-0 hover:opacity-100 transition-opacity duration-350"
          style={{ boxShadow: 'inset 0 0 30px rgba(201, 168, 76, 0.1)' }}
        />
        {loading ? (
          <span className="flex items-center gap-2">
            <GoldSpinnerInline />
            <span>{children}</span>
          </span>
        ) : (
          children
        )}
      </motion.button>
    );
  },
);

Button.displayName = 'Button';

function GoldSpinnerInline() {
  return (
    <svg className="animate-spin" width="14" height="14" viewBox="0 0 14 14" fill="none">
      <circle cx="7" cy="7" r="6" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.3" />
      <path d="M7 1a6 6 0 0 1 6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
