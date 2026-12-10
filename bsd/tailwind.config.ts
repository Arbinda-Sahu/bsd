import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        saffron: { 50: "#fff8eb", 100: "#feecc7", 400: "#fbb024", 500: "#f59e0b", 600: "#d97706" },
        maroon: { 700: "#7a1f2b", 800: "#651a24", 900: "#4a131a" },
        indigo: { 800: "#24315f", 900: "#1a2344" },
      },
    },
  },
  plugins: [],
} satisfies Config;
