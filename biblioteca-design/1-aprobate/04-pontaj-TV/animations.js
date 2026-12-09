// Animatiile de pe ecranul de rezultat: SVG liniar, acelasi stil peste tot.
// Miscarea e in style.css (clasele .draw, .pop, .float etc.); aici doar desenul.
// Toate au viewBox 0 0 200 200 si folosesc currentColor + var(--accent).
(function () {
  const svg = (inner) => `<svg viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
  const d = (s) => `style="--d:${s}s"`;

  const sparks = (r1, r2) => Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4;
    const x1 = 100 + Math.cos(a) * r1, y1 = 100 + Math.sin(a) * r1;
    const x2 = 100 + Math.cos(a) * r2, y2 = 100 + Math.sin(a) * r2;
    return `<line class="spark" ${d(0.75 + i * 0.02)} x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`;
  }).join('');

  const ANIM = {
    check: svg(`
      <circle class="fill-soft pop" ${d(0)} cx="100" cy="100" r="70" stroke="none"/>
      <circle class="draw" ${d(0.05)} pathLength="1" cx="100" cy="100" r="70" transform="rotate(-90 100 100)"/>
      <path class="draw accent" ${d(0.45)} pathLength="1" d="M66 102 l24 24 l46 -52" stroke-width="10"/>
      ${sparks(84, 96)}`),

    sunrise: svg(`
      <defs><clipPath id="sky"><rect x="0" y="0" width="200" height="140"/></clipPath></defs>
      <g clip-path="url(#sky)"><g class="rise">
        <circle class="fill-accent" cx="100" cy="140" r="34" stroke="none"/>
        <g class="rays spin-slow">${Array.from({ length: 12 }, (_, i) => `<line x1="100" y1="84" x2="100" y2="70" transform="rotate(${i * 30} 100 140)"/>`).join('')}</g>
      </g></g>
      <path class="draw" ${d(0)} pathLength="1" d="M20 140 H180"/>
      <path class="draw soft" ${d(0.3)} pathLength="1" d="M50 160 H150"/>
      <path class="draw soft" ${d(0.45)} pathLength="1" d="M75 178 H125"/>`),

    coffee: svg(`
      <path class="draw" ${d(0)} pathLength="1" d="M52 92 h82 v34 a30 30 0 0 1 -30 30 h-22 a30 30 0 0 1 -30 -30 z"/>
      <path class="draw" ${d(0.35)} pathLength="1" d="M134 102 a16 16 0 0 1 0 32"/>
      <path class="draw soft" ${d(0.5)} pathLength="1" d="M38 172 h110"/>
      <path class="fill-accent pop" ${d(0.6)} d="M58 100 h70 v20 h-70 z" stroke="none" opacity=".85"/>
      <path class="steam" ${d(0.8)} d="M74 78 q-10 -12 0 -24 q10 -12 0 -24"/>
      <path class="steam" ${d(1.1)} d="M94 78 q-10 -12 0 -24 q10 -12 0 -24"/>
      <path class="steam" ${d(1.4)} d="M114 78 q-10 -12 0 -24 q10 -12 0 -24"/>`),

    tree: svg(`
      <path class="draw soft" ${d(0)} pathLength="1" d="M30 176 H170"/>
      <path class="grow" ${d(0.15)} d="M100 176 V112 M100 138 l-18 -14 M100 126 l16 -12" stroke-width="8"/>
      <circle class="fill-accent pop" ${d(0.6)} cx="100" cy="84" r="36" stroke="none"/>
      <circle class="fill-accent pop" ${d(0.75)} cx="70" cy="104" r="24" stroke="none" opacity=".85"/>
      <circle class="fill-accent pop" ${d(0.9)} cx="130" cy="102" r="26" stroke="none" opacity=".85"/>
      <circle class="leaf" ${d(1.4)} cx="146" cy="70" r="5" stroke="none" fill="currentColor"/>`),

    wave: svg(`
      <g class="wave-hand">
        <rect class="fill-hand" x="63" y="92" width="15" height="60" rx="7.5" transform="rotate(-34 70 146)"/>
        <rect class="fill-hand" x="70" y="46" width="15" height="70" rx="7.5"/>
        <rect class="fill-hand" x="88" y="34" width="15" height="80" rx="7.5"/>
        <rect class="fill-hand" x="106" y="38" width="15" height="76" rx="7.5"/>
        <rect class="fill-hand" x="124" y="54" width="14" height="60" rx="7"/>
        <path class="fill-hand" d="M66 100 H140 V130 a34 34 0 0 1 -34 34 H100 a34 34 0 0 1 -34 -34 Z"/>
        <path d="M70 100 H136" stroke="var(--hand)" stroke-width="7"/>
      </g>
      <path class="motion" ${d(0.2)} d="M150 44 q12 14 0 30"/>
      <path class="motion" ${d(0.35)} d="M164 34 q18 24 0 50"/>
      <path class="motion" ${d(0.2)} d="M50 44 q-12 14 0 30"/>`),

    sunset: svg(`
      <defs><clipPath id="sky2"><rect x="0" y="0" width="200" height="130"/></clipPath></defs>
      <g clip-path="url(#sky2)"><circle class="fill-accent sink" cx="100" cy="112" r="36" stroke="none"/></g>
      <path class="draw" ${d(0)} pathLength="1" d="M20 130 H180"/>
      <path class="draw soft" ${d(0.4)} pathLength="1" d="M44 150 H156"/>
      <path class="draw soft" ${d(0.6)} pathLength="1" d="M70 168 H130"/>
      <path class="bird" ${d(1.0)} d="M54 60 q8 -8 14 0 q6 -8 14 0"/>
      <path class="bird" ${d(1.3)} d="M130 44 q6 -6 11 0 q5 -6 11 0" stroke-width="5"/>`),

    home: svg(`
      <path class="draw" ${d(0)} pathLength="1" d="M40 100 L100 48 L160 100"/>
      <path class="draw" ${d(0.3)} pathLength="1" d="M56 88 V164 H144 V88"/>
      <path class="draw" ${d(0.55)} pathLength="1" d="M88 164 V124 H112 V164"/>
      <path class="draw" ${d(0.2)} pathLength="1" d="M128 70 V46 H142 V82"/>
      <rect class="window" ${d(0.95)} x="66" y="104" width="16" height="16" rx="2" stroke="none"/>
      <rect class="window" ${d(1.1)} x="118" y="104" width="16" height="16" rx="2" stroke="none"/>
      <circle class="smoke" ${d(1.0)} cx="135" cy="36" r="6" stroke="none" fill="currentColor"/>
      <circle class="smoke" ${d(1.5)} cx="135" cy="36" r="8" stroke="none" fill="currentColor"/>
      <circle class="smoke" ${d(2.0)} cx="135" cy="36" r="6" stroke="none" fill="currentColor"/>`),

    moon: svg(`
      <defs><mask id="cres"><rect width="200" height="200" fill="#fff"/><circle cx="124" cy="82" r="46" fill="#000"/></mask></defs>
      <g class="float"><circle class="fill-accent pop" ${d(0)} cx="96" cy="104" r="54" stroke="none" mask="url(#cres)"/></g>
      ${[[150, 140, 0.4], [164, 60, 0.7], [44, 54, 1.0], [60, 164, 1.2], [176, 104, 0.9]]
        .map(([x, y, t]) => `<path class="twinkle" ${d(t)} d="M${x} ${y - 8} V${y + 8} M${x - 8} ${y} H${x + 8}" stroke-width="4"/>`).join('')}`),

    cake: svg(`
      <path class="draw soft" ${d(0)} pathLength="1" d="M30 176 H170"/>
      <rect class="fill-soft pop" ${d(0.1)} x="44" y="126" width="112" height="50" rx="8"/>
      <rect class="fill-soft pop" ${d(0.3)} x="62" y="92" width="76" height="36" rx="8"/>
      <path class="draw accent" ${d(0.55)} pathLength="1" d="M44 140 q9 10 18.7 0 q9 10 18.7 0 q9 10 18.7 0 q9 10 18.7 0 q9 10 18.7 0 q9 10 18.6 0"/>
      <path class="draw accent" ${d(0.7)} pathLength="1" d="M62 104 q9.5 9 19 0 q9.5 9 19 0 q9.5 9 19 0 q9.5 9 19 0"/>
      <path class="grow" ${d(0.9)} d="M82 90 V70 M100 90 V64 M118 90 V70" stroke-width="7"/>
      <path class="flame" ${d(1.2)} d="M82 62 q-7 -8 0 -18 q7 10 0 18z" fill="currentColor" stroke="none"/>
      <path class="flame" ${d(1.35)} d="M100 56 q-7 -8 0 -18 q7 10 0 18z" fill="currentColor" stroke="none"/>
      <path class="flame" ${d(1.5)} d="M118 62 q-7 -8 0 -18 q7 10 0 18z" fill="currentColor" stroke="none"/>`),

    cloud: svg(`
      <path class="draw" ${d(0)} pathLength="1" d="M58 140 h86 a28 28 0 0 0 0 -56 a40 40 0 0 0 -76 -8 a32 32 0 0 0 -10 64 z"/>
      <path class="draw accent" ${d(0.55)} pathLength="1" d="M84 112 l14 14 l26 -30" stroke-width="8"/>
      <path class="pulse-dash" d="M100 176 V154" stroke-dasharray="6 8"/>`),

    unknown: svg(`
      <g class="shake">
        <rect class="fill-soft" x="34" y="56" width="132" height="88" rx="12"/>
        <path d="M56 118 h40 M56 102 h24" opacity=".6"/>
        <circle class="fill-accent pop" ${d(0.2)} cx="140" cy="60" r="28" stroke="none"/>
        <path d="M132 52 a8 8 0 1 1 10 8 v6" stroke="#fff" stroke-width="5"/>
        <circle cx="142" cy="75" r="3" fill="#fff" stroke="none"/>
      </g>`),

    error: svg(`
      <g class="shake">
        <circle class="fill-soft pop" ${d(0)} cx="100" cy="100" r="70" stroke="none"/>
        <circle class="draw" ${d(0.05)} pathLength="1" cx="100" cy="100" r="70" transform="rotate(-90 100 100)"/>
        <path class="draw accent" ${d(0.4)} pathLength="1" d="M74 74 L126 126" stroke-width="10"/>
        <path class="draw accent" ${d(0.55)} pathLength="1" d="M126 74 L74 126" stroke-width="10"/>
      </g>`),
  };

  window.PontajAnimations = ANIM;
})();
