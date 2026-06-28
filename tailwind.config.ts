import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#05070a",
        panel: "#0b1017",
        panelMuted: "#111824",
        border: "#213043",
        cyan: "#5eead4",
        blue: "#60a5fa",
        mint: "#86efac",
        amber: "#fbbf24",
        rose: "#fb7185",
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(94,234,212,0.12), 0 18px 70px rgba(9,18,30,0.45)",
      },
    },
  },
  plugins: [],
};

export default config;
