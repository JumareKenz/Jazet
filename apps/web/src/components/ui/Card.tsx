'use client';

import { forwardRef } from 'react';
import { motion } from 'framer-motion';

interface CardProps {
  hover?: boolean;
  glow?: boolean;
  children?: React.ReactNode;
  className?: string;
  onClick?: React.MouseEventHandler<HTMLDivElement>;
  style?: React.CSSProperties;
  role?: string;
  'aria-label'?: string;
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ hover = false, glow = false, className = '', children, onClick, style, role, 'aria-label': ariaLabel }, ref) => {
    return (
      <motion.div
        ref={ref}
        role={role}
        aria-label={ariaLabel}
        onClick={onClick}
        style={style}
        whileHover={
          hover
            ? { y: -4, boxShadow: '0 16px 48px rgba(0,0,0,0.6), 0 0 30px rgba(201,168,76,0.12)' }
            : undefined
        }
        transition={{ duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
        className={[
          'glass-card rounded-sm relative overflow-hidden',
          glow ? 'animate-pulse-gold' : '',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {children}
      </motion.div>
    );
  },
);

Card.displayName = 'Card';
