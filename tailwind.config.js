/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        arabic: ['Noto Naskh Arabic', 'serif'],
        quran: ['KFGQ', 'Scheherazade New', 'serif'],
      },
      colors: {
        primary: '#2563EB',
        'primary-dark': '#1D4ED8',
      }
    },
  },
  plugins: [],
}
