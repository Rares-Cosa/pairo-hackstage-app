// Mesajele de pe ecranul de pontaj.
// Reguli: calde, respectuoase, fara ironii, fara nicio aluzie la intarzieri,
// ore sau viata personala. Ecranul e vazut si de colegi.
(function () {
  const C = window.PONTAJ_CONFIG;

  const IN = {
    general: [
      'Ne bucurăm că ești aici. Spor la treabă!',
      'O zi bună începe cu oameni buni.',
      'Mulțumim că ești parte din echipă.',
      'Azi transformăm lemnul în lucruri frumoase.',
      'Spor la treabă și o zi cu de toate — mai ales cu lucruri bune.',
      'Măsoară de două ori, taie o dată. Și zâmbește între ele.',
      'Lemnul nu se grăbește, dar noi suntem gata de treabă.',
      'Echipamentul de protecție pe tine și spor la treabă!',
      'Fiecare lucru bine făcut începe cu cineva ca tine.',
      // adaugate 21.10.2026, alese de Rafael
      'Elementii te-au așteptat. Nu le spune că ai întârziat la cafea.',
      'Lemnul e gata, mașinile sunt gata, acum ești și tu. Echipa e completă!',
      'Astăzi facem rame pe care le vor admira pictorii din toată lumea.',
      'Fiecare șasiu bine făcut începe cu un om bine dispus. Spor!',
      'Atenție: zâmbetul tău tocmai a crescut productivitatea secției.',
      'Bună treabă se face cu mâini harnice. Ai venit cu amândouă? Perfect!',
      'Cafeaua în stânga, spor în dreapta. Hai că pornim!',
      'Azi lemnul se lasă lucrat frumos. Am vorbit noi cu el.',
      'Un tablou frumos are nevoie de un șasiu bun. Și un șasiu bun, de tine.',
      'Mulțumim că ești aici. Fără tine, rumegușul n-ar avea cine să-l facă.',
    ],
    morning: [
      'Cafeaua e primul pas. Restul vine de la sine.',
      'Dimineața e a celor harnici. O zi frumoasă!',
      'Fiecare piesă bună începe cu o dimineață bună.',
    ],
    monday: [
      'Săptămână nouă, pornim cu dreptul!',
      'Luni e mai ușoară când ne vedem la treabă.',
    ],
    friday: [
      'E vineri! Încă o zi frumoasă și vine weekendul.',
      'Ultima zi din săptămână — să fie cea mai bună.',
    ],
    weekend: [
      'Mulțumim că ești aici și azi. Contează.',
      'O zi în plus, o mulțumire în plus. Spor!',
    ],
  };

  const OUT = {
    general: [
      'Mulțumim pentru ziua de azi!',
      'Drum bun spre casă și odihnă plăcută!',
      'Ai muncit, acum te odihnești. Pe mâine!',
      'O seară liniștită îți dorim.',
      'Lasă rumegușul aici, ia cu tine doar gândurile bune.',
      'Treabă bună azi. Pe mâine, cu forțe proaspete!',
      'Mâinile harnice merită o seară liberă.',
      'Ai grijă pe drum. Te așteptăm cu drag!',
      // adaugate 21.10.2026, alese de Rafael
      'Rumegușul rămâne aici, oboseala o lași la poartă. Seară frumoasă!',
      'Mașinile se odihnesc, acum e rândul tău. Pe mâine!',
      'Treabă de calitate azi. Ramele noastre îți mulțumesc în tăcere.',
      'Ai pus umărul azi. Acum pune picioarele sus!',
      'Lemnul a fost lucrat, tu ai fost minunat. Drum bun spre casă!',
      'Încă o zi bifată cu stil. Ne vedem mâine, la fel de în formă.',
      'Pleacă liniștit, elementii nu fug nicăieri până mâine.',
      'Mulțumim pentru fiecare cui, fiecare colț și fiecare zâmbet de azi.',
      'Seara e a ta. Bucură-te de ea cum te bucuri de o ramă perfect îmbinată.',
      'Ziua de muncă s-a terminat, începe partea cea mai frumoasă. Odihnă plăcută!',
    ],
    friday: [
      'Weekend frumos și odihnitor!',
      'Închidem săptămâna. Mulțumim pentru tot ce ai făcut!',
      'Ai bifat încă o săptămână. Bucură-te de weekend!',
    ],
    weekend: [
      'Mulțumim pentru ziua de azi. Bucură-te de restul weekendului!',
    ],
  };

  const BIRTHDAY = {
    in: [
      `Toată echipa ${C.company} îți dorește sănătate, bucurii și un an minunat.`,
      `Îți dorim un an cu sănătate, liniște și multe motive de zâmbet. Echipa ${C.company}.`,
    ],
    inExtra: [
      'Azi e ziua ta — să fie una frumoasă, de dimineață până seara.',
      'Mulțumim că sărbătorești și printre noi.',
    ],
    out: [
      'Îți dorim o seară frumoasă alături de cei dragi.',
      'Să ai o seară pe măsura zilei: frumoasă și plină de bucurii.',
    ],
  };

  // ---------------------------------------------------------------- sarbatori
  // Paștele ortodox (Meeus, calendar iulian + 13 zile, valabil 1900–2099).
  function orthodoxEaster(y) {
    const a = y % 4, b = y % 7, c = y % 19;
    const d = (19 * c + 15) % 30, e = (2 * a + 4 * b - d + 34) % 7;
    const month = Math.floor((d + e + 114) / 31), day = ((d + e + 114) % 31) + 1;
    return new Date(y, month - 1, day + 13);
  }

  function holiday(now) {
    const m = now.getMonth() + 1, d = now.getDate(), y = now.getFullYear();
    const easter = orthodoxEaster(y);
    const diff = Math.round((new Date(y, m - 1, d) - easter) / 86400000);
    if (diff >= -4 && diff <= 3) return 'Paște fericit!';
    if (m === 12 && d === 1) return 'La mulți ani, România!';
    if (m === 12 && d >= 18 && d <= 27) return 'Sărbători fericite!';
    if ((m === 12 && d >= 28) || (m === 1 && d <= 8)) return 'La mulți ani! Un an nou cu bine!';
    if (m === 3 && d === 1) return 'Primăvară frumoasă!';
    return null;
  }

  // Fara repetari imediate: tinem minte ultimele mesaje folosite.
  const recent = [];
  function pick(list) {
    const fresh = list.filter((x) => !recent.includes(x));
    const pool = fresh.length ? fresh : list;
    const choice = pool[Math.floor(Math.random() * pool.length)];
    recent.push(choice);
    if (recent.length > 8) recent.shift();
    return choice;
  }

  // "ANA-MARIA" -> "Ana-Maria", "ion alexandru" -> "Ion"
  function firstName(raw) {
    if (!raw) return '';
    const first = String(raw).trim().split(/\s+/)[0];
    return first.toLocaleLowerCase('ro-RO').replace(/(^|[-'])(\p{L})/gu, (_, p, ch) => p + ch.toLocaleUpperCase('ro-RO'));
  }

  function greetingIn(h) {
    if (h < 11) return 'Bună dimineața,';
    if (h < 18) return 'Bună ziua,';
    return 'Bună seara,';
  }

  // Construieste tot ce apare pe ecran pentru un eveniment de la agent.
  function compose(ev) {
    const now = new Date(ev.ts || Date.now());
    const h = now.getHours(), dow = now.getDay(); // 0 = duminica
    const weekend = dow === 0 || dow === 6;
    const name = firstName(ev.first_name);
    const time = now.toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit' });
    const hol = holiday(now);

    if (ev.kind === 'in' || ev.kind === 'out') {
      const isIn = ev.kind === 'in';
      if (ev.birthday) {
        return {
          tone: 'birthday', anim: 'cake', confetti: 'birthday',
          chip: `${isIn ? 'Intrare' : 'Ieșire'} · ${time}`,
          greeting: isIn ? 'La mulți ani,' : 'La mulți ani încă o dată,',
          name: name + '!',
          message: pick(isIn ? BIRTHDAY.in : BIRTHDAY.out),
          extra: isIn ? pick(BIRTHDAY.inExtra) : '',
          ms: C.showMsBirthday,
        };
      }
      if (isIn) {
        let pool = IN.general;
        if (weekend) pool = IN.weekend;
        else if (dow === 1 && Math.random() < 0.6) pool = IN.monday;
        else if (dow === 5 && Math.random() < 0.6) pool = IN.friday;
        else if (h < 9 && Math.random() < 0.5) pool = IN.morning;
        const anim = h < 9 ? (Math.random() < 0.5 ? 'sunrise' : 'coffee') : (Math.random() < 0.5 ? 'check' : 'tree');
        return {
          tone: 'in', anim, chip: `Intrare · ${time}`,
          greeting: greetingIn(h), name: name + '!',
          message: pick(pool), extra: hol || '', ms: C.showMs,
        };
      }
      const friday = dow === 5;
      let pool = OUT.general;
      if (weekend) pool = OUT.weekend;
      else if (friday) pool = OUT.friday;
      const anim = h >= 19 || h < 5 ? 'moon' : friday ? 'home' : pick(['wave', 'sunset', 'home', 'wave']);
      return {
        tone: 'out', anim, confetti: friday ? 'light' : null, chip: `Ieșire · ${time}`,
        greeting: friday ? 'Weekend frumos,' : h >= 21 || h < 5 ? 'Noapte bună,' : 'La revedere,',
        name: name + '!',
        message: pick(pool), extra: hol || '', ms: C.showMs,
      };
    }

    if (ev.kind === 'ok') {
      return {
        tone: 'in', anim: 'check', chip: `Pontaj · ${time}`,
        greeting: 'Pontaj înregistrat,', name: (name || 'coleg') + '!',
        message: pick(['Mulțumim! O zi frumoasă.', 'Totul e în regulă. Spor!', 'Mulțumim că ești parte din echipă.']),
        extra: hol || '', ms: C.showMs,
      };
    }

    if (ev.kind === 'dup') {
      return {
        tone: 'dup', anim: 'check', chip: `Deja înregistrat · ${time}`,
        greeting: 'Totul e în regulă,', name: (name || 'coleg') + '!',
        message: 'Ai scanat acum câteva secunde — pontajul e deja salvat.', extra: '', ms: 3500,
      };
    }

    if (ev.kind === 'offline') {
      return {
        tone: 'offline', anim: 'cloud', chip: `Salvat local · ${time}`,
        greeting: name ? 'Pontaj salvat,' : 'Pontaj salvat', name: name ? name + '!' : '',
        message: 'Internetul lipsește momentan. Pontajul se trimite automat, cu ora exactă de acum.',
        extra: '', ms: C.showMs,
      };
    }

    if (ev.kind === 'unknown') {
      return {
        tone: 'problem', anim: 'unknown', chip: `Card neînregistrat · ${time}`,
        greeting: 'Cardul nu este înregistrat', name: '',
        message: 'Vă rugăm să anunțați administratorul pentru înrolare.',
        extra: ev.card ? `Cod card: ${ev.card}` : '', extraMono: true, ms: C.showMsProblem,
      };
    }

    return {
      tone: 'problem', anim: 'error', chip: `Eroare · ${time}`,
      greeting: 'Pontajul nu s-a înregistrat', name: '',
      message: 'Încercați din nou. Dacă se repetă, anunțați administratorul.',
      extra: '', ms: C.showMsProblem,
    };
  }

  window.PontajMessages = { compose, holiday };
})();
