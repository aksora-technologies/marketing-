/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: {
          950: "#0B0B14",
          900: "#15152A",
          800: "#1E1880",
        },
        brand: {
          blue: "#3B31DE",
          entnt: "#3B31DE",
          electric: "#5249F5",
          light: "#F4F3EE",
          cyan: "#B9B4FF",
          violet: "#B9B4FF",
          yellow: "#B9B4FF",
          coral: "#3B31DE",
        },
        entnt: {
          ink: "#0B0B14",
          ink2: "#15152A",
          paper: "#F4F3EE",
          blue: "#3B31DE",
          deep: "#1E1880",
          lilac: "#B9B4FF",
          muted: "#8A8AA0",
          line: "#2A2A40",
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
