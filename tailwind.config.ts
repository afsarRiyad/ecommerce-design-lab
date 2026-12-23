import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
    "./data/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      // Theme colours read CSS variables (RGB triplets in app/globals.css) so `html.dark` can flip them.
      colors: {
        "green-950": "rgb(var(--green-950) / <alpha-value>)",
        "green-900": "rgb(var(--green-900) / <alpha-value>)",
        "green-800": "rgb(var(--green-800) / <alpha-value>)",
        "green-700": "rgb(var(--green-700) / <alpha-value>)",
        "green-600": "rgb(var(--green-600) / <alpha-value>)",
        lime: "rgb(var(--lime) / <alpha-value>)",
        paper: "rgb(var(--paper) / <alpha-value>)",
        danger: "rgb(var(--danger) / <alpha-value>)",
        mint: "rgb(var(--mint) / <alpha-value>)",
        ink: "rgb(var(--ink) / <alpha-value>)",
        white: "rgb(var(--white) / <alpha-value>)",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-anton)", "Arial Narrow", "Helvetica", "sans-serif"],
        serif: ["var(--font-instrument)", "Georgia", "serif"],
        mono: ["var(--font-jetbrains)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      transitionTimingFunction: {
        spring: "cubic-bezier(0.34, 1.56, 0.64, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
