/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        oak: {
          950: '#0f0b08',
          900: '#16110d',
          850: '#1d1610',
          800: '#241b14',
          700: '#33261c',
          600: '#4a3829',
        },
        bronze: {
          400: '#cfa05c',
          500: '#b88946',
          600: '#936a31',
          700: '#6c4d21',
        },
        runegold: {
          300: '#f0ce7c',
          400: '#e2b659',
          500: '#c99738',
        },
        parchment: {
          100: '#f5ecd9',
          200: '#e8dcc4',
          300: '#d5c29f',
          400: '#b8a078',
        },
        crimson: {
          500: '#d14332',
          600: '#b93829',
          700: '#8f271b',
          900: '#4f150f',
        },
        fjord: {
          700: '#2a435a',
          800: '#1c2d3d',
          900: '#121f2b',
        },
      },
      fontFamily: {
        display: ['"Cinzel"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        tabletop: '0 14px 40px rgba(0, 0, 0, 0.72), inset 0 1px 0 rgba(226, 182, 89, 0.18)',
        card: '0 10px 26px rgba(0, 0, 0, 0.65), 0 0 0 1px rgba(184, 137, 70, 0.35)',
        magnifier: '0 24px 60px rgba(0, 0, 0, 0.88), 0 0 0 2px rgba(226, 182, 89, 0.65)',
      },
    },
  },
  plugins: [],
};
