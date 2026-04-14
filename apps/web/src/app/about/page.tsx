import type { Metadata } from 'next';
import Link from 'next/link';
import { PageTransition } from '@/components/layout/PageTransition';

export const metadata: Metadata = {
  title: 'About',
  description: 'Jazet is a product of Jaze Clothing — premium AI-powered custom traditional fashion from Zaria, Northern Nigeria.',
};

const values = [
  {
    icon: '✦',
    title: 'Craftsmanship First',
    body: 'Every garment is handcrafted by a certified Jaze tailor. We combine generations of traditional technique with modern precision — no shortcuts, no compromise.',
  },
  {
    icon: '◈',
    title: 'Technology Meets Tradition',
    body: 'AI handles the design consultation and the fitting, so our tailors can focus entirely on the sewing. The result is a garment that fits better than anything off the shelf.',
  },
  {
    icon: '○',
    title: 'Made in Zaria',
    body: 'Our workshop is rooted in Zaria — a city with a centuries-old textile heritage. Every fabric we source, every stitch we take, honours that tradition.',
  },
  {
    icon: '◇',
    title: 'Fully Contactless',
    body: 'No tailor visits. No market runs. Design from your phone, get measured via camera, and receive your bespoke garment at your door anywhere in Nigeria.',
  },
];

export default function AboutPage() {
  return (
    <PageTransition>
      {/* ─── Hero ──────────────────────────────────────────────────────────── */}
      <section className="relative min-h-[70vh] flex items-center overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 60% 80% at 30% 60%, rgba(201,168,76,0.07) 0%, transparent 65%), #0A0A0F',
          }}
          aria-hidden
        />
        <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden>
          {[20, 50, 80].map((pct) => (
            <div
              key={pct}
              className="absolute top-0 bottom-0 w-px opacity-[0.04]"
              style={{ left: `${pct}%`, background: 'var(--color-gold-pure)' }}
            />
          ))}
        </div>

        <div className="relative max-w-5xl mx-auto px-6 pt-36 pb-20">
          <div className="flex items-center gap-3 mb-6">
            <div className="h-px w-12 bg-gold-pure" />
            <span className="font-body text-xs tracking-widest uppercase text-gold-pure">
              Our Story
            </span>
          </div>
          <h1 className="font-display text-5xl lg:text-7xl tracking-wide text-ivory leading-tight mb-8">
            Made in Zaria.
            <br />
            <span
              className="italic"
              style={{
                background: 'linear-gradient(135deg, #C9A84C 0%, #E8C96A 50%, #C9A84C 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              Worn Everywhere.
            </span>
          </h1>
          <p className="font-editorial text-xl italic text-secondary max-w-2xl leading-relaxed">
            Jazet is the digital storefront of{' '}
            <strong className="text-ivory not-italic font-semibold">Jaze Clothing</strong> — a
            bespoke tailoring house rooted in Zaria, Kaduna State. We have been crafting premium
            traditional garments for years. Jazet is how we bring that same quality to customers
            anywhere in Nigeria, without anyone leaving their home.
          </p>
        </div>
      </section>

      {/* ─── Origin ────────────────────────────────────────────────────────── */}
      <section className="py-24 border-t border-gold">
        <div className="max-w-5xl mx-auto px-6 grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <p className="font-body text-xs tracking-widest uppercase text-gold-pure mb-4">
              Where We Come From
            </p>
            <h2 className="font-display text-4xl tracking-wide text-ivory mb-6">
              Zaria — The City of Craft
            </h2>
            <div className="space-y-4 font-body text-sm text-secondary leading-relaxed">
              <p>
                Zaria has been a centre of textile production in Northern Nigeria for over 600
                years. The city&apos;s artisans have dressed royals, scholars, and merchants
                across the Sahel. That tradition of excellence is the foundation everything at
                Jaze Clothing is built on.
              </p>
              <p>
                Jaze Clothing grew from a single workshop into a team of certified tailors
                producing ceremonial Agbada, everyday Kaftan, and intricately embroidered
                Jallabiya for clients across Nigeria.
              </p>
              <p>
                Jazet is the technology layer on top of that craft — extending our reach
                nationwide while keeping every garment hand-sewn in Zaria by one of our tailors.
              </p>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-4">
            {[
              { value: 'Zaria', label: 'Headquarters' },
              { value: 'Kaduna', label: 'State' },
              { value: '6', label: 'Garment Types' },
              { value: '21 days', label: 'Avg. Delivery' },
              { value: '2,400+', label: 'Garments Crafted' },
              { value: '98%', label: 'Fit Accuracy' },
            ].map(({ value, label }) => (
              <div
                key={label}
                className="glass-card rounded-2xl border border-white/5 p-5 text-center"
              >
                <p className="font-display text-2xl text-gold-pure mb-1 tracking-wide">{value}</p>
                <p className="font-body text-xs text-ivory/40">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Values ────────────────────────────────────────────────────────── */}
      <section className="py-24 border-t border-gold">
        <div className="max-w-5xl mx-auto px-6">
          <div className="text-center mb-16">
            <p className="font-body text-xs tracking-widest uppercase text-gold-pure mb-4">
              What Drives Us
            </p>
            <h2 className="font-display text-4xl tracking-wide text-ivory">Our Values</h2>
          </div>

          <div className="grid sm:grid-cols-2 gap-6">
            {values.map(({ icon, title, body }) => (
              <div
                key={title}
                className="glass-card rounded-2xl border border-white/5 hover:border-gold-pure/20
                           transition-all duration-350 p-7"
              >
                <span className="text-gold-pure text-xl block mb-4">{icon}</span>
                <h3 className="font-display text-xl tracking-wide text-ivory mb-3">{title}</h3>
                <p className="font-body text-sm text-secondary leading-relaxed">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── How It Works ──────────────────────────────────────────────────── */}
      <section className="py-24 border-t border-gold">
        <div className="max-w-5xl mx-auto px-6">
          <div className="text-center mb-16">
            <p className="font-body text-xs tracking-widest uppercase text-gold-pure mb-4">
              The Platform
            </p>
            <h2 className="font-display text-4xl tracking-wide text-ivory">How Jazet Works</h2>
          </div>

          <div className="grid md:grid-cols-4 gap-8">
            {[
              {
                step: '01',
                title: 'Design',
                body: 'Chat with our AI stylist, browse inspiration, or take the 5-question style quiz to arrive at your perfect design.',
              },
              {
                step: '02',
                title: 'Measure',
                body: 'Live body scan via your camera extracts 10 precise measurements in under 60 seconds.',
              },
              {
                step: '03',
                title: 'Preview',
                body: 'See a rendered preview of yourself in the exact garment before you pay a single kobo.',
              },
              {
                step: '04',
                title: 'Receive',
                body: 'Pay securely via Paystack. A certified Zaria tailor crafts your garment and delivers it to your door.',
              },
            ].map(({ step, title, body }) => (
              <div key={step} className="flex flex-col gap-4 group">
                <div className="flex items-center gap-4">
                  <span className="font-display text-xs tracking-widest text-gold-muted group-hover:text-gold-pure transition-colors">
                    {step}
                  </span>
                  <div className="flex-1 h-px bg-gold/40 group-hover:bg-gold-pure/40 transition-colors" />
                </div>
                <h3 className="font-display text-lg tracking-wide text-ivory">{title}</h3>
                <p className="font-body text-sm text-secondary leading-relaxed">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Garment Types ─────────────────────────────────────────────────── */}
      <section className="py-24 border-t border-gold">
        <div className="max-w-5xl mx-auto px-6">
          <div className="text-center mb-16">
            <p className="font-body text-xs tracking-widest uppercase text-gold-pure mb-4">
              What We Make
            </p>
            <h2 className="font-display text-4xl tracking-wide text-ivory">
              Every Traditional Form
            </h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
            {[
              { name: 'Agbada', desc: 'Grand ceremonial attire. Three-piece flowing ensemble with wide-sleeve outer robe, richly embroidered.' },
              { name: 'Kaftan', desc: 'Refined everyday elegance. A versatile long robe in premium fabric, suitable for any occasion.' },
              { name: 'Jallabiya', desc: 'Northern Nigerian staple. A long, loose garment with intricate neck embroidery and wide sleeves.' },
              { name: 'Senator', desc: 'Modern professional wear. Two-piece trouser suit with mandarin collar, tailored to precision.' },
              { name: 'Dashiki', desc: 'Bold West African identity. Vibrant patterned fabric with chest embroidery and relaxed cut.' },
              { name: 'Babariga', desc: 'Stately Hausa/Fulani attire. Wide-sleeved open robe over matching trousers, heavily embroidered.' },
            ].map(({ name, desc }) => (
              <div
                key={name}
                className="glass-card rounded-2xl border border-white/5 hover:border-gold-pure/20
                           transition-all duration-350 p-6"
              >
                <p className="font-display text-ivory text-lg tracking-wide mb-2">{name}</p>
                <p className="font-body text-xs text-secondary leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA ───────────────────────────────────────────────────────────── */}
      <section className="py-24 border-t border-gold">
        <div className="max-w-3xl mx-auto px-6 text-center flex flex-col items-center gap-8">
          <h2 className="font-display text-5xl tracking-wide text-ivory leading-tight">
            Ready to wear
            <br />
            <span
              style={{
                background: 'linear-gradient(135deg, #C9A84C, #E8C96A)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              something bespoke?
            </span>
          </h2>
          <p className="font-editorial text-lg italic text-secondary max-w-md leading-relaxed">
            Your first design takes under five minutes. Your garment arrives in 21 days.
            No tailor visit required.
          </p>
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <Link
              href="/design"
              className="inline-flex items-center gap-3 font-body text-xs tracking-widest uppercase
                         px-10 py-4 bg-gold-pure text-obsidian
                         hover:bg-transparent hover:text-gold-pure border border-gold-pure
                         transition-all duration-350 ease-luxury"
            >
              Start Designing
            </Link>
            <Link
              href="/auth/signup"
              className="inline-flex items-center gap-2 font-body text-xs tracking-widest uppercase
                         px-8 py-4 border border-gold/40 text-secondary
                         hover:border-gold-pure hover:text-ivory
                         transition-all duration-350 ease-luxury"
            >
              Create Account
            </Link>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
