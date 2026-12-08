import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";

/**
 * NIVASA — Architectural Dusk design tokens.
 * Source of truth: PRD §05 + Stitch `nivasa_design_system.md`.
 *
 * Two layers:
 *  1. Brand tokens (obsidian, travertine, champagne-brass…) used by our own components.
 *  2. shadcn-style semantic tokens (background, primary, border…) mapped onto the brand
 *     palette in globals.css, so 21st.dev components inherit NIVASA styling automatically.
 */
const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        // Brand palette
        obsidian: "#0E0D0B",
        travertine: "#E8DFD0",
        "champagne-brass": "#C9A86A",
        "smoked-walnut": "#4A3628",
        "ash-linen": "#B8B2A7",
        // Stitch extended surface scale
        "surface-low": "#24211E",
        "surface-mid": "#383430",
        "surface-high": "#4D4843",
        "on-surface": "#F5F0EC",
        "on-surface-variant": "#D0C5B5",
        "outline-variant": "#4D463A",

        // Semantic (shadcn / 21st.dev compatible)
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
      },
      fontSize: {
        "display-lg": ["72px", { lineHeight: "78px", letterSpacing: "0.5px", fontWeight: "300" }],
        "display-lg-mobile": ["32px", { lineHeight: "38px", letterSpacing: "0.25px", fontWeight: "300" }],
        "headline-lg": ["56px", { lineHeight: "62px", letterSpacing: "0.5px", fontWeight: "300" }],
        "headline-lg-mobile": ["30px", { lineHeight: "36px", letterSpacing: "0.25px", fontWeight: "300" }],
        "headline-md": ["40px", { lineHeight: "46px", letterSpacing: "0.4px", fontWeight: "300" }],
        "headline-md-mobile": ["26px", { lineHeight: "32px", letterSpacing: "0.2px", fontWeight: "300" }],
        "title-md": ["22px", { lineHeight: "28px", letterSpacing: "0.2px", fontWeight: "300" }],
        "body-lg": ["16px", { lineHeight: "26px", letterSpacing: "0.2px", fontWeight: "400" }],
        "body-md": ["14px", { lineHeight: "22px", letterSpacing: "0.2px", fontWeight: "400" }],
        "label-lg": ["12px", { lineHeight: "16px", letterSpacing: "2.4px", fontWeight: "500" }],
        "label-sm": ["11px", { lineHeight: "14px", letterSpacing: "2.2px", fontWeight: "500" }],
      },
      spacing: {
        "gutter-xs": "4px",
        "gutter-sm": "8px",
        "gutter-md": "16px",
        "gutter-lg": "24px",
        "gutter-xl": "32px",
        section: "48px",
        "page-margin": "48px",
        "page-margin-mobile": "24px",
      },
      borderRadius: {
        none: "0px",
        sm: "2px",
        DEFAULT: "0px",
        md: "var(--radius)",
        lg: "var(--radius)",
        full: "9999px",
      },
      transitionDuration: {
        "hover-ease": "600ms",
        "scene-cut": "900ms",
      },
      transitionTimingFunction: {
        "hover-ease": "cubic-bezier(0.22, 1, 0.36, 1)",
        "scene-cut": "cubic-bezier(0.16, 1, 0.3, 1)",
      },
      maxWidth: {
        frame: "1440px",
      },
    },
  },
  plugins: [animate],
};

export default config;
