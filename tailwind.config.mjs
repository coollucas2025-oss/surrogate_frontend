/* findsurrogate-frontend\tailwind.config.mjs */
/** @type {import('tailwindcss').Config} */
const config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    screens: {
      xs: "390px",
      sm: "576px",
      md: "768px",
      lg: "992px",
      llg: "1100px",
      xl: "1200px",
      "2xl": "1320px",
    },
    extend: {
      container: {
        center: true,
        padding: "1rem",
      },
      colors: {
        "bright-turquoise": "#1AA6B7",
        "bright-cyan": "#00C9D4",
        "coral-red": "#FF414D",
        "deep-blue": "#00415C",
        "dark-teal": "#002D40",
        "ui-green": "#16A34A",
        "ui-gray": {
          100: "#F4F4F4",
          200: "#EAEAEA",
          300: "#B0B0B0",
          400: "#888888",
          500: "#4F4F4F",
          600: "#000000",
        },
        "dark-gray": "#D0D5DD",
        "ui-yellow": "#FFBF19",
        primary: "#4CC3D0",
        secondary: "#2C3234",
        shadow: "#00000026",
        lightblack: "#393841",
        red: "#9D1B1E",
        lightblue: "#D2E8F9",
        darkGray: "#2E2B2B",
        secondaryText: "#8A8A8A",
        success: "#22C55E",
        failure: "#F4644A",
        imageBg: "#196EAF",
        blue: "#196EAF",
        blue50: "#196EAF50",
        green: "#22C55E",
        green50: "#22C55E50",
      },
      fontFamily: {
        cabinetGrotesk: "var(--cabinet-grotesk)",
        satoshi: "var(--satoshi)",
      },
      animation: {
        header: "header 0.3s ease-in-out",
      },
      keyframes: {
        header: {
          "0%": {
            transform: "translateY(-20px)",
          },
          "100%": {
            transform: "translateY(0)",
          },
        },
      },
    },
  },
  plugins: [],
};

export default config;
