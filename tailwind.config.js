/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Semantic tokens — aliases to the zinc scale used by the sidebar
        ink:     '#18181b',   // zinc-900  — primary text
        slate:   '#71717a',   // zinc-500  — muted text
        line:    '#e4e4e7',   // zinc-200  — borders
        surface: '#ffffff',   // white     — cards
        paper:   '#fafafa',   // zinc-50   — page bg
      },
    },
  },
  plugins: [],
}
