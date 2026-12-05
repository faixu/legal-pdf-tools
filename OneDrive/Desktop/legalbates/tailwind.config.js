/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        nordic: {
          white: '#FFFFFF',
          'off-white': '#F8FAFC',
          'border': '#E2E8F0',
          'heading': '#0F172A',
          'body': '#475569',
          'muted': '#64748B',
          'accent-navy': '#1E3A5F',
          'accent-navy-hover': '#152D4A',
          'accent-crimson': '#991B1B',
          'accent-crimson-hover': '#7F1D1D',
          'focus-ring': '#1E3A5F',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'Consolas', 'monospace'],
      },
      fontSize: {
        'editorial-h1': ['2.5rem', { lineHeight: '1.1', letterSpacing: '-0.02em', fontWeight: '700' }],
        'editorial-h2': ['1.875rem', { lineHeight: '1.2', letterSpacing: '-0.01em', fontWeight: '600' }],
        'editorial-h3': ['1.5rem', { lineHeight: '1.3', fontWeight: '600' }],
        'editorial-body': ['1rem', { lineHeight: '1.6', fontWeight: '400' }],
        'editorial-body-sm': ['0.875rem', { lineHeight: '1.5', fontWeight: '400' }],
        'editorial-caption': ['0.75rem', { lineHeight: '1.5', fontWeight: '400' }],
        'bates-preview': ['0.875rem', { lineHeight: '1', fontWeight: '500', fontFamily: 'JetBrains Mono, monospace' }],
      },
      spacing: {
        'space-1': '0.25rem',
        'space-2': '0.5rem',
        'space-3': '0.75rem',
        'space-4': '1rem',
        'space-5': '1.25rem',
        'space-6': '1.5rem',
        'space-8': '2rem',
        'space-10': '2.5rem',
        'space-12': '3rem',
        'space-16': '4rem',
      },
      borderRadius: {
        'editorial': '0.375rem',
        'editorial-lg': '0.5rem',
      },
      boxShadow: {
        'editorial': '0 1px 3px 0 rgb(0 0 0 / 0.08), 0 1px 2px -1px rgb(0 0 0 / 0.08)',
        'editorial-hover': '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
        'editorial-focus': '0 0 0 3px rgb(30 58 95 / 0.3)',
      },
      transitionDuration: {
        'editorial': '150ms',
        'editorial-slow': '250ms',
      },
      transitionTimingFunction: {
        'editorial': 'cubic-bezier(0.4, 0, 0.2, 1)',
      },
    },
  },
  plugins: [],
}