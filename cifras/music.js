/* HeGu Cifras — teoria musical: acordes, transposição, análise de linhas, formas por instrumento */
(function (G) {
  'use strict';
  const SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
  const BASE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const FLAT_KEYS = new Set(['F', 'Bb', 'Eb', 'Ab', 'Db', 'Gb', 'Dm', 'Gm', 'Cm', 'Fm', 'Bbm', 'Ebm']);

  // Sufixo válido de acorde (notação brasileira + internacional)
  const SUF = /^(?:m|M|maj|min|mi|dim|aug|sus|add|º|°|ø|\+|-|[0-9]|\(|\)|b|#|\/(?=[0-9]|\(|b|#)|,|7M|M7|°7|no|omit)*$/;
  const CHORD = /^([A-G])(#|b)?((?:[^/]|\/(?=[0-9(+#b-]))*?)(?:\/([A-G])(#|b)?)?$/;

  function noteIdx(letter, acc) {
    let n = BASE[letter];
    if (acc === '#') n += 1; else if (acc === 'b') n -= 1;
    return (n + 12) % 12;
  }

  function parseChord(tok) {
    if (!tok) return null;
    const clean = tok.replace(/[.,;:]+$/, '');
    const m = CHORD.exec(clean);
    if (!m) return null;
    const suf = m[3] || '';
    if (!SUF.test(suf)) return null;
    // evita palavras como "Em", "A", "E" isoladas em letra? (tratado no classificador de linhas)
    return {
      root: noteIdx(m[1], m[2]), rootAcc: m[2] || '', suf: suf,
      bass: m[4] ? noteIdx(m[4], m[5]) : null, bassAcc: m[5] || '', raw: tok
    };
  }

  function useFlats(keyName, pref) {
    if (pref === '#') return false;
    if (pref === 'b') return true;
    return FLAT_KEYS.has(keyName);
  }

  function noteName(i, flats) { return (flats ? FLAT : SHARP)[((i % 12) + 12) % 12]; }

  function chordName(c, semis, flats) {
    let s = noteName(c.root + semis, flats) + c.suf;
    if (c.bass !== null) s += '/' + noteName(c.bass + semis, flats);
    return s;
  }

  function transposeChordStr(tok, semis, flats) {
    const c = parseChord(tok);
    if (!c) return tok;
    const trail = tok.slice(tok.replace(/[.,;:]+$/, '').length);
    return chordName(c, semis, flats) + trail;
  }

  // ---------- intervalos do acorde ----------
  function chordTones(c) {
    const s = c.suf.replace(/[()]/g, ' ').replace(/,/g, ' ');
    const set = new Set([0]); const ext = new Set();
    let third = 4, fifth = 7;
    const has = (re) => re.test(s);
    if (has(/^(m(?!aj)|min|mi(?!n)|-(?!\d))/)) third = 3;
    if (has(/dim|°|º/)) { third = 3; fifth = 6; }
    if (has(/ø/)) { third = 3; fifth = 6; }
    if (has(/aug|^\+|#5|\+5|5\+/)) fifth = 8;
    if (has(/b5|-5/)) fifth = 6;
    if (has(/sus2/)) third = 2;
    else if ((has(/sus/) || has(/(^|[^0-9])4([^0-9]|$)/)) && !has(/add4/)) third = 5;
    if (has(/^5$/)) third = null;
    if (third !== null) set.add(third);
    set.add(fifth);
    let seven = null;
    if (has(/7M|M7|maj7|maj|Δ|7\+(?!5)/)) seven = 11;
    else if (has(/(dim|°|º)7/)) seven = 9;
    else if (has(/7|ø/)) seven = 10;
    if (seven !== null) set.add(seven);
    // extensões (na cifra brasileira "9" ou "2" sem 7 = nona adicionada)
    if (has(/b9|-9/)) ext.add(1); else if (has(/#9|\+9/)) ext.add(3); else if (has(/9|(^|[^0-9b#])2([^0-9]|$)/) && !has(/sus2/)) ext.add(2);
    if (has(/#11|\+11/)) ext.add(6); else if (has(/11/)) ext.add(5);
    if (has(/b13|-13/)) ext.add(8); else if (has(/13/)) ext.add(9);
    if (has(/(^|[^0-9b#\/])6/) && !has(/13/)) ext.add(9);
    ext.forEach(e => set.add(e));
    const essential = new Set([0]);
    if (third !== null) essential.add(third);
    if (seven !== null) essential.add(seven);
    if (fifth !== 7) essential.add(fifth);
    ext.forEach(e => essential.add(e));
    return { tones: [...set].map(i => (i + c.root) % 12), essential: [...essential].map(i => (i + c.root) % 12) };
  }

  // ---------- dicionário de posições tradicionais ----------
  // qualidade normalizada a partir do sufixo
  function quality(suf) {
    const q = suf.replace(/[()\s]/g, '').replace(/^maj7$|^M7$|^7\+$|^Δ$/, '7M');
    const map = {
      '': 'M', 'M': 'M', 'm': 'm', 'mi': 'm', 'min': 'm', '-': 'm', '7': '7', 'm7': 'm7', '7M': '7M', 'maj': '7M',
      '9': 'add9', 'add9': 'add9', '2': 'add9', 'add2': 'add9', 'm9': 'madd9', 'madd9': 'madd9', 'm2': 'madd9', 'madd2': 'madd9',
      'sus4': 'sus4', 'sus': 'sus4', '4': 'sus4', 'sus2': 'sus2', '7sus4': '7sus4', '7/4': '7sus4', '74': '7sus4', '7sus': '7sus4', '7(4)': '7sus4',
      '6': '6', 'm6': 'm6', '79': '7(9)', '7/9': '7(9)', '7add9': '7(9)', 'm79': 'm7(9)', 'm7/9': 'm7(9)',
      'm7b5': 'm7b5', 'm7-5': 'm7b5', 'm7/b5': 'm7b5', 'ø': 'm7b5', 'ø7': 'm7b5', 'dim': 'dim', '°': 'dim', 'º': 'dim', 'dim7': 'dim', '°7': 'dim', 'º7': 'dim',
      'aug': 'aug', '+': 'aug', '+5': 'aug', '#5': 'aug', '5+': 'aug', '7M9': '7M(9)', '7M/9': '7M(9)', '5': '5'
    };
    return map[q] || null;
  }
  const X = null;
  const NOTEPC = n => { const m = /^([A-G])(#|b)?$/.exec(n); return noteIdx(m[1], m[2]); };
  // violão/guitarra (6ª → 1ª corda)
  const GTR_OPEN = {
    C: { M: [X,3,2,0,1,0], '7': [X,3,2,3,1,0], '7M': [X,3,2,0,0,0], add9: [X,3,2,0,3,0], '6': [X,3,2,2,1,0], sus4: [X,3,3,0,1,1] },
    D: { M: [X,X,0,2,3,2], m: [X,X,0,2,3,1], '7': [X,X,0,2,1,2], m7: [X,X,0,2,1,1], '7M': [X,X,0,2,2,2], add9: [X,X,0,2,3,0], sus2: [X,X,0,2,3,0],
         sus4: [X,X,0,2,3,3], '7sus4': [X,X,0,2,1,3], '6': [X,X,0,2,0,2], m6: [X,X,0,2,0,1], dim: [X,X,0,1,0,1], m7b5: [X,X,0,1,1,1] },
    E: { M: [0,2,2,1,0,0], m: [0,2,2,0,0,0], '7': [0,2,0,1,0,0], m7: [0,2,2,0,3,0], '7M': [0,2,1,1,0,0], add9: [0,2,4,1,0,0], madd9: [0,2,4,0,0,0],
         sus4: [0,2,2,2,0,0], '7sus4': [0,2,0,2,0,0], '6': [0,2,2,1,2,0], '7(9)': [0,2,0,1,0,2], '5': [0,2,2,X,X,X] },
    F: { M: [1,3,3,2,1,1], m: [1,3,3,1,1,1], '7': [1,3,1,2,1,1], m7: [1,3,1,1,1,1], '7M': [X,X,3,2,1,0], add9: [X,X,3,2,1,3] },
    G: { M: [3,2,0,0,0,3], '7': [3,2,0,0,0,1], '7M': [3,2,0,0,0,2], add9: [3,2,0,2,0,3], '6': [3,2,0,0,0,0], sus4: [3,3,0,0,1,3] },
    A: { M: [X,0,2,2,2,0], m: [X,0,2,2,1,0], '7': [X,0,2,0,2,0], m7: [X,0,2,0,1,0], '7M': [X,0,2,1,2,0], add9: [X,0,2,2,0,0], sus2: [X,0,2,2,0,0],
         madd9: [X,0,2,4,1,0], '7(9)': [X,0,2,4,2,3], sus4: [X,0,2,2,3,0], '7sus4': [X,0,2,0,3,0], '6': [X,0,2,2,2,2], m6: [X,0,2,2,1,2], m7b5: [X,0,1,0,1,X] },
    B: { '7': [X,2,1,2,0,2], m7: [X,2,0,2,0,2] },
    Eb: { M: [X,X,1,3,4,3] }
  };
  const GTR_SLASH = {
    'D/F#': [2,X,0,2,3,2], 'G/B': [X,2,0,0,0,3], 'C/E': [0,3,2,0,1,0], 'C/G': [3,3,2,0,1,0], 'A/C#': [X,4,2,2,2,X], 'Am/G': [3,0,2,2,1,0],
    'Am/F#': [2,0,2,2,1,0], 'E/G#': [4,X,2,1,0,0], 'F/A': [X,0,3,2,1,1], 'D/A': [X,0,0,2,3,2], 'G/F#': [2,X,0,0,0,3], 'D/C': [X,3,0,2,3,2],
    'C/B': [X,2,2,0,1,0], 'Bm/A': [X,0,4,4,3,2], 'G/D': [X,X,0,0,0,3], 'F/C': [X,3,3,2,1,1], 'E/B': [X,2,2,1,0,0], 'A/E': [0,0,2,2,2,0],
    'A/G': [3,0,2,2,2,0], 'Em/D': [X,X,0,0,0,0], 'Em/B': [X,2,2,0,0,0], 'C/D': [X,X,0,0,1,0], 'D/B': [X,2,0,2,3,2], 'Dm/C': [X,3,0,2,3,1],
    'Dm/F': [1,X,0,2,3,1], 'E7/G#': [4,X,0,1,0,0], 'A7/C#': [X,4,2,0,2,X], 'B7/D#': [X,6,4,4,4,X], 'G/A': [X,0,0,0,0,3], 'F/G': [3,X,3,2,1,1], 'Am/E': [0,0,2,2,1,0]
  };
  // formas móveis com pestana: [corda da fundamental, deslocamentos 6ª→1ª]
  const SHAPES = {
    M: [[0, [0,2,2,1,0,0]], [1, [X,0,2,2,2,0]]], m: [[0, [0,2,2,0,0,0]], [1, [X,0,2,2,1,0]]],
    '7': [[0, [0,2,0,1,0,0]], [1, [X,0,2,0,2,0]]], m7: [[0, [0,2,0,0,0,0]], [1, [X,0,2,0,1,0]]],
    '7M': [[1, [X,0,2,1,2,0]], [0, [0,X,1,1,0,X]]], sus4: [[0, [0,2,2,2,0,0]], [1, [X,0,2,2,3,0]]],
    '7sus4': [[0, [0,2,0,2,0,0]], [1, [X,0,2,0,3,0]]], add9: [[1, [X,0,2,2,0,0]]],
    sus2: [[1, [X,0,2,2,0,0]]], '6': [[1, [X,0,2,2,2,2]]], m6: [[1, [X,0,2,2,1,2]]],
    'm7b5': [[1, [X,0,1,0,1,X]], [0, [0,X,0,0,-1,X]]], dim: [[1, [X,0,1,-1,1,X]]], '7(9)': [[1, [X,0,-1,0,0,X]]],
    'm7(9)': [[1, [X,0,-2,0,0,0]]], '7M(9)': [[1, [X,0,-1,1,0,X]]], aug: [[1, [X,0,3,2,2,1]]], '5': [[0, [0,2,2,X,X,X]], [1, [X,0,2,2,X,X]]],
    madd9: [[1, [X,0,2,4,1,0]]]
  };
  SHAPES.add9 = [[1, [X,0,2,2,0,0]]];
  // ukulele (G C E A)
  const UKE = {
    'C': [0,0,0,3], 'Cm': [0,3,3,3], 'C7': [0,0,0,1], 'C7M': [0,0,0,2], 'D': [2,2,2,0], 'Dm': [2,2,1,0], 'D7': [2,2,2,3], 'Dm7': [2,2,1,3],
    'E': [1,4,0,2], 'Em': [0,4,3,2], 'E7': [1,2,0,2], 'Em7': [0,2,0,2], 'F': [2,0,1,0], 'Fm': [1,0,1,3], 'F7': [2,3,1,0], 'G': [0,2,3,2],
    'Gm': [0,2,3,1], 'G7': [0,2,1,2], 'A': [2,1,0,0], 'Am': [2,0,0,0], 'A7': [0,1,0,0], 'Am7': [0,0,0,0], 'B': [4,3,2,2], 'Bm': [4,2,2,2],
    'B7': [2,3,2,2], 'Bb': [3,2,1,1], 'F#m': [2,1,2,0], 'Bm7': [2,2,2,2], 'Gm7': [0,2,1,1], 'Cadd9': [0,2,0,3], 'Dadd9': [2,2,0,0]
  };
  // cavaquinho (D G B D)
  const CAV = {
    'C': [2,0,1,2], 'D': [0,2,3,4], 'E': [2,1,0,2], 'F': [3,2,1,3], 'G': [0,0,0,0], 'A': [2,2,2,2], 'Am': [2,2,1,2], 'Em': [2,0,0,2],
    'Dm': [0,2,3,3], 'Bm': [4,4,3,4], 'A7': [2,0,2,2], 'E7': [0,1,0,2], 'C7': [2,3,1,2], 'G7': [0,0,0,3], 'Am7': [2,2,1,3], 'D7': [4,5,3,4], 'B7': [1,2,0,1]
  };

  function curated(instKey, c, inst) {
    const q = quality(c.suf);
    const out = [];
    const norm = (pc) => SHARP[pc];
    if (instKey === 'violao' || instKey === 'guitarra') {
      if (c.bass !== null) {
        for (const [k, v] of Object.entries(GTR_SLASH)) {
          const p = parseChord(k);
          if (p.root === c.root && p.bass === c.bass && quality(p.suf) === q) out.push(v);
        }
        return out.map(f => f.map(v => v === X ? -1 : v));
      }
      if (!q) return out;
      for (const [rn, tbl] of Object.entries(GTR_OPEN)) if (NOTEPC(rn) === c.root && tbl[q]) out.push(tbl[q]);
      const shapes = [];
      for (const [rs, off] of SHAPES[q] || []) {
        const r = (c.root - inst.tuning[rs] % 12 + 120) % 12;
        for (const base of [r, r + 12]) {
          if (base > 12) continue;
          const fr = off.map(o => o === X ? -1 : base + o);
          if (fr.some((f, i) => off[i] !== X && f < 0)) continue;
          shapes.push({ fr, base });
        }
      }
      shapes.sort((a, b) => a.base - b.base).forEach(s => out.push(s.fr));
      return out.map(f => f.map(v => v === X ? -1 : v));
    }
    const tbl = instKey === 'ukulele' ? UKE : instKey === 'cavaquinho' ? CAV : null;
    if (tbl && c.bass === null) {
      for (const [k, v] of Object.entries(tbl)) { const p = parseChord(k); if (p.root === c.root && quality(p.suf) === q) out.push(v); }
    }
    return out;
  }

  // ---------- classificação de linhas ----------
  const NEUTRAL = /^(\||\/|-|–|\.|\(|\)|x\d+|\(x\d+\)|\d+x|\(\d+x\)|%|\*|>|<|:)+$/i;
  const SECTION = /^\s*\[[^\]]+\]\s*$|^\s*(intro|introdução|refrão|refrao|ponte|solo|final|pré-refrão|pre-refrao|verso|estrofe|parte \d|primeira parte|segunda parte|riff|interlúdio|chorus|verse|bridge|outro)\s*:?\s*$/i;
  const TABLINE = /^\s*[eEBGDAbgdac]?\|?[-|0-9hpbr\/\\~x()*.\s]{6,}\|?\s*$/;
  const TABLINE2 = /^\s*[A-Ga-g][#b]?\s*\|[-0-9hpbr\/\\~x()*.|\s]+$/;

  function tokenize(line) {
    const out = []; const re = /\S+/g; let m;
    while ((m = re.exec(line))) out.push({ t: m[0], i: m.index });
    return out;
  }

  function classify(line) {
    if (!line.trim()) return { type: 'blank' };
    if (TABLINE2.test(line) || (TABLINE.test(line) && /-{3,}/.test(line))) return { type: 'tab' };
    let toks = tokenize(line);
    let label = null;
    // "[Intro] C G Am" ou "Intro: C G"
    const lm = /^\s*(\[[^\]]+\]|[A-Za-zÀ-ú ]{3,20}:)\s*/.exec(line);
    if (lm && !parseChord(lm[1].replace(/[\[\]:]/g, ''))) {
      label = { t: lm[1], i: lm.index + (lm[0].length - lm[0].trimStart().length) };
      toks = tokens_after(line, lm.index + lm[0].length);
    }
    if (!toks.length) return label ? { type: 'section' } : { type: 'blank' };
    let chords = 0, words = 0;
    for (const tk of toks) {
      const t = tk.t.replace(/^\(+|\)+$/g, '');
      if (NEUTRAL.test(tk.t) || !t || !/[A-Za-z0-9\u00c0-\u00fa]/.test(t)) continue;
      if (parseChord(t) || /^[A-G][#b]?\S*\([^)]*\)$/.test(t) && parseChord(t.replace(/\(.*\)$/, ''))) chords++;
      else words++;
    }
    if (chords > 0 && chords >= words * 3 && (words === 0 || chords >= 2)) {
      // evita linha de letra "E a vida é" -> "E" + palavras; exige maioria absoluta
      return { type: 'chords', label };
    }
    if (SECTION.test(line)) return { type: 'section' };
    return { type: 'lyric' };
  }
  function tokens_after(line, from) {
    return tokenize(line.slice(from)).map(t => ({ t: t.t, i: t.i + from }));
  }

  // Transpõe uma linha de acordes preservando colunas
  function transposeLine(line, semis, flats) {
    const toks = tokenize(line);
    let out = ''; let carry = 0;
    for (const tk of toks) {
      let t = tk.t;
      const inner = t.replace(/^\(+|\)+$/g, '');
      if (parseChord(inner)) {
        const pre = t.slice(0, t.indexOf(inner)); const post = t.slice(t.indexOf(inner) + inner.length);
        t = pre + transposeChordStr(inner, semis, flats) + post;
      }
      let col = tk.i;
      if (out.length > 0 && out.length >= col) col = out.length + 1; // empurra se colidir
      out += ' '.repeat(Math.max(0, col - out.length)) + t;
    }
    return out;
  }

  // ChordPro [C]letra -> acorde em cima
  function fromChordPro(text) {
    if (!/\[[A-G][^\]\s]{0,12}\]/.test(text)) return text;
    return text.split('\n').map(line => {
      if (!/\[[A-G][^\]\s]{0,12}\]/.test(line)) return line;
      let chordL = '', lyr = '';
      const re = /\[([^\]]+)\]/g; let last = 0; let m;
      while ((m = re.exec(line))) {
        if (!parseChord(m[1])) continue;
        lyr += line.slice(last, m.index);
        const col = Math.max(lyr.length, chordL.length ? chordL.length + 1 : 0);
        if (lyr.length < col) lyr += ' '.repeat(col - lyr.length);
        chordL += ' '.repeat(col - chordL.length) + m[1];
        last = m.index + m[0].length;
      }
      lyr += line.slice(last);
      return chordL + '\n' + lyr;
    }).join('\n');
  }

  // Detecta tom: compara acordes (fundamental + qualidade) com campos harmônicos maiores e menores
  function detectKey(text) {
    const list = [];
    for (const line of text.split('\n')) {
      if (classify(line).type !== 'chords') continue;
      for (const tk of tokenize(line)) {
        const c = parseChord(tk.t.replace(/^\(+|\)+$/g, ''));
        if (!c) continue;
        const q = /dim|°|º|ø|b5/.test(c.suf) ? 'd' : (/^(m(?!aj)|min|mi(?!n))/.test(c.suf) ? 'm' : 'M');
        list.push({ r: c.root, q });
      }
    }
    if (!list.length) return '';
    const MAJ = [[0, 'M'], [2, 'm'], [4, 'm'], [5, 'M'], [7, 'M'], [9, 'm'], [11, 'd']];
    const MIN = [[0, 'm'], [2, 'd'], [3, 'M'], [5, 'm'], [7, 'M'], [7, 'm'], [8, 'M'], [10, 'M']];
    let best = null;
    for (let k = 0; k < 12; k++) for (const minor of [false, true]) {
      const deg = minor ? MIN : MAJ; let s = 0;
      for (const ch of list) {
        const iv = (ch.r - k + 12) % 12;
        if (deg.some(d => d[0] === iv && d[1] === ch.q)) s += 1;
        else if (deg.some(d => d[0] === iv)) s += 0.4;
      }
      const tq = minor ? 'm' : 'M';
      if (list[0].r === k && list[0].q === tq) s += list.length * 0.15 + 1;
      const L = list[list.length - 1];
      if (L.r === k && L.q === tq) s += list.length * 0.1 + 0.8;
      s += list.filter(ch => ch.r === k && ch.q === tq).length * 0.3;
      if (!best || s > best.s) best = { s, k, minor };
    }
    const nm = FLAT[best.k] + (best.minor ? 'm' : '');
    return noteName(best.k, FLAT_KEYS.has(nm)) + (best.minor ? 'm' : '');
  }

  function parseKey(k) {
    if (!k) return null;
    const m = /^\s*([A-G])(#|b)?(m)?/.exec(k);
    if (!m) return null;
    return { root: noteIdx(m[1], m[2]), minor: !!m[3] };
  }
  function keyName(k, semis, pref) {
    const p = parseKey(k); if (!p) return '—';
    const r = (p.root + semis + 120) % 12;
    const cand = FLAT[r] + (p.minor ? 'm' : '');
    const flats = useFlats(cand, pref);
    return noteName(r, flats) + (p.minor ? 'm' : '');
  }

  // ---------- instrumentos ----------
  const INSTRUMENTS = {
    violao: { name: 'Violão', icon: '🎸', type: 'string', tuning: [40, 45, 50, 55, 59, 64], frets: 12, bassRule: 2, minStrings: 4 },
    guitarra: { name: 'Guitarra', icon: '🎸', type: 'string', tuning: [40, 45, 50, 55, 59, 64], frets: 15, bassRule: 2, minStrings: 3 },
    cavaquinho: { name: 'Cavaquinho', icon: '🪕', type: 'string', tuning: [62, 67, 71, 74], frets: 12, bassRule: 0, minStrings: 4 },
    ukulele: { name: 'Ukulele', icon: '🪕', type: 'string', tuning: [67, 60, 64, 69], frets: 12, bassRule: 0, minStrings: 4 },
    viola: { name: 'Viola caipira', icon: '🪕', type: 'string', tuning: [47, 52, 56, 59, 64], frets: 12, bassRule: 1, minStrings: 4 },
    bandolim: { name: 'Bandolim', icon: '🪕', type: 'string', tuning: [55, 62, 69, 76], frets: 12, bassRule: 0, minStrings: 3 },
    baixo: { name: 'Baixo', icon: '🎸', type: 'bass', tuning: [28, 33, 38, 43], frets: 12 },
    teclado: { name: 'Teclado / Piano', icon: '🎹', type: 'keys' }
  };

  const voicingCache = new Map();
  function voicings(instKey, chordStr) {
    const key = instKey + '|' + chordStr;
    if (voicingCache.has(key)) return voicingCache.get(key);
    const inst = INSTRUMENTS[instKey]; const c = parseChord(chordStr);
    let res = [];
    if (c && inst && inst.type === 'string') {
      const seen = new Set(); res = [];
      for (const fr of curated(instKey, c, inst)) { const id = fr.join(','); if (seen.has(id)) continue; seen.add(id); res.push({ frets: fr, score: -1, barre: barreOf(fr) }); }
      for (const v of findStringVoicings(inst, c)) { const id = v.frets.join(','); if (seen.has(id)) continue; seen.add(id); res.push(v); }
      res = res.slice(0, 6);
      if (!res.length && c.bass != null && chordStr.lastIndexOf("/") > 0) res = voicings(instKey, chordStr.slice(0, chordStr.lastIndexOf("/"))).slice();
    }
    else if (c && inst && inst.type === 'bass') res = findBass(inst, c);
    voicingCache.set(key, res);
    return res;
  }

  function barreOf(fr) {
    const f = fr.filter(v => v > 0); if (f.length < 5) return 0;
    const m = Math.min(...f); return fr.filter(v => v === m).length >= 2 ? m : 0;
  }

  function findBass(inst, c) {
    const target = c.bass !== null ? c.bass : c.root;
    const out = [];
    for (let s = 0; s < 2; s++) for (let f = 0; f <= 7; f++) {
      if ((inst.tuning[s] + f) % 12 === target) {
        const fr = inst.tuning.map(() => -1); fr[s] = f;
        // quinta acima como opção
        const f5 = f + 2; if (s + 1 < inst.tuning.length && f5 <= inst.frets) fr[s + 1] = f5;
        out.push({ frets: fr, score: f + s * 0.5, root: s });
      }
    }
    out.sort((a, b) => a.score - b.score);
    return out.slice(0, 4);
  }

  function findStringVoicings(inst, c) {
    const { tones, essential } = chordTones(c);
    const T = new Set(tones);
    const bassNote = c.bass !== null ? c.bass : c.root;
    const n = inst.tuning.length;
    const results = []; const seen = new Set();
    for (let start = 0; start <= inst.frets - 3; start++) {
      const opts = inst.tuning.map(open => {
        const o = [-1];
        if (T.has(open % 12)) o.push(0);
        for (let f = Math.max(1, start); f <= start + 3; f++) if (T.has((open + f) % 12)) o.push(f);
        return o;
      });
      const cur = new Array(n);
      (function rec(i) {
        if (i === n) { evalV(cur.slice()); return; }
        for (const f of opts[i]) { cur[i] = f; rec(i + 1); }
      })(0);
    }
    function evalV(fr) {
      const sounding = fr.map((f, i) => f >= 0 ? i : -1).filter(i => i >= 0);
      if (sounding.length < Math.min(inst.minStrings, n)) return;
      // sem cordas abafadas no meio
      const firstS = sounding[0], lastS = sounding[sounding.length - 1];
      for (let i = firstS; i <= lastS; i++) if (fr[i] < 0) return;
      if (lastS !== n - 1 && n > 4) return; // primeira corda deve soar em 5/6 cordas
      const pcs = new Set(fr.map((f, i) => f >= 0 ? (inst.tuning[i] + f) % 12 : -1).filter(x => x >= 0));
      for (const e of essential) if (!pcs.has(e)) return;
      if (c.bass !== null && !pcs.has(c.bass)) return;
      const fretted = fr.filter(f => f > 0);
      const minF = fretted.length ? Math.min(...fretted) : 0;
      const maxF = fretted.length ? Math.max(...fretted) : 0;
      if (maxF - minF > 3) return;
      // dedos: pestana na menor casa se houver várias
      const atMin = fretted.filter(f => f === minF).length;
      let fingers = fretted.length; let barre = false;
      if (fingers > 4) {
        if (atMin >= 2) { fingers = fretted.length - atMin + 1; barre = true; }
        if (fingers > 4) return;
        if (barre) { // pestana: nenhuma corda abaixo de minF entre as cobertas
          const first = fr.findIndex(f => f === minF);
          for (let i = first; i < n; i++) if (fr[i] === 0) return;
        }
      }
      // nota mais grave
      let lowestPitch = 999, lowestPc = -1;
      fr.forEach((f, i) => { if (f >= 0) { const p = inst.tuning[i] + f; if (p < lowestPitch) { lowestPitch = p; lowestPc = p % 12; } } });
      let score = 0;
      if (inst.bassRule) {
        if (lowestPc !== bassNote) { if (inst.bassRule === 2) return; score += 8; }
      }
      score += (n - sounding.length) * 1.5;
      score += minF * 0.9 + (maxF - minF) * 1.1;
      score += fingers * 0.9 + (maxF >= 5 && minF <= 2 ? 3 : 0);
      score -= fr.filter(f => f === 0).length * 0.4;
      score -= (pcs.size - essential.length) * 0.3;
      if (!pcs.has((c.root + 7) % 12) && T.has((c.root + 7) % 12)) score += 0.5;
      const id = fr.join(',');
      if (seen.has(id)) return; seen.add(id);
      results.push({ frets: fr, score, barre: barre ? minF : 0 });
    }
    results.sort((a, b) => a.score - b.score);
    // diversidade: no máximo 2 formas com a mesma casa base
    const out = []; const per = {};
    for (const r of results) {
      const fretted = r.frets.filter(f => f > 0);
      const base = fretted.length ? Math.min(...fretted) : 0;
      per[base] = (per[base] || 0) + 1;
      if (per[base] > 2) continue;
      out.push(r);
      if (out.length >= 6) break;
    }
    return out;
  }

  // ---------- diagramas SVG ----------
  function diagramSVG(instKey, chordStr, idx, big) {
    const inst = INSTRUMENTS[instKey]; const c = parseChord(chordStr);
    if (!c || !inst) return '';
    if (inst.type === 'keys') return keysSVG(c, big);
    const vs = voicings(instKey, chordStr);
    const v = vs[(idx || 0) % Math.max(1, vs.length)];
    const n = inst.tuning.length;
    const sc = big ? 2 : 0.72;
    const gw = 13 * sc, gh = 15 * sc, padL = 14 * sc, padT = 16 * sc;
    const W = padL * 2 + gw * (n - 1), H = padT + gh * 4 + 8 * sc;
    const col = 'currentColor';
    let s = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="color:var(--tx)">`;
    if (!v) return s + `<text x="${W / 2}" y="${H / 2}" fill="${col}" font-size="${10 * sc}" text-anchor="middle">?</text></svg>`;
    const fretted = v.frets.filter(f => f > 0);
    const maxF = fretted.length ? Math.max(...fretted) : 0;
    let base = 1;
    if (maxF > 4) base = Math.min(...fretted);
    for (let i = 0; i < n; i++) s += `<line x1="${padL + i * gw}" y1="${padT}" x2="${padL + i * gw}" y2="${padT + gh * 4}" stroke="${col}" stroke-opacity=".55" stroke-width="${sc}"/>`;
    for (let j = 0; j <= 4; j++) s += `<line x1="${padL}" y1="${padT + j * gh}" x2="${padL + gw * (n - 1)}" y2="${padT + j * gh}" stroke="${col}" stroke-opacity=".55" stroke-width="${j === 0 && base === 1 ? 3 * sc : sc}"/>`;
    if (base > 1) s += `<text x="${padL - 4 * sc}" y="${padT + gh * 0.7}" fill="${col}" font-size="${8 * sc}" text-anchor="end">${base}</text>`;
    if (v.barre) {
      const y = padT + (v.barre - base + 0.5) * gh;
      const first = v.frets.findIndex(f => f === v.barre);
      let lastI = n - 1;
      s += `<rect x="${padL + first * gw - 4 * sc}" y="${y - 4 * sc}" width="${(lastI - first) * gw + 8 * sc}" height="${8 * sc}" rx="${4 * sc}" fill="var(--chord)"/>`;
    }
    const bassNote = c.bass !== null ? c.bass : c.root;
    v.frets.forEach((f, i) => {
      const x = padL + i * gw;
      if (f < 0) s += `<text x="${x}" y="${padT - 4 * sc}" fill="${col}" fill-opacity=".7" font-size="${9 * sc}" text-anchor="middle">×</text>`;
      else if (f === 0) s += `<circle cx="${x}" cy="${padT - 7 * sc}" r="${3 * sc}" fill="none" stroke="${col}" stroke-width="${sc}"/>`;
      else {
        const y = padT + (f - base + 0.5) * gh;
        const isRoot = (inst.tuning[i] + f) % 12 === bassNote && inst.type === 'bass';
        s += `<circle cx="${x}" cy="${y}" r="${4.6 * sc}" fill="${isRoot ? 'var(--acc2)' : 'var(--chord)'}"/>`;
      }
    });
    return s + '</svg>';
  }

  function keysSVG(c, big) {
    const { tones } = chordTones(c);
    const sc = big ? 1.8 : 0.72;
    const ww = 11 * sc, wh = 40 * sc, bw = 7 * sc, bh = 25 * sc;
    const whites = [0, 2, 4, 5, 7, 9, 11];
    // posições: voicing simples a partir da fundamental (ou baixo)
    const startPc = c.bass !== null ? c.bass : c.root;
    const notes = []; // abs semitones from C of octave 0..23
    const bassAbs = startPc;
    notes.push(bassAbs);
    let r = c.root; if (r <= bassAbs && c.bass !== null) r += 12;
    if (c.bass === null) r = bassAbs;
    const rel = tones.map(t => ((t - c.root + 12) % 12)).sort((a, b) => a - b);
    for (const i of rel) { const a = r + i; if (!notes.includes(a)) notes.push(a); }
    const W = ww * 14 + 2, H = wh + 2;
    let s = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`;
    for (let o = 0; o < 2; o++) whites.forEach((pc, k) => {
      const x = 1 + (o * 7 + k) * ww; const abs = o * 12 + pc;
      const on = notes.includes(abs);
      s += `<rect x="${x}" y="1" width="${ww - 1}" height="${wh}" rx="${2 * sc}" fill="${on ? (abs === bassAbs ? 'var(--acc2)' : 'var(--chord)') : '#f2f2f2'}" stroke="#888" stroke-width=".5"/>`;
    });
    const blackPos = { 1: 0, 3: 1, 6: 3, 8: 4, 10: 5 };
    for (let o = 0; o < 2; o++) for (const pc of [1, 3, 6, 8, 10]) {
      const x = 1 + (o * 7 + blackPos[pc] + 1) * ww - bw / 2; const abs = o * 12 + pc;
      const on = notes.includes(abs);
      s += `<rect x="${x}" y="1" width="${bw}" height="${bh}" rx="${1.5 * sc}" fill="${on ? (abs === bassAbs ? 'var(--acc2)' : 'var(--chord)') : '#222'}"/>`;
    }
    return s + '</svg>';
  }

  function chordNotesText(chordStr, flats) {
    const c = parseChord(chordStr); if (!c) return '';
    const { tones } = chordTones(c);
    const rel = tones.map(t => (t - c.root + 12) % 12).sort((a, b) => a - b).map(i => noteName(c.root + i, flats));
    return (c.bass !== null ? noteName(c.bass, flats) + ' (baixo) + ' : '') + rel.join(' – ');
  }

  G.Music = {
    SHARP, FLAT, INSTRUMENTS, parseChord, chordName, transposeChordStr, transposeLine, classify, tokenize,
    fromChordPro, detectKey, parseKey, keyName, useFlats, noteName, voicings, diagramSVG, chordTones, chordNotesText
  };
})(typeof window !== 'undefined' ? window : globalThis);
