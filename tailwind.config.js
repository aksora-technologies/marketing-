/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: {
          950: "#071630",
          900: "#102A56",
          800: "#173973",
        },
        brand: {
          blue: "#2563EB",
          entnt: "#3B31DE",
          electric: "#3B82F6",
          light: "#EAF3FF",
          cyan: "#20C5D5",
          violet: "#9274FF",
          yellow: "#FFD84D",
          coral: "#FF715B",
        },
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', "system-ui", "sans-serif"],
        sans: ['"Inter"', "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "monospace"],
      },
      borderRadius: {
        card: "22px",
        "card-lg": "28px",
      },
    },
  },
  plugins: [],
};
