import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#ab3500",
          container: "#ff6b35",
          fixed: "#ffdbd0",
          "fixed-dim": "#ffb59d",
        },
        "on-primary": "#ffffff",
        "on-primary-container": "#5f1900",
        "on-primary-fixed": "#390c00",
        "on-primary-fixed-variant": "#832600",
        surface: {
          DEFAULT: "#fff8f6",
          dim: "#eed5cd",
          bright: "#fff8f6",
          variant: "#f7ddd5",
          container: "#ffe9e3",
          "container-low": "#fff1ed",
          "container-lowest": "#ffffff",
          "container-high": "#fde3db",
          "container-highest": "#f7ddd5",
        },
        "on-surface": "#261814",
        "on-surface-variant": "#594139",
        "inverse-surface": "#3c2d28",
        "inverse-on-surface": "#ffede8",
        outline: {
          DEFAULT: "#8d7168",
          variant: "#e1bfb5",
        },
        secondary: {
          DEFAULT: "#24619d",
          container: "#87bcfe",
          fixed: "#d2e4ff",
          "fixed-dim": "#a1c9ff",
        },
        "on-secondary": "#ffffff",
        "on-secondary-container": "#004b84",
        "on-secondary-fixed": "#001c37",
        "on-secondary-fixed-variant": "#004880",
        tertiary: {
          DEFAULT: "#00677e",
          container: "#00a7cb",
          fixed: "#b5ebff",
          "fixed-dim": "#59d5fb",
        },
        "on-tertiary": "#ffffff",
        "on-tertiary-container": "#003744",
        "on-tertiary-fixed": "#001f28",
        "on-tertiary-fixed-variant": "#004e60",
        error: {
          DEFAULT: "#ba1a1a",
          container: "#ffdad6",
        },
        "on-error": "#ffffff",
        "on-error-container": "#93000a",
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', "sans-serif"],
      },
      borderRadius: {
        DEFAULT: "0.25rem",
        lg: "0.5rem",
        xl: "0.75rem",
        full: "9999px",
      },
      fontSize: {
        "display-lg": ["32px", { lineHeight: "40px", letterSpacing: "-0.02em", fontWeight: "800" }],
        "headline-md": ["24px", { lineHeight: "32px", letterSpacing: "-0.01em", fontWeight: "700" }],
        "headline-sm": ["20px", { lineHeight: "28px", fontWeight: "700" }],
        "body-lg": ["16px", { lineHeight: "24px", fontWeight: "400" }],
        "body-md": ["14px", { lineHeight: "20px", fontWeight: "400" }],
        "label-bold": ["12px", { lineHeight: "16px", fontWeight: "700" }],
        "label-sm": ["12px", { lineHeight: "16px", fontWeight: "500" }],
      },
      spacing: {
        gutter: "16px",
        "stack-sm": "8px",
        "stack-md": "16px",
        "stack-lg": "24px",
        "section-gap": "40px",
        "container-margin": "20px",
      },
      boxShadow: {
        card: "0 4px 12px rgba(0,78,137,0.15)",
        "card-lg": "0 4px 24px rgba(0,78,137,0.08)",
        nav: "0 -4px 12px rgba(0,78,137,0.15)",
      },
    },
  },
  plugins: [],
};

export default config;
