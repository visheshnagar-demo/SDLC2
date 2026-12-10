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
          DEFAULT: '#01284b',
          foreground: '#ffffff',
          container: '#1e3e62',
        },
        secondary: {
          DEFAULT: '#525f75',
          foreground: '#ffffff',
        },
        background: '#f8f9ff',
        surface: {
          DEFAULT: '#f8f9ff',
          lowest: '#ffffff',
        },
        'on-background': '#0b1c30',
        'on-surface': '#0b1c30',
        'on-primary': '#ffffff',
        'text-primary': '#0b1c30',
        'text-secondary': '#43474e',
        'outline-variant': '#c3c6cf',
        error: '#ba1a1a',
        success: '#065f46',
        warning: '#ebc07d',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
