/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#F7F3EB',
        forest: {
          DEFAULT: '#29483A',
          dark: '#1E362B',
          light: '#3A614F',
        },
        terracotta: {
          DEFAULT: '#BC7657',
          dark: '#9F5E42',
          light: '#D3957A',
        },
        sand: {
          DEFAULT: '#D8C5A5',
          light: '#EAE0CE',
          dark: '#C4AD87',
        },
        charcoal: {
          DEFAULT: '#282824',
          muted: '#57564F',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'Cambria', '"Times New Roman"', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
