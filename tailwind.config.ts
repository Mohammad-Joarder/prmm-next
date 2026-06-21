import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: '#BF0000',
        'brand-hover': '#A00000',
        'brand-muted': 'rgba(191,0,0,0.12)',
        // Surfaces
        'surface-0': '#0D0F16',
        'surface-1': '#13151E',
        'surface-2': '#1A1D2A',
        'surface-3': '#222536',
        'surface-hover': '#262940',
        // Text
        'text-primary': '#F0F2F8',
        'text-secondary': '#8B90A7',
        'text-muted': '#555870',
        // Border
        'border-subtle': 'rgba(255,255,255,0.07)',
        'border-default': 'rgba(255,255,255,0.12)',
        'border-strong': 'rgba(255,255,255,0.2)',
        // Product groups
        'event': '#B8860B',
        'event-bg': 'rgba(184,134,11,0.12)',
        'event-border': 'rgba(184,134,11,0.3)',
        'awareness': '#2E6BE6',
        'awareness-bg': 'rgba(46,107,230,0.12)',
        'awareness-border': 'rgba(46,107,230,0.3)',
        'direct': '#BF0000',
        'direct-bg': 'rgba(191,0,0,0.12)',
        'direct-border': 'rgba(191,0,0,0.3)',
        // Status
        'status-live': '#22C55E',
        'status-live-bg': 'rgba(34,197,94,0.12)',
        'status-paused': '#6B7280',
        'status-paused-bg': 'rgba(107,114,128,0.12)',
        'status-review': '#F59E0B',
        'status-review-bg': 'rgba(245,158,11,0.12)',
        'status-ended': '#374151',
        // Semantic
        'positive': '#22C55E',
        'positive-bg': 'rgba(34,197,94,0.1)',
        'negative': '#EF4444',
        'negative-bg': 'rgba(239,68,68,0.1)',
        'warning': '#F59E0B',
        'warning-bg': 'rgba(245,158,11,0.1)',
        'info': '#3B82F6',
        'info-bg': 'rgba(59,130,246,0.1)',
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'Inter', 'system-ui', 'sans-serif'],
        display: ['var(--font-lexend)', 'Lexend', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'JetBrains Mono', 'monospace'],
      },
      fontSize: {
        '2xs': ['10px', { lineHeight: '14px' }],
        xs: ['11px', { lineHeight: '16px' }],
        sm: ['12px', { lineHeight: '18px' }],
        base: ['13px', { lineHeight: '20px' }],
        md: ['14px', { lineHeight: '22px' }],
        lg: ['15px', { lineHeight: '24px' }],
        xl: ['17px', { lineHeight: '26px' }],
        '2xl': ['20px', { lineHeight: '28px' }],
        '3xl': ['24px', { lineHeight: '32px' }],
        '4xl': ['32px', { lineHeight: '40px' }],
        '5xl': ['40px', { lineHeight: '48px' }],
      },
      spacing: {
        '4.5': '18px',
        '13': '52px',
        '15': '60px',
        '18': '72px',
        '22': '88px',
        sidebar: '228px',
        topbar: '56px',
      },
      borderRadius: {
        DEFAULT: '8px',
        sm: '6px',
        md: '10px',
        lg: '12px',
        xl: '16px',
        '2xl': '20px',
      },
      boxShadow: {
        card: '0 1px 3px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.05)',
        'card-hover': '0 4px 16px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.1)',
        modal: '0 24px 64px rgba(0,0,0,0.6)',
        brand: '0 4px 16px rgba(191,0,0,0.35)',
        glow: '0 0 24px rgba(191,0,0,0.2)',
      },
      animation: {
        'fade-in': 'fadeIn 0.15s ease-out',
        'slide-up': 'slideUp 0.2s ease-out',
        'slide-in-right': 'slideInRight 0.2s ease-out',
        'pulse-dot': 'pulseDot 2s ease-in-out infinite',
        'shimmer': 'shimmer 1.8s linear infinite',
      },
      keyframes: {
        fadeIn: { from: { opacity: '0' }, to: { opacity: '1' } },
        slideUp: { from: { opacity: '0', transform: 'translateY(8px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        slideInRight: { from: { opacity: '0', transform: 'translateX(-8px)' }, to: { opacity: '1', transform: 'translateX(0)' } },
        pulseDot: { '0%,100%': { opacity: '1', transform: 'scale(1)' }, '50%': { opacity: '0.5', transform: 'scale(0.8)' } },
        shimmer: { from: { backgroundPosition: '-200% 0' }, to: { backgroundPosition: '200% 0' } },
      },
    },
  },
  plugins: [],
}

export default config
