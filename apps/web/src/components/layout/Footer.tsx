import Link from 'next/link';

const footerLinks = {
  Design: [
    { label: 'AI Stylist', href: '/design/chat' },
    { label: 'Browse Inspiration', href: '/design/inspiration' },
    { label: 'Style Quiz', href: '/design/quiz' },
  ],
  Garments: [
    { label: 'Agbada', href: '/garments/agbada' },
    { label: 'Kaftan', href: '/garments/kaftan' },
    { label: 'Jallabiya', href: '/garments/jallabiya' },
    { label: 'Senator', href: '/garments/senator' },
  ],
  Company: [
    { label: 'About Jazet', href: '/about' },
    { label: 'Our Tailors', href: '/tailors' },
    { label: 'Sustainability', href: '/sustainability' },
    { label: 'Careers', href: '/careers' },
  ],
  Support: [
    { label: 'Help Centre', href: '/help' },
    { label: 'Track Order', href: '/orders' },
    { label: 'Alteration Policy', href: '/alterations' },
    { label: 'Contact Us', href: '/contact' },
  ],
};

export function Footer() {
  return (
    <footer className="relative bg-midnight border-t border-gold overflow-hidden">
      {/* Grain overlay */}
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{ backgroundImage: "url('/textures/grain.svg')", backgroundSize: '200px' }}
        aria-hidden
      />

      <div className="max-w-7xl mx-auto px-6 py-20 relative">
        {/* Top row */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-16 mb-20">
          {/* Brand */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            <Link href="/" className="inline-flex items-center gap-3">
              <span className="w-10 h-10 border border-gold-pure flex items-center justify-center
                               text-gold-pure font-display text-base tracking-widest">
                J
              </span>
              <span className="font-display text-xl tracking-[0.25em] text-ivory uppercase">Jazet</span>
            </Link>
            <p className="font-editorial text-lg italic text-secondary leading-relaxed max-w-xs">
              Where ancient craft meets future technology. Premium traditional garments, designed by you.
            </p>
            <p className="font-body text-xs tracking-wide text-muted">
              Made with care in Lagos, Nigeria 🇳🇬
            </p>
            {/* Social */}
            <div className="flex items-center gap-5 mt-2">
              {['Instagram', 'WhatsApp', 'Twitter'].map((name) => (
                <a
                  key={name}
                  href="#"
                  className="text-muted hover:text-gold-pure text-xs tracking-widest uppercase
                             transition-colors duration-200 font-body"
                  aria-label={name}
                >
                  {name}
                </a>
              ))}
            </div>
          </div>

          {/* Links */}
          {Object.entries(footerLinks).map(([group, links]) => (
            <div key={group} className="flex flex-col gap-5">
              <h3 className="font-display text-xs tracking-widest uppercase text-gold-pure">
                {group}
              </h3>
              <ul className="flex flex-col gap-3">
                {links.map(({ label, href }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className="font-body text-sm text-secondary hover:text-ivory
                                 transition-colors duration-200"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Divider */}
        <div className="h-px bg-gradient-to-r from-transparent via-gold-pure/30 to-transparent mb-10" />

        {/* Bottom row */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="font-body text-xs text-muted tracking-wide">
            © {new Date().getFullYear()} Jazet. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            {['Privacy Policy', 'Terms of Service', 'Cookie Policy'].map((label) => (
              <Link
                key={label}
                href="#"
                className="font-body text-xs text-muted hover:text-secondary
                           transition-colors duration-200"
              >
                {label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
