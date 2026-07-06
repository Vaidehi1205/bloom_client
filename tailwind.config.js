/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bloom: {
          pink: '#FFDCDC',       // soft pink accent / highlights / active states
          bg: '#FFF2EB',         // warm off-white primary background
          peach: '#FFE8CD',      // light peach secondary background / cards
          tan: '#FFD6BA',        // warm tan buttons / borders / emphasis
          charcoal: '#2B2523',   // dark readable neutral for high-contrast text
        }
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
