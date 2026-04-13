type BadgeVariant = 'gold' | 'success' | 'warning' | 'error' | 'neutral';

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

const variantStyles: Record<BadgeVariant, string> = {
  gold: 'bg-gold-pure/10 text-gold-pure border border-gold-pure/30',
  success: 'bg-emerald/10 text-emerald border border-emerald/30',
  warning: 'bg-sand/10 text-sand border border-sand/30',
  error: 'bg-rose-dust/10 text-rose-dust border border-rose-dust/30',
  neutral: 'bg-surface-raised text-secondary border border-gold',
};

export function Badge({ children, variant = 'neutral', className = '' }: BadgeProps) {
  return (
    <span
      className={[
        'inline-flex items-center px-2.5 py-0.5 text-2xs font-body',
        'tracking-widest uppercase rounded-sm',
        variantStyles[variant],
        className,
      ].join(' ')}
    >
      {children}
    </span>
  );
}
