/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        'antonio': ['Antonio', 'sans-serif'], 
      },
      colors: {
        lcars: {
          bg: '#000000',
          blue: '#99ccff',
          orange: '#ff9900',
          red: '#cc6666',
          pink: '#ff9999',
          yellow: '#ffff66',
          tan: '#ffcc66',
          purple: '#cc99cc'
        }
      }
    },
  },
  plugins: [],
}