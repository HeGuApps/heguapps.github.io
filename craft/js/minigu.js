/* HeGu Craft — o personagem "herói" em pixel art (texturas das partes do corpo). */
(function () {
  'use strict';
  const C = {
    H: '#2a1b14', h: '#46302a', S: '#f0c3a2', s: '#dca484', W: '#ffffff', E: '#3a2316', P: '#f0a090',
    M: '#9a3a32', T: '#ffffff', w: '#f4f4f2', g: '#d9d9d6', R: '#d61f26', K: '#1c1c1c',
    G: '#2fbf4a', D: '#1f9438', Z: '#3a3a3a', z: '#e8e8e8', '.': null,
  };
  // HeGu: aparência escolhida no primeiro uso (cor da pele, cabelo, camisa)
  const HO = (window.Hero && window.Hero.get()) || {};
  if (window.Hero) window.Hero.apply(C, HO);
  // 16x16 — rosto (frente)
  const HEAD_FRONT = [
    'HHHHHHHHHHHHHHHH',
    'HHHHHhHHHHHHhHHH',
    'HHHHHHHHHHHHHHHH',
    'HHhHHHHHHHHHHHhH',
    'HHHHHHHHHHHHHHHH',
    'HHHHHHHHHHHHHHHH',
    'HHHSHHHSSHHHSHHH',
    'HSSSSSSSSSSSSSSH',
    'HSSSSSSSSSSSSSSH',
    'HSWEESSSSSSEEWSH',
    'SSWEESSSSSSEEWSS',
    'SSPSSSSssSSSSPSS',
    'SSSSMTTTTTTMSSSS',
    'SSSSSMTTTTMSSSSS',
    'SSSSSSMMMMSSSSSS',
    'SSSSSSSSSSSSSSSS',
  ];
  const HEAD_SIDE = [ // frente à esquerda
    'HHHHHHHHHHHHHHHH',
    'HHHHHHHHHHhHHHHH',
    'HHHHHHHHHHHHHHHH',
    'HHHHHhHHHHHHHHHH',
    'HHHHHHHHHHHHHHHH',
    'HHHHHHHHHHHHHHHH',
    'HHHHHHHHHHHHHHHH',
    'SSSSHHHHHHHHHHHH',
    'SSSSSSHHHHHHHHHH',
    'SSSSSSssHHHHHHHH',
    'SSSSSsssHHHHHHHH',
    'SSSSSSssSHHHHHHH',
    'SSSSSSSSSSHHHHHH',
    'SSSSSSSSSSSHHHHH',
    'SSSSSSSSSSSSHHHH',
    'SSSSSSSSSSSSSHHH',
  ];
  const HEAD_BACK = Array.from({ length: 16 }, (_, j) => j < 14 ? (j === 4 ? 'HHHHhHHHHHHHHhHH' : 'HHHHHHHHHHHHHHHH') : 'HHHHSSSSSSSSHHHH');
  function longHair(front, side, back) {
    for (let j = 7; j < 16; j++) { front[j] = 'H' + front[j].slice(1, 15) + 'H'; side[j] = side[j].slice(0, 8) + 'HHHHHHHH'; }
    back[14] = back[15] = 'HHHHHHHHHHHHHHHH';
  }
  const HF0 = HEAD_FRONT.slice();
  if (HO.long) longHair(HEAD_FRONT, HEAD_SIDE, HEAD_BACK);
  const fill = (w, h, c) => Array.from({ length: h }, () => c.repeat(w));

  // 16x24 — tronco (camisa branca com faixas vermelha e preta)
  function shirt(front) {
    const rows = [];
    for (let j = 0; j < 24; j++) {
      let r;
      if (j >= 7 && j <= 9) r = 'R'.repeat(16);
      else if (j === 10) r = 'w'.repeat(16);
      else if (j >= 11 && j <= 13) r = 'K'.repeat(16);
      else if (j === 23) r = 'g'.repeat(16);
      else r = 'w'.repeat(16);
      if (front && j === 0) r = 'wwwwwSSSSSSwwwww';
      if (front && j === 1) r = 'wwwwwwSSSSwwwwww';
      if (front && j === 2) r = 'wwwwwwwggwwwwwww';
      rows.push(r);
    }
    return rows;
  }
  const shirtSide = () => shirt(false).map(r => r.slice(0, 8));
  // 8x24 — braço
  function arm(trim) {
    return Array.from({ length: 24 }, (_, j) => j < 6 ? 'wwwwwwww' : j === 6 ? trim.repeat(8) : j >= 21 ? 'ssssssss' : 'SSSSSSSS');
  }
  // 8x24 — perna (calça verde com estampa)
  function leg(seed) {
    let a = seed;
    const rnd = () => { a = (a * 9301 + 49297) % 233280; return a / 233280; };
    return Array.from({ length: 24 }, (_, j) => {
      if (j >= 22) return j === 23 ? 'zzzzzzzz' : 'ZZZZZZZZ';
      let r = ''; for (let i = 0; i < 8; i++) r += rnd() < 0.22 ? 'D' : 'G'; return r;
    });
  }

  function canvas(grid, mirror, pal) {
    pal = pal || C;
    const h = grid.length, w = grid[0].length;
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d');
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const ch = grid[j][mirror ? w - 1 - i : i]; const col = pal[ch];
      if (col) { x.fillStyle = col; x.fillRect(i, j, 1, 1); }
    }
    return c;
  }

  // faces na ordem do BoxGeometry: +x, -x, +y, -y, +z(frente), -z(costas)
  const PARTS = {
    head: () => [canvas(HEAD_SIDE), canvas(HEAD_SIDE, true), canvas(fill(16, 16, 'H')), canvas(fill(16, 16, 'S')), canvas(HEAD_FRONT), canvas(HEAD_BACK)],
    body: () => [canvas(shirtSide()), canvas(shirtSide()), canvas(['wwwwwwwwwwwwwwww', 'wwwwwSSSSSSwwwww', 'wwwwwSSSSSSwwwww', 'wwwwwwwwwwwwwwww', 'wwwwwwwwwwwwwwww', 'wwwwwwwwwwwwwwww', 'wwwwwwwwwwwwwwww', 'wwwwwwwwwwwwwwww']), canvas(fill(16, 8, 'G')), canvas(shirt(true)), canvas(shirt(false))],
    armR: () => { const a = arm('R'); return [canvas(a), canvas(a), canvas(fill(8, 8, 'w')), canvas(fill(8, 8, 's')), canvas(a), canvas(a)]; },
    armL: () => { const a = arm('K'); return [canvas(a), canvas(a), canvas(fill(8, 8, 'w')), canvas(fill(8, 8, 's')), canvas(a), canvas(a)]; },
    legR: () => { const l = leg(7); return [canvas(l), canvas(l), canvas(fill(8, 8, 'G')), canvas(fill(8, 8, 'Z')), canvas(l), canvas(l)]; },
    legL: () => { const l = leg(19); return [canvas(l), canvas(l), canvas(fill(8, 8, 'G')), canvas(fill(8, 8, 'Z')), canvas(l), canvas(l)]; },
  };

  // sprite de frente (32x64) para a tela inicial / ícone
  function sprite(scale) {
    scale = scale || 1;
    const c = document.createElement('canvas'); c.width = 32 * scale; c.height = 64 * scale;
    const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    const d = (cv, px, py) => x.drawImage(cv, px * scale, py * scale, cv.width * scale, cv.height * scale);
    d(canvas(HEAD_FRONT), 8, 0);
    d(canvas(shirt(true)), 8, 16);
    d(canvas(arm('R')), 0, 16);
    d(canvas(arm('K')), 24, 16);
    d(canvas(leg(7)), 8, 40);
    d(canvas(leg(19)), 16, 40);
    return c;
  }
  function face(scale) { const c = canvas(HEAD_FRONT); const o = document.createElement('canvas'); o.width = o.height = 16 * (scale || 1); const x = o.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(c, 0, 0, o.width, o.height); return o; }

  // prévia para a tela "Quem vai jogar?" (não muda o personagem atual)
  function preview(o, scale) {
    scale = scale || 3;
    const pal = Object.assign({}, C); if (window.Hero) window.Hero.apply(pal, o || {});
    const hf = HEAD_FRONT.slice(), hs = HEAD_SIDE.slice(), hb = HEAD_BACK.slice();
    if (!HO.long && o && o.long) longHair(hf, hs, hb);
    if (HO.long && o && !o.long) { hf.splice(0, 16, ...HF0); }
    const c = document.createElement('canvas'); c.width = 32 * scale; c.height = 64 * scale;
    const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    const d = (cv, px, py) => x.drawImage(cv, px * scale, py * scale, cv.width * scale, cv.height * scale);
    d(canvas(hf, false, pal), 8, 0); d(canvas(shirt(true), false, pal), 8, 16);
    d(canvas(arm('R'), false, pal), 0, 16); d(canvas(arm('K'), false, pal), 24, 16);
    d(canvas(leg(7), false, pal), 8, 40); d(canvas(leg(19), false, pal), 16, 40);
    return c;
  }
  window.Minigu = { preview, PARTS, sprite, face, name: '' + HN() + '' };
})();
