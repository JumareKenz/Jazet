'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { useMeasurementStore } from '@/store/measurement';

const methods = [
  {
    href: '/measure/scan',
    title: 'AI Body Scan',
    subtitle: 'Most accurate',
    description:
      'Stand before your camera. Our AI maps your body in real time using pose-detection to extract precise measurements.',
    icon: (
      <svg viewBox="0 0 48 48" fill="none" className="w-10 h-10">
        <rect x="4" y="4" width="12" height="4" rx="1" fill="currentColor" opacity=".4" />
        <rect x="4" y="4" width="4" height="12" rx="1" fill="currentColor" opacity=".4" />
        <rect x="32" y="4" width="12" height="4" rx="1" fill="currentColor" opacity=".4" />
        <rect x="40" y="4" width="4" height="12" rx="1" fill="currentColor" opacity=".4" />
        <rect x="4" y="32" width="4" height="12" rx="1" fill="currentColor" opacity=".4" />
        <rect x="4" y="40" width="12" height="4" rx="1" fill="currentColor" opacity=".4" />
        <rect x="40" y="32" width="4" height="12" rx="1" fill="currentColor" opacity=".4" />
        <rect x="32" y="40" width="12" height="4" rx="1" fill="currentColor" opacity=".4" />
        <circle cx="24" cy="20" r="5" stroke="currentColor" strokeWidth="2" />
        <path d="M14 36c0-5.523 4.477-10 10-10s10 4.477 10 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
    badge: 'Recommended',
    badgeColor: 'bg-gold-pure/20 text-gold-pure border border-gold-pure/30',
  },
  {
    href: '/measure/photo',
    title: 'Photo Upload',
    subtitle: 'Good accuracy',
    description:
      'Upload front and side-view photos. Our AI analyses proportions from the images to generate your measurements.',
    icon: (
      <svg viewBox="0 0 48 48" fill="none" className="w-10 h-10">
        <rect x="6" y="10" width="36" height="28" rx="3" stroke="currentColor" strokeWidth="2" />
        <circle cx="24" cy="24" r="7" stroke="currentColor" strokeWidth="2" />
        <circle cx="24" cy="24" r="3" fill="currentColor" opacity=".5" />
        <path d="M18 10l2-4h8l2 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    badge: null,
    badgeColor: '',
  },
  {
    href: '/measure/manual',
    title: 'Manual Entry',
    subtitle: 'Full control',
    description:
      'Know your measurements? Enter them directly with our illustrated guide. Supports both centimetres and inches.',
    icon: (
      <svg viewBox="0 0 48 48" fill="none" className="w-10 h-10">
        <path d="M8 40V8h6v32H8z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        <path d="M14 12h26" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M14 20h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M14 28h22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M14 36h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M14 8h4v8h-4" stroke="currentColor" strokeWidth="1.5" />
        <path d="M14 16h2M14 20h4v8h-4M14 24h2M14 28h4v8h-4M14 32h2" stroke="currentColor" strokeWidth="1" opacity=".5" />
      </svg>
    ),
    badge: null,
    badgeColor: '',
  },
];

export default function MeasurePage() {
  const { passport } = useMeasurementStore();

  return (
    <div className="min-h-screen bg-obsidian pt-24 pb-20 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-14"
        >
          <p className="text-gold-pure font-cinzel text-xs tracking-[0.3em] uppercase mb-4">
            Measurement Passport
          </p>
          <h1 className="font-cinzel text-4xl md:text-5xl text-ivory mb-4">
            Your Perfect Fit
          </h1>
          <p className="text-ivory/60 font-cormorant text-xl max-w-lg mx-auto leading-relaxed">
            Every Jazet garment is tailored to your exact body. Choose how you'd like to capture
            your measurements.
          </p>

          {passport && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
              className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gold-pure/10 border border-gold-pure/20"
            >
              <div className="w-2 h-2 rounded-full bg-gold-pure animate-pulse" />
              <span className="text-gold-pure text-sm font-medium">
                Passport on file — last updated{' '}
                {new Date(passport.updatedAt).toLocaleDateString('en-NG', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}
              </span>
            </motion.div>
          )}
        </motion.div>

        {/* Method cards */}
        <div className="grid gap-4">
          {methods.map((m, i) => (
            <motion.div
              key={m.href}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 + 0.2 }}
            >
              <Link href={m.href} className="block group">
                <div className="relative glass-card rounded-2xl p-6 border border-white/5 hover:border-gold-pure/30 transition-all duration-300 hover:shadow-[0_0_40px_rgba(201,168,76,0.08)]">
                  <div className="flex items-start gap-5">
                    {/* Icon */}
                    <div className="flex-shrink-0 w-16 h-16 rounded-xl bg-white/5 flex items-center justify-center text-gold-pure/70 group-hover:text-gold-pure group-hover:bg-gold-pure/10 transition-all duration-300">
                      {m.icon}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-1">
                        <h2 className="font-cinzel text-ivory text-lg group-hover:text-gold-pure transition-colors">
                          {m.title}
                        </h2>
                        {m.badge && (
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${m.badgeColor}`}>
                            {m.badge}
                          </span>
                        )}
                      </div>
                      <p className="text-gold-muted text-xs font-medium uppercase tracking-widest mb-2">
                        {m.subtitle}
                      </p>
                      <p className="text-ivory/50 text-sm leading-relaxed">{m.description}</p>
                    </div>

                    {/* Arrow */}
                    <div className="flex-shrink-0 w-8 h-8 rounded-full border border-white/10 flex items-center justify-center text-ivory/30 group-hover:border-gold-pure/40 group-hover:text-gold-pure transition-all">
                      <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
                        <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        {/* Privacy note */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-10 text-center text-ivory/30 text-sm"
        >
          Your measurements are encrypted and stored securely. They are never shared without your
          consent.
        </motion.p>
      </div>
    </div>
  );
}
