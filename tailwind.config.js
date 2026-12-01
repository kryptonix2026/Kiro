/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        void: '#0B0B0B',
        obsidian: '#19171b',
        crimson: {
          DEFAULT: '#8B0D1A',
          bright: '#b31222',
          blood: '#75020f',
          maroon: '#51080d',
          wine: '#2b0307',
        },
        bone: '#F5F2ED',
        pumpkin: {
          DEFAULT: '#ff6b00',
          glow: '#ff9e2c',
          ember: '#e04800',
        },
        ectoplasm: {
          DEFAULT: '#9333ea',
          glow: '#c084fc',
          frank: '#63b34b',
        },
      },
      fontFamily: {
        display: ['"Cinzel Decorative"', '"Grenze Gotisch"', 'serif'],
        gothic: ['"Grenze Gotisch"', '"Cinzel"', 'serif'],
        sans: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        'glass-amber': '0 14px 36px -6px rgba(255, 107, 0, 0.55), 0 0 22px rgba(139, 13, 26, 0.45)',
        'glass-crimson': '0 14px 36px -6px rgba(139, 13, 26, 0.65), 0 0 22px rgba(117, 2, 15, 0.5)',
        'glass-violet': '0 14px 36px -6px rgba(147, 51, 234, 0.5), 0 0 20px rgba(99, 102, 241, 0.35)',
      },
      keyframes: {
        'slow-spin': {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
        'crt-flicker': {
          '0%, 100%': { opacity: '0.96' },
          '50%': { opacity: '1' },
          '52%': { opacity: '0.88' },
          '54%': { opacity: '0.99' },
        },
      },
      animation: {
        'slow-spin': 'slow-spin 6s linear infinite',
        'crt-flicker': 'crt-flicker 4s infinite',
      },
    },
  },
  plugins: [],
};
