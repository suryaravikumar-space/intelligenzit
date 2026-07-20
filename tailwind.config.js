/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      animation: {
        'pulse-slow': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      colors: {
        // ChatGPT-style near-black dark theme, used in place of Tailwind's
        // default (blue-tinted) gray-700/800/900 across the app.
        nightbg: '#000000',
        nightsurface: '#2a2a2a',
        nightmid: '#383838',
        nightlight: '#4a4a4a',
      },
    },
  },
  plugins: [],
};
