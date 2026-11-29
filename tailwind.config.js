/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'Cambria', 'Times New Roman', 'serif'],
        sans: ['system-ui', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'sans-serif'],
      },
      colors: {
        paper: {
          50: '#fdfcfb',
          100: '#fbf9f4',
          200: '#f5f1e6',
          300: '#efe4cb',
          400: '#e9d8aa',
          500: '#e2cc9b',
        },
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-out forwards',
        'fade-out': 'fadeOut 0.3s ease-out forwards',
        'cursor-hide': 'cursorHide 0.4s ease-out forwards',
        'cursor-show': 'cursorShow 0.3s ease-out forwards',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        fadeOut: {
          '0%': { opacity: '1' },
          '100%': { opacity: '0' },
        },
        cursorHide: {
          '0%': { cursor: 'auto' },
          '100%': { cursor: 'none' },
        },
        cursorShow: {
          '0%': { cursor: 'none' },
          '100%': { cursor: 'auto' },
        },
      },
    },
  },
  plugins: [],
}