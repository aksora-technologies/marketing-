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
          electric: "#2D24B8",
          light: "#F4F3EE",
          cyan: "#B9B4FF",
          violet: "#B9B4FF",
          yellow: "#3B31DE",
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
        display: ['"Newsreader"', "Georgia", "serif"],
        sans: ['"Instrument Sans"', "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "monospace"],
      },
      borderRadius: {
        card: "12px",
        "card-lg": "12px",
      },
    },
  },
  plugins: [],
};
