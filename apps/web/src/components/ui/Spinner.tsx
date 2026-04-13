interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeMap = { sm: 20, md: 36, lg: 56 };

export function Spinner({ size = 'md', className = '' }: SpinnerProps) {
  const px = sizeMap[size];
  return (
    <span
      role="status"
      aria-label="Loading"
      className={`inline-flex items-center justify-center ${className}`}
      style={{ width: px, height: px }}
    >
      <svg width={px} height={px} viewBox="0 0 36 36" fill="none">
        {/* Track */}
        <circle
          cx="18"
          cy="18"
          r="15"
          stroke="rgba(201,168,76,0.15)"
          strokeWidth="2"
        />
        {/* Sweep */}
        <circle
          cx="18"
          cy="18"
          r="15"
          stroke="url(#goldGrad)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="60 36"
          transform="rotate(-90 18 18)"
          className="animate-[rotateSlow_1s_linear_infinite]"
          style={{ transformOrigin: '18px 18px' }}
        />
        <defs>
          <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#C9A84C" stopOpacity="0" />
            <stop offset="100%" stopColor="#E8C96A" />
          </linearGradient>
        </defs>
      </svg>
    </span>
  );
}
