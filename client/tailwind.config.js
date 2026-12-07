/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#1E3A8A',
          hover: '#1E40AF',
          light: '#3B82F6',
          dark: '#172554',
          container: '#0F275B',
        },
        secondary: {
          DEFAULT: '#006398',
          hover: '#0284C7',
          light: '#38BDF8',
        },
        surface: '#FFFFFF',
        background: '#F8FAFC',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
