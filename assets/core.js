/* NaSch13 Lerncheck – gemeinsamer Kern (Schülerseite und Auswertung).
   Zufall, Fragenauswahl, Codes. Enthält KEINE Lösungen. */
(function (root) {
  'use strict';
  const EPOCH = Date.UTC(2026, 7, 1); // 01.08.2026, Minutenzähler für Startzeit
  const B32 = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'; // Crockford

  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(arr, rng) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  /* Baut aus Seed + Test die Fragenfolge. Identisch auf Schülerseite und in der Auswertung. */
  function buildPaper(test, seed) {
    const rng = mulberry32(seed * 2654435761 >>> 0);
    const mc = [], num = [];
    test.questions.forEach((q, i) => (q.type === 'num' ? num : mc).push(i));
    const pick = shuffle(mc, rng).slice(0, test.nMc).concat(shuffle(num, rng).slice(0, test.nNum));
    const order = shuffle(pick, rng);
    return order.map((qi) => {
      const q = test.questions[qi];
      if (q.type === 'num') {
        const params = {};
        Object.keys(q.params).sort().forEach((k) => {
          const vals = q.params[k];
          params[k] = vals[Math.floor(rng() * vals.length)];
        });
        return { qi, type: 'num', params };
      }
      return { qi, type: 'mc', perm: shuffle(q.options.map((_, i) => i), rng) };
    });
  }
  function fillText(text, params) {
    return text.replace(/\{(\w+)\}/g, (_, k) => (params && k in params ? params[k] : '{' + k + '}'));
  }

  function normName(name) {
    const map = { 'ä': 'ae', 'ö': 'oe', 'ü': 'ue', 'ß': 'ss' };
    return String(name || '').toLowerCase()
      .replace(/[äöüß]/g, (c) => map[c])
      .normalize('NFD').replace(/[̀-ͯ]/g, '')
      .split(/[^a-z]+/).filter(Boolean).sort().join(' ');
  }
  function fnv(str) {
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193); }
    return h >>> 0;
  }
  function nameHash(name) { return fnv(normName(name)) & 0xFFF; }

  /* Bit-Schreiber / -Leser */
  function BitW() { this.bits = []; }
  BitW.prototype.put = function (v, n) { for (let i = n - 1; i >= 0; i--) this.bits.push((v >>> i) & 1); };
  function BitR(bits) { this.bits = bits; this.p = 0; }
  BitR.prototype.get = function (n) {
    let v = 0;
    for (let i = 0; i < n; i++) { if (this.p >= this.bits.length) throw new Error('kurz'); v = v * 2 + this.bits[this.p++]; }
    return v;
  };
  function check(bits, n) { return fnv(bits.join('')) & ((1 << n) - 1); }
  function toB32(bits) {
    const b = bits.slice(); while (b.length % 5) b.push(0);
    let s = '';
    for (let i = 0; i < b.length; i += 5) s += B32[b[i] * 16 + b[i + 1] * 8 + b[i + 2] * 4 + b[i + 3] * 2 + b[i + 4]];
    return s;
  }
  function fromB32(s) {
    const bits = [];
    s.toUpperCase().replace(/O/g, '0').replace(/[IL]/g, '1').split('').forEach((c) => {
      const v = B32.indexOf(c); if (v < 0) throw new Error('Zeichen');
      for (let i = 4; i >= 0; i--) bits.push((v >>> i) & 1);
    });
    return bits;
  }
  function group(s) { return s.match(/.{1,4}/g).join('-'); }
  function cleanCode(code) { return String(code).toUpperCase().replace(/[^0-9A-Z]/g, ''); }

  const MC_BITS = 3, MC_NONE = 7, NUM_BITS = 12, NUM_NONE = 4095;

  /* Ergebniscode: Präfix-XXXX-… */
  function makeResult(test, r) {
    const w = new BitW();
    w.put(1, 2); w.put(r.seed, 20); w.put(nameHash(r.name), 12);
    w.put(Math.max(0, Math.min((1 << 20) - 1, Math.floor((r.start - EPOCH) / 60000))), 20);
    w.put(Math.min(63, r.minutes), 6); w.put(Math.min(15, r.leaves), 4);
    const paper = buildPaper(test, r.seed);
    paper.forEach((p, i) => {
      const a = r.answers[i];
      if (p.type === 'mc') w.put(a == null ? MC_NONE : a, MC_BITS);
      else w.put(a == null || a < 0 || a >= NUM_NONE ? NUM_NONE : a, NUM_BITS);
    });
    w.put(check(w.bits, 10), 10);
    return test.prefix + '-' + group(toB32(w.bits));
  }
  function readResult(tests, code) {
    const m = String(code).trim().toUpperCase().match(/^([A-Z]{2,5})-([0-9A-Z-]+)$/);
    if (!m) throw new Error('Kein gültiger Code');
    const test = tests[m[1]]; if (!test) throw new Error('Unbekannter Lerncheck ' + m[1]);
    const bits = fromB32(cleanCode(m[2]));
    const r = new BitR(bits);
    const ver = r.get(2); if (ver !== 1) throw new Error('Code ungültig');
    const seed = r.get(20), nh = r.get(12), startMin = r.get(20), minutes = r.get(6), leaves = r.get(4);
    const paper = buildPaper(test, seed);
    const answers = paper.map((p) => {
      if (p.type === 'mc') { const v = r.get(MC_BITS); return v === MC_NONE ? null : v; }
      const v = r.get(NUM_BITS); return v === NUM_NONE ? null : v;
    });
    const end = r.p, sum = r.get(10);
    if (check(bits.slice(0, end), 10) !== sum) throw new Error('Prüfsumme falsch (Tippfehler oder verändert)');
    return { test, seed, nameHash: nh, start: new Date(EPOCH + startMin * 60000), minutes, leaves, paper, answers };
  }

  /* Rückmeldecode: R-Präfix-…; enthält nur richtig/falsch je Frage, Prozent und Note */
  function makeFeedback(test, f) {
    const w = new BitW();
    w.put(1, 2); w.put(f.seed, 20); w.put(f.nameHash, 12);
    f.correct.forEach((c) => w.put(c ? 1 : 0, 1));
    w.put(Math.round(f.percent), 7); w.put(f.grade, 3); // 1–6, 7 = ungültig
    w.put(check(w.bits, 8), 8);
    return 'R-' + test.prefix + '-' + group(toB32(w.bits));
  }
  function readFeedback(tests, code) {
    const m = String(code).trim().toUpperCase().match(/^R-([A-Z]{2,5})-([0-9A-Z-]+)$/);
    if (!m) throw new Error('Kein gültiger Rückmeldecode');
    const test = tests[m[1]]; if (!test) throw new Error('Unbekannter Lerncheck');
    const bits = fromB32(cleanCode(m[2]));
    const r = new BitR(bits);
    if (r.get(2) !== 1) throw new Error('Code ungültig');
    const seed = r.get(20), nh = r.get(12);
    const n = test.nMc + test.nNum, correct = [];
    for (let i = 0; i < n; i++) correct.push(r.get(1) === 1);
    const percent = r.get(7), grade = r.get(3);
    const end = r.p, sum = r.get(8);
    if (check(bits.slice(0, end), 8) !== sum) throw new Error('Prüfsumme falsch (Tippfehler?)');
    return { test, seed, nameHash: nh, correct, percent, grade, paper: buildPaper(test, seed) };
  }

  /* Vortragscode: V-Präfix-…; Seed, Name, abgehakte Kernpunkte (Bitmaske), Tag */
  function makeTalk(prefix, v) {
    const w = new BitW();
    w.put(1, 2); w.put(v.seed, 20); w.put(v.nameHash, 12); w.put(v.mask & 255, 8);
    w.put(Math.max(0, Math.min(4095, Math.floor((v.date - EPOCH) / 86400000))), 12);
    w.put(check(w.bits, 10), 10);
    return 'V-' + prefix + '-' + group(toB32(w.bits));
  }
  function readTalk(code) {
    const m = String(code).trim().toUpperCase().match(/^V-([A-Z]{2,5})-([0-9A-Z-]+)$/);
    if (!m) throw new Error('Kein gültiger Vortragscode');
    const bits = fromB32(cleanCode(m[2]));
    const r = new BitR(bits);
    if (r.get(2) !== 1) throw new Error('Code ungültig');
    const seed = r.get(20), nh = r.get(12), mask = r.get(8), day = r.get(12);
    const end = r.p, sum = r.get(10);
    if (check(bits.slice(0, end), 10) !== sum) throw new Error('Prüfsumme falsch (Tippfehler?)');
    let n = 0; for (let i = 0; i < 8; i++) if (mask & (1 << i)) n++;
    return { prefix: m[1], seed, nameHash: nh, mask, checked: n, date: new Date(EPOCH + day * 86400000) };
  }

  /* Kurzvortrag-Los: steckt im Seed, Schülerseite und Auswertung rechnen gleich.
     Seite verlassen oder unter 3 Minuten fertig → immer Vortrag. Sonst Los mit test.talkPct (Standard 17 % ≈ 1 von 6). */
  function talkDraw(test, r) {
    if (!test.talks || !Object.keys(test.talks).length || !test.praxis) return null;
    if (r.leaves > 0) return 'Du hast die Seite verlassen.';
    if (r.minutes != null && r.minutes < 3) return 'Du warst sehr schnell fertig.';
    const pct = test.talkPct == null ? 17 : test.talkPct;
    return (fnv('vortrag|' + test.prefix + '|' + r.seed) % 100) < pct ? 'Du wurdest ausgelost.' : null;
  }
  /* Vortragsthema: das Thema der ersten falschen Frage, sonst eins nach Seed; dazu das Praxisthema */
  function talkPick(test, seed, wrongTks) {
    const keys = Object.keys(test.talks || {});
    if (!keys.length || !test.praxis) return null;
    const w = (wrongTks || []).find((k) => k && test.talks[k]);
    const k = w || keys[seed % keys.length];
    return [Object.assign({ key: k }, test.talks[k]), test.praxis];
  }
  function gradeOf(pct, key) {
    key = key || [92, 81, 67, 50, 30];
    for (let i = 0; i < 5; i++) if (pct >= key[i]) return i + 1;
    return 6;
  }


  /* SHA-256 (synchron, klein), für die Prüf-Hashes der Sofort-Note */
  function sha256hex(str) {
    const K = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
    const bytes = Array.from(new TextEncoder().encode(str));
    const l = bytes.length * 8;
    bytes.push(0x80); while (bytes.length % 64 !== 56) bytes.push(0);
    for (let i = 7; i >= 0; i--) bytes.push(i >= 4 ? 0 : (l >>> (i * 8)) & 255);
    const H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
    const r = (x, n) => (x >>> n) | (x << (32 - n));
    const W = new Array(64);
    for (let o = 0; o < bytes.length; o += 64) {
      for (let i = 0; i < 16; i++) W[i] = (bytes[o + 4 * i] << 24) | (bytes[o + 4 * i + 1] << 16) | (bytes[o + 4 * i + 2] << 8) | bytes[o + 4 * i + 3];
      for (let i = 16; i < 64; i++) {
        const s0 = r(W[i - 15], 7) ^ r(W[i - 15], 18) ^ (W[i - 15] >>> 3), s1 = r(W[i - 2], 17) ^ r(W[i - 2], 19) ^ (W[i - 2] >>> 10);
        W[i] = (W[i - 16] + s0 + W[i - 7] + s1) | 0;
      }
      let [a, b, c, d, e, f, g, h] = H;
      for (let i = 0; i < 64; i++) {
        const t1 = (h + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + W[i]) | 0;
        const t2 = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
      H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }
    return H.map((x) => (x >>> 0).toString(16).padStart(8, '0')).join('');
  }
  /* Ist die Antwort richtig? Prüft gegen den Hash in der Testdatei (q.c), ohne die Lösung zu kennen. */
  function isCorrect(test, p, a) {
    if (a == null) return false;
    const q = test.questions[p.qi];
    if (p.type === 'mc') return sha256hex(test.prefix + '|' + p.qi + '|' + a).slice(0, 10) === q.c;
    const ps = Object.keys(p.params).sort().map((k) => k + '=' + p.params[k]).join(',');
    return q.c.indexOf(sha256hex(test.prefix + '|' + p.qi + '|' + ps + '|' + a).slice(0, 10)) >= 0;
  }


  root.NaschCore = { sha256hex, isCorrect, talkDraw, talkPick, gradeOf, fnv, makeTalk, readTalk, EPOCH, buildPaper, fillText, normName, nameHash, makeResult, readResult, makeFeedback, readFeedback, mulberry32, shuffle };
})(typeof window !== 'undefined' ? window : globalThis);
