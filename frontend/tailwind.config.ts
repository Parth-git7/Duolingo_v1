import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Brand palette (Duolingo's published color names)
        feather: { DEFAULT: "#58CC02", dark: "#58A700" },
        mask: "#89E219",
        macaw: { DEFAULT: "#1CB0F6", dark: "#1899D6" },
        cardinal: { DEFAULT: "#FF4B4B", dark: "#EA2B2B" },
        bee: { DEFAULT: "#FFC800", dark: "#E5B400" },
        fox: { DEFAULT: "#FF9600", dark: "#E08600" },
        beetle: { DEFAULT: "#CE82FF", dark: "#A568CC" },
        humpback: "#2B70C9",
        // Neutrals
        eel: "#4B4B4B",
        wolf: "#777777",
        hare: "#AFAFAF",
        swan: "#E5E5E5",
        polar: "#F7F7F7",
        // Theme-aware surfaces (defined in globals.css, flip in dark mode)
        surface: "rgb(var(--surface) / <alpha-value>)",
        "surface-2": "rgb(var(--surface-2) / <alpha-value>)",
        line: "rgb(var(--line) / <alpha-value>)",
        ink: "rgb(var(--ink) / <alpha-value>)",
        "ink-soft": "rgb(var(--ink-soft) / <alpha-value>)",
        correct: { bg: "rgb(var(--correct-bg) / <alpha-value>)", DEFAULT: "#58A700" },
        wrong: { bg: "rgb(var(--wrong-bg) / <alpha-value>)", DEFAULT: "#EA2B2B" },
      },
      fontFamily: {
        // Duolingo's "Feather Bold"/"DIN Rounded" are proprietary; Nunito is the closest open font.
        sans: ["Nunito", "DIN Round Pro", "system-ui", "sans-serif"],
      },
      borderRadius: { duo: "16px" },
      keyframes: {
        shake: {
          "0%,100%": { transform: "translateX(0)" },
          "20%,60%": { transform: "translateX(-6px)" },
          "40%,80%": { transform: "translateX(6px)" },
        },
        pop: {
          "0%": { transform: "scale(0.9)" },
          "60%": { transform: "scale(1.06)" },
          "100%": { transform: "scale(1)" },
        },
        "slide-up": {
          from: { transform: "translateY(100%)" },
          to: { transform: "translateY(0)" },
        },
        flicker: {
          "0%,100%": { transform: "scale(1) rotate(-2deg)" },
          "50%": { transform: "scale(1.08) rotate(2deg)" },
        },
        "flame-glow": {
          "0%,100%": { filter: "drop-shadow(0 0 8px rgba(255,150,0,0.5))" },
          "50%": { filter: "drop-shadow(0 0 26px rgba(255,200,0,0.95))" },
        },
        rise: {
          from: { opacity: "0", transform: "translateY(18px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        spark: {
          "0%": { opacity: "0", transform: "translateY(0) scale(0.5)" },
          "30%": { opacity: "1" },
          "100%": { opacity: "0", transform: "translateY(-80px) scale(1)" },
        },
        "wing-wave": {
          "0%,100%": { transform: "rotate(-6deg)" },
          "50%": { transform: "rotate(12deg)" },
        },
        "mascot-bob": {
          "0%,100%": { transform: "translateY(0) scale(1)" },
          "50%": { transform: "translateY(-4px) scale(1.02)" },
        },
        "mascot-celebrate": {
          "0%,100%": { transform: "translateY(0) scale(1)" },
          "40%": { transform: "translateY(-10px) scale(1.05) rotate(-3deg)" },
          "60%": { transform: "translateY(-6px) scale(1.03) rotate(3deg)" },
        },
        "mascot-think": {
          "0%,100%": { transform: "rotate(-2deg)" },
          "50%": { transform: "rotate(3deg) translateY(-3px)" },
        },
        "mascot-sad": {
          "0%,100%": { transform: "translateY(0) scaleY(1)" },
          "50%": { transform: "translateY(3px) scaleY(0.98)" },
        },
        "mascot-sleep": {
          "0%,100%": { transform: "scale(1)" },
          "50%": { transform: "scale(1.03, 0.98)" },
        },
        "ring-pulse": {
          "0%,100%": { transform: "scale(1)", opacity: "0.55" },
          "50%": { transform: "scale(1.14)", opacity: "1" },
        },
      },
      animation: {
        shake: "shake 0.35s ease-in-out",
        pop: "pop 0.25s ease-out",
        "slide-up": "slide-up 0.25s ease-out",
        flicker: "flicker 1.2s ease-in-out infinite",
        "flame-glow": "flame-glow 1.8s ease-in-out infinite",
        rise: "rise 0.45s ease-out both",
        spark: "spark 1.6s ease-out infinite",
        "wing-wave": "wing-wave 1.1s ease-in-out infinite",
        "mascot-bob": "mascot-bob 2.4s ease-in-out infinite",
        "mascot-celebrate": "mascot-celebrate 1.4s ease-in-out infinite",
        "mascot-think": "mascot-think 2.8s ease-in-out infinite",
        "mascot-sad": "mascot-sad 3s ease-in-out infinite",
        "mascot-sleep": "mascot-sleep 3.2s ease-in-out infinite",
        "ring-pulse": "ring-pulse 1.8s ease-in-out infinite",
      },
      
    },
  },
  plugins: [],
};
export default config;
