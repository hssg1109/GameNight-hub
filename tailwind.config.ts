import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        shelf: {
          wood: "#8B5E3C",
          "wood-dark": "#5C3D1E",
          "wood-light": "#C4956A",
          cream: "#FBF6EE",
          warm: "#F5ECD7",
          text: "#2D1B0E",
          "text-muted": "#7A5C44",
          accent: "#D4763B",
          "accent-dark": "#B85E2A",
          green: "#4A7C59",
          "green-light": "#6BAF7E",
        },
      },
      fontFamily: {
        sans: ["var(--font-noto)", "sans-serif"],
      },
      boxShadow: {
        card: "0 4px 6px -1px rgba(90,50,15,0.15), 0 2px 4px -1px rgba(90,50,15,0.1)",
        "card-hover": "0 10px 25px -3px rgba(90,50,15,0.2), 0 4px 6px -2px rgba(90,50,15,0.1)",
      },
    },
  },
  plugins: [],
};

export default config;
