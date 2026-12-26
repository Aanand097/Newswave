/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        wave: {
          navy: "#142B4D",
          blue: "#2563EB",
          orange: "#F59E0B",
          bg: "#F8FAFC",
          text: "#1E293B",
          muted: "#64748B",
          lavender: "#F3F0FF",
          softBlue: "#EFF6FF",
        },
      },
      fontFamily: {
        sans: ['"Inter"', '"Noto Sans Devanagari"', "system-ui", "sans-serif"],
        devanagari: ['"Noto Sans Devanagari"', '"Inter"', "sans-serif"],
      },
      boxShadow: {
        soft: "0 2px 12px -2px rgba(20, 43, 77, 0.06), 0 1px 3px -1px rgba(20, 43, 77, 0.04)",
        card: "0 4px 20px -4px rgba(20, 43, 77, 0.08), 0 2px 6px -2px rgba(20, 43, 77, 0.04)",
      },
    },
  },
  plugins: [],
};
