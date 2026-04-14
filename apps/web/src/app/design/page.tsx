'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useDesignStore } from '@/store/design';

const paths = [
  {
    href: '/design/chat',
    icon: (
      <svg viewBox="0 0 48 48" fill="none" className="w-12 h-12">
        <path d="M8 8h32a2 2 0 0 1 2 2v20a2 2 0 0 1-2 2H16L8 40V10a2 2 0 0 1 2-2z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        <circle cx="17" cy="19" r="2" fill="currentColor" />
        <circle cx="24" cy="19" r="2" fill="currentColor" />
        <circle cx="31" cy="19" r="2" fill="currentColor" />
      </svg>
    ),
    title: 'Chat with AI Stylist',
    desc: 'Have a natural conversation with our AI — it asks the right questions and designs your garment step by step. Personalized. Conversational. Brilliant.',
    cta: 'Start Chatting',
    accent: 'bg-gradient-to-br from-gold-pure/10 to-transparent',
    badge: 'Most Popular',
  },
  {
    href: '/design/inspiration',
    icon: (
      <svg viewBox="0 0 48 48" fill="none" className="w-12 h-12">
        <rect x="4" y="4" width="18" height="22" rx="2" stroke="currentColor" strokeWidth="2" />
        <rect x="26" y="4" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="2" />
        <rect x="26" y="22" width="18" height="22" rx="2" stroke="currentColor" strokeWidth="2" />
        <rect x="4" y="30" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="2" />
      </svg>
    ),
    title: 'Browse & Get Inspired',
    desc: 'Explore curated traditional looks. Like the ones that speak to you — our AI reads your taste and creates a custom design just for you.',
    cta: 'Browse Looks',
    accent: 'bg-gradient-to-br from-terracotta/10 to-transparent',
    badge: null,
  },
  {
    href: '/design/quiz',
    icon: (
      <svg viewBox="0 0 48 48" fill="none" className="w-12 h-12">
        <circle cx="24" cy="24" r="18" stroke="currentColor" strokeWidth="2" />
        <path d="M20 18a4 4 0 0 1 8 0c0 3-4 4-4 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <circle cx="24" cy="34" r="1.5" fill="currentColor" />
      </svg>
    ),
    title: 'Take the Style Quiz',
    desc: '5 quick questions. Occasion, vibe, colours, embroidery, and garment type. Our AI turns your answers into a complete design in seconds.',
    cta: 'Start Quiz',
    accent: 'bg-gradient-to-br from-indigo-deep/30 to-transparent',
    badge: '5 questions',
  },
];

export default function DesignPage() {
  const { resetDesign } = useDesignStore();
  const router = useRouter();

  function handleStart(href: string) {
    resetDesign();
    router.push(href);
  }

  return (
    <div className="min-h-screen bg-obsidian pt-24 pb-20 overflow-hidden">
      {/* Animated background texture */}
      <div
        className="fixed inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23C9A84C' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}
      />

      <div className="relative max-w-5xl mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <p className="text-gold-pure font-cinzel text-xs tracking-[0.4em] uppercase mb-4">
            AI Design Studio
          </p>
          <h1 className="font-cinzel text-5xl md:text-6xl text-ivory mb-5 leading-[1.15]">
            Design Your<br />
            <span className="text-gold-pure">Perfect Garment</span>
          </h1>
          <p className="text-ivory/50 font-cormorant text-xl max-w-xl mx-auto leading-relaxed">
            Three paths to the same destination — a one-of-a-kind traditional garment that is
            unmistakably, beautifully yours.
          </p>
        </motion.div>

        {/* Path cards */}
        <div className="grid md:grid-cols-3 gap-5">
          {paths.map((path, i) => (
            <motion.div
              key={path.href}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.15 + 0.3, duration: 0.6 }}
              className="group"
            >
              <div className={`relative h-full glass-card rounded-2xl border border-white/5 hover:border-gold-pure/25 transition-all duration-500 overflow-hidden cursor-pointer ${path.accent}`}
                onClick={() => handleStart(path.href)}>
                {/* Badge */}
                {path.badge && (
                  <div className="absolute top-4 right-4 bg-gold-pure/15 border border-gold-pure/30 text-gold-pure text-xs px-2.5 py-1 rounded-full font-medium">
                    {path.badge}
                  </div>
                )}

                <div className="p-8">
                  {/* Icon */}
                  <div className="w-16 h-16 rounded-xl bg-white/5 flex items-center justify-center text-gold-pure/60 group-hover:text-gold-pure group-hover:bg-gold-pure/10 transition-all duration-300 mb-6">
                    {path.icon}
                  </div>

                  <h2 className="font-cinzel text-ivory text-xl mb-3 group-hover:text-gold-pure transition-colors duration-300">
                    {path.title}
                  </h2>
                  <p className="text-ivory/50 text-sm leading-relaxed mb-8">
                    {path.desc}
                  </p>

                  <div className="flex items-center gap-2 text-gold-pure/70 group-hover:text-gold-pure transition-colors">
                    <span className="font-cinzel text-xs tracking-widest uppercase">{path.cta}</span>
                    <svg className="w-4 h-4 translate-x-0 group-hover:translate-x-1 transition-transform" viewBox="0 0 16 16" fill="none">
                      <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                </div>

                {/* Bottom gold accent */}
                <div className="absolute bottom-0 inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-gold-pure/30 to-transparent scale-x-0 group-hover:scale-x-100 transition-transform duration-500" />
              </div>
            </motion.div>
          ))}
        </div>

        {/* Saved designs shortcut */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mt-12 text-center"
        >
          <Link href="/profile" className="inline-flex items-center gap-2 text-ivory/30 hover:text-ivory/60 transition-colors text-sm">
            <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
              <path d="M2 12V4l6-2 6 2v8l-6 2-6-2z" stroke="currentColor" strokeWidth="1.2" />
            </svg>
            View my saved designs
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
