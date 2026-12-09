/* ============================================================
   BIBLIOTECĂ UI — motor pentru secțiunile E–L
   ============================================================ */
(function(){
  "use strict";
  var $ = function(id){ return document.getElementById(id); };
  var NS = "http://www.w3.org/2000/svg";
  var A = "var(--accent)", INK = "var(--ink)", DIM = "var(--ink-3)", RULE = "var(--rule)",
      SOFT = "var(--accent-soft)", OK = "var(--ok)", CR = "var(--signal)", WARN = "var(--warn)";

  function svg(vb, body){
    return '<svg viewBox="' + vb + '" role="img" xmlns="' + NS + '">' + body + '</svg>';
  }
  function txt(x, y, s, o){
    o = o || {};
    return '<text x="' + x + '" y="' + y + '" fill="' + (o.fill || DIM) + '" font-size="' + (o.size || 7) +
      '" font-family="ui-monospace,SF Mono,Menlo,monospace" letter-spacing="' + (o.ls || .4) + '"' +
      (o.anchor ? ' text-anchor="' + o.anchor + '"' : '') + '>' + s + '</text>';
  }

  /* ---------- VIZ-02 linie / arie ---------- */
  (function(){
    var el = $("v-line"); if (!el) return;
    var d = [14,17,15,21,19,24,22,20,26,25,29,27,33,30,28,34,37,35,41,38,44,42,47,45,51,49,55,52,58,62];
    var W = 300, H = 96, P = 8;
    var mx = Math.max.apply(null, d), mn = Math.min.apply(null, d) - 4;
    var pts = d.map(function(v,i){
      return [P + i*(W-2*P)/(d.length-1), H-P - (v-mn)/(mx-mn)*(H-2*P)];
    });
    var line = pts.map(function(p,i){ return (i?"L":"M") + p[0].toFixed(1) + " " + p[1].toFixed(1); }).join(" ");
    var area = line + " L" + (W-P) + " " + (H-P) + " L" + P + " " + (H-P) + " Z";
    var grid = "";
    for (var g = 1; g < 4; g++){
      var y = P + g*(H-2*P)/4;
      grid += '<line x1="' + P + '" y1="' + y + '" x2="' + (W-P) + '" y2="' + y + '" stroke="' + RULE + '" stroke-width=".5"/>';
    }
    var last = pts[pts.length-1];
    el.innerHTML = svg("0 0 " + W + " " + H,
      grid +
      '<path d="' + area + '" fill="' + SOFT + '"/>' +
      '<path d="' + line + '" fill="none" stroke="' + A + '" stroke-width="1.6" stroke-linejoin="round"/>' +
      '<circle cx="' + last[0].toFixed(1) + '" cy="' + last[1].toFixed(1) + '" r="2.6" fill="' + A + '"/>' +
      txt(last[0]-4, last[1]-6, "62", {fill:A, size:8, anchor:"end"}));
    el.querySelector("svg").setAttribute("aria-label", "Trend comenzi pe 30 de zile, în creștere de la 14 la 62");
  })();

  /* ---------- VIZ-03 bare categoriale ---------- */
  (function(){
    var el = $("v-bar"); if (!el) return;
    var d = [["CNV 40×50",112],["ACR 75ML",97],["PNS SET12",64],["CNV 30×40",57],["SEV 3B",23]];
    var W = 300, rowH = 18, P = 6, labW = 74, mx = 112;
    var b = "";
    d.forEach(function(r,i){
      var y = P + i*rowH;
      var w = (r[1]/mx)*(W-labW-30);
      b += txt(0, y+9, r[0], {size:7}) +
        '<rect x="' + labW + '" y="' + y + '" width="' + w.toFixed(1) + '" height="11" fill="' + (i?RULE:A) + '"/>' +
        txt(labW+w+4, y+9, r[1], {size:7.5, fill: i?DIM:A});
    });
    b += '<line x1="' + labW + '" y1="' + (P-2) + '" x2="' + labW + '" y2="' + (P+d.length*rowH-4) + '" stroke="' + INK + '" stroke-width=".8"/>';
    el.innerHTML = svg("0 0 " + W + " " + (P*2+d.length*rowH-6), b);
    el.querySelector("svg").setAttribute("aria-label", "Top 5 SKU după bucăți vândute în 30 de zile");
  })();

  /* ---------- VIZ-04 bullet ---------- */
  (function(){
    var el = $("v-bullet"); if (!el) return;
    var d = [["Venit", .82, .75],["Marjă", .61, .70],["Comenzi", .94, .80]];
    var W = 300, rowH = 26, labW = 54, barW = W - labW - 4;
    var b = "";
    d.forEach(function(r,i){
      var y = i*rowH + 4;
      b += txt(0, y+11, r[0], {size:7.5});
      b += '<rect x="' + labW + '" y="' + y + '" width="' + barW + '" height="14" fill="' + RULE + '" opacity=".45"/>';
      b += '<rect x="' + labW + '" y="' + y + '" width="' + (barW*.6) + '" height="14" fill="' + RULE + '" opacity=".75"/>';
      b += '<rect x="' + labW + '" y="' + (y+4) + '" width="' + (barW*r[1]) + '" height="6" fill="' + (r[1] >= r[2] ? A : WARN) + '"/>';
      b += '<rect x="' + (labW + barW*r[2] - 1) + '" y="' + (y-2) + '" width="2" height="18" fill="' + INK + '"/>';
      b += txt(W, y+11, Math.round(r[1]*100) + "%", {size:7, anchor:"end", fill: r[1] >= r[2] ? OK : WARN});
    });
    el.innerHTML = svg("0 0 " + W + " " + (d.length*rowH+4), b);
    el.querySelector("svg").setAttribute("aria-label", "Trei metrici față de țintă: venit 82% din țintă 75%, marjă 61% din 70%, comenzi 94% din 80%");
  })();

  /* ---------- VIZ-05 waterfall ---------- */
  (function(){
    var el = $("v-water"); if (!el) return;
    var steps = [["Încasat", 28410, 0],["COGS", -11200, -1],["TVA", -4930, -1],["Transport", -2180, -1],["Retur", -890, -1],["Profit", 9210, 2]];
    var W = 300, H = 92, P = 8, bw = 34, gap = (W - 2*P - steps.length*bw)/(steps.length-1);
    var mx = 28410, sc = (H - 2*P - 12)/mx;
    var run = 0, b = "", prevTop = null;
    steps.forEach(function(s, i){
      var x = P + i*(bw+gap), h, y;
      if (s[2] === 0){ h = s[1]*sc; y = H-P-12-h; run = s[1]; }
      else if (s[2] === 2){ h = s[1]*sc; y = H-P-12-h; }
      else { h = Math.abs(s[1])*sc; y = H-P-12-run*sc; run += s[1]; }
      var fill = s[2] === -1 ? CR : (s[2] === 2 ? A : INK);
      b += '<rect x="' + x + '" y="' + y.toFixed(1) + '" width="' + bw + '" height="' + Math.max(2,h).toFixed(1) + '" fill="' + fill + '" opacity="' + (s[2]===-1?".72":"1") + '"/>';
      var top = s[2] === -1 ? y + h : y;
      if (prevTop !== null) b += '<line x1="' + (x-gap) + '" y1="' + prevTop.toFixed(1) + '" x2="' + x + '" y2="' + prevTop.toFixed(1) + '" stroke="' + DIM + '" stroke-width=".6" stroke-dasharray="2 2"/>';
      prevTop = s[2] === -1 ? y + h : y;
      b += txt(x + bw/2, H-3, s[0], {size:6, anchor:"middle"});
    });
    el.innerHTML = svg("0 0 " + W + " " + H, b);
    el.querySelector("svg").setAttribute("aria-label", "Waterfall P&L: încasat 28410, minus COGS, TVA, transport și retur, rezultă profit 9210 RON");
  })();

  /* ---------- VIZ-06 funnel ---------- */
  (function(){
    var el = $("v-funnel"); if (!el) return;
    var d = [["Vizite",8420],["Produs",3180],["Coș",940],["Checkout",512],["Plătit",388]];
    var W = 300, rowH = 19, P = 4, labW = 56, mx = 8420;
    var b = "";
    d.forEach(function(r,i){
      var y = P + i*rowH, w = (r[1]/mx)*(W-labW-52);
      var drop = i ? Math.round(r[1]/d[i-1][1]*100) : 100;
      b += txt(0, y+9, r[0], {size:7});
      b += '<rect x="' + labW + '" y="' + y + '" width="' + w.toFixed(1) + '" height="12" fill="' + (i===d.length-1?A:INK) + '" opacity="' + (i===d.length-1?"1":(1-i*.14).toFixed(2)) + '"/>';
      b += txt(labW+w+4, y+9, r[1].toLocaleString("ro-RO"), {size:7});
      b += txt(W, y+9, i ? drop + "%" : "—", {size:7, anchor:"end", fill: i && drop < 35 ? CR : DIM});
    });
    el.innerHTML = svg("0 0 " + W + " " + (P*2+d.length*rowH-6), b);
    el.querySelector("svg").setAttribute("aria-label", "Funnel de la 8420 vizite la 388 comenzi plătite");
  })();

  /* ---------- VIZ-07 heatmap ---------- */
  (function(){
    var el = $("v-heat"); if (!el) return;
    var days = ["L","Ma","Mi","J","V","S","D"], hrs = ["08","11","14","17","20"];
    var vals = [
      [2,5,7,6,9],[3,6,8,7,11],[3,5,9,8,12],[4,7,10,9,14],[5,8,12,11,17],[6,10,14,13,19],[4,7,9,8,13]
    ];
    var W = 300, cell = 17, gap = 2, P = 16, mx = 19;
    var b = "";
    days.forEach(function(dn,i){
      b += txt(P + i*(cell+gap) + cell/2, 9, dn, {size:6.5, anchor:"middle"});
    });
    hrs.forEach(function(hn,j){
      b += txt(0, P + j*(cell+gap) + 11, hn, {size:6.5});
      days.forEach(function(dn,i){
        var v = vals[i][j], t = v/mx;
        b += '<rect x="' + (P + i*(cell+gap)) + '" y="' + (P + j*(cell+gap)) + '" width="' + cell + '" height="' + cell + '" fill="' + A + '" opacity="' + (0.10 + t*0.85).toFixed(2) + '"><title>' + dn + " " + hn + ":00 — " + v + ' comenzi</title></rect>';
      });
    });
    el.innerHTML = svg("0 0 " + W + " " + (P + hrs.length*(cell+gap) + 2), b);
    el.querySelector("svg").setAttribute("aria-label", "Heatmap comenzi pe zi și interval orar, maxim sâmbătă seara");
  })();

  /* ---------- VIZ-08 small multiples ---------- */
  (function(){
    var el = $("v-small"); if (!el) return;
    var sets = [
      ["Google", [8,11,10,14,17,16,21,24]],
      ["Meta",   [19,17,18,14,12,13,10,9]],
      ["Direct", [6,7,6,8,7,9,8,10]],
      ["Organic",[4,5,7,6,9,11,12,15]],
      ["Email",  [3,3,4,6,5,7,9,8]],
      ["Referral",[2,2,3,2,4,3,5,4]]
    ];
    var W = 300, cw = 96, ch = 40, gapx = 6, gapy = 12, mx = 24;
    var b = "";
    sets.forEach(function(s, i){
      var cx = (i % 3) * (cw + gapx), cy = Math.floor(i/3) * (ch + gapy);
      var pts = s[1].map(function(v, k){
        return [cx + 2 + k*(cw-4)/(s[1].length-1), cy + 12 + (ch-14) - (v/mx)*(ch-14)];
      });
      var line = pts.map(function(p,k){ return (k?"L":"M") + p[0].toFixed(1) + " " + p[1].toFixed(1); }).join(" ");
      b += txt(cx, cy+7, s[0], {size:6.5, fill: i===0 ? A : DIM});
      b += '<line x1="' + cx + '" y1="' + (cy+ch-2) + '" x2="' + (cx+cw-4) + '" y2="' + (cy+ch-2) + '" stroke="' + RULE + '" stroke-width=".5"/>';
      b += '<path d="' + line + '" fill="none" stroke="' + (i===0 ? A : INK) + '" stroke-width="1.2" stroke-linejoin="round" opacity="' + (i===0?"1":".62") + '"/>';
    });
    el.innerHTML = svg("0 0 " + W + " " + (2*(ch+gapy)), b);
    el.querySelector("svg").setAttribute("aria-label", "Șase canale pe aceeași scară: Google crește, Meta scade");
  })();

  /* ---------- VIZ-09 cohort ---------- */
  (function(){
    var el = $("v-cohort"); if (!el) return;
    var rows = [
      ["Mar", [100,42,31,24,19,16]],
      ["Apr", [100,45,33,27,22,null]],
      ["Mai", [100,48,37,30,null,null]],
      ["Iun", [100,52,41,null,null,null]],
      ["Iul", [100,57,null,null,null,null]],
      ["Aug", [100,null,null,null,null,null]]
    ];
    var W = 300, cw = 40, chh = 15, gap = 2, P = 30, TOP = 14;
    var b = "";
    for (var m = 0; m < 6; m++) b += txt(P + m*(cw+gap) + cw/2, 8, "M" + m, {size:6.5, anchor:"middle"});
    rows.forEach(function(r, i){
      b += txt(0, TOP + i*(chh+gap) + 11, r[0], {size:6.5});
      r[1].forEach(function(v, m){
        var x = P + m*(cw+gap), y = TOP + i*(chh+gap);
        if (v === null){
          b += '<rect x="' + x + '" y="' + y + '" width="' + cw + '" height="' + chh + '" fill="' + RULE + '" opacity=".2"/>';
        } else {
          b += '<rect x="' + x + '" y="' + y + '" width="' + cw + '" height="' + chh + '" fill="' + A + '" opacity="' + (0.12 + v/100*0.78).toFixed(2) + '"/>';
          b += txt(x + cw/2, y + 10.5, v + "%", {size:6.2, anchor:"middle", fill: v > 55 ? "var(--accent-ink)" : INK});
        }
      });
    });
    el.innerHTML = svg("0 0 " + W + " " + (TOP + 6*(chh+gap)), b);
    el.querySelector("svg").setAttribute("aria-label", "Grilă de cohorte pe 6 luni: retenția lunii 1 crește de la 42% în martie la 57% în iulie");
  })();

  /* ---------- VIZ-10 histogramă ---------- */
  (function(){
    var el = $("v-hist"); if (!el) return;
    var bins = [8,26,58,74,61,42,28,17,11,7,4,3,2,1,1];
    var W = 300, H = 84, P = 8, bw = (W-2*P)/bins.length, mx = 74;
    var b = "", medianIdx = 3.4, meanIdx = 4.6;
    bins.forEach(function(v,i){
      var h = (v/mx)*(H-P-16), x = P + i*bw;
      b += '<rect x="' + (x+.6) + '" y="' + (H-16-h).toFixed(1) + '" width="' + (bw-1.2).toFixed(1) + '" height="' + h.toFixed(1) + '" fill="' + A + '" opacity=".55"/>';
    });
    var mdx = P + medianIdx*bw, mnx = P + meanIdx*bw;
    b += '<line x1="' + mdx + '" y1="' + (P-2) + '" x2="' + mdx + '" y2="' + (H-16) + '" stroke="' + INK + '" stroke-width="1.2"/>';
    b += txt(mdx+3, P+5, "mediană 148", {size:6.5, fill:INK});
    b += '<line x1="' + mnx + '" y1="' + (P+10) + '" x2="' + mnx + '" y2="' + (H-16) + '" stroke="' + CR + '" stroke-width="1.2" stroke-dasharray="3 2"/>';
    b += txt(mnx+3, P+16, "medie 181", {size:6.5, fill:CR});
    b += '<line x1="' + P + '" y1="' + (H-16) + '" x2="' + (W-P) + '" y2="' + (H-16) + '" stroke="' + INK + '" stroke-width=".8"/>';
    b += txt(P, H-5, "0", {size:6.5}) + txt(W-P, H-5, "800+ RON", {size:6.5, anchor:"end"});
    el.innerHTML = svg("0 0 " + W + " " + H, b);
    el.querySelector("svg").setAttribute("aria-label", "Distribuția valorii comenzilor: mediană 148 RON, medie 181 RON, coadă lungă la dreapta");
  })();

  /* ---------- LAY-09 densitate ---------- */
  (function(){
    var btn = $("dens2"), list = $("denslist"); if (!btn) return;
    btn.addEventListener("click", function(){
      list.classList.toggle("c");
      btn.textContent = list.classList.contains("c") ? "Confort" : "Compact";
    });
  })();

  /* ---------- STA-08 validare inline ---------- */
  (function(){
    var wrap = $("vfield"); if (!wrap) return;
    var inp = $("vinp"), msg = wrap.querySelector(".msg"), touched = false;
    function check(){
      var v = inp.value.trim().toUpperCase();
      wrap.classList.remove("err","good");
      inp.removeAttribute("aria-invalid");
      if (!v){ msg.textContent = ""; return; }
      if (!/^(RO)?\d{2,10}$/.test(v)){
        wrap.classList.add("err");
        inp.setAttribute("aria-invalid", "true");
        msg.textContent = "Format așteptat: RO urmat de 2–10 cifre (ex. RO12345678).";
      } else {
        wrap.classList.add("good");
        msg.textContent = "Valid · se verifică la ANAF la salvare.";
      }
    }
    inp.addEventListener("blur", function(){ touched = true; check(); });
    inp.addEventListener("input", function(){ if (touched) check(); });
  })();

  /* ---------- INT-02 roving tabindex ---------- */
  (function(){
    var bar = $("roving"); if (!bar) return;
    var btns = [].slice.call(bar.querySelectorAll("button"));
    function focusAt(i){
      i = (i + btns.length) % btns.length;
      btns.forEach(function(b,k){ b.tabIndex = k === i ? 0 : -1; });
      btns[i].focus();
    }
    bar.addEventListener("keydown", function(e){
      var i = btns.indexOf(document.activeElement);
      if (i < 0) return;
      if (e.key === "ArrowRight"){ e.preventDefault(); focusAt(i+1); }
      else if (e.key === "ArrowLeft"){ e.preventDefault(); focusAt(i-1); }
      else if (e.key === "Home"){ e.preventDefault(); focusAt(0); }
      else if (e.key === "End"){ e.preventDefault(); focusAt(btns.length-1); }
    });
    bar.addEventListener("click", function(e){
      var b = e.target.closest("button"); if (b) focusAt(btns.indexOf(b));
    });
  })();

  /* ---------- INT-03 drag & drop la tastatură ---------- */
  (function(){
    var list = $("dnd"); if (!list) return;
    var lifted = null;
    function renum(){
      [].slice.call(list.children).forEach(function(li,i){ li.querySelector("span").textContent = i+1; });
    }
    list.addEventListener("click", function(e){
      var li = e.target.closest("li"); if (!li) return;
      if (lifted) lifted.classList.remove("lift");
      lifted = lifted === li ? null : li;
      if (lifted){ lifted.classList.add("lift"); lifted.focus(); }
    });
    list.addEventListener("keydown", function(e){
      var li = e.target.closest("li"); if (!li) return;
      if (e.key === " " || e.key === "Enter"){
        e.preventDefault();
        if (lifted) lifted.classList.remove("lift");
        lifted = lifted === li ? null : li;
        if (lifted) lifted.classList.add("lift");
      } else if ((e.key === "ArrowDown" || e.key === "ArrowUp") && lifted){
        e.preventDefault();
        var sib = e.key === "ArrowDown" ? lifted.nextElementSibling : lifted.previousElementSibling;
        if (sib) { e.key === "ArrowDown" ? list.insertBefore(sib, lifted) : list.insertBefore(lifted, sib); renum(); lifted.focus(); }
      } else if (e.key === "Escape" && lifted){
        lifted.classList.remove("lift"); lifted = null;
      }
    });
  })();

  /* ---------- INT-04 bulk select ---------- */
  (function(){
    var box = $("bulk"); if (!box) return;
    var bar = box.querySelector(".barr"), n = $("bulkn");
    box.addEventListener("change", function(){
      var c = box.querySelectorAll('input[type="checkbox"]:checked').length;
      bar.hidden = c === 0;
      n.textContent = c + (c === 1 ? " selectată" : " selectate");
    });
  })();

  /* ---------- INT-05 undo ---------- */
  (function(){
    var btn = $("undobtn"), box = $("undobox"); if (!btn) return;
    var timer, left;
    btn.addEventListener("click", function(){
      clearInterval(timer); left = 6;
      function paint(){
        box.innerHTML = '<span class="pill p-cr">3 rânduri șterse</span>' +
          '<button class="btn-s pri" id="undoact">Anulează · ' + left + 's</button>';
        $("undoact").addEventListener("click", function(){
          clearInterval(timer);
          box.innerHTML = '<span class="pill p-ok">Restaurat</span><span class="mono" style="color:var(--ink-3)">3 rânduri în listă</span>';
        });
      }
      paint();
      timer = setInterval(function(){
        left--;
        if (left <= 0){
          clearInterval(timer);
          box.innerHTML = '<span class="mono" style="color:var(--ink-3)">Șters definitiv · 0 rânduri</span>';
        } else paint();
      }, 1000);
    });
  })();

  /* ---------- INT-06 combobox ---------- */
  (function(){
    var inp = $("cbx"), list = $("cbxlist"); if (!inp) return;
    var SKUS = ["PNZ-CNV-40x50","PNZ-CNV-30x40","PNZ-ACR-75ML","PNZ-ACR-200ML","PNZ-PNS-SET12","PNZ-SEV-3B","PNZ-RAM-FLT-50"];
    function esc(s){ return s.replace(/[<>&]/g, ""); }
    function render(){
      var q = esc(inp.value.trim().toUpperCase());
      var hits = q ? SKUS.filter(function(s){ return s.indexOf(q) > -1; }) : SKUS;
      if (!hits.length){ list.innerHTML = '<li style="color:var(--ink-3)">Niciun SKU · Enter creează unul nou</li>'; return; }
      list.innerHTML = hits.slice(0,6).map(function(s){
        var h = q ? s.replace(q, "<mark>" + q + "</mark>") : s;
        return '<li role="option">' + h + '</li>';
      }).join("");
    }
    render();
    inp.addEventListener("input", render);
  })();

  /* ---------- INT-07 editare inline ---------- */
  (function(){
    var box = $("inedit"); if (!box) return;
    box.addEventListener("click", function(e){
      var cell = e.target.closest(".cell"); if (!cell || cell.querySelector("input")) return;
      var label = cell.querySelector("span").textContent, cur = cell.dataset.v;
      cell.innerHTML = '<input type="text" value="' + cur + '" aria-label="' + label + '">';
      var inp = cell.querySelector("input");
      inp.focus(); inp.select();
      function done(save){
        var v = save ? inp.value.trim() || cur : cur;
        cell.dataset.v = v;
        cell.innerHTML = '<span>' + label + '</span><b>' + v + ' RON' + (save && v !== cur ? ' <em style="font-style:normal;color:var(--ok)">✓</em>' : '') + '</b>';
      }
      inp.addEventListener("keydown", function(ev){
        if (ev.key === "Enter"){ ev.preventDefault(); done(true); }
        if (ev.key === "Escape"){ ev.preventDefault(); done(false); }
      });
      inp.addEventListener("blur", function(){ if (cell.contains(inp)) done(true); });
    });
  })();

  /* ---------- INT-09 formular cu progres ---------- */
  (function(){
    var inp = $("sfi"), n = $("stepn"); if (!inp) return;
    var st = document.querySelectorAll(".stepform .st i");
    inp.addEventListener("input", function(){
      var filled = inp.value.trim().length > 2 ? 2 : 1;
      st.forEach(function(i,k){ i.classList.toggle("on", k < filled); });
      n.textContent = filled + " / 3";
    });
  })();

  /* ---------- index nav pentru secțiunile noi ---------- */
  (function(){
    var links = [].slice.call(document.querySelectorAll(".ix"));
    if (!links.length) return;
    var obs = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if (!en.isIntersecting) return;
        links.forEach(function(l){ l.classList.toggle("on", l.getAttribute("href") === "#" + en.target.id); });
      });
    }, {rootMargin: "-15% 0px -75% 0px"});
    document.querySelectorAll("section[id]").forEach(function(s){ obs.observe(s); });
  })();
})();
