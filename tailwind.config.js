/** @type {import('tailwindcss').Config} */
// Semantic colors map to CSS variables in src/index.css, the one place colors are
// defined. Change values there, not here or in components.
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
        'border-strong': token('border-strong'),
        accent: token('accent'),
        'on-accent': token('on-accent'),
        danger: token('danger'),
        'on-danger': token('on-danger'),
      },
    },
  },
  plugins: [],
};
