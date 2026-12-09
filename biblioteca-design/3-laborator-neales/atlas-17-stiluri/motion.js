// Mișcarea comună a machetelor: elementele .rv apar o singură dată la intrarea în ecran.
// Fără mișcare la „prefers-reduced-motion” sau cu ?static în adresă (folosit la capturile pe toată pagina).
(function () {
  const still = location.search.includes("static") || matchMedia("(prefers-reduced-motion: reduce)").matches
  window.MO = !still
  if (still) { document.documentElement.classList.add("still"); return }
  document.documentElement.classList.add("mo")
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target) } }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" })
  document.querySelectorAll(".rv").forEach((el) => io.observe(el))
})()
