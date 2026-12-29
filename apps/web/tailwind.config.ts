import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          midnight: "#071A1F",
          deep: "#0A2025",
          card: "#102B30",
          border: "#1E3A3F",
          mint: "#2DD4A8",
          "mint-hover": "#20B88F",
          coral: "#FF6B5F",
          main: "#F8FAFC",
          muted: "#94A3B8",
          success: "#34D399",
          error: "#F87171",
        },
      },
      fontFamily: {
        serif: ["var(--font-playfair)", "Georgia", "serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        script: ["var(--font-dancing)", "cursive"],
      },
      backgroundImage: {
        "mint-gradient": "linear-gradient(135deg, #2DD4A8 0%, #20B88F 100%)",
        "hero-glow":
          "radial-gradient(ellipse 80% 60% at 50% 0%, rgba(45, 212, 168, 0.12) 0%, transparent 55%)",
      },
      boxShadow: {
        mint: "0 4px 28px rgba(45, 212, 168, 0.2)",
        glass: "0 8px 32px rgba(0, 0, 0, 0.35)",
      },
    },
  },
  plugins: [],
};
export default config;
