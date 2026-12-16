/* HeGu Craft — personagens para escolher: o herói e outros personagens em blocos. */
(function () {
  'use strict';
  const PAGODE = [
    { id: 'repique', name: 'Repique', desc: 'Camisa verde listrada e o tambor', skin: '#f2b78f', skinD: '#d4906a', hair: '#4a3020', hs: 'short', beard: '#6b4a30', bs: 'stubble', shirt: 'stripesV', c1: '#1c9a45', c2: '#f4f4f4', shorts: '#24502f', acc: 'drum' },
    { id: 'bone', name: 'Boné', desc: 'Boné pra trás e camiseta preta', skin: '#dfa076', skinD: '#bf805a', hair: '#1b1714', hs: 'cap', cap: '#202024', beard: '#2a211b', bs: 'full', shirt: 'solid', c1: '#1d1d22', shorts: '#2b2b36', acc: 'peace' },
    { id: 'tricolor', name: 'Tricolor', desc: 'Cabelo grisalho e microfone', skin: '#e9b08a', skinD: '#c98f6a', hair: '#aeaaa5', hs: 'short', beard: '#a19b94', bs: 'full', shirt: 'stripesR', c1: '#c8202a', shorts: '#151515', acc: 'mic' },
    { id: 'regata', name: 'Regata', desc: 'Regata preta e bermuda camuflada', skin: '#ebb590', skinD: '#c99270', hair: '#2b2018', hs: 'short', beard: '#3a2a1e', bs: 'full', shirt: 'tank', c1: '#141414', shorts: 'camo' },
    { id: 'cavaco', name: 'Cavaco', desc: 'Braço tatuado e o cavaquinho', skin: '#e6a982', skinD: '#c6896a', hair: '#1f1915', hs: 'short', beard: '#2a1f18', bs: 'full', shirt: 'solid', c1: '#878c92', shorts: '#1b1b1b', stripe: '#eeeeee', acc: 'cavaco', tattoo: true },
  ];
  const CAMO = ['#4b5a2a', '#6b6b3a', '#2e3a1c', '#8a7f4a'];
  const shade = (hex, f) => { const n = parseInt(hex.slice(1), 16); const c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(v * f)))); return '#' + c.map(v => v.toString(16).padStart(2, '0')).join(''); };

  function cv(w, h, paint) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); const P = (x, y, ww, hh, col) => { g.fillStyle = col; g.fillRect(x, y, ww, hh); }; paint(P, g); return c; }
  const shirtCol = (ch, x) => ch.shirt === 'stripesV' ? (x % 3 === 1 ? ch.c2 : ch.c1) : ch.shirt === 'stripesR' ? ['#c8202a', '#c8202a', '#141414', '#f2f2f2'][x % 4] : ch.c1;
  const shortsCol = (ch, x, y) => ch.shorts === 'camo' ? CAMO[(x * 7 + y * 13 + ((x * y) % 5)) % 4] : ch.shorts;

  function makeParts(ch) {
    const hairTop = ch.hs === 'cap' ? ch.cap : ch.hair;
    const headFront = () => cv(16, 16, P => {
      P(0, 0, 16, 16, ch.skin);
      if (ch.hs === 'cap') { P(0, 0, 16, 5, ch.cap); P(0, 5, 16, 1, '#2c2c32'); P(0, 6, 2, 3, ch.hair); P(14, 6, 2, 3, ch.hair); }
      else { P(0, 0, 16, 4, ch.hair); P(0, 4, 2, 4, ch.hair); P(14, 4, 2, 4, ch.hair); P(3, 4, 5, 1, ch.hair); }
      P(3, 8, 2, 2, '#ffffff'); P(4, 8, 1, 2, '#1a1a1a'); P(11, 8, 2, 2, '#ffffff'); P(11, 8, 1, 2, '#1a1a1a');
      P(3, 7, 3, 1, shade(ch.hair, 0.9)); P(10, 7, 3, 1, shade(ch.hair, 0.9));
      P(7, 9, 2, 2, ch.skinD);
      if (ch.bs === 'full') { P(1, 11, 14, 5, ch.beard); P(1, 10, 2, 1, ch.beard); P(13, 10, 2, 1, ch.beard); P(5, 12, 6, 1, '#7a2b2b'); }
      else { for (let x = 1; x < 15; x++) for (let y = 11; y < 16; y++) if ((x + y) % 2 === 0) P(x, y, 1, 1, ch.beard); P(5, 12, 6, 1, '#8a3030'); }
    });
    const headSide = () => cv(16, 16, P => {
      P(0, 0, 16, 16, ch.skin);
      if (ch.hs === 'cap') { P(0, 0, 16, 5, ch.cap); P(0, 5, 16, 1, '#2c2c32'); P(6, 6, 10, 6, ch.hair); P(13, 4, 3, 2, '#111'); }
      else { P(0, 0, 16, 4, ch.hair); P(5, 4, 11, 8, ch.hair); }
      P(9, 8, 2, 3, ch.skinD);
      if (ch.bs === 'full') { P(0, 11, 9, 5, ch.beard); P(5, 9, 3, 2, ch.beard); }
      else for (let x = 0; x < 9; x++) for (let y = 11; y < 16; y++) if ((x + y) % 2 === 0) P(x, y, 1, 1, ch.beard);
    });
    const headBack = () => cv(16, 16, P => {
      P(0, 0, 16, 16, ch.hair); P(0, 14, 16, 2, ch.skinD);
      if (ch.hs === 'cap') { P(0, 0, 16, 6, ch.cap); P(2, 6, 12, 2, '#111'); P(5, 3, 6, 2, '#3a3a40'); }
    });
    const flat = (w, h, c) => cv(w, h, P => P(0, 0, w, h, c));
    const bodyFace = (front, w) => cv(w, 24, P => {
      for (let x = 0; x < w; x++) P(x, 0, 1, 24, shirtCol(ch, x));
      if (ch.shirt === 'tank') { P(0, 0, 3, 3, ch.skin); P(w - 3, 0, 3, 3, ch.skin); }
      if (front) {
        if (ch.shirt === 'tank') { P(5, 0, 6, 3, ch.skin); P(6, 3, 4, 1, ch.skin); }
        else { P(5, 0, 6, 1, ch.skinD); P(6, 1, 4, 1, ch.skinD); }
        if (ch.acc === 'drum') { P(1, 11, 14, 8, '#9b5d2a'); P(1, 11, 14, 2, '#d4a64a'); P(1, 17, 14, 2, '#d4a64a'); P(5, 13, 1, 4, '#6e3f18'); P(10, 13, 1, 4, '#6e3f18'); P(0, 10, 2, 10, '#1e1e1e'); }
        if (ch.acc === 'cavaco') { P(2, 13, 8, 7, '#c4843f'); P(3, 12, 6, 1, '#c4843f'); P(2, 19, 8, 1, '#9a6328'); P(5, 15, 2, 2, '#3a2210'); for (let i = 0; i < 6; i++) P(9 + i, 12 - i, 2, 2, '#5a3a1a'); }
      }
      P(0, 23, w, 1, shade(shirtCol(ch, 0), 0.75));
    });
    const arm = (withMic, tat) => cv(8, 24, P => {
      P(0, 0, 8, 24, ch.skin);
      if (ch.shirt !== 'tank') for (let x = 0; x < 8; x++) P(x, 0, 1, 7, shirtCol(ch, x));
      P(0, 21, 8, 3, ch.skinD);
      if (tat) { const t = '#35506b'; P(2, 10, 2, 1, t); P(4, 11, 2, 2, t); P(1, 13, 3, 1, t); P(3, 15, 3, 2, t); P(2, 18, 2, 1, t); }
      if (withMic) { P(2, 17, 4, 7, '#3b3b3b'); P(1, 15, 6, 3, '#d0d0d0'); }
    });
    const armTop = () => ch.shirt === 'tank' ? flat(8, 8, ch.skin) : flat(8, 8, shirtCol(ch, 0));
    const leg = mirror => cv(8, 24, P => {
      for (let y = 0; y < 12; y++) for (let x = 0; x < 8; x++) P(x, y, 1, 1, shortsCol(ch, x + (mirror ? 8 : 0), y));
      if (ch.stripe) P(mirror ? 0 : 7, 0, 1, 12, ch.stripe);
      P(0, 12, 8, 8, ch.skin); P(0, 19, 8, 1, ch.skinD);
      P(0, 20, 8, 4, '#2b2b2b'); P(0, 20, 8, 1, '#1f6fd1');
    });
    return {
      head: () => [headSide(), headSide(), flat(16, 16, hairTop), flat(16, 16, ch.skin), headFront(), headBack()],
      body: () => [bodyFace(false, 8), bodyFace(false, 8), flat(16, 8, shirtCol(ch, 0)), flat(16, 8, ch.shorts === 'camo' ? CAMO[0] : ch.shorts), bodyFace(true, 16), bodyFace(false, 16)],
      armR: () => { const a = arm(ch.acc === 'mic', ch.tattoo); return [a, a, armTop(), flat(8, 8, ch.skinD), a, a]; },
      armL: () => { const a = arm(false, false); return [a, a, armTop(), flat(8, 8, ch.skinD), a, a]; },
      legR: () => { const l = leg(false); return [l, l, flat(8, 8, shortsCol(ch, 0, 0)), flat(8, 8, '#2b2b2b'), l, l]; },
      legL: () => { const l = leg(true); return [l, l, flat(8, 8, shortsCol(ch, 0, 0)), flat(8, 8, '#2b2b2b'), l, l]; },
    };
  }

  function spriteFrom(parts, scale) {
    scale = scale || 1;
    const c = document.createElement('canvas'); c.width = 32 * scale; c.height = 64 * scale;
    const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    const d = (cvs, px, py) => x.drawImage(cvs, px * scale, py * scale, cvs.width * scale, cvs.height * scale);
    d(parts.head()[4], 8, 0); d(parts.body()[4], 8, 16); d(parts.armR()[4], 0, 16); d(parts.armL()[4], 24, 16); d(parts.legR()[4], 8, 40); d(parts.legL()[4], 16, 40);
    return c;
  }

  const LIST = [{ id: 'minigu', name: '' + HN() + '', desc: 'O herói do HeGu Craft', parts: null }]
    .concat(PAGODE.map(ch => ({ id: ch.id, name: ch.name, desc: ch.desc, parts: makeParts(ch), pagode: true })));
  const get = id => { const s = LIST.find(s => s.id === id) || LIST[0]; if (!s.parts) s.parts = window.Minigu.PARTS; return s; };
  const cache = {};
  window.Skins = {
    list: LIST,
    get,
    sprite(id, scale) { const k = id + ':' + (scale || 1); if (!cache[k]) cache[k] = id === 'minigu' ? window.Minigu.sprite(scale) : spriteFrom(get(id).parts, scale); return cache[k]; },
    current() { let id = 'minigu'; try { id = localStorage.getItem('mp_skin') || 'minigu'; } catch (e) { } return get(id).id; },
    set(id) { try { localStorage.setItem('mp_skin', get(id).id); } catch (e) { } if (window.Game && window.Game.setSkin) window.Game.setSkin(get(id).id); },
  };
})();
