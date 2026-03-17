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
        ink: "#111827",
        sand: "#fff7ed",
        coral: "#ff7a59",
        sea: "#0ea5e9",
        pine: "#0f766e",
      },
      boxShadow: {
        soft: "0 20px 60px rgba(15, 23, 42, 0.10)",
        card: "0 4px 24px rgba(15, 23, 42, 0.06)",
        "card-hover": "0 12px 40px rgba(15, 23, 42, 0.12)",
        glow: "0 0 40px rgba(255, 122, 89, 0.15)",
      },
      backgroundImage: {
        glow: "radial-gradient(circle at top, rgba(255, 122, 89, 0.24), transparent 45%), radial-gradient(circle at bottom right, rgba(14, 165, 233, 0.18), transparent 40%)",
      },
      animation: {
        float: "float 8s ease-in-out infinite",
        pulseSlow: "pulse 6s ease-in-out infinite",
        fadeInUp: "fadeInUp 0.5s ease-out forwards",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
        fadeInUp: {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
