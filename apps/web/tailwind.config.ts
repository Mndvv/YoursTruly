import type { Config } from "tailwindcss";

/* Colour scales are mapped onto the semantic CSS variables in theme.css so
 * every existing utility (and every opacity modifier) follows the theme. */
const token = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  darkMode: "class",
  content: [
    "./app/**/*.{vue,js,ts,jsx,tsx}",
    "./components/**/*.{vue,js,ts,jsx,tsx}",
    "./features/**/*.{vue,js,ts,jsx,tsx}",
    "./pages/**/*.{vue,js,ts,jsx,tsx}",
    "./plugins/**/*.{js,ts}",
    "./app.vue",
  ],
  theme: {
    extend: {
      colors: {
        bg: token("bg"),
        surface: {
          DEFAULT: token("surface"),
          2: token("surface-2"),
          3: token("surface-3"),
        },
        line: {
          DEFAULT: token("line"),
          strong: token("line-strong"),
        },
        fg: {
          DEFAULT: token("fg"),
          strong: token("fg-strong"),
          muted: token("fg-muted"),
          faint: token("fg-faint"),
        },
        brand: {
          DEFAULT: token("brand"),
          strong: token("brand-strong"),
          soft: token("brand-soft"),
          fg: token("brand-fg"),
          line: token("brand-line"),
          on: token("on-brand"),
        },
        accent: {
          DEFAULT: token("accent"),
          soft: token("accent-soft"),
          fg: token("accent-fg"),
          line: token("accent-line"),
          ink: token("accent-ink"),
        },
        danger: {
          DEFAULT: token("danger"),
          soft: token("danger-soft"),
          fg: token("danger-fg"),
          line: token("danger-line"),
        },
        ok: {
          DEFAULT: token("ok"),
          soft: token("ok-soft"),
          fg: token("ok-fg"),
          line: token("ok-line"),
        },
        info: { DEFAULT: token("info"), line: token("info-line") },
        // Neutral scale used by existing components
        gray: {
          100: token("fg-strong"),
          200: token("fg"),
          300: token("fg"),
          400: token("fg-muted"),
          500: token("fg-faint"),
          600: token("line-strong"),
          700: token("surface-3"),
          800: token("surface-2"),
          850: token("surface-2"),
          900: token("surface"),
          950: token("bg"),
        },
        violet: {
          200: token("brand-fg"),
          300: token("brand-fg"),
          400: token("brand-fg"),
          500: token("brand"),
          600: token("brand"),
          700: token("brand-strong"),
          800: token("brand-line"),
          950: token("brand-soft"),
        },
        amber: {
          200: token("accent-fg"),
          300: token("accent-fg"),
          400: token("accent-fg"),
          500: token("accent"),
          600: token("accent-line"),
          700: token("accent-line"),
          800: token("accent-line"),
          950: token("accent-soft"),
        },
        red: {
          300: token("danger-fg"),
          400: token("danger-fg"),
          500: token("danger"),
          600: token("danger"),
          800: token("danger-line"),
          950: token("danger-soft"),
        },
        rose: {
          300: token("danger-fg"),
          400: token("danger-fg"),
          500: token("danger"),
          600: token("danger"),
          800: token("danger-line"),
        },
        emerald: {
          300: token("ok-fg"),
          400: token("ok-fg"),
          500: token("ok"),
          600: token("ok"),
          700: token("ok-line"),
          950: token("ok-soft"),
        },
        sky: { 300: token("info"), 700: token("info-line") },
        yellow: {
          300: token("accent-fg"),
          400: token("accent"),
          500: token("accent"),
          950: token("accent-soft"),
        },
      },
      fontFamily: {
        sans: ['"Geist Variable"', "Geist", "system-ui", "sans-serif"],
        display: [
          '"Bricolage Grotesque Variable"',
          '"Bricolage Grotesque"',
          "system-ui",
          "sans-serif",
        ],
      },
      borderRadius: { lg: "10px", xl: "14px", "2xl": "18px", "3xl": "26px" },
      boxShadow: {
        card: "var(--shadow-card)",
        lift: "var(--shadow-lift)",
      },
      transitionTimingFunction: {
        out: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
      keyframes: {
        rise: {
          from: { opacity: "0", transform: "translateY(10px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "word-pop": {
          "0%": { transform: "scale(0.96)" },
          "60%": { transform: "scale(1.04)" },
          "100%": { transform: "scale(1)" },
        },
      },
      animation: {
        rise: "rise 420ms cubic-bezier(0.22, 1, 0.36, 1) both",
        "word-pop": "word-pop 220ms cubic-bezier(0.22, 1, 0.36, 1)",
      },
    },
  },
  plugins: [],
} satisfies Config;
