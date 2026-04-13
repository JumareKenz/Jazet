'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';

const navLinks = [
  { href: '/design', label: 'Design' },
  { href: '/measure', label: 'Measure' },
  { href: '/orders', label: 'Orders' },
  { href: '/about', label: 'About' },
];

export function Navigation() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setMobileOpen(false), [pathname]);

  return (
    <>
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }}
        className={[
          'fixed top-0 inset-x-0 z-40 transition-all duration-600 ease-luxury',
          scrolled
            ? 'bg-obsidian/90 backdrop-blur-glass border-b border-gold py-4'
            : 'bg-transparent py-6',
        ].join(' ')}
      >
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <span
              className="w-8 h-8 border border-gold-pure flex items-center justify-center
                         text-gold-pure font-display text-sm tracking-widest
                         group-hover:bg-gold-pure group-hover:text-obsidian
                         transition-all duration-350 ease-luxury"
            >
              J
            </span>
            <span className="font-display text-lg tracking-[0.25em] text-ivory uppercase hidden sm:block">
              Jazet
            </span>
          </Link>

          {/* Desktop nav links */}
          <nav className="hidden md:flex items-center gap-10">
            {navLinks.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className={[
                  'font-body text-xs tracking-widest uppercase transition-colors duration-200',
                  pathname?.startsWith(href)
                    ? 'text-gold-pure'
                    : 'text-secondary hover:text-ivory',
                ].join(' ')}
              >
                {label}
                {pathname?.startsWith(href) && (
                  <motion.span
                    layoutId="nav-underline"
                    className="block h-px bg-gold-pure mt-0.5"
                  />
                )}
              </Link>
            ))}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-4">
            <Link
              href="/auth/login"
              className="hidden md:block font-body text-xs tracking-widest uppercase
                         text-secondary hover:text-ivory transition-colors duration-200"
            >
              Sign In
            </Link>
            <Link
              href="/design"
              className="font-body text-xs tracking-widest uppercase px-5 py-2.5
                         border border-gold-pure text-gold-pure
                         hover:bg-gold-pure hover:text-obsidian
                         transition-all duration-350 ease-luxury"
            >
              Start Designing
            </Link>

            {/* Mobile hamburger */}
            <button
              className="md:hidden p-2 text-secondary hover:text-ivory transition-colors"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle menu"
            >
              <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
                {mobileOpen ? (
                  <path d="M4 4l14 14M18 4L4 18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                ) : (
                  <>
                    <line x1="3" y1="7" x2="19" y2="7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                    <line x1="3" y1="11" x2="19" y2="11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                    <line x1="3" y1="15" x2="19" y2="15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </>
                )}
              </svg>
            </button>
          </div>
        </div>
      </motion.header>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="fixed inset-x-0 top-[72px] z-30 bg-obsidian/95 backdrop-blur-glass
                       border-b border-gold px-6 py-8 flex flex-col gap-6 md:hidden"
          >
            {navLinks.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="font-body text-sm tracking-widest uppercase text-ivory
                           hover:text-gold-pure transition-colors duration-200"
              >
                {label}
              </Link>
            ))}
            <div className="border-t border-gold pt-6 flex flex-col gap-4">
              <Link href="/auth/login" className="font-body text-sm tracking-widest uppercase text-secondary">
                Sign In
              </Link>
              <Link href="/auth/signup" className="font-body text-sm tracking-widest uppercase text-secondary">
                Create Account
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
