'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const STEPS = [
  { text: 'Crafting your vision…', duration: 4000 },
  { text: 'Selecting your fabric…', duration: 3500 },
  { text: 'Applying your embroidery…', duration: 4000 },
  { text: 'Fitting the silhouette…', duration: 3000 },
  { text: 'Almost ready…', duration: 9999 }, // holds until done
];

interface Props {
  garmentType?: string;
  primaryColor?: string;
}

// Garment SVG path for animated "sewing" stroke effect
const GARMENT_OUTLINE =
  'M50 20 Q40 18 30 25 L15 35 Q8 50 5 80 L5 130 L95 130 L95 80 Q92 50 85 35 L70 25 Q60 18 50 20Z M30 25 Q20 35 15 55 L5 60 M70 25 Q80 35 85 55 L95 60';

export function TryOnLoader({ garmentType = 'Kaftan', primaryColor }: Props) {
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    if (stepIndex >= STEPS.length - 1) return;
    const timer = setTimeout(() => setStepIndex((i) => i + 1), STEPS[stepIndex].duration);
    return () => clearTimeout(timer);
  }, [stepIndex]);

  const goldHex = primaryColor ?? '#C9A84C';

  return (
    <div className="fixed inset-0 bg-obsidian flex flex-col items-center justify-center z-50">
      {/* Animated SVG garment outline being "sewn" */}
      <div className="relative mb-12">
        <svg
          viewBox="0 0 100 150"
          className="w-48 h-64"
          style={{ filter: 'drop-shadow(0 0 20px rgba(201,168,76,0.3))' }}
        >
          {/* Fabric fill — appears after a delay */}
          <motion.path
            d={GARMENT_OUTLINE}
            fill={goldHex}
            fillOpacity={0}
            animate={{ fillOpacity: stepIndex >= 2 ? 0.12 : 0 }}
            transition={{ duration: 1.5, ease: 'easeOut' }}
          />

          {/* Animated stroke — the "gold thread sewing" effect */}
          <motion.path
            d={GARMENT_OUTLINE}
            fill="none"
            stroke="#C9A84C"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 3.5, ease: 'easeInOut', delay: 0.3 }}
          />

          {/* Embroidery dots that appear in step 2 */}
          {stepIndex >= 1 && (
            <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1 }}>
              {[
                [50, 55], [46, 50], [54, 50], [50, 62],
                [43, 45], [57, 45],
              ].map(([cx, cy], i) => (
                <motion.circle
                  key={i}
                  cx={cx}
                  cy={cy}
                  r="1.2"
                  fill="#C9A84C"
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 0.7 }}
                  transition={{ delay: i * 0.15, duration: 0.4 }}
                />
              ))}
            </motion.g>
          )}

          {/* Shimmer sweep overlay */}
          <defs>
            <linearGradient id="shimmerGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="transparent" />
              <stop offset="50%" stopColor="#C9A84C" stopOpacity="0.4" />
              <stop offset="100%" stopColor="transparent" />
            </linearGradient>
            <clipPath id="garmentClip">
              <path d={GARMENT_OUTLINE} />
            </clipPath>
          </defs>

          <motion.rect
            x="-100"
            y="0"
            width="300"
            height="150"
            fill="url(#shimmerGrad)"
            clipPath="url(#garmentClip)"
            animate={{ x: [-100, 200] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut', repeatDelay: 1 }}
          />
        </svg>

        {/* Orbiting dot */}
        <motion.div
          className="absolute top-1/2 left-1/2 w-2 h-2 rounded-full bg-gold-pure"
          style={{ marginLeft: -4, marginTop: -4 }}
          animate={{
            x: [0, 60, 0, -60, 0],
            y: [-60, 0, 60, 0, -60],
          }}
          transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
        />
      </div>

      {/* Step text */}
      <AnimatePresence mode="wait">
        <motion.div
          key={stepIndex}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.5 }}
          className="text-center"
        >
          <p className="font-cinzel text-2xl text-ivory mb-2">
            {STEPS[stepIndex].text}
          </p>
          <p className="text-ivory/30 font-cormorant text-lg">
            Bringing your {garmentType} to life
          </p>
        </motion.div>
      </AnimatePresence>

      {/* Progress dots */}
      <div className="flex gap-2 mt-10">
        {STEPS.slice(0, -1).map((_, i) => (
          <motion.div
            key={i}
            className="h-0.5 rounded-full"
            animate={{
              width: i <= stepIndex ? 24 : 8,
              backgroundColor: i <= stepIndex ? '#C9A84C' : 'rgba(255,255,255,0.15)',
            }}
            transition={{ duration: 0.4 }}
          />
        ))}
      </div>
    </div>
  );
}
