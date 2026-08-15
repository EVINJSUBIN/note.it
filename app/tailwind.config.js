/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class', // Manual toggle for the matte dark theme
  theme: {
    extend: {
      colors: {
        dark: {
          DEFAULT: '#121212',
          surface: '#1E1E1E',
          border: '#333333'
        },
        light: {
          DEFAULT: '#F9F9F9',
          surface: '#FFFFFF',
          border: '#E5E5E5'
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
