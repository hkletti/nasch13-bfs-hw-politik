/* NaSch13 Lerncheck – Schülerseite. Enthält keine Lösungen im Klartext, nur Prüf-Hashes.
   Am Ende: sofort Punkte und Note, Kurzvortrag-Los (steckt im Seed, nicht wegklickbar), Code für IServ. */
(function () {
  'use strict';
  const C = window.NaschCore, T = window.NASCH_TEST;
  const KEY = 'nasch13:lc:' + T.prefix;
  const $ = (s) => document.querySelector(s);
  const show = (id) => document.querySelectorAll('[data-view]').forEach((v) => (v.hidden = v.dataset.view !== id));
  let st = null; try { st = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
  const save = () => localStorage.setItem(KEY, JSON.stringify(st));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const GR = ['', 'sehr gut', 'gut', 'befriedigend', 'ausreichend', 'mangelhaft', 'ungenügend'];
  /* Namensprüfung: assets/namen.js enthält nur 12-Bit-Fingerabdrücke der Namen aus den Klassenlisten (keine Namen). */
  (function () { const sc = document.createElement('script'); sc.src = 'assets/namen.js?v=' + Math.floor(Date.now() / 36e5); document.head.appendChild(sc);
    const lb = document.querySelector('label[for="name"]'); if (lb) lb.innerHTML = 'Vor- und Nachname <small style="font-weight:400">(genau wie in IServ, keine Spitznamen)</small>'; })();
  const nameOk = (n) => !(window.NASCH_NAMEN && window.NASCH_NAMEN.length) || window.NASCH_NAMEN.indexOf(C.nameHash(n)) >= 0;

  function init() {
    if (st && st.code) return showDone();
    if (st && st.running) return startTest(true);
    show('start');
  }

  $('#start-btn').addEventListener('click', () => {
    const name = $('#name').value.trim(), klasse = $('#klasse').value.trim();
    if (C.normName(name).split(' ').length < 2) { $('#start-err').textContent = 'Bitte Vor- und Nachnamen eintragen.'; return; }
    if (!nameOk(name)) { $('#start-err').textContent = 'Diesen Namen kenne ich nicht. Schreib deinen Vor- und Nachnamen genau wie in IServ (keine Spitznamen). Bist du neu in der Klasse? Dann sag Herrn Kletti Bescheid – er trägt dich ein.'; return; }
    if (!$('#rules').checked) { $('#start-err').textContent = 'Bitte bestätige die Regeln.'; return; }
    const rnd = new Uint32Array(1); crypto.getRandomValues(rnd);
    st = { name, klasse, seed: rnd[0] & 0xFFFFF, start: Date.now(), leaves: 0, answers: [], running: true };
    save(); startTest(false);
  });

  let timerId = null;
  function startTest() {
    const paper = C.buildPaper(T, st.seed);
    const box = $('#questions'); box.innerHTML = '';
    paper.forEach((p, i) => {
      const q = T.questions[p.qi];
      const card = document.createElement('div'); card.className = 'card';
      let html = '<div class="kicker">Frage ' + (i + 1) + ' von ' + paper.length + '</div><p><b>' + esc(C.fillText(q.q, p.params)) + '</b></p>';
      if (p.type === 'mc') {
        p.perm.forEach((oi) => {
          html += '<label class="opt"><input type="radio" name="q' + i + '" value="' + oi + '"' + (st.answers[i] === oi ? ' checked' : '') + '><span>' + esc(q.options[oi]) + '</span></label>';
        });
      } else {
        html += '<input type="number" inputmode="numeric" min="0" max="4094" step="1" id="q' + i + '" placeholder="Zahl" value="' + (st.answers[i] != null ? st.answers[i] : '') + '">';
      }
      card.innerHTML = html; box.appendChild(card);
    });
    box.querySelectorAll('input').forEach((inp) => inp.addEventListener('input', () => {
      if (inp.type === 'radio') st.answers[+inp.name.slice(1)] = +inp.value;
      else { const v = parseInt(inp.value, 10); st.answers[+inp.id.slice(1)] = isNaN(v) ? null : v; }
      save(); count();
    }));
    count(); show('test'); tick(); timerId = setInterval(tick, 1000);
    $('#leaves').hidden = !st.leaves; $('#leaves-n').textContent = st.leaves;
  }
  function count() {
    const n = C.buildPaper(T, st.seed).length;
    const a = st.answers.filter((x) => x != null).length;
    $('#answered').textContent = a + '/' + n + ' beantwortet';
  }
  function tick() {
    const left = T.minutes * 60 - Math.floor((Date.now() - st.start) / 1000);
    if (left <= 0) { finish(); return; }
    $('#clock').textContent = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && st && st.running) { st.leaves++; save(); $('#leaves').hidden = false; $('#leaves-n').textContent = st.leaves; }
  });

  const modal = $('#submit-modal');
  $('#submit-btn').addEventListener('click', () => {
    const n = C.buildPaper(T, st.seed).length, a = st.answers.filter((x) => x != null).length;
    $('#submit-info').textContent = a < n ? 'Du hast ' + (n - a) + ' Frage(n) noch nicht beantwortet.' : 'Alle Fragen sind beantwortet.';
    modal.classList.add('open');
  });
  $('#submit-no').addEventListener('click', () => modal.classList.remove('open'));
  $('#submit-yes').addEventListener('click', () => { modal.classList.remove('open'); finish(); });

  function correctList(paper, answers) {
    return paper.map((p, i) => C.isCorrect(T, p, answers[i]));
  }

  let finishing = false;
  function finish() {
    if (!st.running || finishing) return;
    finishing = true;
    clearInterval(timerId);
    const paper = C.buildPaper(T, st.seed);
    const answers = paper.map((_, i) => (st.answers[i] == null ? null : st.answers[i]));
    const minutes = Math.ceil((Date.now() - st.start) / 60000);
    st.code = C.makeResult(T, { seed: st.seed, name: st.name, start: st.start, minutes, leaves: st.leaves, answers });
    st.minutes = minutes; st.running = false; save();
    st.correct = correctList(paper, answers);
    save(); showDone();
  }

  function talkUrl(tp) {
    const p = st.name.trim().split(/\s+/);
    const short = p.length > 1 ? p[0] + ' ' + p[p.length - 1][0] + '.' : p[0];
    return 'vortrag.html#' + new URLSearchParams({ p: T.prefix, t: tp[0].key, n: short, s: st.seed, h: C.nameHash(st.name) }).toString();
  }
  function talkStatus() {
    try { return JSON.parse(localStorage.getItem('nasch13:v:' + T.prefix + ':' + st.seed) || 'null'); } catch (e) { return null; }
  }

  function showDone() {
    const paper = C.buildPaper(T, st.seed);
    if (!st.correct) { st.correct = correctList(paper, paper.map((_, i) => (st.answers[i] == null ? null : st.answers[i]))); save(); }
    const ok = st.correct.filter(Boolean).length, n = st.correct.length;
    const pct = Math.floor(100 * ok / n + 1e-9), g = C.gradeOf(pct, T.noteKey);
    const wrongTks = paper.map((p, i) => (st.correct[i] ? null : T.questions[p.qi].tk));
    const why = C.talkDraw(T, { seed: st.seed, leaves: Math.min(15, st.leaves), minutes: st.minutes });
    const tp = why ? C.talkPick(T, st.seed, wrongTks) : null;
    const v = tp ? talkStatus() : null;

    // Ergebnis
    let h = '<div class="card done"><div class="kicker">Dein Ergebnis</div>' +
      '<p style="font-size:1.25rem;margin:.2rem 0"><b>' + ok + ' von ' + n + '</b> richtig · <b>' + pct + ' %</b></p>' +
      '<p style="font-size:1.6rem;margin:.2rem 0">Note <b>' + g + '</b> (' + GR[g] + ')' + (tp && !(v && v.ok) ? ' <small class="muted">vorläufig</small>' : '') + '</p>' +
      '<p class="muted">' + esc(st.name) + (st.klasse ? ' · ' + esc(st.klasse) : '') + '</p></div>';

    // Kurzvortrag
    if (tp) {
      const who = T.talkWho || 'deiner Lehrkraft';
      if (v && v.ok) h += '<div class="card eco"><div class="kicker">Kurzvortrag</div><p><b>✓ Bestätigt.</b> Deine Note zählt.</p></div>';
      else if (v && !v.ok) h += '<div class="warn"><b>Kurzvortrag nicht bestätigt.</b> Der Lerncheck ist ungültig. Sprich mit ' + esc(who) + '.</div>';
      else h += '<div class="card" style="border:3px solid #e0a100"><div class="kicker">🎤 Du hältst einen Kurzvortrag</div>' +
        '<p>' + esc(why) + ' Deine Note zählt erst, wenn dein Kurzvortrag bestätigt ist.</p>' +
        '<p><b>Wann und wo:</b> In der nächsten Stunde gehst du zu <b>' + esc(who) + '</b> und zeigst diese Seite.</p>' +
        '<p><b>2 Minuten, frei sprechen:</b><br>1) ' + esc(tp[0].t) + '<br>2) ' + esc(tp[1].t) + '</p>' +
        '<a class="btn blue big" href="' + esc(talkUrl(tp)) + '">🎤 Vortragskarte öffnen</a>' +
        '<p class="muted"><small>Die Lehrkraft hakt dort ab. Ist der Vortrag nicht bestätigt, ist der Lerncheck ungültig.</small></p></div>';
    } else {
      h += '<div class="card eco"><p><b>Kein Kurzvortrag diesmal.</b> Deine Note steht.</p></div>';
    }
    $('#result').innerHTML = h;

    // Rückmeldung je Frage (ohne Lösungen)
    let r = '<div class="card"><div class="kicker">Deine Antworten</div>';
    const todo = new Set();
    paper.forEach((p, i) => {
      const q = T.questions[p.qi];
      r += '<div class="res ' + (st.correct[i] ? 'ok' : 'no') + '"><div class="mark">' + (st.correct[i] ? '✓' : '✗') + '</div><div>' + esc(C.fillText(q.q, p.params)) +
        (st.correct[i] ? '' : '<br><small>📖 Nacharbeiten: ' + esc(q.ref) + '</small>') + '</div></div>';
      if (!st.correct[i]) todo.add(q.ref);
    });
    r += '</div>';
    if (todo.size) r += '<div class="card proof"><div class="kicker">Dein Plan zum Nacharbeiten</div>' + [...todo].map((x) => '<div class="check"><input type="checkbox"><span>' + esc(x) + '</span></div>').join('') + '</div>';
    else r += '<div class="card eco"><b>Stark! Alles richtig.</b> Hilf jemandem aus deinem Team beim Nacharbeiten.</div>';
    $('#fb-out').innerHTML = r;

    $('#code').textContent = st.code;
    $('#code-name').textContent = st.name + (st.klasse ? ' · ' + st.klasse : '');
    show('done');
  }
  $('#copy').addEventListener('click', () => {
    const txt = st.name + ' · ' + st.code;
    (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(
      () => { $('#copy').textContent = 'Kopiert ✓'; },
      () => { $('#copy').textContent = 'Bitte Code abschreiben'; });
  });
  window.addEventListener('pageshow', (e) => { if (e.persisted && st && st.code) showDone(); });

  init();
})();
