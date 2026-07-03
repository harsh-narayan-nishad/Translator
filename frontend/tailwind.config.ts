import type { Config } from "tailwindcss";

/**
 * Design tokens for the demo page (the floating translator popup itself
 * is styled with hand-authored CSS in app/globals.css, since its
 * glassmorphism/gradient/animation needs are easier to express precisely
 * there — see the "tp-*" classes and CSS custom properties defined near
 * the bottom of that file).
 */
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  darkMode: "media",
  theme: {
    extend: {
      colors: {
        ink: "#1C1B29",
        "ink-soft": "#5B5876",
        wash: {
          start: "#EEF2FF",
          end: "#F5F3FF",
        },
        accent: {
          from: "#5B5FEF",
          to: "#8B5CF6",
        },
      },
      fontFamily: {
        sans: [
          "var(--font-sans)",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};

export default config;
