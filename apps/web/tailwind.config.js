/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
    "../../packages/ui/src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-cal-sans)", "var(--font-inter)", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "monospace"],
      },
      colors: {
        // Mood-adaptive design tokens (set via CSS vars per mood)
        "vibe-primary": "var(--vibe-primary)",
        "vibe-secondary": "var(--vibe-secondary)",
        "vibe-accent": "var(--vibe-accent)",
        "vibe-bg": "var(--vibe-bg)",
        "vibe-text": "var(--vibe-text)",
        "vibe-glow": "var(--vibe-glow)",
        // Base dark palette
        dark: {
          950: "#050507",
          900: "#0A0A0F",
          800: "#111118",
          700: "#1A1A24",
          600: "#242430",
          500: "#2E2E3E",
        },
        // Static accent
        brand: {
          violet: "#8B5CF6",
          pink: "#EC4899",
          cyan: "#06B6D4",
          amber: "#F59E0B",
        },
      },
      animation: {
        "glow-pulse": "glow-pulse 3s ease-in-out infinite",
        "float": "float 6s ease-in-out infinite",
        "slide-up": "slide-up 0.4s ease-out",
        "fade-in": "fade-in 0.3s ease-out",
        "spin-slow": "spin 8s linear infinite",
        "breathing": "breathing 4s ease-in-out infinite",
      },
      keyframes: {
        "glow-pulse": {
          "0%, 100%": { opacity: "0.6" },
          "50%": { opacity: "1" },
        },
        "float": {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-12px)" },
        },
        "slide-up": {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "breathing": {
          "0%, 100%": { transform: "scale(1)", opacity: "0.8" },
          "50%": { transform: "scale(1.15)", opacity: "1" },
        },
      },
      backgroundImage: {
        "noise": "url('/noise.svg')",
        "vibe-gradient": "var(--vibe-gradient)",
      },
      boxShadow: {
        "glow-sm": "0 0 10px var(--vibe-glow)",
        "glow-md": "0 0 25px var(--vibe-glow)",
        "glow-lg": "0 0 50px var(--vibe-glow)",
        "vibe": "0 0 40px var(--vibe-glow), inset 0 0 40px rgba(0,0,0,0.5)",
      },
      backdropBlur: {
        xs: "2px",
      },
    },
  },
  plugins: [],
};
