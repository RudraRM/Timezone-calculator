/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Space Grotesk"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        ink: {
          900: '#050508',
          800: '#0a0a12',
          700: '#10101c',
        },
        accent: {
          DEFAULT: '#7c6cff',
          soft: '#a394ff',
          cyan: '#3ddad7',
          lime: '#c6f24e',
        },
      },
      boxShadow: {
        glass: '0 8px 40px -12px rgba(0,0,0,0.8), inset 0 1px 0 0 rgba(255,255,255,0.06)',
        glow: '0 0 40px -6px rgba(124,108,255,0.55)',
      },
      backdropBlur: {
        xs: '2px',
      },
      keyframes: {
        drift: {
          '0%,100%': { transform: 'translate3d(0,0,0) scale(1)' },
          '50%': { transform: 'translate3d(3%,-4%,0) scale(1.08)' },
        },
      },
      animation: {
        drift: 'drift 18s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
