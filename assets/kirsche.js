/* NaSch13 · Kirsch-Arcade: versteckte Mini-Spiele, Großkirschig-Liga, Rückmeldungen, Bonusfragen.
   Eine Datei für alle Fächer. Zählt nie für die Note, schreibt nichts in Lerncheck oder Blatt-Daten.
   Gemeinsame Bestenliste: API unten eintragen (Skript liga.php auf eigenem Webspace). Leer = nur dieses Gerät. */
(function () {
  'use strict';
  var API = 'https://kletti.uber.space/liga/liga.php';                     // gemeinsame Liste auf Helges Uberspace (leer = nur dieses Gerät)
  // Feste, unschlagbare Plätze ganz oben in jeder Wertung (Reihenfolge = Platz). Leer lassen = keine festen Plätze.
  var JEDI = ['Herr Schlüter', 'Herr Kletti'];
  var JEDI_RANG = 'Großkirsch-Jedi';
  var KEY = 'nasch13:kirsche';
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EMO = /(?:\p{Extended_Pictographic}️?(?:‍\p{Extended_Pictographic}️?)*)/u;

  // ---------- Speicher ----------
  var st;
  try { st = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { st = {}; }
  st.found = st.found || {}; st.best = st.best || {}; st.runs = st.runs || {};
  var save = function () { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };

  // ---------- Spitzname (keine Klarnamen; Server baut den Namen aus den Nummern) ----------
  var ADJ = ['Großkirschig', 'Nachhaltig', 'Knackig', 'Flink', 'Saftig', 'Mutig', 'Schlau', 'Fleißig', 'Entspannt', 'Kreativ', 'Pünktlich', 'Zuverlässig'];
  var TIER = [['Giraffe', 'e'], ['Hummel', 'e'], ['Möwe', 'e'], ['Eule', 'e'], ['Dachs', 'er'], ['Igel', 'er'], ['Fuchs', 'er'], ['Pinguin', 'er'],
    ['Erdmännchen', 'es'], ['Faultier', 'es'], ['Eichhörnchen', 'es'], ['Lama', 'es'], ['Otter', 'er'], ['Kranich', 'er'], ['Seepferdchen', 'es'], ['Zebra', 'es']];
  var rnd = function (n) { return Math.floor(Math.random() * n); };
  function neuerName() { st.name = [rnd(ADJ.length), rnd(TIER.length), 10 + rnd(90)]; save(); }
  if (!Array.isArray(st.name)) neuerName();
  function nameText(a) { a = a || st.name; var t = TIER[a[1]]; return ADJ[a[0]] + t[1] + ' ' + t[0] + ' ' + a[2]; }

  var path = location.pathname;
  var FACH = /ernaehrung/.test(path) ? 'Ernährung' : /englisch/.test(path) ? 'Englisch' : /politik/.test(path) ? 'Politik' : 'NaSch13';
  var SHEET = (document.body && document.body.dataset.sheet) || path.replace(/.*\//, '') || 'start';
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  var H = hash(SHEET + '|kirsche');

  // ---------- Aussehen ----------
  var css = [
    '.kx{cursor:pointer;display:inline-block}', '.kx.wk{animation:kxw .35s}',
    '@keyframes kxw{0%,100%{transform:none}30%{transform:rotate(-14deg) scale(1.15)}70%{transform:rotate(12deg) scale(1.15)}}',
    '.k-toast{position:fixed;left:50%;bottom:18px;transform:translate(-50%,30px);opacity:0;z-index:9998;background:#1a0d12;color:#fff;padding:.6rem 1rem;border-radius:99px;font:600 .95rem/1.3 system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.25);transition:all .3s;max-width:92vw;text-align:center;pointer-events:none}',
    '.k-toast.on{opacity:1;transform:translate(-50%,0)}', '.k-toast b{color:#ff6b81}',
    '.k-liga{display:inline-flex;align-items:center;gap:.35rem;margin-top:.45rem;font:700 .82rem/1 system-ui,sans-serif;text-decoration:none;color:#b0123b;background:#fff0f3;border:1px solid #ffd0da;border-radius:99px;padding:.38rem .7rem}',
    'details.kq{margin:14px 0;border:1px dashed #d9c3ca;border-radius:14px;padding:.55rem .9rem;background:#fffafb;color:#5b3442;font-size:.95rem}',
    'details.kq summary{cursor:pointer;font-weight:700;color:#8a2a45}', 'details.kq details{margin-top:.4rem}', 'details.kq details summary{font-weight:600}',
    '.k-ov{position:fixed;inset:0;z-index:9999;background:rgba(12,6,9,.82);display:flex;align-items:center;justify-content:center;padding:10px;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}',
    '.k-box{background:#1a0d12;color:#fff;border-radius:22px;width:min(420px,100%);max-height:100%;overflow:auto;padding:14px;box-shadow:0 20px 60px rgba(0,0,0,.5);border:1px solid #3b1d28;touch-action:manipulation}',
    '.k-hd{display:flex;align-items:center;gap:.5rem;margin-bottom:.5rem}', '.k-hd h3{margin:0;font-size:1.15rem;flex:1}',
    '.k-sc{font:700 1rem/1 ui-monospace,Menlo,monospace;background:#2c1520;border-radius:8px;padding:.35rem .55rem;color:#ffb3c1}',
    '.k-x{background:#2c1520;color:#fff;border:0;border-radius:50%;width:2.2rem;height:2.2rem;font-size:1.1rem;cursor:pointer}',
    '.k-cv{display:block;margin:0 auto;background:#120609;border-radius:12px;touch-action:none;max-width:100%}',
    '.k-pad{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:10px}', '.k-pad.k4{grid-template-columns:repeat(3,1fr)}',
    '.k-pad button,.k-btn{background:#3b1d28;color:#fff;border:0;border-radius:14px;padding:.8rem 0;font:700 1.2rem/1 system-ui,sans-serif;cursor:pointer;user-select:none;-webkit-user-select:none}',
    '.k-pad button:active,.k-btn:active{background:#b0123b}', '.k-pad .k-e{visibility:hidden}',
    '.k-btn{padding:.75rem 1rem;font-size:1rem;margin:.25rem}', '.k-btn.p{background:#e11d48}',
    '.k-end{text-align:center;padding:.6rem 0}', '.k-end .big{font:800 2.4rem/1.1 system-ui,sans-serif;color:#ff6b81;margin:.3rem 0}',
    '.k-hint{font-size:.8rem;color:#c9a3b0;text-align:center;margin:.5rem 0 0}',
    '.k-mf{display:grid;gap:4px;margin:0 auto;user-select:none;-webkit-user-select:none}',
    '.k-mf button{aspect-ratio:1;border:0;border-radius:7px;background:#2f7d4f;color:#fff;font:800 1rem/1 system-ui,sans-serif;padding:0;cursor:pointer;-webkit-touch-callout:none}',
    '.k-mf button.o{background:#3a1f29;cursor:default}', '.k-mf button.w{background:#b0123b}',
    '.k-burst{position:fixed;z-index:9998;pointer-events:none;font-size:1.4rem;animation:kb 1s ease-out forwards}',
    '@keyframes kb{to{transform:translate(var(--dx),var(--dy)) rotate(200deg);opacity:0}}',
    '@media print{.kx{cursor:auto}.k-toast,.k-liga,details.kq,.k-ov{display:none!important}}'
  ].join('');
  var sEl = document.createElement('style'); sEl.textContent = css; document.head.appendChild(sEl);

  function el(tag, attrs, html) {
    var e = document.createElement(tag);
    if (attrs) for (var k in attrs) { if (k === 'class') e.className = attrs[k]; else e.setAttribute(k, attrs[k]); }
    if (html != null) e.innerHTML = html;
    return e;
  }

  // ---------- Rückmeldungen ----------
  var toastEl, toastT;
  function toast(html, ms) {
    if (!toastEl) { toastEl = el('div', { class: 'k-toast no-print', role: 'status' }); document.body.appendChild(toastEl); }
    toastEl.innerHTML = html; toastEl.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('on'); }, ms || 2600);
  }
  function burst(x, y) {
    if (RM) return;
    for (var i = 0; i < 7; i++) {
      var b = el('span', { class: 'k-burst', 'aria-hidden': 'true' }, '🍒');
      var a = Math.random() * Math.PI * 2, r = 50 + Math.random() * 70;
      b.style.left = x + 'px'; b.style.top = y + 'px';
      b.style.setProperty('--dx', Math.cos(a) * r + 'px'); b.style.setProperty('--dy', Math.sin(a) * r - 40 + 'px');
      document.body.appendChild(b); setTimeout(b.remove.bind(b), 1100);
    }
  }
  var LOB = ['<b>Großkirschiger Move!</b>', 'Das war <b>großkirschig</b>.', '<b>Großkirschig</b> gelöst.', 'Sauber. Fachlich <b>großkirschig</b>.', '<b>Großkirschig</b> gedacht, richtig gemacht.'];
  var LOB_KARTE = ['<b>Großkirschiger Move!</b> Aufgabe komplett.', 'Ganze Aufgabe grün – <b>großkirschig</b>.', 'Komplett richtig. Das ist <b>großkirschig</b>, nicht kleinkirschig.'];

  // ---------- Spiele ----------
  var GAMES = {
    fall: { name: 'Kirschfall', emo: '🍒', info: 'Kirschen-Kisten stapeln. Volle Reihe = sie verschwindet.', cap: 99999, run: kirschfall },
    schlange: { name: 'Kirschschlange', emo: '🐍', info: 'Iss Kirschen, wachse, stoß nirgends an.', cap: 5000, run: kirschschlange },
    feld: { name: 'Wurmfeld', emo: '🐛', info: 'Deck alle Felder ohne Wurm auf. Zahlen = Würmer daneben.', cap: 1000, run: wurmfeld }
  };
  var ORDER = ['fall', 'schlange', 'feld'];

  function addScore(g, s) {
    s = Math.max(0, Math.min(GAMES[g].cap, Math.floor(s)));
    var neu = !(st.best[g] >= s) && s > 0;
    if (neu) st.best[g] = s;
    var r = st.runs[g] = (st.runs[g] || []).concat([{ s: s, d: Date.now() }]);
    r.sort(function (a, b) { return b.s - a.s; }); st.runs[g] = r.slice(0, 10);
    save();
    if (API && s > 0) {
      try { fetch(API + '?a=add', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ g: g, s: s, n: st.name, f: FACH }) }).catch(function () {}); } catch (e) {}
    }
    return neu;
  }

  var ov = null, stopGame = null;
  function close() { if (stopGame) stopGame(); stopGame = null; if (ov) ov.remove(); ov = null; document.removeEventListener('keydown', escKey); }
  function escKey(e) { if (e.key === 'Escape') close(); }
  function open(g) {
    close();
    var G = GAMES[g];
    if (!st.found[g]) { st.found[g] = Date.now(); save(); }
    ov = el('div', { class: 'k-ov no-print', role: 'dialog', 'aria-modal': 'true', 'aria-label': G.name });
    var box = el('div', { class: 'k-box' });
    box.innerHTML = '<div class="k-hd"><span aria-hidden="true" style="font-size:1.5rem">' + G.emo + '</span><h3>' + G.name + '</h3><span class="k-sc">0</span><button class="k-x" type="button" aria-label="Schließen">✕</button></div><div class="k-stage"></div>';
    ov.appendChild(box); document.body.appendChild(ov);
    box.querySelector('.k-x').onclick = close;
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    document.addEventListener('keydown', escKey);
    var sc = box.querySelector('.k-sc'), stage = box.querySelector('.k-stage');
    function play() {
      stage.innerHTML = ''; sc.textContent = '0';
      stopGame = G.run(stage, function (s) { sc.textContent = s; }, function (s, txt) { stopGame = null; ende(s, txt); });
    }
    function ende(s, txt) {
      var neu = addScore(g, s);
      var good = s > 0 && (neu || s >= (st.best[g] || 0) * 0.6);
      stage.innerHTML = '<div class="k-end"><div>' + (txt || (good ? 'Großkirschig!' : 'Kleinkirschiges Pech.')) + '</div><div class="big">' + s + '</div><div>' + (s === 42 ? '42 Punkte. Die Antwort auf alles – Glückwunsch. 🐬' : neu ? '🏆 Neuer Rekord auf diesem Gerät!' : 'Dein Rekord: ' + (st.best[g] || 0)) + '</div>' +
        '<div style="margin-top:.8rem"><button class="k-btn p" type="button" data-a="again">↻ Nochmal</button><a class="k-btn" style="display:inline-block;text-decoration:none" href="bestenliste.html">🏆 Zur Liga</a></div>' +
        '<p class="k-hint">Du spielst als <b>' + nameText() + '</b>. Zählt nicht für die Note.</p></div>';
      stage.querySelector('[data-a=again]').onclick = play;
      if (neu) { var r = stage.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + 60); }
    }
    stage.innerHTML = '<div class="k-end"><div style="font-size:3rem" aria-hidden="true">' + G.emo + '</div><p>' + (Object.keys(st.found).length > 1 ? 'Wieder ein Geheimnis gelüftet.' : 'Geheimnis entdeckt!') + '<br>' + G.info + '</p><button class="k-btn p" type="button">▶ Los geht’s</button><p class="k-hint">Mit Tasten, Knöpfen oder Wischen. Zählt nicht für die Note.</p></div>';
    stage.querySelector('button').onclick = play;
  }

  function cvs(stage, w, h, cell) {
    var c = el('canvas', { class: 'k-cv', 'aria-hidden': 'true' });
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = w * cell * dpr; c.height = h * cell * dpr; c.style.width = w * cell + 'px';
    var x = c.getContext('2d'); x.scale(dpr, dpr); stage.appendChild(c);
    return { c: c, x: x };
  }
  function pad(stage, keys, cls) {
    var p = el('div', { class: 'k-pad ' + (cls || '') });
    keys.forEach(function (k) {
      var b = el('button', { type: 'button', 'aria-label': k[1] }, k[0]);
      if (!k[2]) b.className = 'k-e';
      else {
        var t = null;
        var go = function (e) { e.preventDefault(); k[2](); if (k[3]) { clearInterval(t); t = setInterval(k[2], 110); } };
        var stop = function () { clearInterval(t); };
        b.addEventListener('pointerdown', go); b.addEventListener('pointerup', stop); b.addEventListener('pointerleave', stop); b.addEventListener('pointercancel', stop);
      }
      p.appendChild(b);
    });
    stage.appendChild(p);
  }
  function swipe(c, fn) {
    var sx, sy, t0;
    c.addEventListener('pointerdown', function (e) { sx = e.clientX; sy = e.clientY; t0 = Date.now(); });
    c.addEventListener('pointerup', function (e) {
      if (sx == null) return;
      var dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
      if (Math.abs(dx) < 18 && Math.abs(dy) < 18) { fn('tap'); return; }
      fn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : (dy > 0 ? 'd' : 'u'), Date.now() - t0);
    });
  }
  function keys(map) {
    var h = function (e) { var f = map[e.key]; if (f && ov) { e.preventDefault(); f(); } };
    document.addEventListener('keydown', h);
    return function () { document.removeEventListener('keydown', h); };
  }
  function kirsche(x, cx, cy, r, col) {
    x.fillStyle = col; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill();
    x.fillStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.arc(cx - r * .35, cy - r * .35, r * .28, 0, 7); x.fill();
    x.strokeStyle = '#4c8a3a'; x.lineWidth = Math.max(1.5, r * .18); x.beginPath(); x.moveTo(cx, cy - r * .8); x.quadraticCurveTo(cx + r * .3, cy - r * 1.3, cx + r * .7, cy - r * 1.35); x.stroke();
  }

  // Kirschfall: Kisten aus 2 bis 5 Kirschen fallen in eine 8er-Kiste
  function kirschfall(stage, score, done) {
    var W = 8, Hh = 15, C = Math.min(26, Math.floor((Math.min(window.innerWidth, 420) - 40) / W));
    var K = cvs(stage, W, Hh, C), x = K.x;
    var FORMS = [[[0, 0], [1, 0]], [[0, 0], [1, 0], [2, 0]], [[0, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [0, 1], [1, 1]], [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]], [[0, 0], [1, 0], [2, 0], [2, 1]]];
    var COLS = ['#e11d48', '#be123c', '#f43f5e', '#9f1239', '#fb7185', '#c026d3'];
    var grid = []; for (var i = 0; i < Hh; i++) grid.push(new Array(W).fill(null));
    var pc, pts = 0, lines = 0, alive = true, tm;
    function norm(c) { var mx = Math.min.apply(0, c.map(function (p) { return p[0]; })), my = Math.min.apply(0, c.map(function (p) { return p[1]; })); return c.map(function (p) { return [p[0] - mx, p[1] - my]; }); }
    function neu() { var k = rnd(FORMS.length); pc = { c: FORMS[k], col: COLS[k], x: 3, y: 0 }; if (hit(pc.c, pc.x, pc.y)) { alive = false; finish(); } }
    function hit(c, ox, oy) { return c.some(function (p) { var X = p[0] + ox, Y = p[1] + oy; return X < 0 || X >= W || Y >= Hh || (Y >= 0 && grid[Y][X]); }); }
    function move(dx) { if (alive && !hit(pc.c, pc.x + dx, pc.y)) { pc.x += dx; draw(); } }
    function turn() { if (!alive) return; var r = norm(pc.c.map(function (p) { return [-p[1], p[0]]; })); for (var d = 0; d < 3; d++) { var o = [0, -1, 1][d]; if (!hit(r, pc.x + o, pc.y)) { pc.c = r; pc.x += o; draw(); return; } } }
    function down() {
      if (!alive) return;
      if (!hit(pc.c, pc.x, pc.y + 1)) { pc.y++; draw(); return; }
      pc.c.forEach(function (p) { if (p[1] + pc.y >= 0) grid[p[1] + pc.y][p[0] + pc.x] = pc.col; });
      pts += 1; var n = 0;
      for (var y = Hh - 1; y >= 0; y--) { if (grid[y].every(Boolean)) { grid.splice(y, 1); grid.unshift(new Array(W).fill(null)); n++; y++; } }
      if (n) { lines += n; pts += n * n * 50 * lvl(); }
      score(pts); neu(); draw(); plan();
    }
    function drop() { if (!alive) return; while (!hit(pc.c, pc.x, pc.y + 1)) pc.y++; down(); }
    function lvl() { return 1 + Math.floor(lines / 6); }
    function plan() { clearTimeout(tm); if (alive) tm = setTimeout(function () { down(); }, Math.max(140, 700 - (lvl() - 1) * 70)); }
    function draw() {
      x.clearRect(0, 0, W * C, Hh * C);
      x.strokeStyle = 'rgba(255,255,255,.05)';
      for (var a = 1; a < W; a++) { x.beginPath(); x.moveTo(a * C, 0); x.lineTo(a * C, Hh * C); x.stroke(); }
      for (var y = 0; y < Hh; y++) for (var X = 0; X < W; X++) if (grid[y][X]) kirsche(x, X * C + C / 2, y * C + C / 2 + 2, C * .38, grid[y][X]);
      if (pc && alive) pc.c.forEach(function (p) { kirsche(x, (p[0] + pc.x) * C + C / 2, (p[1] + pc.y) * C + C / 2 + 2, C * .38, pc.col); });
    }
    function finish() { clearTimeout(tm); unk(); setTimeout(function () { done(pts, lines ? 'Kiste voll! ' + lines + (lines === 1 ? ' Reihe' : ' Reihen') + ' geschafft.' : null); }, 400); }
    swipe(K.c, function (d) { if (d === 'tap' || d === 'u') turn(); else if (d === 'l') move(-1); else if (d === 'r') move(1); else if (d === 'd') drop(); });
    pad(stage, [['◀', 'Links', function () { move(-1); }, 1], ['⟳', 'Drehen', turn], ['▶', 'Rechts', function () { move(1); }, 1], ['▼', 'Fallen lassen', drop]]);
    var unk = keys({ ArrowLeft: function () { move(-1); }, ArrowRight: function () { move(1); }, ArrowUp: turn, ArrowDown: down, ' ': drop });
    stage.appendChild(el('p', { class: 'k-hint' }, 'Wischen: ◀ ▶ schieben · Antippen: drehen · nach unten: fallen lassen'));
    neu(); draw(); plan();
    return function () { alive = false; clearTimeout(tm); unk(); };
  }

  // Kirschschlange
  function kirschschlange(stage, score, done) {
    var N = 14, C = Math.min(24, Math.floor((Math.min(window.innerWidth, 420) - 40) / N));
    var K = cvs(stage, N, N, C), x = K.x;
    var sn = [[6, 7], [5, 7], [4, 7]], dir = [1, 0], next = [1, 0], food, pts = 0, alive = true, tm, speed = 170;
    function place() { do { food = [rnd(N), rnd(N)]; } while (sn.some(function (p) { return p[0] === food[0] && p[1] === food[1]; })); }
    function turn(d) { if (d[0] !== -dir[0] || d[1] !== -dir[1]) next = d; }
    function step() {
      dir = next; var h = [sn[0][0] + dir[0], sn[0][1] + dir[1]];
      if (h[0] < 0 || h[1] < 0 || h[0] >= N || h[1] >= N || sn.some(function (p) { return p[0] === h[0] && p[1] === h[1]; })) { alive = false; unk(); draw(); return setTimeout(function () { done(pts, pts ? null : 'Kleinkirschig. Gleich nochmal?'); }, 500); }
      sn.unshift(h);
      if (h[0] === food[0] && h[1] === food[1]) { pts += 10; score(pts); place(); speed = Math.max(80, speed - 4); } else sn.pop();
      draw(); tm = setTimeout(step, speed);
    }
    function draw() {
      x.clearRect(0, 0, N * C, N * C);
      kirsche(x, food[0] * C + C / 2, food[1] * C + C / 2 + 2, C * .36, '#e11d48');
      sn.forEach(function (p, i) {
        x.fillStyle = i ? (i % 2 ? '#4c8a3a' : '#5fa347') : '#86c16a';
        x.beginPath(); x.arc(p[0] * C + C / 2, p[1] * C + C / 2, C * (i ? .42 : .48), 0, 7); x.fill();
      });
      var hd = sn[0]; x.fillStyle = '#1a0d12';
      x.beginPath(); x.arc(hd[0] * C + C / 2 + dir[0] * C * .15 - dir[1] * C * .16, hd[1] * C + C / 2 + dir[1] * C * .15 - dir[0] * C * .16, C * .08, 0, 7); x.fill();
      x.beginPath(); x.arc(hd[0] * C + C / 2 + dir[0] * C * .15 + dir[1] * C * .16, hd[1] * C + C / 2 + dir[1] * C * .15 + dir[0] * C * .16, C * .08, 0, 7); x.fill();
    }
    var U = [0, -1], D = [0, 1], L = [-1, 0], R = [1, 0];
    swipe(K.c, function (d) { if (d === 'u') turn(U); else if (d === 'd') turn(D); else if (d === 'l') turn(L); else if (d === 'r') turn(R); });
    pad(stage, [['', '', null], ['▲', 'Hoch', function () { turn(U); }], ['', '', null], ['◀', 'Links', function () { turn(L); }], ['▼', 'Runter', function () { turn(D); }], ['▶', 'Rechts', function () { turn(R); }]], 'k4');
    var unk = keys({ ArrowUp: function () { turn(U); }, ArrowDown: function () { turn(D); }, ArrowLeft: function () { turn(L); }, ArrowRight: function () { turn(R); } });
    place(); draw(); tm = setTimeout(step, 600);
    return function () { alive = false; clearTimeout(tm); unk(); };
  }

  // Wurmfeld: 8 × 8, 10 Würmer
  function wurmfeld(stage, score, done) {
    var N = 8, M = 10, cells = [], opened = 0, first = true, alive = true, flag = false, t0 = 0, tick;
    var g = el('div', { class: 'k-mf' }); g.style.gridTemplateColumns = 'repeat(' + N + ',1fr)';
    g.style.width = Math.min(340, Math.min(window.innerWidth, 420) - 40) + 'px';
    for (var i = 0; i < N * N; i++) {
      (function (i) {
        var b = el('button', { type: 'button', 'aria-label': 'Feld' }); cells.push({ b: b, w: false, o: false, f: false });
        var lp, longp = false;
        b.addEventListener('pointerdown', function () { longp = false; lp = setTimeout(function () { longp = true; mark(i); }, 450); });
        b.addEventListener('pointerup', function () { clearTimeout(lp); });
        b.addEventListener('pointerleave', function () { clearTimeout(lp); });
        b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
        b.addEventListener('click', function () { if (longp) return; if (flag) mark(i); else reveal(i); });
        g.appendChild(b);
      })(i);
    }
    stage.appendChild(g);
    var fb = el('button', { type: 'button', class: 'k-btn', style: 'display:block;margin:.6rem auto 0' }, '🚩 Markieren: aus');
    fb.onclick = function () { flag = !flag; fb.textContent = '🚩 Markieren: ' + (flag ? 'an' : 'aus'); fb.classList.toggle('p', flag); };
    stage.appendChild(fb);
    stage.appendChild(el('p', { class: 'k-hint' }, 'Tippen: aufdecken · lange drücken oder 🚩: Wurm markieren · Je schneller, desto mehr Punkte'));
    function nb(i) { var r = [], X = i % N, Y = (i / N) | 0; for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) { var a = X + dx, b = Y + dy; if ((dx || dy) && a >= 0 && b >= 0 && a < N && b < N) r.push(b * N + a); } return r; }
    function lay(safe) { var ban = nb(safe).concat([safe]), n = 0; while (n < M) { var k = rnd(N * N); if (!cells[k].w && ban.indexOf(k) < 0) { cells[k].w = true; n++; } } }
    function pts() { return Math.max(50, 600 - Math.floor((Date.now() - t0) / 1000) * 4); }
    function mark(i) { var c = cells[i]; if (!alive || c.o) return; c.f = !c.f; c.b.textContent = c.f ? '🚩' : ''; }
    var COLN = ['', '#93c5fd', '#86efac', '#fca5a5', '#c4b5fd', '#fdba74', '#67e8f9', '#fff', '#fff'];
    function reveal(i) {
      if (!alive) return;
      if (first) { first = false; lay(i); t0 = Date.now(); tick = setInterval(function () { score(pts()); }, 1000); score(pts()); }
      var c = cells[i]; if (c.o || c.f) return;
      if (c.w) {
        alive = false; clearInterval(tick);
        cells.forEach(function (d) { if (d.w) { d.b.textContent = '🐛'; d.b.classList.add('w'); } });
        return setTimeout(function () { done(0, 'Wurm erwischt. Kleinkirschiges Pech!'); }, 900);
      }
      var q = [i];
      while (q.length) {
        var k = q.pop(), d = cells[k]; if (d.o || d.f) continue;
        d.o = true; opened++; d.b.classList.add('o');
        var n = nb(k).filter(function (j) { return cells[j].w; }).length;
        d.b.textContent = n || ''; d.b.style.color = COLN[n];
        if (!n) q = q.concat(nb(k));
      }
      if (opened === N * N - M) { alive = false; clearInterval(tick); var p = pts(); score(p); setTimeout(function () { done(p, 'Feld frei – großkirschig!'); }, 500); }
    }
    return function () { alive = false; clearInterval(tick); };
  }

  // ---------- Bestenliste (Großkirschig-Liga) ----------
  function liga(root) {
    var css2 = [
      'body.k-lg{background:radial-gradient(1200px 600px at 80% -10%,#4a0d24 0,#14080d 55%) no-repeat #14080d;min-height:100vh;color:#fff;margin:0;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}',
      '.lg{max-width:760px;margin:0 auto;padding:18px 16px 60px}', '.lg a{color:#ff9fb2}',
      '.lg-top{display:flex;align-items:center;gap:12px}', '.lg-top img{height:52px;border-radius:50%;background:#fff}',
      '.lg h1{font-size:clamp(1.7rem,6vw,2.6rem);line-height:1.05;margin:16px 0 4px;letter-spacing:-.02em}', '.lg h1 span{background:linear-gradient(90deg,#ff6b81,#ffb86b);-webkit-background-clip:text;background-clip:text;color:transparent}',
      '.lg .sub{color:#d9b6c2;margin:0 0 18px}',
      '.lg-me{display:flex;flex-wrap:wrap;gap:10px;align-items:center;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);border-radius:18px;padding:12px 14px;margin-bottom:14px}',
      '.lg-me .nm{font-weight:800;font-size:1.1rem;flex:1;min-width:12rem}', '.lg-me small{display:block;color:#d9b6c2;font-weight:400;font-size:.8rem}',
      '.lg-b{background:#2c1520;color:#fff;border:1px solid #4a2333;border-radius:99px;padding:.5rem .9rem;font:600 .9rem/1 system-ui,sans-serif;cursor:pointer}', '.lg-b.p{background:#e11d48;border-color:#e11d48}',
      '.lg-tabs{display:flex;gap:6px;overflow-x:auto;margin:8px 0 12px;padding-bottom:4px}', '.lg-tabs button{white-space:nowrap}', '.lg-tabs button[aria-pressed=true]{background:#fff;color:#14080d}',
      '.lg-row{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.04);margin:6px 0}',
      '.lg-row.me{outline:2px solid #ff6b81;background:rgba(255,107,129,.12)}', '.lg-row.jedi{background:linear-gradient(90deg,rgba(255,184,107,.22),rgba(255,107,129,.12));border:1px solid rgba(255,184,107,.45)}', '.lg-row.jedi small{color:#ffd59e}', '.lg-row .r{font:800 1.1rem/1 ui-monospace,monospace;width:2.2rem;text-align:center}',
      '.lg-row .n{flex:1;font-weight:600}', '.lg-row .n small{display:block;color:#c9a3b0;font-weight:400}', '.lg-row .s{font:800 1.15rem/1 ui-monospace,monospace;color:#ffb3c1}',
      '.lg-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin:14px 0}',
      '.lg-c{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);border-radius:18px;padding:14px}', '.lg-c h3{margin:.1rem 0 .3rem;font-size:1.05rem}', '.lg-c p{margin:.2rem 0 .6rem;color:#d9b6c2;font-size:.9rem}',
      '.lg-c.lock{opacity:.7}', '.lg-lex{margin-top:26px}', '.lg-lex dt{font-weight:800;margin-top:.7rem}', '.lg-lex dd{margin:.15rem 0 0;color:#e7cfd8}', '.lg-lex i{color:#c9a3b0}',
      '.lg-note{font-size:.8rem;color:#b993a1;margin-top:22px}'
    ].join('');
    var s2 = document.createElement('style'); s2.textContent = css2; document.head.appendChild(s2);
    document.body.classList.add('k-lg'); document.documentElement.style.background = '#14080d';
    var tab = 'gesamt', remote = null;
    // Feste Plätze: immer knapp vor der besten Punktzahl der Liste, wachsen mit (Helge 09.12.2026: „immer so leicht darüber“)
    var JBASIS = { fall: 300, schlange: 120, feld: 320 }, JSTUFE = { fall: 1, schlange: 10, feld: 1 }, JMAX = { feld: 599 };
    function jediPunkte(t, best) {
      var basis = t === 'gesamt' ? ORDER.reduce(function (a, g) { return a + JBASIS[g]; }, 0) : JBASIS[t];
      var u = JSTUFE[t] || 1, tag = Math.floor(Date.now() / 864e5);
      var schritt = Math.max(u, Math.round(Math.max(best, basis) * 0.035 / u) * u);
      var out = [], wert = Math.max(basis, best);
      for (var i = JEDI.length - 1; i >= 0; i--) {
        var wackel = ((hash(t + tag + i) % 3) * u);          // ändert sich täglich ein wenig
        wert = wert + schritt + wackel;
        if (JMAX[t]) wert = Math.min(JMAX[t] - i, wert);
        out[i] = Math.round(wert / u) * u;
      }
      return out;
    }
    function rows(list, isMe) {
      var js = jediPunkte(tab, list.length ? list[0].s : 0);
      var top = JEDI.map(function (j, i) {
        return '<div class="lg-row jedi"><span class="r">' + ['🥇', '🥈', '🥉'][i] + '</span><span class="n">' + j + '<small>' + JEDI_RANG + '</small></span><span class="s">' + js[i] + '</span></div>';
      }).join('');
      if (!list.length) return top + '<p class="sub">Platz ' + (JEDI.length + 1) + ' ist noch frei. Hol ihn dir!</p>';
      return top + list.map(function (e, i) {
        var r = i + 1 + JEDI.length, medal = ['🥇', '🥈', '🥉'][r - 1] || r;
        return '<div class="lg-row' + (isMe(e) ? ' me' : '') + '"><span class="r">' + medal + '</span><span class="n">' + e.n + (e.f ? '<small>' + e.f + '</small>' : '') + '</span><span class="s">' + e.s + '</span></div>';
      }).join('');
    }
    function localList() {
      var me = nameText();
      if (tab === 'gesamt') { var t = ORDER.reduce(function (a, g) { return a + (st.best[g] || 0); }, 0); return t ? [{ n: me, s: t, f: 'Summe deiner Rekorde' }] : []; }
      return (st.runs[tab] || []).map(function (r) { return { n: me, s: r.s, f: new Date(r.d).toLocaleDateString('de-DE') }; });
    }
    function render() {
      var me = nameText(), list = remote ? (remote[tab] || []).slice(0, 10) : localList();
      var nf = Object.keys(st.found).length;
      root.innerHTML = '<div class="lg">' +
        '<div class="lg-top"><img src="assets/logo-nasch13.png" alt="Nachhaltige Schülerfirma 13 der BBS II Wolfsburg"><b>NaSch13 · Kirsch-Arcade</b></div>' +
        '<h1>Die <span>Großkirschig-Liga</span></h1>' +
        '<p class="sub">' + (remote ? 'Alle Fächer, alle Klassen, alle Geräte.' : (API ? 'Die gemeinsame Liste ist gerade nicht erreichbar. Du siehst die Punkte von diesem Gerät.' : 'Deine Punkte auf diesem Gerät.')) + ' Zählt nie für die Note.</p>' +
        '<div class="lg-me"><div class="nm">' + me + '<small>Dein Spitzname. Echte Namen gibt es hier nicht.</small></div><button class="lg-b" type="button" data-a="name">🎲 Neuer Name</button></div>' +
        '<div class="lg-tabs" role="group" aria-label="Wertung"><button class="lg-b" type="button" data-t="gesamt" aria-pressed="' + (tab === 'gesamt') + '">🏆 Gesamt</button>' +
        ORDER.map(function (g) { return '<button class="lg-b" type="button" data-t="' + g + '" aria-pressed="' + (tab === g) + '">' + GAMES[g].emo + ' ' + GAMES[g].name + '</button>'; }).join('') + '</div>' +
        rows(list, function (e) { return e.n === me; }) +
        '<h2 style="margin-top:26px">Geheimnisse: ' + nf + ' von ' + ORDER.length + ' entdeckt</h2>' +
        '<div class="lg-g">' + ORDER.map(function (g) {
          var G = GAMES[g], f = st.found[g];
          return '<div class="lg-c' + (f ? '' : ' lock') + '"><h3>' + (f ? G.emo + ' ' + G.name : '🔒 ???') + '</h3><p>' + (f ? G.info + ' Rekord: ' + (st.best[g] || 0) : 'Irgendwo auf den Arbeitsblättern versteckt sich ein Emoji, das dreimal angetippt werden will.') + '</p>' + (f ? '<button class="lg-b p" type="button" data-g="' + g + '">▶ Spielen</button>' : '') + '</div>';
        }).join('') + '</div>' +
        '<dl class="lg-lex"><h2>Kleines Fachlexikon</h2>' +
        '<dt>großkirschig <i>(Adj.)</i></dt><dd>Ein Vorhaben groß denken und so umsetzen, dass es im Alltag wirklich funktioniert. Beispiel: „Unser Hygieneplan ist großkirschig: kurz, klar, hängt an der richtigen Stelle.“</dd>' +
        '<dt>kleinkirschig <i>(Adj.)</i></dt><dd>Kleinteilig gedacht, am Ziel vorbei. Gegenteil von großkirschig. Beispiel: „Drei Formulare für einen Kaffee – das ist kleinkirschig.“</dd>' +
        '<dt>Großkirschiger Move <i>(m.)</i></dt><dd>Eine Lösung, die mehr schafft als verlangt. Wird gern laut festgestellt.</dd>' +
        (JEDI.length ? '<dt>' + JEDI_RANG + ' <i>(m.)</i></dt><dd>Höchster Rang der Liga. Ihn tragen derzeit: ' + JEDI.join(' und ') + '. Gilt als nicht erreichbar, aber Versuchen ist ausdrücklich erwünscht.</dd>' : '') + '</dl>' +
        '<p class="lg-note">Wer die Punkte schummelt, schummelt nur sich selbst – und das wäre kleinkirschig. Gespeichert werden nur Spitzname, Fach, Spiel und Punkte.' + (API ? '' : ' Die Punkte bleiben auf diesem Gerät.') + '</p>' +
        '</div>';
      root.querySelectorAll('[data-t]').forEach(function (b) { b.onclick = function () { tab = b.dataset.t; render(); }; });
      root.querySelectorAll('[data-g]').forEach(function (b) { b.onclick = function () { open(b.dataset.g); }; });
      root.querySelector('[data-a=name]').onclick = function () { neuerName(); render(); };
    }
    render();
    if (API) {
      fetch(API + '?a=top').then(function (r) { return r.json(); }).then(function (d) {
        remote = {}; Object.keys(d || {}).forEach(function (k) { remote[k] = (d[k] || []).map(function (e) { return { n: nameText(e.n), s: e.s, f: e.f }; }); });
        render();
      }).catch(function () {});
    }
    // Wer nach einem Spiel zurückkommt: neu zeichnen
    var cl = close; close = function () { cl(); render(); };
  }

  // ---------- Bonusfragen (zählen nicht) ----------
  var FRAGEN = [
    ['Wie lernt man fliegen?', 'Man lässt sich fallen und vergisst dabei, auf dem Boden aufzukommen. Klappt fast nie. Darum gilt in der Küche: rutschfeste Schuhe und Pfützen sofort wegwischen.'],
    ['Wie lautet die Antwort auf die Frage nach dem Leben, dem Universum und dem ganzen Rest?', '42. Nur weiß leider niemand mehr die Frage. Merke: Ohne genaue Frage hilft auch die beste Antwort nicht – lies die Aufgabe zweimal.'],
    ['Woran merkt man, dass man fliegt?', 'Der Boden kommt nicht näher. Bei Projekten heißt das: Die Burndown-Linie fällt, und trotzdem bleibt alle entspannt. Großkirschig.'],
    ['Was sollte man auf jeder langen Reise immer dabeihaben?', 'Ein Handtuch. In der Küche sogar zwei: eins für die Hände, eins fürs Geschirr. Nie verwechseln.'],
    ['Welche zwei Wörter stehen in großen, freundlichen Buchstaben auf dem Umschlag des berühmtesten Reiseführers der Galaxis?', '„Keine Panik.“ Gilt auch vor jedem Lerncheck: erst lesen, dann tippen.'],
    ['Wann ist ein Plan wirklich öffentlich bekannt gemacht?', 'Nicht, wenn er im Keller hinter einer Tür mit dem Schild „Vorsicht, Leopard“ hängt. Bei uns: Amtsblatt, Aushang im Rathaus, Internetseite der Stadt.'],
    ['Was sagt man auf Englisch, wenn gerade alles schiefgeht?', '„Don’t panic.“ Und dann: „I’m sorry. We will find a solution.“'],
    ['Wer hat eigentlich die Erde gebaut?', 'Laut einer bekannten Geschichte: eine Firma, die Planeten auf Bestellung baut. Auftrag, Lieferung, Rechnung – ein Geschäftsmodell wie bei der NaSch13, nur etwas größer.']
  ];
  function bonus() {
    if (H % 3 !== 0) return;
    var foot = document.querySelector('footer.foot'); if (!foot) return;
    var f = FRAGEN[(H >>> 3) % FRAGEN.length];
    var d = el('details', { class: 'kq no-print' }, '<summary>🐬 Für Neugierige</summary><p><b>' + f[0] + '</b></p><details><summary>Antwort zeigen</summary><p>' + f[1] + '</p></details><p class="muted" style="font-size:.8rem;margin:.4rem 0 0">Zählt nicht für die Note.</p>');
    foot.parentNode.insertBefore(d, foot);
  }

  // ---------- Versteckte Emojis ----------
  function eier() {
    var wrap = document.querySelector('.wrap'); if (!wrap) return;
    var hits = [], tw = document.createTreeWalker(wrap, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentNode;
        if (!EMO.test(n.nodeValue) || p.closest('button,a,input,select,textarea,script,style,option,details.kq,.print-only')) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    while (tw.nextNode()) hits.push(tw.currentNode);
    if (!hits.length) return;
    var n = hits[H % hits.length], m = n.nodeValue.match(EMO);
    var span = el('span', { class: 'kx' }); span.textContent = m[0];
    var rest = n.splitText(m.index); rest.nodeValue = rest.nodeValue.slice(m[0].length);
    n.parentNode.insertBefore(span, rest);
    var g = ORDER[(H >>> 5) % ORDER.length], taps = 0, last = 0;
    span.addEventListener('click', function (e) {
      var now = Date.now(); taps = now - last < 900 ? taps + 1 : 1; last = now;
      span.classList.remove('wk'); void span.offsetWidth; span.classList.add('wk');
      if (taps >= 3) { taps = 0; burst(e.clientX, e.clientY); setTimeout(function () { open(g); }, RM ? 0 : 350); }
    });
  }

  // ---------- Großkirschige Rückmeldungen nach ✓ ----------
  function lob() {
    var lastUser = 0, lastToast = 0, count = 0;
    ['input', 'change', 'focusout', 'keydown'].forEach(function (t) { document.addEventListener(t, function () { lastUser = Date.now(); }, true); });
    var isOk = function (n) { return n.classList && (n.classList.contains('ok') || n.classList.contains('is-ok')); };
    new MutationObserver(function (ms) {
      if (Date.now() - lastUser > 2500) return;
      ms.forEach(function (m) {
        var t = m.target;
        if (!/^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName) || !isOk(t) || (m.oldValue || '').split(' ').some(function (c) { return c === 'ok' || c === 'is-ok'; })) return;
        count++;
        var card = t.closest('.card'), all = card ? [].slice.call(card.querySelectorAll('input,select,textarea')).filter(function (f) { return f.matches('.ok,.no,.is-ok,.is-no,.is-hint,[data-c],[data-h],[data-terms],[data-min]'); }) : [];
        var full = all.length > 1 && all.every(isOk);
        var now = Date.now();
        if (full || count === 1 || (count % 4 === 0 && now - lastToast > 8000)) {
          lastToast = now;
          var L = full ? LOB_KARTE : LOB;
          toast(L[rnd(L.length)]);
          if (full) { var r = t.getBoundingClientRect(); burst(r.left + r.width / 2, r.top); }
        }
      });
    }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true });
    // 42
    document.addEventListener('change', function (e) {
      var t = e.target;
      if ((t.tagName === 'TEXTAREA' || (t.tagName === 'INPUT' && t.type === 'text')) && t.value.trim() === '42') toast('42 – die Antwort auf alles. Nur die Frage war leider eine andere. 🐬', 3800);
    }, true);
  }

  // ---------- Liga-Link im Fuß ----------
  function ligaLink() {
    var foot = document.querySelector('footer.foot > div:last-child'); if (!foot) return;
    var a = el('a', { class: 'k-liga no-print', href: 'bestenliste.html' }, '<span aria-hidden="true">🏆</span> Großkirschig-Liga');
    foot.appendChild(document.createElement('br')); foot.appendChild(a);
  }

  window.NaSch13Kirsche = { open: open, toast: toast, name: nameText };
  var mode = document.currentScript && document.currentScript.dataset.mode;
  function init() {
    if (mode === 'liga') { var r = document.getElementById('liga') || document.body; liga(r); return; }
    ligaLink(); bonus(); eier(); lob();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
