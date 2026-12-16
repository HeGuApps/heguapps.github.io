/* CraftDex — gerador procedural de pixel art (desenhos originais 16x16).
   Usado nos ícones da busca, nos cards e nas texturas do minigame. */
(function () {
  'use strict';

  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function hex2rgb(h) { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function rgb2hex(r) { return '#' + r.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join(''); }
  function shade(h, f) { const c = hex2rgb(h); return f >= 1 ? rgb2hex(c.map(v => v + (255 - v) * (f - 1))) : rgb2hex(c.map(v => v * f)); }
  function vary(h, r, amt) { const k = 1 + (r() - 0.5) * amt; return shade(h, k); }

  function mk(n) { const c = document.createElement('canvas'); c.width = c.height = n || 16; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x]; }
  function px(x, cx, cy, col) { x.fillStyle = col; x.fillRect(cx, cy, 1, 1); }

  // ---------- face painters ----------
  function fillNoise(x, r, cols, amt) {
    for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) px(x, i, j, vary(cols[Math.floor(r() * cols.length)], r, amt || 0.12));
  }
  function border(x, col) { x.fillStyle = col; x.fillRect(0, 0, 16, 1); x.fillRect(0, 15, 16, 1); x.fillRect(0, 0, 1, 16); x.fillRect(15, 0, 1, 16); }
  function rect(x, col, a, b, w, h) { x.fillStyle = col; x.fillRect(a, b, w, h); }
  function speckle(x, r, col, n, size) { for (let k = 0; k < n; k++) { const a = Math.floor(r() * (16 - (size || 1))), b = Math.floor(r() * (16 - (size || 1))); rect(x, vary(col, r, 0.2), a, b, size || 1, size || 1); } }

  const F = {
    noise: (c, amt) => (x, r) => fillNoise(x, r, c, amt),
    dirt: () => (x, r) => { fillNoise(x, r, ['#866043', '#79553a', '#96684a', '#6b4a32'], 0.1); speckle(x, r, '#5a3d28', 10); speckle(x, r, '#a07a5a', 6); },
    grassTop: () => (x, r) => fillNoise(x, r, ['#5d9e3a', '#6aad43', '#4f8c31', '#73b94b'], 0.1),
    grassSide: () => (x, r) => { F.dirt()(x, r); for (let i = 0; i < 16; i++) { const h = 3 + Math.floor(r() * 3); for (let j = 0; j < h; j++) px(x, i, j, vary(['#5d9e3a', '#6aad43', '#4f8c31'][Math.floor(r() * 3)], r, 0.1)); } },
    stone: () => (x, r) => { fillNoise(x, r, ['#7f7f7f', '#8a8a8a', '#747474'], 0.08); for (let k = 0; k < 5; k++) { const a = Math.floor(r() * 12), b = Math.floor(r() * 15); rect(x, '#6a6a6a', a, b, 2 + Math.floor(r() * 3), 1); } },
    cobble: (base) => (x, r) => { base = base || '#7a7a7a'; fillNoise(x, r, [shade(base, 0.55)], 0.05); const st = [[0,0,6,5],[6,0,5,4],[11,0,5,6],[0,5,4,5],[4,4,6,6],[10,6,6,4],[0,10,5,6],[5,10,6,6],[11,10,5,6]]; st.forEach(s => { rect(x, vary(base, r, 0.25), s[0], s[1], s[2] - 1, s[3] - 1); rect(x, shade(base, 1.2), s[0], s[1], s[2] - 1, 1); }); },
    sand: (c) => (x, r) => { fillNoise(x, r, c || ['#dbd3a0', '#e3dbb0', '#d2c890'], 0.06); speckle(x, r, '#c2b57c', 8); },
    gravel: () => (x, r) => { fillNoise(x, r, ['#827f7e', '#6e6a68', '#99928e', '#5b5755'], 0.15); },
    logSide: (b, d) => (x, r) => { for (let i = 0; i < 16; i++) { const c = (i % 4 === 0) ? d : b; for (let j = 0; j < 16; j++) px(x, i, j, vary(r() < 0.15 ? d : c, r, 0.1)); } },
    logTop: (bark, ring1, ring2) => (x, r) => { for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { const d = Math.max(Math.abs(i - 7.5), Math.abs(j - 7.5)); px(x, i, j, vary(d > 6.5 ? bark : (Math.floor(d) % 2 ? ring1 : ring2), r, 0.06)); } },
    planks: (c) => (x, r) => { for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) px(x, i, j, vary(c, r, 0.08)); for (let k = 0; k < 4; k++) { rect(x, shade(c, 0.62), 0, k * 4 + 3, 16, 1); const off = (k % 2) ? 4 : 11; rect(x, shade(c, 0.7), off, k * 4, 1, 3); } },
    leaves: (c) => (x, r) => { for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { const v = r(); px(x, i, j, v < 0.18 ? shade(c, 0.45) : vary(c, r, 0.3)); } },
    glass: (tint) => (x, r) => { x.clearRect(0, 0, 16, 16); if (tint) { x.fillStyle = tint; x.fillRect(1, 1, 14, 14); } border(x, '#d9f2f7'); rect(x, '#ffffff', 3, 3, 1, 1); rect(x, '#ffffff', 4, 4, 1, 1); rect(x, '#ffffff', 5, 3, 1, 1); rect(x, '#ffffff', 10, 10, 1, 1); rect(x, '#ffffff', 11, 11, 1, 1); },
    obsidian: () => (x, r) => { fillNoise(x, r, ['#0f0a18', '#140e22', '#1d1430'], 0.2); speckle(x, r, '#3b2a5c', 12); speckle(x, r, '#5a3f8a', 4); },
    bricks: () => (x, r) => { fillNoise(x, r, ['#b7b0a6'], 0.05); for (let row = 0; row < 4; row++) { const off = row % 2 ? 4 : 0; for (let k = -1; k < 3; k++) rect(x, vary('#966251', r, 0.18), off + k * 8, row * 4, 7, 3); } },
    wool: (c) => (x, r) => { fillNoise(x, r, [c], 0.08); for (let k = 0; k < 14; k++) { const a = Math.floor(r() * 15), b = Math.floor(r() * 15); rect(x, shade(c, 0.85), a, b, 2, 1); } },
    ice: () => (x, r) => { fillNoise(x, r, ['#9cc3f7', '#a9cdf9', '#8cb6ef'], 0.05); for (let k = 0; k < 4; k++) { const a = Math.floor(r() * 12), b = Math.floor(r() * 12); for (let t = 0; t < 4; t++) px(x, a + t, b + t, '#dcebff'); } },
    snow: () => (x, r) => fillNoise(x, r, ['#f4fbfb', '#eaf3f4', '#ffffff'], 0.03),
    netherrack: () => (x, r) => { fillNoise(x, r, ['#6f2f2c', '#7e3734', '#5f2422', '#8f4441'], 0.15); },
    endstone: () => (x, r) => { fillNoise(x, r, ['#dbdea0', '#e6e8b0', '#cfd18f'], 0.06); speckle(x, r, '#b9bb7b', 10, 2); },
    sandstoneSide: () => (x, r) => { fillNoise(x, r, ['#d8cb94', '#e0d4a0'], 0.05); rect(x, '#c9b97c', 0, 0, 16, 3); rect(x, '#bfae70', 0, 12, 16, 1); rect(x, '#bfae70', 0, 6, 16, 1); },
    deepslate: () => (x, r) => { fillNoise(x, r, ['#4d4d52', '#45454a', '#58585d'], 0.08); for (let j = 1; j < 16; j += 3) rect(x, '#3a3a3e', 0, j, 16, 1); },
    pumpkinSide: () => (x, r) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) px(x, i, j, vary((i % 4 === 0) ? '#b8630f' : '#d8811a', r, 0.08)); },
    pumpkinTop: () => (x, r) => { F.pumpkinSide()(x, r); rect(x, '#5b7a24', 6, 6, 4, 4); rect(x, '#3e5618', 7, 7, 2, 2); },
    ore: (gem, base) => (x, r) => { (base === 'deep' ? F.deepslate() : F.stone())(x, r); for (let k = 0; k < 5; k++) { const a = 1 + Math.floor(r() * 12), b = 1 + Math.floor(r() * 12); rect(x, gem, a, b, 2, 2); px(x, a, b, shade(gem, 1.35)); px(x, a + 1, b + 1, shade(gem, 0.7)); } },
    solid: (c, edge) => (x, r) => { fillNoise(x, r, [c], 0.06); border(x, edge || shade(c, 0.75)); rect(x, shade(c, 1.25), 1, 1, 14, 1); rect(x, shade(c, 1.15), 1, 1, 1, 14); },
    debrisSide: () => (x, r) => { fillNoise(x, r, ['#5e4038', '#4c332c', '#6b4b42'], 0.12); for (let k = 0; k < 4; k++) { const b = Math.floor(r() * 14); for (let i = 0; i < 16; i++) if (r() < 0.7) px(x, i, b + Math.floor(Math.sin(i) * 1.2), '#7a5d52'); } },
    debrisTop: () => (x, r) => { fillNoise(x, r, ['#5e4038', '#4c332c'], 0.1); for (let k = 0; k < 4; k++) { const c = 3 + k * 3; x.strokeStyle = '#7a5d52'; } rect(x, '#7a5d52', 3, 3, 10, 1); rect(x, '#7a5d52', 3, 12, 10, 1); rect(x, '#7a5d52', 3, 3, 1, 10); rect(x, '#7a5d52', 12, 3, 1, 10); rect(x, '#8a6d62', 6, 6, 4, 4); },
    craftTop: () => (x, r) => { F.planks('#b08a52')(x, r); border(x, '#5b3f22'); rect(x, '#5b3f22', 0, 7, 16, 1); rect(x, '#5b3f22', 7, 0, 1, 16); rect(x, '#7a5a34', 2, 2, 3, 3); },
    craftSide: () => (x, r) => { F.planks('#9c7444')(x, r); rect(x, '#6b4b2a', 0, 0, 16, 3); rect(x, '#8d8d8d', 3, 5, 1, 7); rect(x, '#6b4b2a', 3, 9, 1, 4); rect(x, '#8d8d8d', 2, 5, 3, 2); rect(x, '#6b4b2a', 11, 5, 1, 8); rect(x, '#bdbdbd', 9, 5, 5, 2); },
    furnaceFront: (lit) => (x, r) => { F.cobble('#8a8a8a')(x, r); rect(x, '#3a3a3a', 3, 3, 10, 3); rect(x, '#2a2a2a', 3, 9, 10, 5); if (lit) { rect(x, '#ff9a1f', 4, 11, 8, 3); rect(x, '#ffd23a', 6, 12, 4, 2); } rect(x, '#5a5a5a', 3, 8, 10, 1); },
    chestSide: () => (x, r) => { F.planks('#a8732e')(x, r); border(x, '#4a2f12'); rect(x, '#4a2f12', 0, 5, 16, 1); rect(x, '#c9c9c9', 7, 4, 2, 4); rect(x, '#3a3a3a', 7, 6, 2, 1); },
    chestTop: () => (x, r) => { F.planks('#a8732e')(x, r); border(x, '#4a2f12'); },
    bookshelf: () => (x, r) => { F.planks('#b08a52')(x, r); rect(x, '#5a3c20', 0, 1, 16, 6); rect(x, '#5a3c20', 0, 9, 16, 6); const cols = ['#a52a2a', '#2a5aa5', '#2a8a3a', '#c9a23a', '#7a3aa5', '#d7d7d7']; for (let row = 0; row < 2; row++) { let i = 1; while (i < 15) { const w = 1 + Math.floor(r() * 2); rect(x, cols[Math.floor(r() * cols.length)], i, row * 8 + 2 + Math.floor(r() * 2), w, 5 - (r() < 0.3 ? 1 : 0)); i += w + (r() < 0.2 ? 1 : 0); } } },
    tntSide: () => (x, r) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) px(x, i, j, vary((i % 4 === 1) ? '#b8261b' : '#db3a2c', r, 0.06)); rect(x, '#e8e8e8', 0, 5, 16, 6); rect(x, '#222', 2, 7, 3, 1); rect(x, '#222', 3, 7, 1, 3); rect(x, '#222', 6, 7, 1, 3); rect(x, '#222', 9, 7, 1, 3); rect(x, '#222', 7, 7, 1, 1); rect(x, '#222', 8, 8, 1, 1); rect(x, '#222', 11, 7, 3, 1); rect(x, '#222', 12, 7, 1, 3); },
    tntTop: () => (x, r) => { fillNoise(x, r, ['#db3a2c'], 0.08); rect(x, '#e8e8e8', 5, 5, 6, 6); rect(x, '#555', 7, 7, 2, 2); },
    pistonTop: (sticky) => (x, r) => { F.planks('#b8945a')(x, r); border(x, '#6b6b6b'); if (sticky) { rect(x, '#7fc65a', 2, 2, 12, 12); speckle(x, r, '#5aa63a', 10); } else rect(x, '#8a6a3a', 6, 6, 4, 4); },
    pistonSide: () => (x, r) => { F.cobble('#8a8a8a')(x, r); rect(x, '#b8945a', 0, 0, 16, 4); rect(x, '#8a6a3a', 0, 3, 16, 1); rect(x, '#c9c9c9', 6, 4, 4, 10); rect(x, '#9a9a9a', 7, 4, 2, 10); },
    pistonBottom: () => (x, r) => { F.cobble('#8a8a8a')(x, r); rect(x, '#555', 6, 6, 4, 4); },
    observerFace: () => (x, r) => { F.cobble('#6e6e6e')(x, r); rect(x, '#2e2e2e', 2, 3, 12, 10); rect(x, '#555', 4, 6, 3, 3); rect(x, '#555', 9, 6, 3, 3); rect(x, '#b02a1a', 5, 7, 1, 1); rect(x, '#b02a1a', 10, 7, 1, 1); },
    observerSide: () => (x, r) => { F.cobble('#6e6e6e')(x, r); rect(x, '#3a3a3a', 0, 7, 16, 2); },
    observerBack: () => (x, r) => { F.cobble('#6e6e6e')(x, r); rect(x, '#3a3a3a', 5, 5, 6, 6); rect(x, '#8e1c12', 6, 6, 4, 4); },
    slime: () => (x, r) => { x.clearRect(0, 0, 16, 16); x.fillStyle = 'rgba(111,192,91,0.75)'; x.fillRect(0, 0, 16, 16); x.fillStyle = 'rgba(80,160,70,0.95)'; x.fillRect(3, 3, 10, 10); x.fillStyle = 'rgba(150,220,130,0.9)'; x.fillRect(4, 4, 3, 2); x.fillRect(0, 0, 16, 1); x.fillRect(0, 0, 1, 16); x.fillStyle = 'rgba(60,130,50,0.9)'; x.fillRect(0, 15, 16, 1); x.fillRect(15, 0, 1, 16); },
    lamp: (on) => (x, r) => { fillNoise(x, r, [on ? '#d8a050' : '#5e3a22'], 0.1); border(x, on ? '#a0602a' : '#3a2416'); rect(x, on ? '#ffe0a0' : '#7a5034', 4, 4, 8, 8); rect(x, on ? '#fff3cf' : '#8a6044', 6, 6, 4, 4); },
    dispenserFront: () => (x, r) => { F.cobble('#8a8a8a')(x, r); rect(x, '#2a2a2a', 5, 5, 6, 6); rect(x, '#1a1a1a', 6, 6, 4, 4); },
    beacon: () => (x, r) => { F.glass('rgba(160,240,240,0.35)')(x, r); rect(x, '#2a1f40', 3, 11, 10, 3); rect(x, '#7ff3f0', 5, 5, 6, 6); rect(x, '#d6fffd', 6, 6, 4, 4); },
    shulker: () => (x, r) => { fillNoise(x, r, ['#8a5e9a', '#7e5290', '#956aa6'], 0.08); border(x, '#4e2e5c'); rect(x, '#5e3a6e', 0, 7, 16, 2); },
    honey: () => (x, r) => { fillNoise(x, r, ['#f3a82c', '#f7b84a'], 0.08); border(x, '#c47a12'); },
    water: () => (x, r) => { x.clearRect(0, 0, 16, 16); for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { x.fillStyle = `rgba(${50 + r() * 20},${110 + r() * 30},${220 + r() * 30},0.7)`; x.fillRect(i, j, 1, 1); } },
    lava: () => (x, r) => { fillNoise(x, r, ['#e05a10', '#f07a18', '#ffb030', '#c84808'], 0.1); },
    soulsand: () => (x, r) => { fillNoise(x, r, ['#5a4636', '#4a3a2c', '#665040'], 0.1); for (let k = 0; k < 3; k++) { const a = 2 + Math.floor(r() * 10), b = 2 + Math.floor(r() * 10); rect(x, '#2e231a', a, b, 1, 2); rect(x, '#2e231a', a + 3, b, 1, 2); rect(x, '#2e231a', a + 1, b + 3, 2, 1); } },
    hay: () => (x, r) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) px(x, i, j, vary(i % 3 ? '#c9a92a' : '#a8861a', r, 0.1)); rect(x, '#7a2a1a', 0, 3, 16, 1); rect(x, '#7a2a1a', 0, 12, 16, 1); },
    glowstone: () => (x, r) => { fillNoise(x, r, ['#c99a4a', '#f5d27a', '#ffe9a8', '#a87a32'], 0.15); },
    melon: () => (x, r) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) px(x, i, j, vary((i % 3 === 0) ? '#8ab82a' : '#5e8e1e', r, 0.1)); },
    quartzBlock: () => (x, r) => { fillNoise(x, r, ['#ece6df', '#e3dcd2'], 0.04); },
    concrete: (c) => (x, r) => fillNoise(x, r, [c], 0.03),
    terracotta: (c) => (x, r) => fillNoise(x, r, [c || '#9a5a40'], 0.06),
    copperBlock: () => (x, r) => { F.solid('#c46d4e', '#8e4a32')(x, r); rect(x, '#e08a68', 4, 4, 3, 1); },
    amethyst: () => (x, r) => { fillNoise(x, r, ['#8a62c9', '#9f78dc', '#7651b0', '#b796ec'], 0.1); },
    torchCube: () => (x, r) => { x.clearRect(0, 0, 16, 16); rect(x, '#7a5530', 7, 6, 2, 10); rect(x, '#ffd23a', 7, 4, 2, 2); rect(x, '#fff3a0', 7, 3, 2, 1); },
    canePlant: () => (x, r) => { x.clearRect(0, 0, 16, 16); [3, 8, 12].forEach((c, k) => { rect(x, '#8ec35a', c, 0, 2, 16); for (let j = 2 + k; j < 16; j += 5) rect(x, '#6fa042', c, j, 2, 1); }); rect(x, '#a8d870', 4, 1, 1, 3); },
    saplingPlant: () => (x, r) => { x.clearRect(0, 0, 16, 16); rect(x, '#6b4a2a', 7, 9, 2, 7); rect(x, '#4f8c31', 4, 3, 8, 6); rect(x, '#6aad43', 5, 2, 6, 3); rect(x, '#3e7026', 6, 7, 4, 2); },
    flowerPlant: () => (x, r) => { x.clearRect(0, 0, 16, 16); rect(x, '#4f8c31', 7, 7, 2, 9); rect(x, '#e03030', 5, 3, 6, 4); rect(x, '#ffd23a', 7, 4, 2, 2); },
  };

  F.stonebricksFn = (x, r) => { fillNoise(x, r, ['#7a7a7a', '#848484'], 0.06); rect(x, '#5a5a5a', 0, 7, 16, 1); rect(x, '#5a5a5a', 0, 15, 16, 1); rect(x, '#5a5a5a', 7, 0, 1, 7); rect(x, '#5a5a5a', 3, 8, 1, 7); rect(x, '#5a5a5a', 12, 8, 1, 7); };
  function railTex(x, metal, tie, mid, brake) {
    x.clearRect(0, 0, 16, 16);
    for (let j = 1; j < 16; j += 4) { if (brake) { rect(x, (j % 8 === 1) ? '#d02a2a' : '#f2f2f2', 1, j, 14, 2); } else rect(x, tie, 1, j, 14, 2); }
    rect(x, metal, 3, 0, 2, 16); rect(x, metal, 11, 0, 2, 16); rect(x, shade(metal, 1.3), 3, 0, 1, 16); rect(x, shade(metal, 1.3), 11, 0, 1, 16);
    if (mid) rect(x, mid, 7, 0, 2, 16);
  }
  function railCorner(x, metal, tie) {
    x.clearRect(0, 0, 16, 16);
    for (let a = 0; a < 4; a++) { const ang = Math.PI / 2 + (a + 0.5) * (Math.PI / 2) / 4; for (let rr = 1; rr < 15; rr++) { const px0 = 16 + Math.cos(ang) * rr, py0 = 0 + Math.sin(ang) * rr; if (px0 >= 0 && py0 < 16) { x.fillStyle = tie; x.fillRect(Math.floor(px0), Math.floor(py0), 2, 2); } } }
    for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { const d = Math.hypot(i + 0.5 - 16, j + 0.5); if (Math.abs(d - 4) < 1 || Math.abs(d - 12) < 1) { x.fillStyle = metal; x.fillRect(i, j, 1, 1); } }
  }
  // block styles: faces top/side/bottom/front (front optional)
  const B = {
    grass: { name: 'Bloco de grama', top: F.grassTop(), side: F.grassSide(), bottom: F.dirt() },
    dirt: { name: 'Terra', all: F.dirt() },
    stone: { name: 'Pedra', all: F.stone() },
    cobblestone: { name: 'Pedregulho', all: F.cobble() },
    sand: { name: 'Areia', all: F.sand() },
    redsand: { name: 'Areia vermelha', all: F.sand(['#c06a2a', '#b45f22', '#cc7634']) },
    gravel: { name: 'Cascalho', all: F.gravel() },
    log: { name: 'Tronco de carvalho', top: F.logTop('#6b5030', '#b89a5e', '#a5874e'), side: F.logSide('#6b5030', '#4e3a22') },
    birchlog: { name: 'Tronco de bétula', top: F.logTop('#d8d4c8', '#d0b880', '#c2aa70'), side: F.logSide('#e3e0d4', '#3a3a32') },
    planks: { name: 'Tábuas de carvalho', all: F.planks('#b08a52') },
    darkplanks: { name: 'Tábuas de carvalho escuro', all: F.planks('#4e3420') },
    birchplanks: { name: 'Tábuas de bétula', all: F.planks('#d4c287') },
    leaves: { name: 'Folhas', all: F.leaves('#4a8a2a'), alpha: true },
    glass: { name: 'Vidro', all: F.glass(), alpha: true },
    tintedglass: { name: 'Vidro escurecido', all: F.glass('rgba(40,30,50,0.75)'), alpha: true },
    obsidian: { name: 'Obsidiana', all: F.obsidian() },
    clay: { name: 'Argila', all: F.noise(['#a3a8b8', '#9aa0b0', '#adb2c0'], 0.05) },
    bricks: { name: 'Tijolos', all: F.bricks() },
    wool: { name: 'Lã branca', all: F.wool('#e9ecec') },
    redwool: { name: 'Lã vermelha', all: F.wool('#a12722') },
    bluewool: { name: 'Lã azul', all: F.wool('#35399d') },
    yellowwool: { name: 'Lã amarela', all: F.wool('#f8c527') },
    greenwool: { name: 'Lã verde', all: F.wool('#546d1b') },
    blackwool: { name: 'Lã preta', all: F.wool('#1d1d21') },
    ice: { name: 'Gelo', all: F.ice() },
    snow: { name: 'Bloco de neve', all: F.snow() },
    netherrack: { name: 'Netherrack', all: F.netherrack() },
    endstone: { name: 'Pedra do End', all: F.endstone() },
    sandstone: { name: 'Arenito', top: F.sand(['#dbd09a', '#e0d4a0']), side: F.sandstoneSide(), bottom: F.sand(['#d0c48a']) },
    deepslate: { name: 'Ardósia', all: F.deepslate() },
    pumpkin: { name: 'Abóbora', top: F.pumpkinTop(), side: F.pumpkinSide(), bottom: F.pumpkinSide() },
    coalore: { name: 'Minério de carvão', all: F.ore('#262626') },
    ironore: { name: 'Minério de ferro', all: F.ore('#d8af93') },
    goldore: { name: 'Minério de ouro', all: F.ore('#fcee4b') },
    diamondore: { name: 'Minério de diamante', all: F.ore('#5decf5', 'deep') },
    emeraldore: { name: 'Minério de esmeralda', all: F.ore('#17dd62') },
    redstoneore: { name: 'Minério de redstone', all: F.ore('#ff1a1a', 'deep') },
    lapisore: { name: 'Minério de lápis-lazúli', all: F.ore('#1f4fbf') },
    copperore: { name: 'Minério de cobre', all: F.ore('#e0763c') },
    quartzore: { name: 'Minério de quartzo', all: (x, r) => { F.netherrack()(x, r); for (let k = 0; k < 5; k++) { const a = 1 + Math.floor(r() * 12), b = 1 + Math.floor(r() * 12); rect(x, '#efe9e2', a, b, 2, 2); } } },
    debris: { name: 'Sucata antiga', top: F.debrisTop(), side: F.debrisSide() },
    ironblock: { name: 'Bloco de ferro', all: F.solid('#d8d8d8', '#a8a8a8') },
    goldblock: { name: 'Bloco de ouro', all: F.solid('#f5d53a', '#c9a21a') },
    diamondblock: { name: 'Bloco de diamante', all: F.solid('#62e8e0', '#2ab0a8') },
    emeraldblock: { name: 'Bloco de esmeralda', all: F.solid('#2ad866', '#14a044') },
    redstoneblock: { name: 'Bloco de redstone', all: F.solid('#c41a0e', '#8e1008') },
    lapisblock: { name: 'Bloco de lápis-lazúli', all: F.solid('#2a4ec0', '#1a3290') },
    copperblock: { name: 'Bloco de cobre', all: F.copperBlock() },
    netheriteblock: { name: 'Bloco de netherita', all: F.solid('#4a4446', '#2e2a2c') },
    quartzblock: { name: 'Bloco de quartzo', all: F.quartzBlock() },
    amethyst: { name: 'Bloco de ametista', all: F.amethyst() },
    craftingtable: { name: 'Mesa de trabalho', top: F.craftTop(), side: F.craftSide(), bottom: F.planks('#b08a52') },
    furnace: { name: 'Fornalha', top: F.cobble('#8a8a8a'), side: F.cobble('#8a8a8a'), front: F.furnaceFront(false) },
    furnacelit: { name: 'Fornalha acesa', top: F.cobble('#8a8a8a'), side: F.cobble('#8a8a8a'), front: F.furnaceFront(true), glowFront: true },
    chest: { name: 'Baú', top: F.chestTop(), side: F.chestSide() },
    bookshelf: { name: 'Estante de livros', top: F.planks('#b08a52'), side: F.bookshelf() },
    tnt: { name: 'TNT', top: F.tntTop(), side: F.tntSide(), bottom: F.tntTop() },
    piston: { name: 'Pistão', top: F.pistonTop(false), side: F.pistonSide(), bottom: F.pistonBottom() },
    stickypiston: { name: 'Pistão aderente', top: F.pistonTop(true), side: F.pistonSide(), bottom: F.pistonBottom() },
    observer: { name: 'Observador', top: F.observerSide(), side: F.observerSide(), front: F.observerFace(), bottom: F.observerBack() },
    slime: { name: 'Bloco de slime', all: F.slime(), alpha: true },
    honey: { name: 'Bloco de mel', all: F.honey() },
    lamp: { name: 'Lâmpada acesa', all: F.lamp(true), glow: true },
    lampoff: { name: 'Lâmpada de redstone', all: F.lamp(false) },
    coalblock: { name: 'Bloco de carvão', all: F.noise(['#1a1a1a', '#262626', '#111111', '#303030'], 0.15) },
    dispenser: { name: 'Ejetor', top: F.cobble('#8a8a8a'), side: F.cobble('#8a8a8a'), front: F.dispenserFront() },
    beacon: { name: 'Sinalizador', all: F.beacon(), alpha: true },
    shulker: { name: 'Caixa de shulker', all: F.shulker() },
    water: { name: 'Água', all: F.water(), alpha: true, liquid: true },
    lava: { name: 'Lava', all: F.lava(), liquid: true, glow: true },
    soulsand: { name: 'Areia das almas', all: F.soulsand() },
    hay: { name: 'Fardo de feno', top: F.noise(['#c9a92a', '#b8981a'], 0.1), side: F.hay() },
    glowstone: { name: 'Pedra luminosa', all: F.glowstone() },
    melon: { name: 'Melancia', all: F.melon() },
    terracotta: { name: 'Terracota', all: F.terracotta() },
    whiteconcrete: { name: 'Concreto branco', all: F.concrete('#cfd5d6') },
    blackconcrete: { name: 'Concreto preto', all: F.concrete('#08090d') },
    redconcrete: { name: 'Concreto vermelho', all: F.concrete('#8e2121') },
    blueconcrete: { name: 'Concreto azul', all: F.concrete('#2c2e8f') },
    orangeconcrete: { name: 'Concreto laranja', all: F.concrete('#e06101') },
    stonebricks: { name: 'Tijolos de pedra', all: (x, r) => F.stonebricksFn(x, r), _: (x, r) => { fillNoise(x, r, ['#7a7a7a', '#848484'], 0.06); rect(x, '#5a5a5a', 0, 7, 16, 1); rect(x, '#5a5a5a', 0, 15, 16, 1); rect(x, '#5a5a5a', 7, 0, 1, 7); rect(x, '#5a5a5a', 3, 8, 1, 7); rect(x, '#5a5a5a', 12, 8, 1, 7); } },
    torch: { name: 'Tocha', all: F.torchCube(), shape: 'torch', alpha: true, glow: true },
    redstonetorch: { name: 'Tocha de redstone', all: (x, r) => { x.clearRect(0, 0, 16, 16); rect(x, '#7a5530', 7, 6, 2, 10); rect(x, '#ff2a1a', 7, 3, 2, 3); rect(x, '#ffb0a0', 7, 3, 1, 1); }, shape: 'torch', alpha: true, glow: true, flame: 0xff2a1a },
    lever: { name: 'Alavanca', all: F.noise(['#8a8a8a', '#7a7a7a'], 0.05), shape: 'lever' },
    leveron: { name: 'Alavanca (ligada)', all: F.noise(['#8a8a8a', '#7a7a7a'], 0.05), shape: 'lever', on: true },
    fire: { name: 'Fogo', all: (x, r) => { x.clearRect(0, 0, 16, 16); for (let i = 0; i < 16; i++) { const h = 6 + Math.floor(r() * 9); for (let j = 16 - h; j < 16; j++) { const t = (j - (16 - h)) / h; x.fillStyle = t < 0.3 ? '#ffe36a' : t < 0.65 ? '#ffa020' : '#e0400c'; x.fillRect(i, j, 1, 1); } } }, shape: 'cross', alpha: true, glow: true },
    sugarcane: { name: 'Cana-de-açúcar', all: F.canePlant(), shape: 'cross', alpha: true },
    sapling: { name: 'Muda', all: F.saplingPlant(), shape: 'cross', alpha: true },
    flower: { name: 'Flor', all: F.flowerPlant(), shape: 'cross', alpha: true },
    wheat: { name: 'Trigo (plantação)', all: (x, r) => { x.clearRect(0, 0, 16, 16); for (let i = 1; i < 16; i += 3) { rect(x, '#8aa832', i, 4 + Math.floor(r() * 3), 1, 12); rect(x, '#d8b84a', i - (i > 1 ? 1 : 0), 2 + Math.floor(r() * 3), 2, 4); } }, shape: 'cross', alpha: true },
    farmland: { name: 'Terra arada', top: (x, r) => { fillNoise(x, r, ['#4a2e1a', '#55361f'], 0.08); for (let j = 1; j < 16; j += 3) rect(x, '#38220f', 0, j, 16, 1); }, side: F.dirt(), shape: 'farmland' },
    portal: { name: 'Portal do Nether', all: (x, r) => { for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { const v = Math.sin(i * 0.8 + j * 0.5) * 0.5 + 0.5; x.fillStyle = `rgba(${110 + v * 60},${30 + v * 30},${200 + v * 50},0.72)`; x.fillRect(i, j, 1, 1); } }, alpha: true, glow: true, shape: 'pane' },
    redstonedust: { name: 'Pó de redstone (fio)', all: (x, r) => { x.clearRect(0, 0, 16, 16); rect(x, '#b0140a', 6, 0, 4, 16); rect(x, '#b0140a', 0, 6, 16, 4); rect(x, '#ff3a2a', 7, 0, 2, 16); rect(x, '#ff3a2a', 0, 7, 16, 2); }, shape: 'flat', alpha: true },
    button: { name: 'Botão de pedra', all: F.noise(['#8a8a8a', '#7a7a7a'], 0.05), shape: 'button' },
    magma: { name: 'Bloco de magma', all: (x, r) => { fillNoise(x, r, ['#5a1e0a', '#6e260c', '#4a1606'], 0.15); for (let k = 0; k < 7; k++) { const a = Math.floor(r() * 14), b = Math.floor(r() * 14); rect(x, '#ff8a1a', a, b, 2, 1); rect(x, '#ffd23a', a, b, 1, 1); } }, glow: true },
    kelp: { name: 'Alga', all: (x, r) => { x.clearRect(0, 0, 16, 16); for (let j = 0; j < 16; j++) { const o = Math.round(Math.sin(j * 0.7) * 2); rect(x, '#3e7a2a', 6 + o, j, 3, 1); if (j % 4 === 1) rect(x, '#5aa03a', 9 + o, j, 3, 1); if (j % 4 === 3) rect(x, '#5aa03a', 3 + o, j, 3, 1); } }, shape: 'cross', alpha: true },
    sign: { name: 'Placa', all: F.planks('#b08a52'), shape: 'sign' },
    granite: { name: 'Granito', all: F.noise(['#9a6a5a', '#b07e6c', '#8a5a4a', '#c49484'], 0.1) },
    diorite: { name: 'Diorito', all: F.noise(['#cfcfcf', '#e8e8e8', '#a8a8a8', '#f2f2f2'], 0.08) },
    andesite: { name: 'Andesito', all: F.noise(['#8a8a8a', '#7a7a7a', '#9a9a9a', '#6e6e6e'], 0.08) },
    blackstone: { name: 'Pedra-negra', all: F.noise(['#2a2428', '#342c32', '#201c20', '#3e363c'], 0.1) },
    basalt: { name: 'Basalto', top: F.noise(['#4e4e52', '#5a5a5e'], 0.1), side: F.logSide('#55555a', '#3a3a3e') },
    sealantern: { name: 'Lanterna do mar', all: (x, r) => { fillNoise(x, r, ['#d8ece8', '#c0e0da', '#e8f6f2'], 0.05); border(x, '#90b8b0'); rect(x, '#ffffff', 5, 5, 6, 6); }, glow: true },
    prismarine: { name: 'Prismarinho', all: F.noise(['#5aa898', '#4a9888', '#6ab8a4', '#3e8878'], 0.12) },
    packedice: { name: 'Gelo compactado', all: F.noise(['#8eb4ee', '#9cc0f2', '#7ea6e6'], 0.04) },
    blueice: { name: 'Gelo azul', all: F.noise(['#74a8f6', '#82b4fa', '#6496ee'], 0.04) },
    moss: { name: 'Bloco de musgo', all: F.noise(['#5a7a2a', '#668a30', '#4e6e24'], 0.1) },
    mud: { name: 'Lama', all: F.noise(['#3e3638', '#4a4044', '#342e30'], 0.06) },
    netherbricks: { name: 'Tijolos do Nether', all: (x, r) => { fillNoise(x, r, ['#1e0e10'], 0.05); for (let row = 0; row < 4; row++) { const off = row % 2 ? 4 : 0; for (let k = -1; k < 3; k++) rect(x, vary('#44191c', r, 0.2), off + k * 8, row * 4, 7, 3); } } },
    purpur: { name: 'Bloco de púrpura', all: F.noise(['#a87aa8', '#b88ab8', '#9a6c9a'], 0.06) },
    cactus: { name: 'Cacto', top: F.noise(['#5a8a2a', '#6a9a34'], 0.08), side: (x, r) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) px(x, i, j, vary(i % 4 === 1 ? '#3e6e1e' : '#5a8e2a', r, 0.08)); for (let k = 0; k < 8; k++) rect(x, '#e8e0a0', Math.floor(r() * 16), Math.floor(r() * 16), 1, 1); } },
    bamboo: { name: 'Bambu', all: (x, r) => { x.clearRect(0, 0, 16, 16); rect(x, '#7aa83a', 6, 0, 4, 16); rect(x, '#5a8a2a', 6, 4, 4, 1); rect(x, '#5a8a2a', 6, 11, 4, 1); rect(x, '#8ac04a', 10, 2, 4, 2); } , shape: 'cross', alpha: true },
    redmushroom: { name: 'Cogumelo vermelho', all: (x, r) => { x.clearRect(0, 0, 16, 16); rect(x, '#e8dcc8', 7, 9, 2, 6); rect(x, '#d02a2a', 4, 5, 8, 4); rect(x, '#ffffff', 5, 6, 1, 1); rect(x, '#ffffff', 9, 5, 1, 1); } , shape: 'cross', alpha: true },
    brownmushroom: { name: 'Cogumelo marrom', all: (x, r) => { x.clearRect(0, 0, 16, 16); rect(x, '#e8dcc8', 7, 10, 2, 5); rect(x, '#9a6a4a', 4, 7, 8, 3); } , shape: 'cross', alpha: true },
    dandelion: { name: 'Dente-de-leão', all: (x, r) => { x.clearRect(0, 0, 16, 16); rect(x, '#4f8c31', 7, 7, 2, 9); rect(x, '#ffd23a', 6, 3, 4, 4); } , shape: 'cross', alpha: true },
    cobweb: { name: 'Teia', all: (x, r) => { x.clearRect(0, 0, 16, 16); x.fillStyle = 'rgba(240,240,240,.85)'; for (let i = 0; i < 16; i++) { x.fillRect(i, i, 1, 1); x.fillRect(15 - i, i, 1, 1); x.fillRect(7, i, 1, 1); x.fillRect(i, 7, 1, 1); } x.fillRect(3, 3, 10, 1); x.fillRect(3, 12, 10, 1); x.fillRect(3, 3, 1, 10); x.fillRect(12, 3, 1, 10); }, shape: 'cross', alpha: true },
    lilypad: { name: 'Vitória-régia', all: (x, r) => { x.clearRect(0, 0, 16, 16); x.fillStyle = '#2e7a1e'; for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) if (Math.hypot(i - 7.5, j - 7.5) < 7 && !(i > 7 && Math.abs(j - 7.5) < 1.5)) x.fillRect(i, j, 1, 1); }, shape: 'flat', alpha: true },
    sponge: { name: 'Esponja', all: (x, r) => { fillNoise(x, r, ['#c8c040', '#d8d050'], 0.06); for (let k = 0; k < 12; k++) rect(x, '#9a9020', Math.floor(r() * 15), Math.floor(r() * 15), 2, 1); } },
    bedrock: { name: 'Rocha-matriz', all: F.noise(['#3a3a3a', '#5a5a5a', '#222222', '#6e6e6e'], 0.2) },
    jackolantern: { name: 'Lanterna de abóbora', top: F.pumpkinTop(), side: F.pumpkinSide(), front: (x, r) => { F.pumpkinSide()(x, r); rect(x, '#ffd23a', 3, 4, 3, 2); rect(x, '#ffd23a', 10, 4, 3, 2); rect(x, '#ffd23a', 4, 9, 8, 2); rect(x, '#ffd23a', 6, 11, 4, 1); }, glow: true },
    barrel: { name: 'Barril', top: (x, r) => { F.planks('#8a6236')(x, r); rect(x, '#3a2a1a', 5, 5, 6, 6); }, side: F.logSide('#8a6236', '#5e4022') },
    smoker: { name: 'Defumador', top: F.logTop('#5e4022', '#7a5530', '#6b4a2a'), side: F.logSide('#6b4a2a', '#4e341c'), front: F.furnaceFront(false) },
    blastfurnace: { name: 'Alto-forno', top: F.noise(['#6e6e6e', '#7a7a7a'], 0.05), side: F.noise(['#5a5a5a', '#686868'], 0.06), front: F.furnaceFront(false) },
    composter: { name: 'Composteira', top: (x, r) => { F.planks('#8a6236')(x, r); rect(x, '#5a3a1a', 2, 2, 12, 12); }, side: F.planks('#8a6236') },
    cauldron: { name: 'Caldeirão', top: (x, r) => { fillNoise(x, r, ['#3a3a3a'], 0.05); rect(x, '#1a1a1a', 2, 2, 12, 12); }, side: F.noise(['#4a4a4a', '#3e3e3e'], 0.06) },
    noteblock: { name: 'Bloco musical', all: (x, r) => { F.planks('#7a4a2a')(x, r); rect(x, '#2a1a10', 5, 4, 2, 7); rect(x, '#2a1a10', 7, 4, 4, 2); rect(x, '#2a1a10', 3, 9, 4, 3); } },
    jukebox: { name: 'Toca-discos', top: (x, r) => { F.planks('#7a4a2a')(x, r); rect(x, '#2a1a10', 3, 6, 10, 4); }, side: F.planks('#6a3e22') },
    target: { name: 'Alvo', top: F.hay(), side: (x, r) => { fillNoise(x, r, ['#e8e0d0'], 0.05); x.fillStyle = '#d02a2a'; for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { const d = Math.hypot(i - 7.5, j - 7.5); if ((d > 5.5 && d < 7.5) || d < 2.5) x.fillRect(i, j, 1, 1); } } },
    dropper: { name: 'Liberador', top: F.cobble('#8a8a8a'), side: F.cobble('#8a8a8a'), front: (x, r) => { F.cobble('#8a8a8a')(x, r); rect(x, '#2a2a2a', 5, 6, 6, 4); } },
    daylight: { name: 'Sensor de luz solar', top: (x, r) => { fillNoise(x, r, ['#d8d0b8'], 0.05); for (let i = 1; i < 16; i += 5) rect(x, '#3a6ab0', i, 1, 4, 14); }, side: F.planks('#8a6236') },
    enderchest: { name: 'Baú do Ender', top: F.obsidian(), side: (x, r) => { F.obsidian()(x, r); rect(x, '#1a1a1a', 0, 5, 16, 1); rect(x, '#2ad8a0', 7, 4, 2, 4); } },
    beehive: { name: 'Colmeia', top: F.planks('#c09050'), side: F.planks('#b8864a'), front: (x, r) => { F.planks('#b8864a')(x, r); rect(x, '#3a2a10', 6, 8, 4, 3); } },
    lodestone: { name: 'Magnetita', all: (x, r) => { F.stonebricksFn(x, r); rect(x, '#4a4a4a', 4, 4, 8, 8); rect(x, '#9a9a9a', 6, 6, 4, 4); } },
    anchor: { name: 'Âncora de renascimento', top: (x, r) => { F.obsidian()(x, r); rect(x, '#b040ff', 5, 5, 6, 6); }, side: F.obsidian(), glow: true },
    smithing: { name: 'Mesa de ferraria', top: F.noise(['#2a2a32', '#3a3a42'], 0.06), side: (x, r) => { F.planks('#5e3a22')(x, r); rect(x, '#2a2a32', 0, 0, 16, 4); } },
    cartography: { name: 'Mesa de cartografia', top: (x, r) => { F.planks('#c0a070')(x, r); rect(x, '#f2ead6', 3, 3, 10, 10); rect(x, '#6b7d5a', 5, 5, 4, 3); } , side: F.planks('#6b4a2a') },
    loom: { name: 'Tear', top: F.planks('#c0a070'), side: (x, r) => { F.planks('#a8864e')(x, r); for (let i = 2; i < 14; i += 2) rect(x, '#e8e8e8', i, 3, 1, 10); } },
    stonecutter: { name: 'Cortador de pedras', top: (x, r) => { F.stone()(x, r); rect(x, '#c8c8c8', 1, 7, 14, 2); }, side: F.stone() },
    hayblock: { name: 'Fardo de feno', top: F.noise(['#c9a92a', '#b8981a'], 0.1), side: F.hay() },
    snowlayer: { name: 'Camada de neve', all: F.snow() },
    concretepowder: { name: 'Pó de concreto', all: F.noise(['#d8d8d8', '#c8c8c8', '#e4e4e4'], 0.1) },
    lantern: { name: 'Lanterna', all: (x, r) => { x.clearRect(0, 0, 16, 16); rect(x, '#3a3a3a', 4, 3, 8, 12); rect(x, '#ffcf5a', 5, 5, 6, 8); rect(x, '#fff0b0', 6, 7, 4, 4); }, shape: 'torch', alpha: true, glow: true, flame: 0xffcf5a },
    campfire: { name: 'Fogueira', all: (x, r) => { x.clearRect(0, 0, 16, 16); rect(x, '#5e4022', 1, 13, 14, 3); rect(x, '#ff8a1a', 4, 6, 8, 7); rect(x, '#ffd23a', 6, 3, 4, 8); }, shape: 'cross', alpha: true, glow: true },
    endframe: { name: 'Moldura do portal do End', top: (x, r) => { fillNoise(x, r, ['#2e5a4e', '#3a6a5c'], 0.08); border(x, '#1e3a32'); rect(x, '#1a4a2a', 4, 4, 8, 8); rect(x, '#2ad860', 5, 5, 6, 6); rect(x, '#0a2a10', 7, 6, 2, 4); }, side: (x, r) => { F.endstone()(x, r); rect(x, '#2e5a4e', 0, 0, 16, 4); rect(x, '#3a6a5c', 2, 6, 3, 3); rect(x, '#3a6a5c', 11, 6, 3, 3); }, bottom: F.endstone() },
    endportal: { name: 'Portal do End', all: (x, r) => { fillNoise(x, r, ['#06040c', '#0c0818', '#100c22'], 0.2); for (let k = 0; k < 14; k++) { const c = ['#4af0c8', '#c8f0ff', '#a070ff', '#ffffff'][k % 4]; rect(x, c, Math.floor(r() * 16), Math.floor(r() * 16), 1, 1); } }, shape: 'portalfloor', alpha: false, glow: true },
    rail: { name: 'Trilho', all: (x, r) => railTex(x, '#9a9a9a', '#6b4a2a', null), shape: 'rail', alpha: true },
    rail_c: { name: 'Trilho (curva)', all: (x, r) => railCorner(x, '#9a9a9a', '#6b4a2a'), shape: 'rail', alpha: true },
    poweredrail: { name: 'Trilho energizado', all: (x, r) => railTex(x, '#f5c83a', '#6b4a2a', '#ff2a1a'), shape: 'rail', alpha: true, glow: true },
    brakerail: { name: 'Trilho de parada', all: (x, r) => railTex(x, '#5a5a5a', null, null, true), shape: 'rail', alpha: true },
    ladder: { name: 'Escada de mão', all: (x, r) => { x.clearRect(0, 0, 16, 16); rect(x, '#8a6236', 2, 0, 2, 16); rect(x, '#8a6236', 12, 0, 2, 16); for (let j = 1; j < 16; j += 4) rect(x, '#a07848', 2, j, 12, 2); }, shape: 'pane', alpha: true },
  };
  B.pressplate = { name: 'Placa de pressão de pedra', all: (x, r) => { F.noise(['#9a9a9a', '#8a8a8a', '#a6a6a6'], 0.05)(x, r); rect(x, '#6a6a6a', 0, 0, 16, 1); rect(x, '#6a6a6a', 0, 15, 16, 1); rect(x, '#6a6a6a', 0, 0, 1, 16); rect(x, '#6a6a6a', 15, 0, 1, 16); rect(x, '#b8b8b8', 1, 1, 14, 1); }, shape: 'plate' };
  B.pressplate_wood = { name: 'Placa de pressão de madeira', all: (x, r) => { F.planks('#b08850')(x, r); rect(x, '#6a4a22', 0, 0, 16, 1); rect(x, '#6a4a22', 0, 15, 16, 1); rect(x, '#6a4a22', 0, 0, 1, 16); rect(x, '#6a4a22', 15, 0, 1, 16); }, shape: 'plate' };
  const trapPaint = (x, r) => { F.planks('#9a6a32')(x, r); rect(x, '#5a3a18', 0, 0, 16, 2); rect(x, '#5a3a18', 0, 14, 16, 2); rect(x, '#5a3a18', 0, 0, 2, 16); rect(x, '#5a3a18', 14, 0, 2, 16); rect(x, '#5a3a18', 7, 0, 2, 16); [[3, 4], [10, 4], [3, 10], [10, 10]].forEach(([a, b]) => rect(x, '#3a2410', a, b, 3, 2)); };
  B.trapdoor = { name: 'Alçapão', all: trapPaint, shape: 'trapdoor', alpha: true };
  B.trapdoor_open = { name: 'Alçapão (aberto)', all: trapPaint, shape: 'trapdoor_open', alpha: true };
  B.stairs_wood = { name: 'Escada de madeira', all: B.planks.all, shape: 'stairs' };
  B.stairs_stone = { name: 'Escada de pedra', all: B.cobblestone.all, shape: 'stairs' };

  const faceCache = {};
  function face(key, which) {
    const b = B[key]; if (!b) return null;
    let fn = b[which] || (which === 'front' ? (b.side || b.all) : null) || (which === 'bottom' ? (b.top || b.all) : null) || b.all || b.side;
    if (!fn) fn = b.top;
    const ck = key + ':' + which;
    if (faceCache[ck]) return faceCache[ck];
    const [c, x] = mk(16);
    fn(x, rng(hashStr(ck.replace(/:(front|bottom)$/, ':' + which))));
    faceCache[ck] = c;
    return c;
  }

  function isoBlock(key, W) {
    const [c, x] = mk(W);
    const b = B[key];
    if (b && (b.shape === 'cross' || b.shape === 'torch')) {
      x.drawImage(face(key, 'side'), W * 0.1, W * 0.1, W * 0.8, W * 0.8);
      return c;
    }
    if (b && b.shape === 'stairs') {
      const sd = face(key, 'side'), u = W / 16; x.imageSmoothingEnabled = false;
      x.drawImage(sd, 0, 8, 16, 8, u * 1, u * 8, u * 14, u * 7); x.drawImage(sd, 8, 0, 8, 8, u * 8, u * 1, u * 7, u * 7);
      x.fillStyle = 'rgba(255,255,255,.28)'; x.fillRect(u * 1, u * 8, u * 7, u * 1); x.fillRect(u * 8, u * 1, u * 7, u * 1);
      x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(u * 1, u * 14, u * 14, u * 1); x.fillRect(u * 14, u * 1, u * 1, u * 14);
      x.strokeStyle = 'rgba(0,0,0,.6)'; x.lineWidth = Math.max(1, u * 0.6); x.beginPath(); x.moveTo(u * 1, u * 8); x.lineTo(u * 8, u * 8); x.lineTo(u * 8, u * 1); x.lineTo(u * 15, u * 1); x.lineTo(u * 15, u * 15); x.lineTo(u * 1, u * 15); x.closePath(); x.stroke();
      return c;
    }
    if (b && (b.shape === 'rail' || b.shape === 'flat' || b.shape === 'plate' || b.shape === 'trapdoor' || b.shape === 'trapdoor_open')) {
      const k0 = W / 32; x.save(); x.setTransform(k0, -k0 / 2, k0, k0 / 2, 0, W / 2 + W / 8); x.drawImage(face(key, 'top'), 0, 0); x.restore(); return c;
    }
    const top = face(key, 'top'), side = face(key, 'side'), front = face(key, 'front');
    const k = W / 32;
    x.save(); x.setTransform(k, -k / 2, k, k / 2, 0, W / 4 + 0.5); x.drawImage(top, 0, 0); x.restore();
    x.save(); x.setTransform(k, k / 2, 0, k, 0, W / 4); x.drawImage(front, 0, 0); x.fillStyle = 'rgba(0,0,0,0.18)'; x.fillRect(0, 0, 16, 16); x.restore();
    x.save(); x.setTransform(k, -k / 2, 0, k, W / 2, W / 2); x.drawImage(side, 0, 0); x.fillStyle = 'rgba(0,0,0,0.38)'; x.fillRect(0, 0, 16, 16); x.restore();
    return c;
  }

  // ---------- item templates (16x16) ----------
  // palette chars: o=outline, h=handle, H=handle dark, m=material, M=material dark, L=light, others defined per template
  const T = {
    pickaxe: [
      '................', '.....oooooo.....', '...oommmmmmoo...', '..omLLmmmmMMmo..', '.omMoooooooooMmo', '.omo....oho..omo', '.oo.....oho...oo', '........oho.....',
      '........oho.....', '........oHo.....', '........oho.....', '........oho.....', '........oHo.....', '........oho.....', '........ooo.....', '................'],
    axe: [
      '................', '.......ooo......', '......oLmmoo....', '.....oLmmmMMo...', '.....ommmmMMo...', '.....ommmoho....', '......oooohoo...', '.........oho....',
      '.........oHo....', '.........oho....', '.........oho....', '.........oHo....', '.........oho....', '.........oho....', '.........ooo....', '................'],
    shovel: [
      '................', '.......oooo.....', '......oLmmmo....', '......oLmmMo....', '......ommmMo....', '......ommMMo....', '.......oMMo.....', '........oho.....',
      '........oho.....', '........oHo.....', '........oho.....', '........oho.....', '........oHo.....', '........oho.....', '........ooo.....', '................'],
    hoe: [
      '................', '.....oooooo.....', '....oLmmmmMo....', '....ommMoooo....', '....oMMoho......', '.....ooohoo.....', '.......oho......', '.......oHo......',
      '.......oho......', '.......oho......', '.......oHo......', '.......oho......', '.......oho......', '.......oHo......', '.......ooo......', '................'],
    sword: [
      '.............ooo', '............oLmo', '...........oLmMo', '..........oLmMo.', '.........oLmMo..', '........oLmMo...', '.......oLmMo....', '..oo..oLmMo.....',
      '..oMooLmMo......', '...oMmmMo.......', '....oMMo........', '...ohooMo.......', '..ohHo.oMo......', '.ohHo...oo......', '.ooo............', '................'],
    bow: [
      '................', '.......ooo....s.', '......ohhHo..s..', '.....ohHoo..s...', '....ohHo...s....', '...ohHo...s.....', '...ohHo..s......', '..ohHo..s.......',
      '..ohHo.s........', '..ohHos.........', '..ohHs..........', '..ohso..........', '..sHo...........', '.s.oo...........', 's...............', '................'],
    arrow: [
      '................', '............ooo.', '...........oLmo.', '............oMo.', '...........oho..', '..........oho...', '.........oho....', '........oho.....',
      '.......oho......', '......oho.......', '..o..oho........', '..ofooho........', '...offo.........', '..offfo.........', '..oooo..........', '................'],
    crossbow: [
      '................', '..oooo....oooo..', '.ohhHHo..oHHhho.', '..ooohHooHhooo..', '.....ohHHho.....', '.....sohhos.....', '....s.ommmo.s...', '...s..oohoo..s..',
      '..s....oho...s..', '.s.....oho....s.', '.......oHo......', '.......oho......', '.......oho......', '.......oHo......', '.......ooo......', '................'],
    trident: [
      '.o....o....o....', 'oLo..oLo..oLo...', 'oLo..oLo..oLo...', 'oMo..oMo..oMo...', 'oMooooMooooMo...', '.oMmmmmmmmMo....', '..ooooMoooo.....', '......oMo.......',
      '......oMo.......', '......omo.......', '......oMo.......', '......omo.......', '......oMo.......', '......omo.......', '......ooo.......', '................'],
    shield: [
      '................', '...oooooooooo...', '..ohhhhhhhhhho..', '..ohmmmmmmmmho..', '..ohmmmLLmmmho..', '..ohmmmLLmmmho..', '..ohmLLLLLLmho..', '..ohmLLLLLLmho..',
      '..ohmmmLLmmmho..', '..ohmmmLLmmmho..', '..ohmmmLLmmmho..', '...ohmmmmmmho...', '....ohmmmmho....', '.....ohhhho.....', '......oooo......', '................'],
    rod: [
      '.........oo.....', '........ohHo....', '.......ohHo.s...', '......ohHo..s...', '.....ohHo...s...', '....ohHo....s...', '...ohHo.....s...', '..ohHo......s...',
      '.ohHo.......s...', 'ohHo........s...', 'oHo.........s...', 'oo..........s...', '...........oMo..', '...........oMo..', '............o...', '................'],
    flintsteel: [
      '................', '..oooooo........', '.oLmmmmMo.......', '.oMoooooMo......', '.oMo....oMo.....', '..o......oo.....', '................', '..........ooo...',
      '.........offfo..', '........offFFo..', '........ofFFFo..', '........oFFFo...', '.........ooo....', '................', '................', '................'],
    shears: [
      '................', '...........oo...', '..........oLMo..', '.........oLMo...', '........oLMo....', '..oo...oLMo.....', '.oLMooomMo......', '..oMmmmMo.......',
      '...oommo........', '...ohhoo........', '..ohHo.ohho.....', '.ohHo..ohHHo....', '.oHo...oHHo.....', '..o.....oo......', '................', '................'],
    bucket: [
      '................', '................', '....oooooooo....', '...oLLLLLLLLo...', '..oLffffffffMo..', '..oLmmmmmmmmMo..', '..oLmmmmmmmmMo..', '...oLmmmmmmMo...',
      '...oLmmmmmmMo...', '...oLmmmmmmMo...', '....oLmmmmMo....', '....oLmmmmMo....', '.....oooooo.....', '................', '................', '................'],
    compass: [
      '................', '.....oooooo.....', '....oLLLLLLo....', '...oLggggggMo...', '..oLggggrgggMo..', '..oLgggrrgggMo..', '..oLggggrgggMo..', '..oLgggg#gggMo..',
      '..oLgggg#gggMo..', '..oLggggg#ggMo..', '..oLgggggggMMo..', '...oMgggggMMo...', '....oMMMMMMo....', '.....oooooo.....', '................', '................'],
    clock: [
      '................', '.....oooooo.....', '....oLLLLLLo....', '...oLyyyyyyMo...', '..oLyyyy#yyyMo..', '..oLyyyy#yyyMo..', '..oLyyyy#yyyMo..', '..oLbbbb#yyyMo..',
      '..oLbbbbb###Mo..', '..oLbbbbbbbbMo..', '..oLbbbbbbbMMo..', '...oMbbbbbMMo...', '....oMMMMMMo....', '.....oooooo.....', '................', '................'],
    map: [
      '................', '.oooooooooooooo.', '.oppppppppppppo.', '.opggggppbbbbpo.', '.opgggppbbbbbpo.', '.opgggggpbbbbpo.', '.opggggggpbbbpo.', '.opgggrggpbbbpo.',
      '.opggggggggbbpo.', '.oppgggggggggpo.', '.opbbbggggggypo.', '.opbbbbggggyypo.', '.oppppppppppppo.', '.oooooooooooooo.', '................', '................'],
    lead: [
      '................', '.........oooo...', '........ohhhho..', '.......ohooooho.', '.......oho..oho.', '.......ohoooho..', '.......ohhhho...', '.......oho......',
      '......oho.......', '.....oho........', '....oho.........', '...oho..........', '..oho...........', '.oho............', '.oo.............', '................'],
    saddle: [
      '................', '................', '..oooo....oooo..', '.ommmmoooommmmo.', '.ommmmmmmmmmmmo.', '..oMmmmmmmmmMo..', '...oMMmmmmMMo...', '....oooMMooo....',
      '.......oo.......', '......oLLo......', '......oLLo......', '......oLLo......', '.......oo.......', '................', '................', '................'],
    elytra: [
      '................', '..ooooo..ooooo..', '.oLLmmmooommmLLo', '.oLmmmmooommmmLo', '.oLmmmMo.oMmmmLo', '.oLmmmMo.oMmmmLo', '.oLmmMo...oMmmLo', '.oLmmMo...oMmmLo',
      '.oLmmMo...oMmmLo', '.oLmMo.....oMmLo', '.oLmMo.....oMmLo', '.oLMo.......oMLo', '.oMo.........oMo', '.oo...........oo', '................', '................'],
    rocket: [
      '................', '.......oo.......', '......orro......', '......orro......', '.....oppppo.....', '.....omLmmo.....', '.....omLmmo.....', '.....omLmmo.....',
      '.....omLmmo.....', '.....omLmmo.....', '.....oppppo.....', '......oho.......', '......oHo.......', '......oho.......', '......ooo.......', '................'],
    orb: [
      '................', '................', '.....oooooo.....', '....oLLmmmmo....', '...oLLmmmmmMo...', '...oLmmmmmmMo...', '...ommmmmmmMo...', '...ommmmmmMMo...',
      '...ommmmmmMMo...', '....oMmmmMMo....', '.....oooooo.....', '................', '................', '................', '................', '................'],
    eye: [
      '................', '................', '.....oooooo.....', '....oLLmmmmo....', '...oLmmyyymMo...', '...oLmy##ymMo...', '...ommy##ymMo...', '...ommmyyymMo...',
      '...ommmmmmMMo...', '....oMmmmMMo....', '.....oooooo.....', '................', '................', '................', '................', '................'],
    totem: [
      '................', '.....oooooo.....', '....oLmmmmMo....', '....om#mm#Mo....', '....ommmmmMo....', '....omg##gMo....', '.oo..oMMMMo..oo.', 'oLmooommmmooomMo',
      '.oMmmmmmmmmmmMo.', '..oooommmmoooo..', '.....omggmo.....', '.....ommmmo.....', '.....omMMmo.....', '......oooo......', '................', '................'],
    chestplate: [
      '................', '..oooo....oooo..', '.oLmmmooooommmMo', '.oLmmmmmmmmmmmMo', '.oLmmmmmmmmmmmMo', '..ooLmmmmmmmMoo.', '...oLmmmmmmmMo..', '...oLmmmmmmmMo..',
      '...oLmmmmmmmMo..', '...oLmmmmmmmMo..', '...oLmmmmmmmMo..', '...oLmmmmmmMMo..', '...ooooooooooo..', '................', '................', '................'],
    ingot: [
      '................', '................', '................', '................', '.......ooooooo..', '......oLLLLLLMo.', '.....oLmmmmmMo..', '....oLmmmmmMo...',
      '...oLmmmmmMo....', '..oLmmmmmMo.....', '.oMMMMMMMo......', '.ooooooooo......', '................', '................', '................', '................'],
    gem: [
      '................', '................', '......oooo......', '.....oLLmmo.....', '....oLLmmmMo....', '...oLmmmmmmMo...', '..oLmmmmmmmMMo..', '..ommmmmmmmMMo..',
      '...oMmmmmmMMo...', '....oMmmmMMo....', '.....oMmMMo.....', '......oMMo......', '.......oo.......', '................', '................', '................'],
    dust: [
      '................', '................', '................', '.......m........', '.....mmLm.......', '....mmmmmM..m...', '...mLmmmmmM.....', '..mmmmLmmmmM....',
      '..mmmmmmmmmmM...', '.mmmLmmmmmmmmM..', '.MmmmmmmmLmmmM..', '..MMMMMMMMMMM...', '................', '................', '................', '................'],
    stick: [
      '................', '...........oo...', '..........ohHo..', '.........ohHo...', '........ohHo....', '.......ohHo.....', '......ohHo......', '.....ohHo.......',
      '....ohHo........', '...ohHo.........', '..ohHo..........', '..oHo...........', '...o............', '................', '................', '................'],
    string: [
      '................', '...........mm...', '..........m..m..', '..........m..m..', '...........mm...', '..........m.....', '.........m......', '........m.......',
      '.......m........', '......m.........', '....mm..........', '...m..m.........', '...m..m.........', '....mm..........', '................', '................'],
    bone: [
      '................', '...........oo...', '..........oLLo..', '.........oLmLo..', '........oLmMo...', '.......oLmMo....', '......oLmMo.....', '.....oLmMo......',
      '....oLmMo.......', '..oLmmMo........', '.oLmMo..........', '.oLMo...........', '..oo............', '................', '................', '................'],
    leather: [
      '................', '...oo......oo...', '..ommoooooommo..', '..ommmmmmmmmmo..', '...ommLmmmmmo...', '...ommmmmmmMo...', '..ommmmmmmmmMo..', '..ommmmmmmmmMo..',
      '..ommmmmmmmMMo..', '...ommmmmmMMo...', '..ommMoooomMMo..', '..ooo......ooo..', '................', '................', '................', '................'],
    book: [
      '................', '..ooooooooooo...', '..ommmmmmmmmMo..', '..omLLmmmmmmMo..', '..ommmmmmmmmMo..', '..ommmyyymmmMo..', '..ommmmmmmmmMo..', '..ommmmmmmmmMo..',
      '..ommmmmmmmmMo..', '..ommmmmmmmmMo..', '..oMMMMMMMMMMo..', '..opppppppppppo.', '..ooooooooooooo.', '................', '................', '................'],
    paper: [
      '................', '...oooooooooo...', '...oLLLLLLLLmo..', '...oLmmmmmmmmo..', '...oLm#####mmo..', '...oLmmmmmmmmo..', '...oLm######mo..', '...oLmmmmmmmmo..',
      '...oLm####mmmo..', '...oLmmmmmmmmo..', '...oLmmmmmmmMo..', '...ooooooooooo..', '................', '................', '................', '................'],
    blazerod: [
      '................', '...........oo...', '..........oLMo..', '.........oLmMo..', '........oLmMo...', '.......oLmMo....', '......oLmMo.....', '.....oLmMo......',
      '....oLmMo.......', '...oLmMo........', '..oLmMo.........', '..oMMo..........', '...oo...........', '................', '................', '................'],
    ball: [
      '................', '................', '................', '.....oooooo.....', '....oLLmmmmo....', '...oLmmmmmmMo...', '...ommmLLmmMo...', '...ommmLLmmMo...',
      '...ommmmmmmMo...', '....oMmmmmMo....', '.....oooooo.....', '................', '................', '................', '................', '................'],
    bread: [
      '................', '................', '................', '.....oooooooo...', '...ooLmmLmmmmo..', '..oLmmmLmmLmmMo.', '.oLmmLmmmLmmmMo.', '.ommmmmmmmmmMMo.',
      '.oMmmmmmmmmMMo..', '..oMMMMMMMMMo...', '...oooooooo.....', '................', '................', '................', '................', '................'],
    apple: [
      '................', '........o.......', '.......oho.gg...', '........ogg.....', '....oooo.oooo...', '...oLLmmommmmo..', '..oLLmmmmmmmMo..', '..oLmmmmmmmmMo..',
      '..ommmmmmmmmMo..', '..ommmmmmmmMMo..', '..ommmmmmmmMMo..', '...oMmmmmmMMo...', '....oMMooMMo....', '.....oo..oo.....', '................', '................'],
    meat: [
      '................', '................', '.....ooooooo....', '....oLmmmmmmo...', '...oLmmmLmmmMo..', '...ommmmmmmmMo..', '..oLmmmmmmmmMo..', '..ommmLmmmmMMo..',
      '..ommmmmmmmMMo..', '..oMmmmmmmMMoo..', '...oMMMMMMooLo..', '....ooooo.oLLo..', '..........oLo...', '...........o....', '................', '................'],
    minecart: [
      '................', '................', '................', '................', '.oooooooooooooo.', '.oLLLLLLLLLLLLo.', '.oLmmmmmmmmmmMo.', '.oLmmmmmmmmmmMo.',
      '.oLmmmmmmmmmmMo.', '..oLmmmmmmmmMo..', '..oMMMMMMMMMMo..', '..oooooooooooo..', '...o##o..o##o...', '...o##o..o##o...', '....oo....oo....', '................'],
    boat: [
      '................', '................', '................', '................', '................', '..o..........o..', '.oLo........oMo.', '.oLmoooooooomMo.',
      '.oLmmmmmmmmmmMo.', '.oLmmmmmmmmmmMo.', '..oLmmmmmmmmMo..', '...oMMMMMMMMo...', '....oooooooo....', '................', '................', '................'],
    shard: [
      '................', '................', '..........oo....', '.........oLo....', '....oo..oLmo....', '...oLo.oLmMo....', '...oLmooLmMo....', '...oLmmLmMo.....',
      '....oLmLmMo.....', '....oLmmMo......', '.....oLmMo......', '.....oMMo.......', '......oo........', '................', '................', '................'],
    scrap: [
      '................', '................', '................', '....oooooo......', '...oLmmmmmoo....', '..oLmmMmmmmmo...', '..ommmmmmMmmo...', '..ommMmmmmmmMo..',
      '...ommmmmMmMo...', '...oMmmmmmMo....', '....oooooo......', '................', '................', '................', '................', '................'],
    cane: [
      '................', '..o....o.....o..', '.oLo..oLo...oLo.', '.oLo..oLo...oLo.', '.oMo..oMo...oMo.', '.oLo..oLo...oLo.', '.oLo..oMo...oLo.', '.oMo..oLo...oMo.',
      '.oLo..oLo...oLo.', '.oLo..oMo...oLo.', '.oMo..oLo...oMo.', '.oLo..oLo...oLo.', '.oLo..oMo...oLo.', '.ooo..ooo...ooo.', '................', '................'],
    torch: [
      '................', '................', '.......oo.......', '......oyyo......', '......oyLo......', '......oyyo......', '.......oho......', '.......oho......',
      '.......oHo......', '.......oho......', '.......oho......', '.......oHo......', '.......oho......', '.......ooo......', '................', '................'],
    lantern: [
      '................', '.......oo.......', '......o..o......', '.....oooooo.....', '....oMMMMMMo....', '....oMyyyyMo....', '....oMyLLyMo....', '....oMyLLyMo....',
      '....oMyyyyMo....', '....oMMMMMMo....', '.....oooooo.....', '................', '................', '................', '................', '................'],
    bed: [
      '................', '................', '................', '................', '..ooooooooooooo.', '.oLLLommmmmmmmo.', '.oLLLommmmmmmmo.', '.ooooooooooooooo',
      '.ohhhhhhhhhhhhho', '.oHHHHHHHHHHHHHo', '.oho.........oho', '.ooo.........ooo', '................', '................', '................', '................'],
    rail: [
      '................', '..oo........oo..', '..oMhhhhhhhhMo..', '..oMoooooooomo..', '..oM........Mo..', '..oMhhhhhhhhMo..', '..oMoooooooomo..', '..oM........Mo..',
      '..oMhhhhhhhhMo..', '..oMoooooooomo..', '..oM........Mo..', '..oMhhhhhhhhMo..', '..oMoooooooomo..', '..oo........oo..', '................', '................'],
    poweredrail: [
      '................', '..oo........oo..', '..oMhhhhhhhhMo..', '..oMoooooooomo..', '..oM...rr...Mo..', '..oMhhhrrhhhMo..', '..oMooorroooMo..', '..oM...rr...Mo..',
      '..oMhhhrrhhhMo..', '..oMooorroooMo..', '..oM...rr...Mo..', '..oMhhhhhhhhMo..', '..oMoooooooomo..', '..oo........oo..', '................', '................'],
    lever: [
      '................', '................', '..........oo....', '.........ohHo...', '........ohHo....', '.......ohHo.....', '......ohHo......', '.....ohHo.......',
      '...oooooooooo...', '..oLmmmmmmmmMo..', '..ommmmmmmmmMo..', '..oMMMMMMMMMMo..', '...oooooooooo...', '................', '................', '................'],
    repeater: [
      '................', '................', '................', '.....oo....oo...', '....orro..orro..', '....orro..orro..', '.....oho...oho..', '.oooooooooooooo.',
      '.oLLLLLLLLLLLLo.', '.oLmmmrrrrrmmMo.', '.oLmmmmmmmmmmMo.', '.oMMMMMMMMMMMMo.', '.oooooooooooooo.', '................', '................', '................'],
    comparator: [
      '................', '................', '................', '...oo..oo..oo...', '..orro.oo.orro..', '..orro.oo.orro..', '...oho.oo..oho..', '.oooooooooooooo.',
      '.oLLLLLLLLLLLLo.', '.oLmmmmrrmmmmMo.', '.oLmmmmmmmmmmMo.', '.oMMMMMMMMMMMMo.', '.oooooooooooooo.', '................', '................', '................'],
    redtorch: [
      '................', '................', '.......oo.......', '......orro......', '......orLo......', '......orro......', '.......oho......', '.......oho......',
      '.......oHo......', '.......oho......', '.......oho......', '.......oHo......', '.......oho......', '.......ooo......', '................', '................'],
    anvil: [
      '................', '................', '.oooooooooooooo.', '.oLLLLLLLLLLLMo.', '.ommmmmmmmmmmMo.', '..oooommmmoooo..', '.....ommmMo.....', '.....ommmMo.....',
      '....ommmmmMo....', '..oommmmmmmMoo..', '.oLmmmmmmmmmmMo.', '.oMMMMMMMMMMMMo.', '.oooooooooooooo.', '................', '................', '................'],
    enchtable: [
      '................', '.....oooooo.....', '....orrppprro...', '....orrppprro...', '.....oooooo.....', '................', '.oooooooooooooo.', '.orLLLLLLLLLLro.',
      '.oMmmmmmmmmmmMo.', '.oMmmmmmmmmmmMo.', '.oMmmmmmmmmmmMo.', '.oMgmmmmmmmmgMo.', '.oMMMMMMMMMMMMo.', '.oooooooooooooo.', '................', '................'],
    brewing: [
      '................', '.......oo.......', '......oyyo......', '.......oo.......', '.......oo.......', '..oo...oo...oo..', '.ocoo..oo..ooco.', '.occooooooooocco',
      '.ocro...oo..orco', '.orro..occo.orro', '..oo..orrro..oo.', '......orrro.....', '.......ooo......', '..oooooooooooo..', '..oMMMMMMMMMMo..', '..oooooooooooo..'],
    hopper: [
      '................', '.oooooooooooooo.', '.oLLLLLLLLLLLMo.', '.oLooooooooooMo.', '.oLo........oMo.', '.oLmmmmmmmmmmMo.', '..oLmmmmmmmmMo..', '...oLmmmmmmMo...',
      '....oLmmmmMo....', '.....oLmmMo.....', '......omMo......', '......omMo......', '......oooo......', '................', '................', '................'],
    door: [
      '....oooooooo....', '....ommmmmmo....', '....omoomoomo...', '....omoomoomo...', '....ommmmmmo....', '....omoomoomo...', '....ommmmmmo....', '....ommmmmmo....',
      '....ommmmmyo....', '....ommmmmmo....', '....ommmmmmo....', '....ommmmmmo....', '....ommmmmmo....', '....ommmmmmo....', '....oooooooo....', '................'],
    firecharge: [
      '................', '................', '.....oooooo.....', '....oyrrrrro....', '...oyrr##rrro...', '...orr####rro...', '...or#####r#o...', '...orr###rrro...',
      '...oyrrrrrrro...', '....oyrrrrro....', '.....oooooo.....', '................', '................', '................', '................', '................'],
    feather: [
      '................', '...........oo...', '..........oLLo..', '.........oLmLo..', '........oLmmLo..', '.......oLmmLo...', '......oLmmLo....', '.....oLmmLo.....',
      '....oLmmLo......', '....oLmLo.......', '...ohooo........', '..oho...........', '.oho............', '.oo.............', '................', '................'],
    egg: [
      '................', '................', '......oooo......', '.....oLLmmo.....', '....oLLmmmMo....', '....oLmmmmMo....', '...oLmmmmmmMo...', '...ommmmmmmMo...',
      '...ommmmmmMMo...', '...oMmmmmmMMo...', '....oMmmmMMo....', '.....oooooo.....', '................', '................', '................', '................'],
    seeds: [
      '................', '................', '................', '.....oo....oo...', '....oLmo..oLmo..', '....ommo..ommo..', '.....oo....oo...', '................',
      '.......oo.......', '......oLmo......', '......ommo..oo..', '.......oo..oLmo.', '...oo.......oo..', '..oLmo..........', '...oo...........', '................'],
    bottle: [
      '................', '.......oo.......', '......ohho......', '.......oo.......', '......oLLo......', '.....oLccco.....', '....oLccccco....', '...oLcccccccco..',
      '...oLccccccco...', '...occcccccMo...', '...occcccccMo...', '....oMcccccMo...', '.....oooooo.....', '................', '................', '................'],
    star: [
      '................', '.......oo.......', '......oLLo......', '......oLmo......', '.ooooooLmmoooooo', '.oLLLLLmmmmmmMo.', '..oLmmmmmmmmMo..', '...oLmmmmmmMo...',
      '....oLmmmmMo....', '...oLmmooMmMo...', '..oLmMo..oMmMo..', '..oMMo....oMMo..', '..oo........oo..', '................', '................', '................'],
    carrot: [
      '................', '............g.g.', '...........ggg..', '..........oog...', '.........oLmo...', '........oLmmo...', '.......oLmmo....', '......oLmmMo....',
      '.....oLmmMo.....', '....oLmmMo......', '...oLmMMo.......', '..oLMMo.........', '..oMo...........', '..oo............', '................', '................'],
    potato: [
      '................', '................', '................', '....oooooo......', '...oLLmmmmoo....', '..oLmm#mmmmmo...', '..ommmmmmm#mMo..', '..omm#mmmmmmMo..',
      '..ommmmmm#mMMo..', '...oMmmmmmMMo...', '....oooooooo....', '................', '................', '................', '................', '................'],
    cake: [
      '................', '................', '.......rr.......', '....oooooooo....', '...oLLLLLLLLo...', '..oLLrLLLLrLLo..', '..oLLLLLLLLLLo..', '..ommmmmmmmmMo..',
      '..oLLLLLLLLLLo..', '..ommmmmmmmmMo..', '..oMMMMMMMMMMo..', '..oooooooooooo..', '................', '................', '................', '................'],
    fish: [
      '................', '................', '................', '................', '......ooooo.....', '....ooLLLmmoo.oo', '...oLLmmmmmmoomo', '..o#Lmmmmmmmmmmo',
      '...oMmmmmmmMMoMo', '....ooMMMMMoo.oo', '......ooooo.....', '................', '................', '................', '................', '................'],
    cookie: [
      '................', '................', '.....oooooo.....', '....oLLmmmmo....', '...oLm#mmm#mo...', '...ommmmmmmmo...', '...om#mmm#mmo...', '...ommmmmmmmo...',
      '...oMmm#mmmMo...', '....oMMMMMMo....', '.....oooooo.....', '................', '................', '................', '................', '................'],
    ladderi: [
      '..oo........oo..', '..oho......oho..', '..ohooooooooho..', '..ohhhhhhhhhho..', '..ohooooooooho..', '..oho......oho..', '..ohooooooooho..', '..ohhhhhhhhhho..',
      '..ohooooooooho..', '..oho......oho..', '..ohooooooooho..', '..ohhhhhhhhhho..', '..ohooooooooho..', '..oho......oho..', '..oo........oo..', '................'],
    signi: [
      '................', '.oooooooooooooo.', '.oLLLLLLLLLLLLo.', '.ommmmmmmmmmmMo.', '.om#########mMo.', '.ommmmmmmmmmmMo.', '.om#######mmmMo.', '.ommmmmmmmmmmMo.',
      '.oMMMMMMMMMMMMo.', '.oooooooHooooooo', '.......oho......', '.......oho......', '.......oho......', '.......oho......', '.......ooo......', '................'],
    fence: [
      '................', '..oo........oo..', '.oLmo......oLmo.', '.oLmooooooooLmo.', '.oLmmmmmmmmmLmo.', '.oLmooooooooLmo.', '.oLmo......oLmo.', '.oLmooooooooLmo.',
      '.oLmmmmmmmmmLmo.', '.oLmooooooooLmo.', '.oLmo......oLmo.', '.oLmo......oLmo.', '.oLMo......oLMo.', '.oooo......oooo.', '................', '................'],
    bell: [
      '................', '.......oo.......', '......oMMo......', '.....oLmmmo.....', '....oLmmmmMo....', '....oLmmmmMo....', '....oLmmmmMo....', '...oLmmmmmmMo...',
      '...oLmmmmmmMo...', '..oLmmmmmmmmMo..', '..oMMMMMMMMMMo..', '..oooooooooooo..', '.......oo.......', '................', '................', '................'],
    frame: [
      '................', '.oooooooooooooo.', '.ohhhhhhhhhhhho.', '.ohHHHHHHHHHHho.', '.ohHmmmmmmmmHho.', '.ohHmLLmmmmmHho.', '.ohHmmmmmmmmHho.', '.ohHmmmmMMmmHho.',
      '.ohHmmmMMMMmHho.', '.ohHmmMMMMMMHho.', '.ohHHHHHHHHHHho.', '.ohhhhhhhhhhhho.', '.oooooooooooooo.', '................', '................', '................'],
    nametag: [
      '................', '................', '..........ooo...', '.........o...o..', '....ooooooo.o...', '...oLLLLLLLoo...', '..oLmmmmmmmLo...', '.oLm#m#m#mmmo...',
      '..oMmmmmmmmMo...', '...oMMMMMMMo....', '....ooooooo.....', '................', '................', '................', '................', '................'],
    brush: [
      '................', '...........oo...', '..........ohHo..', '.........ohHo...', '........ohHo....', '.......ohHo.....', '......oMMo......', '.....oMLLMo.....',
      '....oLLLLLo.....', '...oLLLLLo......', '...oLLLLo.......', '....oooo........', '................', '................', '................', '................'],
    laser: [
      '................', '................', '................', '..ooooooooooo...', '.oLLLLLLLLLLLoo.', '.oLmmmmmmmmmmrro', '.oMMMMyMMMMMMoo.', '..oooooMMoooo...',
      '......oMMo......', '.....oMMMo......', '.....oMMo.......', '....oMMMo.......', '....oooo........', '................', '................', '................'],
    wand: [
      '................', '...........yy...', '..........yLLy..', '.........yLmmLy.', '..........yLLy..', '.........oyyo...', '........oho.....', '.......oho......',
      '......oHo.......', '.....oho........', '....oho.........', '...oHo..........', '..oho...........', '..oo............', '................', '................'],
    hammer: [
      '................', '...oooooooooo...', '..oLLLLLLLLLLo..', '..oLmmmmmmmmMo..', '..oLmmmmmmmmMo..', '..oMMMMMMMMMMo..', '...oooohhoooo...', '.......ohho.....',
      '.......oHho.....', '.......ohho.....', '.......ohHo.....', '.......ohho.....', '.......oHho.....', '.......ohho.....', '.......oooo.....', '................'],
    boots: [
      '................', '................', '..oooo....oooo..', '..oLmo....oLmo..', '..oLmo....oLmo..', '..oLmo....oLmo..', '..oLmo....oLmo..', '..oLmo....oLmo..',
      '..oLmoo...oLmoo.', '..oLmmmo..oLmmmo', '..oMMMMo..oMMMMo', '..oyyyyo..oyyyyo', '..oooooo..oooooo', '................', '................', '................'],
    cape: [
      '................', '....oooooooo....', '...oyyLLLLyyo...', '...oLmmmmmmLo...', '..oLmmmmmmmmLo..', '..oLmmmmmmmmMo..', '..oLmmmmmmmmMo..', '.oLmmmmmmmmmmMo.',
      '.oLmmmmmmmmmmMo.', '.oLmmmmmmmmmmMo.', 'oLmmmmmmmmmmmmMo', 'oMMmmMMmmMMmmMMo', 'oooMMooMMooMMooo', '...oo..oo..oo...', '................', '................'],
    amulet: [
      '.....oooooo.....', '....o......o....', '...o........o...', '...o........o...', '....o......o....', '.....o....o.....', '......oooo......', '.....oyyyyo.....',
      '....oyLLmmyo....', '....oyLmmmyo....', '....oymmmMyo....', '.....oyMMyo.....', '......oyyo......', '.......oo.......', '................', '................'],
    staff: [
      '.........oooo...', '........oLmmMo..', '........omLmMo..', '........oMmmMo..', '.........oMMo...', '.........ohho...', '........ohho....', '.......ohHo.....',
      '......ohHo......', '.....ohHo.......', '....ohHo........', '...ohHo.........', '..ohHo..........', '..oHo...........', '...o............', '................'],
    infsword: [
      '.............ooo', '............oLLo', '...........oLwLo', '..........oLwLo.', '.........oLwLo..', '........oLwLo...', '.......oLwLo....', '..oo..oLwLo.....',
      '..oyooLwLo......', '...oyyLLo.......', '....oyyo........', '...ogoyyo.......', '..oggo.oyo......', '.oggo...oo......', '.ooo............', '................'],
    lupa: [
      '................', '....oooooo......', '...oLLccccoo....', '..oLccccccMMo...', '..oLccccccccMo..', '..occcccccccMo..', '..occcccccccMo..', '..oMcccccccMMo..',
      '...oMMcccMMMo...', '....ooMMMMooHo..', '......oooooohHo.', '...........ohHo.', '............ohHo', '.............oHo', '..............o.', '................'],
    potion: [
      '................', '.......oo.......', '......ohho......', '.......oo.......', '......oLLo......', '.....oLLLLo.....', '....oLmmmmmo....', '...oLmmmmmmmo...',
      '...oLmLmmmmmo...', '...ommmmmmmMo...', '...ommmmmmmMo...', '....oMmmmmMo....', '.....oooooo.....', '................', '................', '................'],
  };

  function itemIcon(tpl, colors) {
    const [c, x] = mk(16);
    const g = T[tpl] || T.orb;
    const m = colors.m || '#999999';
    const pal = {
      o: colors.o || '#1e1612', h: '#8a6236', H: '#5e4022', m: m, M: colors.M || shade(m, 0.68), L: colors.L || shade(m, 1.35),
      s: '#e8e8e8', f: '#efefef', F: '#9a9a9a', g: colors.g || '#6b7d5a', r: colors.r || '#d02a2a', y: colors.y || '#ffd23a', b: '#1e2a4a',
      p: colors.p || '#f2ead6', '#': colors['#'] || '#222222', c: '#bfe6ff', w: '#ffffff'
    };
    if (tpl === 'bucket') pal.f = colors.fill || '#5a5a5a';
    for (let j = 0; j < 16; j++) { const row = g[j] || ''; for (let i = 0; i < 16; i++) { const ch = row[i]; if (!ch || ch === '.') continue; px(x, i, j, pal[ch] || m); } }
    return c;
  }

  // public: icon(spec, size) -> canvas. spec: 'b:grass' or 'i:pickaxe:#hex[:#fill]'
  const iconCache = {};
  function icon(spec, size) {
    size = size || 64;
    const ck = spec + '@' + size;
    if (iconCache[ck]) return iconCache[ck];
    const parts = spec.split(':');
    let out;
    if (parts[0] === 'b') {
      out = isoBlock(parts[1], size);
    } else {
      const col = parts[2] || '#999999';
      const colors = { m: col };
      if (parts[3]) { colors.fill = parts[3]; colors.r = parts[3]; colors.y = parts[3]; }
      const small = itemIcon(parts[1], colors);
      const [c, x] = mk(size);
      x.imageSmoothingEnabled = false;
      x.drawImage(small, 0, 0, size, size);
      out = c;
    }
    iconCache[ck] = out;
    return out;
  }
  function iconURL(spec, size) { const c = icon(spec, size); if (!c._url) c._url = c.toDataURL(); return c._url; }

  window.PixelArt = { icon, iconURL, face, BLOCKS: B, shade };
})();
