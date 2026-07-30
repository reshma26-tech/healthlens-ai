/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        base: {
          950: "#05070D",
          900: "#0A0F1A",
          800: "#101827",
          700: "#1A2333",
        },
        lens: {
          cyan: "#22D3EE",
          violet: "#7C7FFB",
          indigo: "#6366F1",
        },
        verdict: {
          true: "#34D399",
          partial: "#FBBF24",
          false: "#FB7185",
          unknown: "#94A3B8",
        },
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        body: ["'Inter'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      backgroundImage: {
        "lens-radial":
          "radial-gradient(circle at 50% 40%, rgba(34,211,238,0.18), rgba(124,127,251,0.10) 35%, rgba(5,7,13,0) 70%)",
        "grid-lines":
          "linear-gradient(rgba(148,163,184,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.06) 1px, transparent 1px)",
      },
      boxShadow: {
        glass: "0 8px 32px 0 rgba(0,0,0,0.35)",
        glow: "0 0 40px rgba(34,211,238,0.25)",
      },
      animation: {
        "spin-slow": "spin 14s linear infinite",
        "spin-slower": "spin 22s linear infinite reverse",
        "pulse-slow": "pulse 3.5s cubic-bezier(0.4,0,0.6,1) infinite",
        float: "float 6s ease-in-out infinite",
        scan: "scan 2.2s ease-in-out infinite",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-14px)" },
        },
        scan: {
          "0%": { transform: "translateY(-100%)", opacity: 0 },
          "10%": { opacity: 1 },
          "90%": { opacity: 1 },
          "100%": { transform: "translateY(100%)", opacity: 0 },
        },
      },
    },
  },
  plugins: [],
};
