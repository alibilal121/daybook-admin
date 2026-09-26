/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Shared design tokens (light), same values as daybook-web
        // (src/index.css) and the app (lib/theme/tokens.dart).
        ink:     '#10201C',   // primary text
        slate:   '#5F7069',   // muted text
        mute:    '#7A8B84',   // faint text, icons
        line:    '#DDE4DF',   // borders
        surface: '#FFFFFF',   // cards
        paper:   '#F1F4F0',   // page background
        raised:  '#F4F7F3',   // hover fills
        pine:    '#2B6E63',   // primary
        success: '#16A34A',
        warning: '#F59E0B',
        danger:  '#E11D48',
        info:    '#0EA5E9',
        accent:  '#F97316',
      },
      fontFamily: {
        sans: ['Rubik', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
