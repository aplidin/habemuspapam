import type { Config } from 'tailwindcss';

/** Paleta y tipografía de la dirección visual "Claroscuro Vaticano". */
const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        sacro: '#120E0A',
        madera: '#14110F',
        piedra: '#1E1916',
        pergamino: '#F4EFE6',
        tinta: '#1C1917',
        purpura: '#7A1C24',
        oro: '#C5A059',
        papal: '#FAF8F5',
      },
      fontFamily: {
        titulo: ['Cinzel', 'Playfair Display', 'Georgia', 'serif'],
        lectura: ['Lora', 'Merriweather', 'Georgia', 'serif'],
        cifra: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        documento: '0 1px 0 rgba(255,255,255,0.4) inset, 0 18px 40px -18px rgba(0,0,0,0.85)',
      },
      screens: {
        xs: '390px',
      },
    },
  },
  plugins: [],
};

export default config;
