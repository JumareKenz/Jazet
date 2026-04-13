import Link from 'next/link';
import { PageTransition } from '@/components/layout/PageTransition';

export default function HomePage() {
  return (
    <PageTransition>
      {/* ─── Hero ─────────────────────────────────────────────────────────── */}
      <section className="relative min-h-screen flex items-center overflow-hidden">
        {/* Background gradient */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 80% 80% at 60% 50%, rgba(201,168,76,0.06) 0%, transparent 70%), ' +
              'radial-gradient(ellipse 40% 60% at 10% 80%, rgba(26,26,78,0.4) 0%, transparent 60%), ' +
              '#0A0A0F',
          }}
          aria-hidden
        />

        {/* Decorative vertical lines */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden>
          {[15, 35, 65, 85].map((pct) => (
            <div
              key={pct}
              className="absolute top-0 bottom-0 w-px opacity-[0.04]"
              style={{ left: `${pct}%`, background: 'var(--color-gold-pure)' }}
            />
          ))}
        </div>

        <div className="relative max-w-7xl mx-auto px-6 pt-32 pb-24 grid lg:grid-cols-2 gap-16 items-center">
          {/* Left — copy */}
          <div className="flex flex-col gap-8">
            <div className="flex items-center gap-3">
              <div className="h-px w-12 bg-gold-pure" />
              <span className="font-body text-xs tracking-widest uppercase text-gold-pure">
                AI-Powered Custom Fashion
              </span>
            </div>

            <h1 className="font-display text-5xl lg:text-7xl leading-[1.05] tracking-wide text-ivory">
              Premium Fits,
              <br />
              <span
                className="italic"
                style={{
                  background: 'linear-gradient(135deg, #C9A84C 0%, #E8C96A 50%, #C9A84C 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                Designed
              </span>
              <br />
              by You.
            </h1>

            <p className="font-editorial text-xl italic text-secondary leading-relaxed max-w-md">
              Chat with our AI stylist, get measured in under 60 seconds, and receive your
              bespoke traditional garment at your door — no tailor visits, no market runs.
            </p>

            <div className="flex flex-col sm:flex-row items-start gap-4 mt-2">
              <Link
                href="/design"
                className="inline-flex items-center gap-3 font-body text-xs tracking-widest uppercase
                           px-10 py-4 bg-gold-pure text-obsidian
                           hover:bg-transparent hover:text-gold-pure border border-gold-pure
                           transition-all duration-350 ease-luxury"
              >
                Start Designing
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
              <Link
                href="/design/quiz"
                className="inline-flex items-center gap-2 font-body text-xs tracking-widest uppercase
                           px-8 py-4 border border-gold/40 text-secondary
                           hover:border-gold-pure hover:text-ivory
                           transition-all duration-350 ease-luxury"
              >
                Take Style Quiz
              </Link>
            </div>

            {/* Social proof */}
            <div className="flex items-center gap-6 pt-4 border-t border-gold">
              {[
                { value: '2,400+', label: 'Garments Crafted' },
                { value: '98%', label: 'Fit Accuracy' },
                { value: '4.9★', label: 'Customer Rating' },
              ].map(({ value, label }) => (
                <div key={label} className="flex flex-col gap-1">
                  <span className="font-display text-xl text-gold-pure tracking-wide">{value}</span>
                  <span className="font-body text-2xs text-muted tracking-widest uppercase">{label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right — decorative garment cards */}
          <div className="relative hidden lg:block h-[600px]">
            {/* Main card */}
            <div
              className="absolute right-0 top-8 w-72 h-96 glass-card rounded-sm overflow-hidden"
              style={{ boxShadow: '0 32px 80px rgba(0,0,0,0.6), 0 0 40px rgba(201,168,76,0.08)' }}
            >
              <div
                className="w-full h-full"
                style={{
                  background:
                    'linear-gradient(160deg, rgba(201,168,76,0.12) 0%, rgba(26,26,78,0.3) 100%)',
                }}
              />
              <div className="absolute bottom-6 left-6 right-6">
                <p className="font-display text-xs tracking-widest uppercase text-gold-pure mb-1">
                  Royal Agbada
                </p>
                <p className="font-editorial text-sm italic text-secondary">
                  Deep blue swiss voile, gold embroidery
                </p>
              </div>
            </div>

            {/* Secondary card */}
            <div
              className="absolute left-0 bottom-16 w-56 h-72 glass-card rounded-sm overflow-hidden"
              style={{ boxShadow: '0 24px 60px rgba(0,0,0,0.5)' }}
            >
              <div
                className="w-full h-full"
                style={{
                  background:
                    'linear-gradient(140deg, rgba(139,74,47,0.2) 0%, rgba(10,10,15,0.8) 100%)',
                }}
              />
              <div className="absolute bottom-5 left-5 right-5">
                <p className="font-display text-xs tracking-widest uppercase text-gold-pure mb-1">
                  Classic Senator
                </p>
                <p className="font-editorial text-xs italic text-secondary">
                  Aso-Oke, mandarin collar
                </p>
              </div>
            </div>

            {/* Floating badge */}
            <div
              className="absolute top-1/3 left-1/3 glass-card px-4 py-3 rounded-sm"
              style={{ boxShadow: '0 8px 32px rgba(201,168,76,0.15)' }}
            >
              <p className="font-body text-2xs tracking-widest uppercase text-gold-pure">
                ✦ Measured in 60s
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── How It Works ───────────────────────────────────────────────────── */}
      <section className="relative py-32 border-t border-gold">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-20">
            <p className="font-body text-xs tracking-widest uppercase text-gold-pure mb-4">
              The Journey
            </p>
            <h2 className="font-display text-4xl lg:text-5xl tracking-wide text-ivory">
              From Vision to Doorstep
            </h2>
          </div>

          <div className="grid md:grid-cols-4 gap-8">
            {[
              { step: '01', title: 'Design', desc: 'Chat with our AI stylist, browse inspiration, or take the style quiz — all paths lead to your perfect design.' },
              { step: '02', title: 'Measure', desc: 'Live body scan via camera or photo upload. AI extracts 10 precise measurements in under 60 seconds.' },
              { step: '03', title: 'Preview', desc: 'See yourself wearing your exact design before you pay — rendered by generative AI with your actual photo.' },
              { step: '04', title: 'Receive', desc: 'Pay securely. Your order goes to a certified tailor. Track production in real time. Delivered to your door.' },
            ].map(({ step, title, desc }) => (
              <div key={step} className="flex flex-col gap-4 group">
                <div className="flex items-center gap-4">
                  <span
                    className="font-display text-xs tracking-widest text-gold-muted
                               group-hover:text-gold-pure transition-colors duration-350"
                  >
                    {step}
                  </span>
                  <div className="flex-1 h-px bg-gold/40 group-hover:bg-gold-pure/40 transition-colors duration-350" />
                </div>
                <h3 className="font-display text-xl tracking-wide text-ivory">{title}</h3>
                <p className="font-body text-sm text-secondary leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Garment Types ──────────────────────────────────────────────────── */}
      <section className="py-32">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-end justify-between mb-16">
            <div>
              <p className="font-body text-xs tracking-widest uppercase text-gold-pure mb-4">
                Garments
              </p>
              <h2 className="font-display text-4xl tracking-wide text-ivory">
                Every Traditional Form
              </h2>
            </div>
            <Link
              href="/design"
              className="hidden md:flex items-center gap-2 font-body text-xs tracking-widest
                         uppercase text-gold-pure hover:text-gold-light transition-colors duration-200"
            >
              Start Designing
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M2 7h10M8 3l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { name: 'Agbada', price: 'From ₦65,000' },
              { name: 'Kaftan', price: 'From ₦35,000' },
              { name: 'Jallabiya', price: 'From ₦40,000' },
              { name: 'Senator', price: 'From ₦45,000' },
              { name: 'Dashiki', price: 'From ₦20,000' },
              { name: 'Babariga', price: 'From ₦55,000' },
            ].map(({ name, price }) => (
              <Link
                key={name}
                href={`/garments/${name.toLowerCase()}`}
                className="group flex flex-col"
              >
                <div
                  className="aspect-[3/4] glass-card rounded-sm mb-3 overflow-hidden
                             group-hover:border-gold-strong transition-all duration-350"
                  style={{
                    background: 'linear-gradient(160deg, rgba(201,168,76,0.06) 0%, rgba(22,22,34,0.9) 100%)',
                  }}
                />
                <p className="font-display text-sm tracking-wide text-ivory group-hover:text-gold-pure
                               transition-colors duration-200">
                  {name}
                </p>
                <p className="font-body text-xs text-muted mt-0.5">{price}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA Banner ─────────────────────────────────────────────────────── */}
      <section className="py-24 border-t border-gold">
        <div className="max-w-4xl mx-auto px-6 text-center flex flex-col items-center gap-8">
          <h2 className="font-display text-5xl lg:text-6xl tracking-wide text-ivory leading-tight">
            No tailor visits.
            <br />
            <span
              style={{
                background: 'linear-gradient(135deg, #C9A84C, #E8C96A)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              Just open your door.
            </span>
          </h2>
          <p className="font-editorial text-xl italic text-secondary max-w-lg leading-relaxed">
            Your measurements are saved forever. Reorder your favourite design in two taps, any time.
          </p>
          <Link
            href="/design"
            className="inline-flex items-center gap-3 font-body text-xs tracking-widest uppercase
                       px-12 py-5 bg-gold-pure text-obsidian
                       hover:bg-transparent hover:text-gold-pure border border-gold-pure
                       transition-all duration-350 ease-luxury mt-2"
          >
            Begin Your First Design
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
        </div>
      </section>
    </PageTransition>
  );
}
