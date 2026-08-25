/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          light: '#6366f1', // Indigo
          DEFAULT: '#4f46e5',
          dark: '#3730a3',
        },
        darkBg: {
          DEFAULT: '#0f172a', // Slate 900
          card: '#1e293b', // Slate 800
          border: '#334155', // Slate 700
        }
      },
    },
  },
  plugins: [],
}
