export default {
  plugins: {
    // Tailwind CSS v4 is now handled entirely by @tailwindcss/vite in vite.config.js
    // We removed the legacy 'tailwindcss: {}' postcss plugin mapping to fix the error.
    autoprefixer: {},
  },
}
