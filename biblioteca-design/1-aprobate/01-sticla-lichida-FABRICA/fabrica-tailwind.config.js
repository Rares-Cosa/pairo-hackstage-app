// FABRICA — sistemul de design al adminului (Tailwind 3.4.17, construit pe Mac; pe Pi ajunge doar static/app.css)
module.exports = {
  content: ["./fabrica.py", "./static/admin.js"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Geist", "ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
        mono: ["Geist Mono", "ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      colors: {
        brand: { 300: "#fdba74", 400: "#fb923c", 500: "#f97316", 600: "#ea580c" },
      },
      keyframes: {
        intra: { "0%": { opacity: "0", transform: "translateY(6px)" }, "100%": { opacity: "1", transform: "none" } },
        stralucire: { "0%,100%": { opacity: ".55" }, "50%": { opacity: "1" } },
      },
      animation: { intra: "intra .45s cubic-bezier(.2,.7,.2,1) both", stralucire: "stralucire 2.4s ease-in-out infinite" },
      boxShadow: { card: "inset 0 1px 0 0 rgba(255,255,255,.04), 0 1px 2px rgba(0,0,0,.4)" },
    },
  },
};
