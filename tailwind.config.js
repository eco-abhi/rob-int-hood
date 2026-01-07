/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'rob-primary': '#8B5CF6',
        'rob-secondary': '#10B981',
        'rob-dark': '#1F2937',
      }
    },
  },
  plugins: [],
}

