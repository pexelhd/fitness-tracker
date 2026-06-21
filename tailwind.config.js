/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './components/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        bg: '#0e0f12',
        card: '#181a1f',
        border: '#2a2c33',
        muted: '#7a7f8e',
        accent: '#c8f135',
      },
    },
  },
  plugins: [],
};
