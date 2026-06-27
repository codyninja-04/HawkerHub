import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        background: '#FFFBF5',
        surface: '#FFFFFF',
        primary: {
          DEFAULT: '#EA580C',
          dark: '#C2410C',
        },
        queue: {
          green: '#16A34A',
          amber: '#D97706',
          red: '#DC2626',
        },
      },
      fontFamily: {
        sans: ['var(--font-jakarta)', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        'flash-green': {
          '0%, 100%': { backgroundColor: '#FFFBF5' },
          '50%': { backgroundColor: '#DCFCE7' },
        },
        'slide-up': {
          '0%': { transform: 'translateY(100%)' },
          '100%': { transform: 'translateY(0)' },
        },
      },
      animation: {
        'flash-green': 'flash-green 1s ease-in-out 3',
        'slide-up': 'slide-up 0.25s ease-out',
      },
    },
  },
  plugins: [],
}

export default config
