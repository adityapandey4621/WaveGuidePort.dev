/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        obsidian: "#0B0F14",
        panel: "#121821",
        hairline: "#1E293B",
        cyan: "#38BDF8",
        emerald: "#10B981"
      },
      fontFamily: {
        sans: ["Inter Display", "Inter", "system-ui", "sans-serif"],
        serif: ["Bodoni Moda", "Didot", "Bodoni 72", "Playfair Display", "Times New Roman", "serif"],
        mono: ["JetBrains Mono", "Consolas", "monospace"]
      }
    }
  },
  plugins: []
};
