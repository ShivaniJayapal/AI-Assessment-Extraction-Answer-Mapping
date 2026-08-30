import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#1C1C1E",
        paper: "#F7F7F8",
        card: "#FFFFFF",
        border: "#E4E4E7",
        muted: "#8A8A8E",
        brand: {
          DEFAULT: "#E8622C",
          light: "#FBEAE1",
          dark: "#C94F1F",
        },
        good: {
          DEFAULT: "#1E9E5A",
          bg: "#E7F7EE",
        },
        bad: {
          DEFAULT: "#D9483C",
          bg: "#FCEAE8",
        },
        warn: {
          DEFAULT: "#D98A1E",
          bg: "#FDF2E2",
        },
      },
      fontFamily: {
        display: ["Sora", "Poppins", "system-ui", "sans-serif"],
        body: ["Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(28,28,30,0.04), 0 8px 24px rgba(28,28,30,0.06)",
        pop: "0 12px 32px rgba(232,98,44,0.18)",
      },
      keyframes: {
        pulseSlow: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.55" },
        },
        floatUp: {
          "0%": { transform: "translateY(6px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        highlightIn: {
          "0%": { opacity: "0", transform: "scale(0.97)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
      },
      animation: {
        pulseSlow: "pulseSlow 1.8s ease-in-out infinite",
        floatUp: "floatUp 0.35s ease-out",
        highlightIn: "highlightIn 0.25s ease-out",
      },
    },
  },
  plugins: [],
};
export default config;
