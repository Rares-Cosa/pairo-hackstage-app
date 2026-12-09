import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "1.5rem",
      screens: {
        "2xl": "1440px",
      },
    },
    extend: {
      // `bg-success/12` & co. (218 locuri) cer treapta 12 în scara de opacitate.
      // Tailwind 3 o are doar pe 10 și 15, deci fără ea fundalurile de status
      // nu se generau deloc (din 24.09, commit 28c15bb).
      opacity: {
        12: "0.12",
      },
      fontFamily: {
        // Space Grotesk doar pentru titluri — geometria lui mai stransa e ce
        // da senzatia de "panou de control" in PinoHub. Corpul ramane Plus
        // Jakarta Sans: are diacriticele romanesti mai bine desenate decat Inter.
        display: ["Space Grotesk", "Plus Jakarta Sans", "system-ui", "sans-serif"],
        sans: ["Plus Jakarta Sans", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
          /* `ink` = varianta pentru TEXT. Vezi src/index.css, stratul de cerneala. */
          ink: "hsl(var(--primary-ink))",
          hover: "hsl(var(--primary-hover))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
          /* `ink` = varianta pentru TEXT. Vezi src/index.css, stratul de cerneala. */
          ink: "hsl(var(--destructive-ink))",
        },
        warning: {
          DEFAULT: "hsl(var(--warning))",
          foreground: "hsl(var(--warning-foreground))",
          /* `ink` = varianta pentru TEXT. Vezi src/index.css, stratul de cerneala. */
          ink: "hsl(var(--warning-ink))",
        },
        info: {
          DEFAULT: "hsl(var(--info))",
          foreground: "hsl(var(--info-foreground))",
          /* `ink` = varianta pentru TEXT. Vezi src/index.css, stratul de cerneala. */
          ink: "hsl(var(--info-ink))",
        },
        success: {
          DEFAULT: "hsl(var(--success))",
          foreground: "hsl(var(--success-foreground))",
          /* `ink` = varianta pentru TEXT. Vezi src/index.css, stratul de cerneala. */
          ink: "hsl(var(--success-ink))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        /* Accentul categorial (mov). NU e o stare — vezi src/index.css. */
        "accent-alt": {
          DEFAULT: "hsl(var(--accent-alt))",
          foreground: "hsl(var(--accent-alt-foreground))",
          ink: "hsl(var(--accent-alt-ink))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        "card-elevated": {
          DEFAULT: "hsl(var(--card-elevated))",
          foreground: "hsl(var(--card-elevated-foreground))",
        },
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
        },
        /* Registrul CHIOSC — suprafete intentionat intunecate. Vezi src/index.css. */
        kiosk: {
          DEFAULT: "hsl(var(--kiosk))",
          surface: "hsl(var(--kiosk-surface))",
          border: "hsl(var(--kiosk-border))",
          foreground: "hsl(var(--kiosk-foreground))",
          muted: "hsl(var(--kiosk-muted))",
        },
        chart: {
          1: "hsl(var(--chart-1))",
          2: "hsl(var(--chart-2))",
          3: "hsl(var(--chart-3))",
          4: "hsl(var(--chart-4))",
          5: "hsl(var(--chart-5))",
        },
      },
      transitionTimingFunction: {
        smooth: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      boxShadow: {
        "eleazar": "0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)",
        "eleazar-md": "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)",
        "eleazar-lg": "0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)",
        "glow-emerald": "0 0 20px hsl(160 84% 39% / 0.3)",
        "glow-teal": "0 0 20px hsl(173 80% 40% / 0.3)",
        /* Coherent elevation scale (subtle -> strong), tuned for light & dark */
        "e1": "0 1px 2px 0 rgb(0 0 0 / 0.06)",
        "e2": "0 1px 2px 0 rgb(0 0 0 / 0.06), 0 2px 4px -1px rgb(0 0 0 / 0.08)",
        "e3": "0 2px 6px -1px rgb(0 0 0 / 0.10), 0 4px 12px -2px rgb(0 0 0 / 0.10)",
        "e4": "0 8px 24px -4px rgb(0 0 0 / 0.14), 0 4px 8px -2px rgb(0 0 0 / 0.10)",
        "e5": "0 16px 48px -8px rgb(0 0 0 / 0.20), 0 8px 16px -4px rgb(0 0 0 / 0.12)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "pulse-glow": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.7" },
        },
        "float": {
          "0%, 100%": { transform: "translateY(0) translateX(0)", opacity: "0.2" },
          "50%": { transform: "translateY(-20px) translateX(10px)", opacity: "0.5" },
        },
        "shimmer": {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "pulse-glow": "pulse-glow 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "float": "float 15s ease-in-out infinite",
        "shimmer": "shimmer 2s infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;