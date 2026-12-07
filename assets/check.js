/* NaSch13 Selbstkontrolle für Arbeitsblätter: zeigt ✓/✗, aber nie die Lösung.
   Feste Antworten liegen nur als Hash vor (data-h). Freitext: Mindestwörter + Unsinn-Filter + Checkliste (.think). */
(function () {
  'use strict';
  const SHEET = document.body.dataset.sheet;
  const DE = document.body.dataset.lang === 'de';
  const L = (en, de) => (DE ? de : en);
  const KEY = 'nasch13:' + SHEET + ':check';
  let tries = {};
  try { tries = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { tries = {}; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(tries)); } catch (e) {} };

  const norm = (s) => String(s || '').toLowerCase().replace(/[’‘`´]/g, "'").replace(/[“”„]/g, '"')
    .replace(/\s+/g, ' ').trim().replace(/[.!?,;:]+$/, '').trim();
  async function hash(k, v) {
    const data = new TextEncoder().encode(SHEET + '|' + k + '|' + norm(v));
    const buf = await crypto.subtle.digest('SHA-256', data);
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 12);
  }

  const FUNC = new Set(('i you he she it we they me my your our their this that these those the a an is are was were be been am have has had do does did ' +
    'and or but because so if when then to in on at of for with from by not no yes can will would should could there here what who which how why ' +
    'der die das ein eine ist sind und oder aber weil wenn dann zu in im am an auf mit von für nicht kein ich du er sie es wir ihr man bis bei nach').split(' '));
  const KEYS = ['qwert', 'werty', 'asdf', 'sdfg', 'dfgh', 'fghj', 'ghjk', 'hjkl', 'yxcv', 'xcvb', 'cvbn', 'vbnm', 'zxcv', 'qwertz', 'uiop', 'abcd', 'bcde', 'wxyz'];
  function nonsense(text, hasTerms) {
    const words = (text.toLowerCase().match(/[a-zäöüß']+/g) || []);
    if (!words.length) return 'no words';
    if (/([a-zäöüß])\1{3,}/i.test(text)) return 'repeat';
    if (words.some((w) => KEYS.some((k) => w.includes(k)))) return 'keyboard';
    const long = words.filter((w) => w.length > 2);
    const noVowel = long.filter((w) => !/[aeiouyäöü]/.test(w)).length;
    if (long.length >= 3 && noVowel / long.length > 0.3) return 'vowels';
    if (words.length >= 5 && new Set(words).size / words.length < 0.5) return 'same';
    if (!hasTerms && words.length >= 8 && !/[,;\n]/.test(text) && !words.some((w) => FUNC.has(w))) return 'func';
    if (words.length >= 3 && words.every((w) => w.length === 1)) return 'letters';
    return '';
  }
  const countWords = (t) => (t.match(/[A-Za-zÄÖÜäöüß'’0-9€%-]+/g) || []).length;

  function box(el) {
    let fb = el.nextElementSibling;
    if (!fb || !fb.classList.contains('fb')) {
      fb = document.createElement('div'); fb.className = 'fb no-print'; fb.setAttribute('aria-live', 'polite');
      el.insertAdjacentElement('afterend', fb);
    }
    return fb;
  }
  function tipFor(el) {
    return el.dataset.tip || (el.closest('.card') && el.closest('.card').dataset.tip) || L('Read the rule box and the task again.', 'Lies die Regel und die Aufgabe noch mal.');
  }
  function mark(el, state, msg) {
    el.classList.remove('ok', 'no'); if (state) el.classList.add(state);
    const fb = box(el); fb.className = 'fb no-print ' + (state || ''); fb.innerHTML = msg || '';
  }
  function showThink(card) {
    const t = card && card.querySelector('.think');
    if (t) t.hidden = false;
  }

  async function checkKey(el) {
    const k = el.dataset.k, v = el.value;
    if (!norm(v)) { mark(el, '', ''); return; }
    const ok = el.dataset.h.split(/[ ,]+/).includes(await hash(k, v));
    if (ok) { mark(el, 'ok', L('✓ Correct!', '✓ Richtig!')); }
    else {
      tries[k] = (tries[k] || 0) + 1; save();
      const n = tries[k];
      mark(el, 'no', n >= 2 ? L('✗ Not yet. 💡 ', '✗ Noch nicht. 💡 ') + tipFor(el) : L('✗ Not yet – try again.', '✗ Noch nicht – versuch es noch mal.'));
    }
  }
  function checkFree(el) {
    const v = el.value.trim();
    if (!v) { mark(el, '', ''); return; }
    const min = +el.dataset.min || 1;
    const terms = (el.dataset.terms || '').split(';').map((g) => g.split('|').map((x) => x.trim()).filter(Boolean)).filter((g) => g.length);
    const why = nonsense(v, terms.length > 0);
    if (why) { mark(el, 'no', L('✗ That does not look like real words. Please write real sentences in English (or German for mediation).', '✗ Das sind keine echten Wörter. Schreib bitte richtige Wörter.')); return; }
    const n = countWords(v);
    if (n < min) { mark(el, 'no', L('✗ Please write more: at least ' + min + ' words (now ' + n + ').', '✗ Schreib bitte mehr: mindestens ' + min + ' Wörter (jetzt ' + n + ').')); return; }
    const esc = (w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const ap = (s) => s.replace(/[’‘`´]/g, "'");
    const has = (w) => { w = ap(w); return new RegExp((/^[A-Za-zÄÖÜäöüß0-9]/.test(w) ? '(^|[^A-Za-zÄÖÜäöüß])' : '') + esc(w), 'i').test(ap(v)); };
    const miss = terms.filter((g) => !g.some(has));
    if (miss.length) {
      mark(el, 'no', L('✗ Good start! Something important is still missing. ', '✗ Guter Anfang! Etwas Wichtiges fehlt noch. ') + (tries['t:' + el.dataset.k] = (tries['t:' + el.dataset.k] || 0) + 1, save(), tries['t:' + el.dataset.k] >= 2 ? '💡 ' + tipFor(el) : L('Read the task again.', 'Lies die Aufgabe noch mal.')));
      return;
    }
    const kw = (el.dataset.kw || '').split('|').filter(Boolean);
    if (kw.length && !kw.some((w) => new RegExp('\\b' + w, 'i').test(v))) {
      mark(el, 'no', '✗ Good start! Use at least one word from the task, for example: ' + kw.slice(0, 3).join(', ') + '.'); return;
    }
    mark(el, 'ok', (el.closest('.card') && el.closest('.card').querySelector('.think')) ? L('✓ Thank you! Now check your text with the list below.', '✓ Danke! Prüf deinen Text jetzt mit der Liste unten.') : L('✓ Good! Read it once more: Is everything correct?', '✓ Gut! Lies es noch einmal durch: Stimmt alles?'));
    showThink(el.closest('.card'));
  }

  document.querySelectorAll('[data-h]').forEach((el) => {
    const ev = el.tagName === 'SELECT' ? 'change' : 'blur';
    el.addEventListener(ev, () => checkKey(el));
    if (el.tagName !== 'SELECT') el.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); checkKey(el); } });
    if (el.value) checkKey(el);
  });
  document.querySelectorAll('textarea[data-min], input[data-min]').forEach((el) => {
    el.addEventListener('blur', () => checkFree(el));
    if (el.value) checkFree(el);
  });
})();
