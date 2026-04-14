'use client';

import { motion } from 'framer-motion';
import type { DesignConfig } from '@/store/design';

interface Props {
  config: DesignConfig;
  garmentType?: string;
  className?: string;
  animated?: boolean;
}

// Colour palette display helper
function toDisplayColor(color?: string): string {
  if (!color) return '#2A2A3E';
  const named: Record<string, string> = {
    black: '#1a1a1a',
    white: '#f5f0e8',
    navy: '#1a2a4a',
    royal_blue: '#2255aa',
    burgundy: '#6B1F2A',
    forest_green: '#1a4a2a',
    gold: '#C9A84C',
    ivory: '#F5F0E8',
    cream: '#EDE5D0',
    brown: '#6B4423',
    grey: '#555566',
    purple: '#4B2D6B',
    red: '#8B1A1A',
    orange: '#C4622A',
    terracotta: '#8B4A2F',
  };
  const key = color.toLowerCase().replace(/[\s-]/g, '_');
  return named[key] ?? '#2A2A3E';
}

function EmbroiderySvg({ placement, color }: { placement?: string[]; color?: string }) {
  const c = toDisplayColor(color) === '#2A2A3E' ? '#C9A84C' : toDisplayColor(color);
  if (!placement?.length) return null;
  return (
    <>
      {/* Neck embroidery */}
      {placement.includes('neck') && (
        <g stroke={c} strokeWidth="0.8" fill="none" opacity="0.8">
          <path d="M45 38 Q50 35 55 38" />
          <path d="M44 40 Q50 37 56 40" />
          <path d="M43 42 Q50 39 57 42" />
        </g>
      )}
      {/* Chest embroidery */}
      {placement.includes('chest') && (
        <g stroke={c} strokeWidth="0.8" fill="none" opacity="0.8">
          <circle cx="50" cy="55" r="3" />
          <path d="M44 52 Q50 48 56 52" />
          <path d="M44 58 Q50 62 56 58" />
        </g>
      )}
      {/* Hem embroidery */}
      {(placement.includes('hem') || placement.includes('bottom')) && (
        <g stroke={c} strokeWidth="0.8" fill="none" opacity="0.8">
          <path d="M25 115 Q50 110 75 115" />
          <path d="M26 118 Q50 113 74 118" />
        </g>
      )}
      {/* Cuffs */}
      {placement.includes('cuffs') && (
        <g stroke={c} strokeWidth="0.8" fill="none" opacity="0.8">
          <path d="M18 88 Q20 86 22 88" />
          <path d="M78 88 Q80 86 82 88" />
        </g>
      )}
    </>
  );
}

const GARMENT_PATHS: Record<string, (primary: string, secondary: string) => React.ReactNode> = {
  Agbada: (primary, secondary) => (
    <>
      {/* Grand outer robe */}
      <path d="M15 35 Q10 50 5 120 L95 120 Q90 50 85 35 Q67 30 50 30 Q33 30 15 35Z"
        fill={primary} />
      {/* Wide sleeves */}
      <path d="M15 35 Q5 45 0 70 Q5 72 12 68 Q18 50 22 42Z" fill={primary} />
      <path d="M85 35 Q95 45 100 70 Q95 72 88 68 Q82 50 78 42Z" fill={primary} />
      {/* Under tunic */}
      <path d="M30 35 Q28 50 28 120 L72 120 Q72 50 70 35 Q60 32 50 32 Q40 32 30 35Z"
        fill={secondary} />
      {/* Neckline */}
      <path d="M42 35 Q50 28 58 35 Q54 42 50 44 Q46 42 42 35Z" fill={secondary} />
    </>
  ),
  Kaftan: (primary, secondary) => (
    <>
      {/* Body */}
      <path d="M28 35 Q22 50 22 120 L78 120 Q78 50 72 35 Q61 30 50 30 Q39 30 28 35Z"
        fill={primary} />
      {/* Sleeves (3/4) */}
      <path d="M28 35 Q20 40 15 75 L22 77 Q24 50 30 42Z" fill={primary} />
      <path d="M72 35 Q80 40 85 75 L78 77 Q76 50 70 42Z" fill={primary} />
      {/* V-neck */}
      <path d="M44 35 L50 50 L56 35" stroke={secondary} strokeWidth="1.5" fill="none" />
      {/* Hem accent */}
      <rect x="22" y="116" width="56" height="4" rx="1" fill={secondary} />
    </>
  ),
  Senator: (primary, secondary) => (
    <>
      {/* Top */}
      <path d="M30 35 Q26 48 26 75 L74 75 Q74 48 70 35 Q60 30 50 30 Q40 30 30 35Z"
        fill={primary} />
      {/* Short sleeves */}
      <path d="M30 35 Q22 38 20 55 L28 58 Q28 45 32 40Z" fill={primary} />
      <path d="M70 35 Q78 38 80 55 L72 58 Q72 45 68 40Z" fill={primary} />
      {/* Trousers */}
      <path d="M26 75 L30 120 L48 120 L50 90 L52 120 L70 120 L74 75Z" fill={secondary} />
      {/* Mandarin collar */}
      <rect x="44" y="30" width="12" height="6" rx="2" fill={secondary} />
    </>
  ),
  Dashiki: (primary, secondary) => (
    <>
      {/* Body */}
      <path d="M28 38 Q24 52 24 105 L76 105 Q76 52 72 38 Q61 33 50 33 Q39 33 28 38Z"
        fill={primary} />
      {/* Wide sleeves */}
      <path d="M28 38 Q18 42 14 72 L24 74 Q24 52 30 44Z" fill={primary} />
      <path d="M72 38 Q82 42 86 72 L76 74 Q76 52 70 44Z" fill={primary} />
      {/* V-neck with decorative panel */}
      <path d="M44 38 L50 55 L56 38" fill={secondary} />
      <ellipse cx="50" cy="52" rx="5" ry="8" fill={secondary} />
    </>
  ),
  Babariga: (primary, _secondary) => (
    <>
      {/* Massive flowing robe */}
      <path d="M10 32 Q5 55 3 125 L97 125 Q95 55 90 32 Q70 26 50 26 Q30 26 10 32Z"
        fill={primary} />
      {/* Very wide sleeves */}
      <path d="M10 32 Q0 48 -5 80 Q2 84 10 78 Q12 55 20 40Z" fill={primary} />
      <path d="M90 32 Q100 48 105 80 Q98 84 90 78 Q88 55 80 40Z" fill={primary} />
      {/* Round neck */}
      <circle cx="50" cy="38" r="9" fill="none" stroke={primary} strokeWidth="4" />
    </>
  ),
  Jallabiya: (primary, secondary) => (
    <>
      {/* Full length robe */}
      <path d="M27 34 Q22 55 22 128 L78 128 Q78 55 73 34 Q62 29 50 29 Q38 29 27 34Z"
        fill={primary} />
      {/* Sleeves */}
      <path d="M27 34 Q19 40 16 72 L24 74 Q24 52 30 42Z" fill={primary} />
      <path d="M73 34 Q81 40 84 72 L76 74 Q76 52 70 42Z" fill={primary} />
      {/* Hood/round neck */}
      <path d="M42 34 Q50 26 58 34 Q54 40 50 42 Q46 40 42 34Z" fill={secondary} />
      {/* Hem accent */}
      <rect x="22" y="124" width="56" height="4" rx="1" fill={secondary} />
    </>
  ),
};

export function GarmentSilhouette({ config, garmentType, className = '', animated = true }: Props) {
  const type = config.garmentType ?? garmentType ?? 'Kaftan';
  const primaryColor = toDisplayColor(config.primaryColor);
  const secondaryColor = toDisplayColor(config.secondaryColor ?? config.liningColor);
  const pathRenderer = GARMENT_PATHS[type] ?? GARMENT_PATHS.Kaftan;

  const completionPct = Object.keys(config).filter(
    (k) => config[k as keyof DesignConfig] !== undefined && config[k as keyof DesignConfig] !== null,
  ).length / 10; // 10 = total tracked fields

  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      <motion.svg
        viewBox="0 0 100 140"
        className="w-full h-full drop-shadow-[0_0_30px_rgba(201,168,76,0.15)]"
        initial={animated ? { opacity: 0, scale: 0.9 } : false}
        animate={animated ? { opacity: 1, scale: 1 } : false}
        transition={{ duration: 0.5 }}
      >
        {/* Glow filter */}
        <defs>
          <filter id="glow">
            <feGaussianBlur stdDeviation="2" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id="goldSheen" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#C9A84C" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#E8C96A" stopOpacity="0.1" />
          </linearGradient>
        </defs>

        {/* Garment body */}
        <motion.g
          key={type + primaryColor}
          initial={animated ? { opacity: 0 } : false}
          animate={animated ? { opacity: 1 } : false}
          transition={{ duration: 0.4 }}
        >
          {pathRenderer(primaryColor, secondaryColor)}
        </motion.g>

        {/* Embroidery overlay */}
        <EmbroiderySvg
          placement={config.embroideryPlacement}
          color={config.embroideryColor}
        />

        {/* Gold sheen overlay (shows when config is more complete) */}
        {completionPct > 0.3 && (
          <motion.rect
            x="0" y="0" width="100" height="140"
            fill="url(#goldSheen)"
            initial={{ opacity: 0 }}
            animate={{ opacity: completionPct * 0.5 }}
          />
        )}

        {/* Subtle outline */}
        <rect x="0" y="0" width="100" height="140" fill="none"
          stroke="#C9A84C" strokeWidth="0.3" strokeOpacity="0.2" />
      </motion.svg>

      {/* Incomplete hint */}
      {!config.designComplete && Object.keys(config).length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center">
          <p className="text-ivory/20 text-xs text-center font-cormorant italic">
            Your design will appear here
          </p>
        </div>
      )}
    </div>
  );
}
