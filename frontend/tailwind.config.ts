import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: ["var(--font-serif)", "serif"],
        sans: ["var(--font-sans)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      colors: {
        bg: {
          DEFAULT: "#0a0a0f",
          surface: "#13131c",
        },
        accent: {
          pink: "#ff4ecb",
          purple: "#7c3aed",
          blue: "#3b82f6",
        },

        // TuneLab palette — used for the new light, colorful "lab" look
        lab: {
          bg: "#F4F1FC",
          card: "#FFFFFF",
          ink: "#1A1730",
          muted: "#6B6580",

          teal: "#1D9E75",
          "teal-light": "#9FE1CB",
          "teal-dark": "#0F6E56",

          pink: "#D4537E",
          "pink-light": "#ED93B1",
          "pink-dark": "#993556",

          amber: "#FAC775",
          "amber-dark": "#412402",

          green: "#639922",
          "green-dark": "#3B6D11",

          coral: "#F0997B",
          "coral-dark": "#4A1B0C",
        },
      },
      backgroundImage: {
        "gradient-melody":
          "linear-gradient(135deg, #ff4ecb 0%, #7c3aed 50%, #3b82f6 100%)",
      },
      animation: {
        "gradient-x": "gradient-x 8s ease infinite",
        float: "float 6s ease-in-out infinite",
      },
      keyframes: {
        "gradient-x": {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-12px)" },
        },
      },
      backdropBlur: {
        xs: "2px",
      },
    },
  },
  plugins: [],
};

export default config;