/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // KiKOI design tokens (Apple-inspired, light mode)
        // Azul KiKOI en toda la app; todos los acentos y acciones usan el mismo color.
        'kikoi-primary': '#006675',
        'kikoi-teal': '#006675',
        'kikoi-carbon': '#1D1D1F',
        'kikoi-gray': '#6E6E73',
        'kikoi-surface': '#F5F5F7',
        'kikoi-glass': 'rgba(255, 255, 255, 0.85)',
        'kikoi-doodle': '#E6F0F1',
        // Legacy aliases kept for gradual migration
        'brand-primary': '#006675',
        'brand-teal': '#006675',
        'brand-dark': '#1D1D1F',
        'brand-gray': '#6E6E73',
        'brand-light': '#F5F5F7',
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', '"SF Pro Display"', '"SF Pro Text"', 'Inter', 'sans-serif'],
        display: ['"SF Pro Display"', 'Inter', '-apple-system', 'sans-serif'],
      },
      fontSize: {
        h1: ['30px', { lineHeight: '1.1', letterSpacing: '-0.02em', fontWeight: '700' }],
        h2: ['21px', { lineHeight: '1.2', letterSpacing: '-0.01em', fontWeight: '600' }],
        product: ['16px', { lineHeight: '1.2', fontWeight: '600' }],
        body: ['14px', { lineHeight: '1.4', fontWeight: '400' }],
      },
      borderRadius: {
        card: '20px',
        modal: '24px',
        sheet: '28px',
        btn: '14px',
        pill: '9999px',
      },
      boxShadow: {
        card: '0 4px 20px rgba(0, 0, 0, 0.04)',
        cta: '0 8px 30px rgba(0, 102, 117, 0.25)',
      },
      backdropBlur: {
        glass: '20px',
      },
      transitionTimingFunction: {
        apple: 'cubic-bezier(0.2, 0, 0, 1)',
      },
    },
  },
  plugins: [],
}
