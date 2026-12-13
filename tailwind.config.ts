import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#090D16",
        panel: "#111827",
        line: "#1F2937",
        accent: "#3B82F6",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 70px rgba(59, 130, 246, 0.12)",
      },
    },
  },
  plugins: [],
};

export default config;
