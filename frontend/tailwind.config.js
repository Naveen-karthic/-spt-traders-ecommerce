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
          DEFAULT: '#0f172a',
          light: '#1e293b',
        },
        accent: {
          DEFAULT: '#10b981', // Emerald 500 - Green
          light: '#34d399',
        },
        secondary: {
          DEFAULT: '#06b6d4', // Cyan 500 - Fresh complementary
          light: '#22d3ee',
        },
        background: '#f8fafc',
        surface: '#ffffff',
        text: {
          main: '#0f172a',
          muted: '#64748b',
        }
      }
    },
  },
  plugins: [],
}
