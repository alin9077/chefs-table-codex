import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
    "./content/**/*.{md,mdx}",
  ],
  theme: {
    extend: {
      borderRadius: {
        xl: "var(--radius-xl)",
        lg: "var(--radius-l)",
        md: "var(--radius-m)",
        sm: "var(--radius-s)",
        pill: "999px",
      },
      colors: {
        background: "hsl(var(--md-sys-color-surface) / <alpha-value>)",
        foreground: "hsl(var(--md-sys-color-on-surface) / <alpha-value>)",
        card: {
          DEFAULT:
            "hsl(var(--md-sys-color-surface-container) / <alpha-value>)",
          foreground:
            "hsl(var(--md-sys-color-on-surface-variant) / <alpha-value>)",
        },
        popover: {
          DEFAULT:
            "hsl(var(--md-sys-color-surface-container-high) / <alpha-value>)",
          foreground:
            "hsl(var(--md-sys-color-on-surface) / <alpha-value>)",
        },
        input: "hsl(var(--md-sys-color-surface-container-highest) / <alpha-value>)",
        primary: {
          DEFAULT: "hsl(var(--md-sys-color-primary) / <alpha-value>)",
          foreground: "hsl(var(--md-sys-color-on-primary) / <alpha-value>)",
          container:
            "hsl(var(--md-sys-color-primary-container) / <alpha-value>)",
          onContainer:
            "hsl(var(--md-sys-color-on-primary-container) / <alpha-value>)",
        },
        secondary: {
          DEFAULT: "hsl(var(--md-sys-color-secondary) / <alpha-value>)",
          foreground: "hsl(var(--md-sys-color-on-secondary) / <alpha-value>)",
          container:
            "hsl(var(--md-sys-color-secondary-container) / <alpha-value>)",
          onContainer:
            "hsl(var(--md-sys-color-on-secondary-container) / <alpha-value>)",
        },
        tertiary: {
          DEFAULT: "hsl(var(--md-sys-color-tertiary) / <alpha-value>)",
          foreground: "hsl(var(--md-sys-color-on-tertiary) / <alpha-value>)",
          container:
            "hsl(var(--md-sys-color-tertiary-container) / <alpha-value>)",
          onContainer:
            "hsl(var(--md-sys-color-on-tertiary-container) / <alpha-value>)",
        },
        success: {
          DEFAULT: "hsl(var(--md-sys-color-success) / <alpha-value>)",
          foreground: "hsl(var(--md-sys-color-on-success) / <alpha-value>)",
        },
        info: {
          DEFAULT: "hsl(var(--md-sys-color-info) / <alpha-value>)",
          foreground: "hsl(var(--md-sys-color-on-info) / <alpha-value>)",
        },
        warning: {
          DEFAULT: "hsl(var(--md-sys-color-warning) / <alpha-value>)",
          foreground: "hsl(var(--md-sys-color-on-warning) / <alpha-value>)",
        },
        destructive: {
          DEFAULT: "hsl(var(--md-sys-color-error) / <alpha-value>)",
          foreground: "hsl(var(--md-sys-color-on-error) / <alpha-value>)",
        },
        outline: "hsl(var(--md-sys-color-outline) / <alpha-value>)",
        outlineVariant: "hsl(var(--md-sys-color-outline-variant) / <alpha-value>)",
        surface: {
          DEFAULT: "hsl(var(--md-sys-color-surface) / <alpha-value>)",
          bright: "hsl(var(--md-sys-color-surface-bright) / <alpha-value>)",
          dim: "hsl(var(--md-sys-color-surface-dim) / <alpha-value>)",
          container:
            "hsl(var(--md-sys-color-surface-container) / <alpha-value>)",
          "container-high":
            "hsl(var(--md-sys-color-surface-container-high) / <alpha-value>)",
          "container-highest":
            "hsl(var(--md-sys-color-surface-container-highest) / <alpha-value>)",
          "container-low":
            "hsl(var(--md-sys-color-surface-container-low) / <alpha-value>)",
          "container-lowest":
            "hsl(var(--md-sys-color-surface-container-lowest) / <alpha-value>)",
          variant: "hsl(var(--md-sys-color-surface-variant) / <alpha-value>)",
        },
        scrim: "hsla(var(--md-sys-color-scrim) / 0.85)",
        inverseSurface:
          "hsl(var(--md-sys-color-inverse-surface) / <alpha-value>)",
        inverseOnSurface:
          "hsl(var(--md-sys-color-inverse-on-surface) / <alpha-value>)",
        ring: "hsl(var(--md-sys-color-primary) / <alpha-value>)",
        border: "hsl(var(--md-sys-color-outline-variant) / <alpha-value>)",
        muted: {
          DEFAULT: "hsl(var(--md-sys-color-muted) / <alpha-value>)",
          foreground: "hsl(var(--md-sys-color-on-muted) / <alpha-value>)",
        },
        accent: {
          DEFAULT: "hsl(var(--md-sys-color-accent) / <alpha-value>)",
          foreground: "hsl(var(--md-sys-color-on-accent) / <alpha-value>)",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "var(--font-body)", "system-ui"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "SFMono-Regular", "monospace"],
      },
      spacing: {
        "space-xs": "var(--md-sys-spacing-xs)",
        "space-sm": "var(--md-sys-spacing-sm)",
        "space-md": "var(--md-sys-spacing-md)",
        "space-lg": "var(--md-sys-spacing-lg)",
        "space-xl": "var(--md-sys-spacing-xl)",
      },
      boxShadow: {
        "elevation-1": "var(--md-sys-elevation-1)",
        "elevation-2": "var(--md-sys-elevation-2)",
        "elevation-3": "var(--md-sys-elevation-3)",
        "elevation-4": "var(--md-sys-elevation-4)",
        "elevation-5": "var(--md-sys-elevation-5)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        "fade-up": "fade-up 600ms cubic-bezier(0.2, 0.8, 0.2, 1) forwards",
        shimmer: "shimmer 2.4s linear infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
