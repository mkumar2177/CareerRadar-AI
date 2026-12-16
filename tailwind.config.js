/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: '#101b3c',
        blue: '#4778f5',
        ice: '#f3f6fc',
      },
    },
  },
  plugins: [],
};
