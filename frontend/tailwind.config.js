/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cricket: {
          green: '#1a472a',
          pitch: '#c4a44a',
          sky: '#87CEEB',
        }
      }
    },
  },
  plugins: [],
}
