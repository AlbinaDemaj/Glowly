/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        milk: "#FAF8F5",
        shell: "#F2EEE8",
        haze: "#E4E4EC",
        navy: "#14213D",
        deep: "#22335C",
        soft: "#6B7189",
        blush: "#F7D3D7",
        aqua: "#C4EEF4",
        butter: "#F3EFC9",
        ocean: { DEFAULT: "#2B59C3", dark: "#1F45A0" },
        mint: "#2F9E72",
      },
      fontFamily: {
        display: ["'Bricolage Grotesque'", "system-ui", "sans-serif"],
        sans: ["'DM Sans'", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(20,33,61,.05), 0 16px 34px -18px rgba(20,33,61,.22)",
        lift: "0 30px 60px -25px rgba(20,33,61,.4)",
      },
      keyframes: {
        "fade-in": { from: { opacity: 0 }, to: { opacity: 1 } },
        kenburns: { from: { transform: "scale(1.08)" }, to: { transform: "scale(1)" } },
        float: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-10px)" } },
        marquee: { from: { transform: "translateX(0)" }, to: { transform: "translateX(-50%)" } },
      },
      animation: { "fade-in": "fade-in .4s ease-out both", kenburns: "kenburns 9s ease-out both", float: "float 6s ease-in-out infinite", marquee: "marquee 30s linear infinite" },
    },
  },
  plugins: [],
};
