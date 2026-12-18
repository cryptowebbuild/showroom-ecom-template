/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: {
          950: '#09090C',
          900: '#111116',
          850: '#18181F',
          800: '#21212B',
        },
        gold: {
          300: 'var(--brand-gold-light, #F3D878)',
          400: 'var(--brand-gold, #D4AF37)',
          500: 'var(--brand-gold, #D4AF37)',
          600: 'var(--brand-gold-dark, #9A7B1C)',
        },
      },
      fontFamily: {
        sans: ['"Hind Siliguri"', '"Plus Jakarta Sans"', 'sans-serif'],
        display: ['"Cinzel"', '"Hind Siliguri"', 'serif'],
      },
    },
  },
  plugins: [],
};
