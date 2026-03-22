/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Syne"', 'sans-serif'],
        body: ['"DM Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        ink: '#0a0a0f',
        base: '#111118',
        raised: '#18181f',
        float: '#1f1f28',
        line: '#2a2a38',
        muted: '#555570',
        soft: '#9090aa',
        text: '#e8e8f0',
        gold: {
          dim: '#92400e',
          DEFAULT: '#d97706',
          bright: '#f59e0b',
          glow: '#fbbf24',
          pale: '#fef3c7',
        },
        jade: '#10b981',
        coral: '#f43f5e',
        sky: '#38bdf8',
        violet: '#818cf8',
      },
      boxShadow: {
        'gold': '0 0 20px rgba(217,119,6,0.25)',
        'gold-sm': '0 0 8px rgba(217,119,6,0.15)',
        'panel': '0 4px 32px rgba(0,0,0,0.6)',
      },
      keyframes: {
        fadeUp: { '0%': { opacity: 0, transform: 'translateY(12px)' }, '100%': { opacity: 1, transform: 'translateY(0)' } },
        shimmer: { '0%': { backgroundPosition: '-200% 0' }, '100%': { backgroundPosition: '200% 0' } },
        countUp: { '0%': { opacity: 0, transform: 'translateY(8px)' }, '100%': { opacity: 1, transform: 'translateY(0)' } },
      },
      animation: {
        'fade-up': 'fadeUp 0.4s ease both',
        'shimmer': 'shimmer 2s linear infinite',
        'count-up': 'countUp 0.5s ease both',
      }
    }
  },
  plugins: [],
}
