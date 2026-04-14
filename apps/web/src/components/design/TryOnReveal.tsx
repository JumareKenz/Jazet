'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import Image from 'next/image';

interface Props {
  imageUrl: string;
  onAnimationComplete?: () => void;
}

export function TryOnReveal({ imageUrl, onAnimationComplete }: Props) {
  const [flashDone, setFlashDone] = useState(false);

  return (
    <div className="relative w-full h-full">
      {/* The rendered image underneath */}
      <Image
        src={imageUrl}
        alt="Your virtual try-on"
        fill
        className="object-contain"
        priority
      />

      {/* Left curtain */}
      <motion.div
        className="absolute inset-y-0 left-0 w-1/2 bg-obsidian origin-left z-10"
        initial={{ scaleX: 1 }}
        animate={{ scaleX: 0 }}
        transition={{ duration: 0.9, delay: 0.2, ease: [0.76, 0, 0.24, 1] }}
      />

      {/* Right curtain */}
      <motion.div
        className="absolute inset-y-0 right-0 w-1/2 bg-obsidian origin-right z-10"
        initial={{ scaleX: 1 }}
        animate={{ scaleX: 0 }}
        transition={{ duration: 0.9, delay: 0.2, ease: [0.76, 0, 0.24, 1] }}
        onAnimationComplete={() => {
          setFlashDone(true);
          onAnimationComplete?.();
        }}
      />

      {/* White flash on reveal */}
      {!flashDone && (
        <motion.div
          className="absolute inset-0 bg-ivory z-20 pointer-events-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.6, 0] }}
          transition={{ duration: 0.6, delay: 1.0 }}
        />
      )}

      {/* Gold border that fades in after curtain */}
      {flashDone && (
        <motion.div
          className="absolute inset-0 border border-gold-pure/20 pointer-events-none z-5"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
        />
      )}
    </div>
  );
}
