import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        // Backgrounds
        obsidian: '#0A0A0F',
        midnight: '#0F0F1A',
        void: '#13131F',
        surface: '#161622',
        'surface-raised': '#1C1C2E',

        // Gold — the soul of the brand
        'gold-pure': '#C9A84C',
        'gold-light': '#E8C96A',
        'gold-muted': '#8B6914',

        // Fabric tones
        ivory: '#F5F0E8',
        cream: '#EDE5D0',
        sand: '#C4A882',
        terracotta: '#8B4A2F',
        'indigo-deep': '#1A1A4E',
        emerald: '#1A6B4A',
        'rose-dust': '#C4756A',
      },
      fontFamily: {
        display: ['var(--font-cinzel)', 'serif'],
        editorial: ['var(--font-cormorant)', 'serif'],
        body: ['var(--font-inter)', 'sans-serif'],
      },
      fontSize: {
        '2xs': '0.625rem',
      },
      letterSpacing: {
        widest: '0.25em',
        editorial: '0.15em',
      },
      borderColor: {
        gold: 'rgba(201, 168, 76, 0.2)',
        'gold-strong': 'rgba(201, 168, 76, 0.6)',
      },
      boxShadow: {
        'gold-glow': '0 0 30px rgba(201, 168, 76, 0.15)',
        'gold-glow-strong': '0 0 60px rgba(201, 168, 76, 0.3)',
        'card': '0 8px 32px rgba(0, 0, 0, 0.4)',
        'card-hover': '0 16px 48px rgba(0, 0, 0, 0.6)',
      },
      backgroundImage: {
        'gold-gradient': 'linear-gradient(135deg, #C9A84C 0%, #E8C96A 50%, #C9A84C 100%)',
        'dark-gradient': 'linear-gradient(180deg, #0A0A0F 0%, #13131F 100%)',
        'grain': "url('/textures/grain.png')",
      },
      transitionTimingFunction: {
        'luxury': 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
        'dramatic': 'cubic-bezier(0.76, 0, 0.24, 1)',
        'gentle': 'cubic-bezier(0.4, 0, 0.2, 1)',
      },
      transitionDuration: {
        '350': '350ms',
        '600': '600ms',
        '1200': '1200ms',
      },
      backdropBlur: {
        'glass': '20px',
      },
      animation: {
        'shimmer': 'shimmer 2s infinite linear',
        'pulse-gold': 'pulseGold 2s ease-in-out infinite',
        'float': 'float 6s ease-in-out infinite',
        'fade-in': 'fadeIn 0.6s ease-luxury forwards',
        'slide-up': 'slideUp 0.5s ease-luxury forwards',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-500px 0' },
          '100%': { backgroundPosition: '500px 0' },
        },
        pulseGold: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(201, 168, 76, 0.2)' },
          '50%': { boxShadow: '0 0 40px rgba(201, 168, 76, 0.5)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(24px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};

export default config;
