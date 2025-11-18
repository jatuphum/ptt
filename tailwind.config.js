/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ptt: {
          blue: '#0066CC',
          gold: '#FFD700',
          dark: '#1a1a2e',
        }
      }
    },
  },
  plugins: [],
}
