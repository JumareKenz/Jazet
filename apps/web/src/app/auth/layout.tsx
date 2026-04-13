export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Left — editorial fabric panel (hidden on mobile) */}
      <div className="hidden lg:flex relative overflow-hidden bg-midnight">
        {/* Gradient overlay */}
        <div
          className="absolute inset-0 z-10"
          style={{
            background:
              'linear-gradient(135deg, rgba(10,10,15,0.3) 0%, rgba(26,26,78,0.5) 50%, rgba(10,10,15,0.7) 100%)',
          }}
        />

        {/* Fabric pattern SVG background */}
        <div
          className="absolute inset-0"
          style={{
            background: `
              repeating-linear-gradient(
                45deg,
                rgba(201,168,76,0.03) 0px,
                rgba(201,168,76,0.03) 1px,
                transparent 1px,
                transparent 12px
              ),
              repeating-linear-gradient(
                -45deg,
                rgba(201,168,76,0.03) 0px,
                rgba(201,168,76,0.03) 1px,
                transparent 1px,
                transparent 12px
              ),
              #0F0F1A
            `,
          }}
          aria-hidden
        />

        {/* Decorative circles */}
        <div
          className="absolute -top-40 -left-40 w-[500px] h-[500px] rounded-full opacity-10"
          style={{
            background: 'radial-gradient(circle, rgba(201,168,76,0.4) 0%, transparent 70%)',
          }}
          aria-hidden
        />
        <div
          className="absolute -bottom-40 -right-40 w-[400px] h-[400px] rounded-full opacity-10"
          style={{
            background: 'radial-gradient(circle, rgba(26,26,78,0.8) 0%, transparent 70%)',
          }}
          aria-hidden
        />

        {/* Content */}
        <div className="relative z-20 flex flex-col justify-between p-16 w-full">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <span
              className="w-10 h-10 border border-gold-pure flex items-center justify-center
                         text-gold-pure font-display text-base tracking-widest"
            >
              J
            </span>
            <span className="font-display text-xl tracking-[0.25em] text-ivory uppercase">
              Jazet
            </span>
          </div>

          {/* Hero text */}
          <div className="flex flex-col gap-6">
            <blockquote className="font-editorial text-4xl italic text-ivory leading-tight">
              &ldquo;Wear the future of African fashion. Today.&rdquo;
            </blockquote>
            <p className="font-body text-sm text-secondary leading-relaxed max-w-sm">
              Custom Agbadas, Kaftans, Jallabiyas, and more — designed by you, measured in seconds,
              delivered to your door.
            </p>

            {/* Garment showcase strip */}
            <div className="flex gap-3 mt-4">
              {['Agbada', 'Kaftan', 'Senator', 'Jallabiya'].map((name) => (
                <div
                  key={name}
                  className="px-3 py-1.5 border border-gold/40 rounded-sm"
                >
                  <span className="font-body text-2xs tracking-widest uppercase text-gold-pure">
                    {name}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom stats */}
          <div className="flex gap-10">
            {[
              { v: '2,400+', l: 'Garments Made' },
              { v: '98%', l: 'Fit Rate' },
              { v: '4.9★', l: 'Rating' },
            ].map(({ v, l }) => (
              <div key={l} className="flex flex-col gap-1">
                <span className="font-display text-2xl text-gold-pure">{v}</span>
                <span className="font-body text-2xs text-muted tracking-widest uppercase">{l}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right — form panel */}
      <div className="flex flex-col justify-center min-h-screen bg-obsidian px-6 py-12 sm:px-12 lg:px-16">
        {/* Mobile logo */}
        <div className="flex items-center gap-3 mb-12 lg:hidden">
          <span
            className="w-8 h-8 border border-gold-pure flex items-center justify-center
                       text-gold-pure font-display text-sm tracking-widest"
          >
            J
          </span>
          <span className="font-display text-lg tracking-[0.25em] text-ivory uppercase">Jazet</span>
        </div>

        {children}
      </div>
    </div>
  );
}
