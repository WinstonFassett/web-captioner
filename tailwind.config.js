/** @type {import('tailwindcss').Config} */
// Semantic colors map to CSS variables in src/index.css. Values are placeholders
// until the color thread decides; change them there, not in components.
const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        background: token('background'),
        surface: token('surface'),
        foreground: token('foreground'),
        muted: token('muted'),
        border: token('border'),
        accent: token('accent'),
        danger: token('danger'),
      },
    },
  },
  plugins: [],
};
