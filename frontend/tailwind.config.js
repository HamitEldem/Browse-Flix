/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        netflix: {
          red: '#E50914',
          darkRed: '#B81D1D',
          black: '#141414',
          darkGray: '#181818',
          gray: '#333333',
          lightGray: '#B3B3B3',
          white: '#FFFFFF'
        }
      },
      fontFamily: {
        'netflix': ['Netflix Sans', 'Helvetica Neue', 'Segoe UI', 'Roboto', 'Ubuntu', 'sans-serif'],
      },
      backgroundImage: {
        'netflix-gradient': 'linear-gradient(to bottom, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.9) 100%)',
        'hero-gradient': 'linear-gradient(77deg, rgba(0,0,0,.6) 0, transparent 85%)'
      }
    },
  },
  plugins: [],
}