/** @type {import('tailwindcss').Config} */
import defaultTheme from 'tailwindcss/defaultTheme';
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      screens: {
        // small phones (iPhone SE etc.) where vertical space is tight
        short: { raw: '(max-width: 767px) and (max-height: 720px)' },
        // landscape phones: very little vertical room
        flat: { raw: '(max-height: 500px)' },
      },
      fontFamily: {
        sans: ['inter', ...defaultTheme.fontFamily.sans],
        display: ['poppins', ...defaultTheme.fontFamily.sans],
      },
      colors: {
        ink: {
          950: '#070a17',
          900: '#0b1020',
          800: '#121933',
        },
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '0% 50%' },
          '100%': { backgroundPosition: '200% 50%' },
        },
        aurora: {
          '0%, 100%': { transform: 'translate(0, 0) scale(1)' },
          '33%': { transform: 'translate(8vw, -6vh) scale(1.15)' },
          '66%': { transform: 'translate(-6vw, 5vh) scale(0.9)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        'spin-slow': {
          to: { transform: 'rotate(360deg)' },
        },
        nudge: {
          '0%, 100%': { transform: 'translate(0, 0)' },
          '50%': { transform: 'translate(var(--nx, 0), var(--ny, 4px))' },
        },
      },
      animation: {
        shimmer: 'shimmer 6s linear infinite',
        aurora: 'aurora 22s ease-in-out infinite',
        float: 'float 3s ease-in-out infinite',
        'spin-slow': 'spin-slow 8s linear infinite',
        nudge: 'nudge 1.6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
