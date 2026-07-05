/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx,ts,tsx}',
    './src/**/*.{js,jsx,ts,tsx}',
    './components/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        crimson: {
          DEFAULT: '#B4465A',
          dark: '#7A2030',
          hover: '#C45A6E',
        },
        golden: {
          DEFAULT: '#E1C88C',
          dark: '#A89050',
        },
        surface: {
          dark: '#111111',
          card: '#171717',
          elevated: '#1A1A1A',
        },
        muted: '#7A7A7A',
      },
    },
  },
  plugins: [],
};
