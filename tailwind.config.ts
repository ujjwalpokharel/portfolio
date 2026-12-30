import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ground: "#e3e8ed",
        ink: "#14203a",
        muted: "#4c5a70",
        // "deep" is the same accent, dark enough for text and buttons
        signal: { DEFAULT: "#e63e1a", deep: "#b82c0e" },
      },
      minHeight: { 11: "2.75rem", 12: "3rem" },
    },
  },
  plugins: [],
};
export default config;
