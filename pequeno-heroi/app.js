/* HeGu Pequeno Herói 2.7 para iPhone. Tradução das telas do app Android (mesmos textos, cores e regras),
   com a mesma "Família ao vivo" (mesmo servidor, então Android e iPhone ficam juntos).
   No iPhone um app não consegue desligar a TV nem fechar outros apps: aqui o cronômetro toca o alarme
   e os pais precisam ficar atentos a ele. */
(function () {
'use strict';
var Db = window.Db, J = window.Junta, F = window.Familia;

var BG = 0xFFFFF6E5, PRIMARY = 0xFF6C4AE0, PRIMARY2 = 0xFF9B6BFF, GREEN = 0xFF22B573, RED = 0xFFE5484D, ORANGE = 0xFFFF9F1C,
    BLUE = 0xFF2D9CDB, YELLOW = 0xFFFFC93C, PINK = 0xFFFF6FA5, TEXT = 0xFF2B2140, MUTED = 0xFF7A7090, CARD = 0xFFFFFFFF, WHITE = 0xFFFFFFFF;
var C_MUTED = MUTED, fs = 1;
var SHIRTS = [0xFF2D9CDB, 0xFFE5484D, 0xFF22B573, 0xFFFF9F1C, 0xFF6C4AE0, 0xFFFF6FA5, 0xFF1F2A44, 0xFFFFC93C];
var AVISO_ALARME = '⏰ No iPhone, o Pequeno Herói marca o tempo e toca o alarme 30 segundos antes e quando acaba, mas não desliga a TV nem fecha outros apps. '
  + 'O alarme só toca com o Pequeno Herói aberto na tela: os pais precisam ficar atentos a ele e desligar a TV ou o app na hora.';

function col(n) { n = n >>> 0; return 'rgba(' + ((n >>> 16) & 255) + ',' + ((n >>> 8) & 255) + ',' + (n & 255) + ',' + (((n >>> 24) & 255) / 255).toFixed(3) + ')'; }
function hex(n) { n = n >>> 0; return '#' + ('00000' + (n & 0xFFFFFF).toString(16)).slice(-6); }
function px(v) { return v + 'px'; }
function el(tag, css, kids) {
  var e = document.createElement(tag);
  if (css) for (var k in css) e.style[k] = css[k];
  if (kids) kids.forEach(function (c) { if (c) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
  return e;
}
function tv(text, sp, color, bold) {
  var t = el('div', { fontSize: px(sp), color: col(color), fontWeight: bold ? '800' : '400', whiteSpace: 'pre-wrap', lineHeight: '1.3' });
  t.textContent = text;
  return t;
}
function round(e, color, r, stroke) {
  e.style.background = color == null ? 'transparent' : col(color);
  e.style.borderRadius = px(r);
  if (stroke) e.style.border = '1.5px solid ' + col(stroke);
  return e;
}
function row(css) { var r = el('div', css); r.style.display = 'flex'; r.style.alignItems = 'center'; return r; }
function colBox(css) { var r = el('div', css); r.style.display = 'flex'; r.style.flexDirection = 'column'; return r; }
function grad(c1, c2) { return 'linear-gradient(135deg,' + col(c1) + ',' + col(c2) + ')'; }
function button(text, color, onClick) {
  var b = tv(text, 18, WHITE, true);
  b.style.textAlign = 'center'; b.style.padding = '14px 12px';
  round(b, color, 18);
  b.style.boxShadow = '0 3px 0 rgba(0,0,0,.15)';
  press(b, onClick);
  return b;
}
function card(css) {
  var c = colBox({ background: '#fff', borderRadius: '22px', padding: '16px', margin: '0 0 12px', boxShadow: '0 2px 8px rgba(43,33,64,.08)' });
  if (css) for (var k in css) c.style[k] = css[k];
  return c;
}
function note(s) { var t = tv(s, 15, MUTED, false); t.style.margin = '4px 4px 12px'; return t; }
function aviso(s) {
  var c = card({ background: '#FFF4D6', border: '1.5px solid ' + col(ORANGE) });
  c.appendChild(tv(s, 15, TEXT, false));
  return c;
}
function fmtDate(k) { var p = String(k).split('-'); return p[2] + '/' + p[1] + '/' + p[0]; }
var DIAS = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
function hhmm(ms) { var d = new Date(ms); return Db.pad(d.getHours()) + ':' + Db.pad(d.getMinutes()); }
function mmss(s) { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + Db.pad(s % 60); }
function haQuanto(ms) {
  var m = Math.floor((Date.now() - ms) / 60000);
  if (m < 1) return 'agora há pouco';
  if (m < 60) return 'há ' + m + ' min';
  var h = Math.floor(m / 60);
  if (h < 24) return 'há ' + h + ' h';
  var d = Math.floor(h / 24);
  return 'há ' + d + (d === 1 ? ' dia' : ' dias');
}
function save() { if (!Db.save()) toast('Erro ao salvar: o espaço do celular para o app acabou.'); liveSoon(); }

/** Toque e toque longo (como no Android: segurar abre o menu ou a seleção). */
function press(e, onClick, onLong) {
  e.setAttribute('data-press', '1');
  e.classList.add('tap');
  var t = null, fired = false, sx = 0, sy = 0;
  function mine(ev) { var c = ev.target.closest ? ev.target.closest('[data-press]') : e; return c === e; }
  e.addEventListener('touchstart', function (ev) {
    if (!mine(ev)) return;
    fired = false; var p = ev.touches[0]; sx = p.clientX; sy = p.clientY;
    if (onLong) t = setTimeout(function () { t = null; fired = true; if (navigator.vibrate) navigator.vibrate(25); onLong(); }, 500);
  }, { passive: true });
  e.addEventListener('touchmove', function (ev) {
    var p = ev.touches[0];
    if (t && (Math.abs(p.clientX - sx) > 10 || Math.abs(p.clientY - sy) > 10)) { clearTimeout(t); t = null; }
  }, { passive: true });
  e.addEventListener('touchend', function (ev) { if (t) { clearTimeout(t); t = null; } if (fired && mine(ev)) ev.preventDefault(); });
  e.addEventListener('touchcancel', function () { if (t) { clearTimeout(t); t = null; } });
  e.addEventListener('click', function (ev) {
    if (!mine(ev)) return;
    if (fired) { fired = false; ev.preventDefault(); return; }
    if (onClick) onClick(ev);
  });
  if (onLong) e.addEventListener('contextmenu', function (ev) { if (!mine(ev)) return; ev.preventDefault(); if (!fired) { fired = true; onLong(); setTimeout(function () { fired = false; }, 400); } });
  return e;
}

// ------------------------------------------------------------------ avisos e janelas (como o AlertDialog do Android)
var toastQ = [], toastOn = false;
function toast(s) { toastQ.push(s); if (!toastOn) nextToast(); }
function nextToast() {
  var s = toastQ.shift();
  if (s == null) { toastOn = false; return; }
  toastOn = true;
  var t = el('div', { position: 'fixed', left: '50%', bottom: 'calc(72px + env(safe-area-inset-bottom))', transform: 'translateX(-50%)', maxWidth: '84%',
    background: 'rgba(50,50,50,.94)', color: '#fff', padding: '10px 16px', borderRadius: '22px', fontSize: px(14 * fs), textAlign: 'center',
    zIndex: 9000, boxShadow: '0 2px 8px rgba(0,0,0,.25)', transition: 'opacity .2s', opacity: '0', whiteSpace: 'pre-wrap' });
  t.className = 'toast'; t.textContent = s;
  document.body.appendChild(t);
  requestAnimationFrame(function () { t.style.opacity = '1'; });
  setTimeout(function () { t.style.opacity = '0'; setTimeout(function () { t.remove(); nextToast(); }, 220); }, s.length > 60 ? 3500 : 2200);
}

var openDialogs = [];
/** o = {title, message, items, onItem, view, pos:[texto,fn], neg:[texto,fn], neu:[texto,fn,cor], cancelable, onShow} */
function dialog(o) {
  hideKeyboard();
  var bg = el('div', { position: 'fixed', left: 0, top: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,.32)', zIndex: 5000 + openDialogs.length,
    display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px 0' });
  bg.className = 'dlg-bg';
  var box = el('div', { background: '#fff', borderRadius: '8px', width: 'calc(100% - 48px)', maxWidth: '560px', maxHeight: '100%', display: 'flex',
    flexDirection: 'column', boxShadow: '0 11px 15px rgba(0,0,0,.2)', overflow: 'hidden' });
  box.className = 'dlg';
  function close() { bg.remove(); var i = openDialogs.indexOf(api); if (i >= 0) openDialogs.splice(i, 1); }
  var api = { close: close, el: box };
  if (o.title) { var ti = el('div', { padding: '22px 24px 0', fontSize: px(20 * fs), fontWeight: '600', color: 'rgba(0,0,0,.87)', lineHeight: '1.3' }); ti.className = 'dlg-t'; ti.textContent = o.title; box.appendChild(ti); }
  var body = el('div', { overflowY: 'auto', WebkitOverflowScrolling: 'touch', flex: '1 1 auto', minHeight: '0' });
  if (o.message) { var me = el('div', { padding: (o.title ? '16px' : '22px') + ' 24px 4px', fontSize: px(16 * fs), color: 'rgba(0,0,0,.62)', whiteSpace: 'pre-wrap', lineHeight: '1.4' }); me.className = 'dlg-m'; me.textContent = o.message; body.appendChild(me); }
  if (o.items) {
    var ul = el('div', { padding: '8px 0' });
    o.items.forEach(function (s, i) {
      var it = el('div', { padding: '13px 24px', fontSize: px(16 * fs), color: 'rgba(0,0,0,.87)', minHeight: '22px' });
      it.className = 'tap dlg-i'; it.textContent = s;
      it.addEventListener('click', function () { close(); o.onItem(i); });
      ul.appendChild(it);
    });
    body.appendChild(ul);
  }
  if (o.view) body.appendChild(o.view);
  box.appendChild(body);
  if (o.pos || o.neg || o.neu) {
    var bar = row({ padding: '8px 8px 8px 16px', justifyContent: 'flex-end', flexWrap: 'wrap', flex: '0 0 auto' });
    function btn(b, left) {
      var x = el('div', { padding: '10px 10px', fontSize: px(14 * fs), fontWeight: '700', color: b[2] ? col(b[2]) : '#6C4AE0', textTransform: 'uppercase',
        letterSpacing: '.3px', borderRadius: '4px', marginRight: left ? 'auto' : '0' });
      x.className = 'tap dlg-b'; x.textContent = b[0];
      x.addEventListener('click', function () { if (b[3] !== 'keep') close(); if (b[1]) b[1](api); });
      return x;
    }
    if (o.neu) bar.appendChild(btn(o.neu, true));
    if (o.neg) bar.appendChild(btn(o.neg));
    if (o.pos) bar.appendChild(btn(o.pos));
    box.appendChild(bar);
  }
  bg.appendChild(box);
  if (o.cancelable !== false) bg.addEventListener('click', function (ev) { if (ev.target === bg) close(); });
  document.body.appendChild(bg);
  openDialogs.push(api);
  if (o.onShow) setTimeout(o.onShow, 30);
  return api;
}
function hideKeyboard() { var a = document.activeElement; if (a && a.blur && a !== document.body) a.blur(); }
function confirmDlg(title, msg, okText, ok) { dialog({ title: title, message: msg, pos: [okText, ok], neg: ['Cancelar'] }); }

function input(hint, value) {
  var e = document.createElement('input');
  e.type = 'text'; e.placeholder = hint || ''; if (value != null) e.value = value;
  e.setAttribute('autocapitalize', 'sentences'); e.setAttribute('autocomplete', 'off'); e.setAttribute('enterkeyhint', 'done');
  e.className = 'inp';
  e.style.fontSize = px(Math.max(16, 16 * fs));
  return e;
}
function dialogBox() { return colBox({ padding: '8px 22px 4px' }); }
function label(s) { var t = tv(s, 13, C_MUTED, true); t.style.padding = '10px 0 4px'; return t; }
function askText(title, hint, value, okText, cb) {
  var box = dialogBox(); var e = input(hint, value); e.style.marginTop = '8px'; box.appendChild(e);
  function ok() { var s = e.value.trim(); if (!s) { toast('Digite um nome'); return; } cb(s); }
  var d = dialog({ title: title, view: box, pos: [okText, ok], neg: ['Cancelar'], onShow: function () { e.focus(); } });
  e.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); d.close(); ok(); } });
}


// ------------------------------------------------------------------ sons, voz e confete (Fx.java)
var Fx = (function () {
  var ctx = null;
  function ac() {
    try {
      if (!ctx) { var A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ctx = new A(); }
      if (ctx.state !== 'running') ctx.resume();
    } catch (e) { }
    return ctx;
  }
  function seq(freqs, ms, vol) {
    var c = ac(); if (!c) return;
    var t0 = c.currentTime + 0.02, d = ms / 1000;
    freqs.forEach(function (f, i) {
      if (!f) return;
      var tt = t0 + i * d, dur = d * 1.6;
      [[f, 1], [f * 2, 0.15]].forEach(function (h) {
        var o = c.createOscillator(), g = c.createGain();
        o.type = 'sine'; o.frequency.value = h[0];
        g.gain.setValueAtTime(0.0001, tt);
        g.gain.linearRampToValueAtTime((vol || 0.35) * h[1], tt + 0.01);
        g.gain.setTargetAtTime(0.0001, tt + 0.01, 1 / 7);
        o.connect(g); g.connect(c.destination);
        o.start(tt); o.stop(tt + dur + 0.5);
      });
    });
  }
  function clean(s) { return String(s).replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}\u{20E3}]/gu, '').replace(/\s+/g, ' ').trim(); }
  var voz = null;
  function pickVoice() {
    try { var vs = speechSynthesis.getVoices(); voz = vs.filter(function (v) { return /^pt(-|_)BR/i.test(v.lang); })[0] || vs.filter(function (v) { return /^pt/i.test(v.lang); })[0] || null; } catch (e) { }
  }
  if (window.speechSynthesis) { pickVoice(); try { speechSynthesis.onvoiceschanged = pickVoice; } catch (e) { } }
  function say(s) {
    try {
      if (!window.speechSynthesis) return;
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(clean(s));
      u.lang = 'pt-BR'; u.rate = 0.95; u.pitch = 1.15; if (voz) u.voice = voz;
      speechSynthesis.speak(u);
    } catch (e) { }
  }
  function confetti() {
    var cs = [YELLOW, PINK, GREEN, BLUE, ORANGE, PRIMARY2], box = el('div', { position: 'fixed', left: 0, top: 0, right: 0, bottom: 0, pointerEvents: 'none', zIndex: 8000, overflow: 'hidden' });
    for (var i = 0; i < 90; i++) {
      var p = el('div', { position: 'absolute', left: (Math.random() * 100) + '%', top: '-20px', width: (6 + Math.random() * 8) + 'px', height: (8 + Math.random() * 10) + 'px',
        background: col(cs[i % cs.length]), borderRadius: '2px', transform: 'rotate(' + (Math.random() * 360) + 'deg)', transition: 'transform 2.6s ease-in, top 2.6s ease-in, opacity 2.6s' });
      box.appendChild(p);
      (function (p) { setTimeout(function () { p.style.top = (90 + Math.random() * 20) + '%'; p.style.transform = 'rotate(' + (360 + Math.random() * 720) + 'deg) translateX(' + (Math.random() * 120 - 60) + 'px)'; p.style.opacity = '0.2'; }, 30 + Math.random() * 300); })(p);
    }
    document.body.appendChild(box);
    setTimeout(function () { box.remove(); }, 3000);
  }
  return {
    unlock: function () { var c = ac(); if (c) { try { var b = c.createBuffer(1, 1, 22050), s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(0); } catch (e) { } } },
    ok: function () { return !!(ctx && ctx.state === 'running'); },
    win: function () { seq([523.25, 659.25, 783.99, 1046.5], 110); },
    lose: function () { seq([392, 329.63, 261.63], 160); },
    coin: function () { seq([987.77, 1318.5], 80); },
    warn: function () { seq([880, 0, 880, 0, 880], 130, 0.5); },
    alarm: function () { seq([880, 0, 880, 0, 880, 0, 1046.5, 0, 1046.5, 0, 1046.5], 130, 0.6); },
    say: say, confetti: confetti, clean: clean
  };
})();
['touchstart', 'click'].forEach(function (ev) { document.addEventListener(ev, function () { Fx.unlock(); }, { passive: true }); });

// ------------------------------------------------------------------ fotos das tarefas (no aparelho) e avatares
var Fotos = (function () {
  var dbp = null;
  function db() {
    if (dbp) return dbp;
    dbp = new Promise(function (ok, no) {
      try {
        var r = indexedDB.open('heroi_fotos', 1);
        r.onupgradeneeded = function () { r.result.createObjectStore('f'); };
        r.onsuccess = function () { ok(r.result); };
        r.onerror = function () { no(r.error); };
      } catch (e) { no(e); }
    });
    return dbp;
  }
  return {
    put: function (k, v) { return db().then(function (d) { return new Promise(function (ok, no) { var t = d.transaction('f', 'readwrite'); t.objectStore('f').put(v, k); t.oncomplete = function () { ok(); }; t.onerror = function () { no(t.error); }; }); }); },
    get: function (k) { return db().then(function (d) { return new Promise(function (ok) { var q = d.transaction('f').objectStore('f').get(k); q.onsuccess = function () { ok(q.result || null); }; q.onerror = function () { ok(null); }; }); }).catch(function () { return null; }); }
  };
})();
function avatarKey(id) { return 'heroi_av_' + id; }
function avatarB64(id) { try { return localStorage.getItem(avatarKey(id)) || null; } catch (e) { return null; } }
function setAvatarB64(id, b64) { try { if (b64) localStorage.setItem(avatarKey(id), b64); else localStorage.removeItem(avatarKey(id)); } catch (e) { } }
function avatarsMap() {
  var m = {};
  Db.children().forEach(function (c) { var b = avatarB64(c.id); if (b) m['avatar_' + c.id + '.png'] = b; });
  return m;
}

/** Herói em pixel (PixelAvatar.java): cabeça a partir da foto, corpo com a cor da roupa. */
var Pixel = (function () {
  var W = 32, H = 46, HX = 4, HY = 1, HS = 24;
  function rgb(n) { return [(n >>> 16) & 255, (n >>> 8) & 255, n & 255]; }
  function inHead(x, y) { var cx = HS / 2 - 0.5, cy = HS / 2 - 0.5, r = HS / 2; return Math.pow(Math.abs(x - cx) / r, 3.2) + Math.pow(Math.abs(y - cy) / r, 3.2) <= 1; }
  function boost(p) {
    var r = p[0] / 255, g = p[1] / 255, b = p[2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), v = mx, s = mx ? (mx - mn) / mx : 0, h = 0;
    if (mx !== mn) { if (mx === r) h = ((g - b) / (mx - mn)) % 6; else if (mx === g) h = (b - r) / (mx - mn) + 2; else h = (r - g) / (mx - mn) + 4; h *= 60; if (h < 0) h += 360; }
    s = Math.min(1, s * 1.3); v = Math.max(0, Math.min(1, (v - 0.5) * 1.18 + 0.53));
    var c = v * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = v - c, q;
    if (h < 60) q = [c, x, 0]; else if (h < 120) q = [x, c, 0]; else if (h < 180) q = [0, c, x]; else if (h < 240) q = [0, x, c]; else if (h < 300) q = [x, 0, c]; else q = [c, 0, x];
    return [Math.round((q[0] + m) * 255), Math.round((q[1] + m) * 255), Math.round((q[2] + m) * 255)];
  }
  function lum(p) { return p[0] * 0.3 + p[1] * 0.59 + p[2] * 0.11; }
  function dist(a, b) { var dr = a[0] - b[0], dg = a[1] - b[1], db = a[2] - b[2]; return 3 * dr * dr + 6 * dg * dg + db * db; }
  function kmeans(px, k) {
    var s = px.slice().sort(function (a, b) { return lum(a) - lum(b); }), cs = [];
    for (var i = 0; i < k; i++) cs.push(s[Math.floor((i + 0.5) * s.length / k)].slice());
    for (var it = 0; it < 10; it++) {
      var sum = cs.map(function () { return [0, 0, 0, 0]; });
      px.forEach(function (p) { var bi = 0, bd = 1e18; cs.forEach(function (c, j) { var d = dist(p, c); if (d < bd) { bd = d; bi = j; } }); sum[bi][0] += p[0]; sum[bi][1] += p[1]; sum[bi][2] += p[2]; sum[bi][3]++; });
      sum.forEach(function (t, j) { if (t[3]) cs[j] = [Math.round(t[0] / t[3]), Math.round(t[1] / t[3]), Math.round(t[2] / t[3])]; });
    }
    return cs;
  }
  function body(set, shirt, skin) {
    var sh = rgb(shirt), dk = sh.map(function (v) { return Math.round(v * 0.78); });
    function rect(x0, y0, x1, y1, c) { for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) set(x, y, c); }
    rect(13, 25, 18, 26, skin);
    rect(9, 27, 22, 36, sh);
    rect(9, 35, 22, 36, dk);
    rect(5, 28, 8, 33, sh); rect(23, 28, 26, 33, sh);
    rect(5, 34, 8, 35, skin); rect(23, 34, 26, 35, skin);
    var Y = [255, 201, 60]; set(15, 30, Y); set(16, 30, Y); set(14, 31, Y); set(15, 31, Y); set(16, 31, Y); set(17, 31, Y); set(15, 32, Y); set(16, 32, Y);
    rect(9, 37, 22, 39, [52, 64, 138]);
    rect(11, 40, 14, 42, skin); rect(17, 40, 20, 42, skin);
    rect(10, 43, 14, 44, [229, 72, 77]); rect(17, 43, 21, 44, [229, 72, 77]);
  }
  function finish(grid, shirt) {
    var c = document.createElement('canvas'); c.width = W; c.height = H;
    var g = c.getContext('2d'), img = g.createImageData(W, H), O = [43, 33, 64];
    function at(x, y) { return x >= 0 && y >= 0 && x < W && y < H ? grid[y * W + x] : null; }
    var out = grid.slice();
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      if (grid[y * W + x]) continue;
      if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1)) out[y * W + x] = O;
    }
    for (var i = 0; i < W * H; i++) { var p = out[i]; if (p) { img.data[i * 4] = p[0]; img.data[i * 4 + 1] = p[1]; img.data[i * 4 + 2] = p[2]; img.data[i * 4 + 3] = 255; } }
    g.putImageData(img, 0, 0);
    return c.toDataURL('image/png').split(',')[1];
  }
  /** img: HTMLImageElement ou canvas, ou null para o rosto padrão. Devolve PNG em base64. */
  function make(img, shirt, seed) {
    var grid = new Array(W * H).fill(null), skin;
    function set(x, y, c) { if (x >= 0 && y >= 0 && x < W && y < H) grid[y * W + x] = c; }
    if (img) {
      var w = img.naturalWidth || img.width, h = img.naturalHeight || img.height, side = 0.8 * Math.min(w, h), cx = w / 2, cy = h * 0.42;
      var sx = Math.max(0, Math.min(w - side, cx - side / 2)), sy = Math.max(0, Math.min(h - side, cy - side / 2));
      var c = document.createElement('canvas'); c.width = HS; c.height = HS;
      var g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
      g.drawImage(img, sx, sy, side, side, 0, 0, HS, HS);
      var d = g.getImageData(0, 0, HS, HS).data, pxs = [], all = [];
      for (var y = 0; y < HS; y++) for (var x = 0; x < HS; x++) { var p = boost([d[(y * HS + x) * 4], d[(y * HS + x) * 4 + 1], d[(y * HS + x) * 4 + 2]]); all.push(p); if (inHead(x, y)) pxs.push(p); }
      var cs = kmeans(pxs, 9);
      var sr = 0, sg = 0, sb = 0, sn = 0;
      for (var yy = 13; yy <= 18; yy++) for (var xx = 8; xx <= 16; xx++) { var q = all[yy * HS + xx]; sr += q[0]; sg += q[1]; sb += q[2]; sn++; }
      skin = [Math.round(sr / sn), Math.round(sg / sn), Math.round(sb / sn)];
      for (var y2 = 0; y2 < HS; y2++) for (var x2 = 0; x2 < HS; x2++) {
        if (!inHead(x2, y2)) continue;
        var p2 = all[y2 * HS + x2], bi = 0, bd = 1e18;
        cs.forEach(function (c0, j) { var dd = dist(p2, c0); if (dd < bd) { bd = dd; bi = j; } });
        set(HX + x2, HY + y2, cs[bi]);
      }
    } else {
      skin = [242, 194, 155];
      var hair = (seed || 0) % 2 ? [46, 32, 24] : [90, 58, 34];
      for (var y3 = 0; y3 < HS; y3++) for (var x3 = 0; x3 < HS; x3++) if (inHead(x3, y3)) set(HX + x3, HY + y3, y3 < 7 || ((x3 < 3 || x3 > 20) && y3 < 13) ? hair : skin);
      var E = [43, 33, 64]; set(HX + 7, HY + 12, E); set(HX + 7, HY + 13, E); set(HX + 16, HY + 12, E); set(HX + 16, HY + 13, E);
      var K = [255, 143, 163]; set(HX + 5, HY + 15, K); set(HX + 6, HY + 15, K); set(HX + 17, HY + 15, K); set(HX + 18, HY + 15, K);
      var M = [138, 58, 58]; for (var xm = 9; xm <= 14; xm++) set(HX + xm, HY + 18, M); set(HX + 8, HY + 17, M); set(HX + 15, HY + 17, M);
    }
    body(set, shirt, skin);
    return finish(grid, shirt);
  }
  return { make: make };
})();
function avatarEl(c, size) {
  var b = avatarB64(c.id);
  if (!b) { try { b = Pixel.make(null, c.shirt || BLUE, (c.id || '').length); } catch (e) { b = null; } }
  if (!b) { var f = tv('🦸', Math.round(size * 0.6), TEXT, false); f.style.width = px(size * 32 / 46); f.style.textAlign = 'center'; return f; }
  var im = el('img', { width: px(size * 32 / 46), height: px(size), imageRendering: 'pixelated', display: 'block' });
  im.src = 'data:image/png;base64,' + b;
  im.alt = '';
  return im;
}

// ------------------------------------------------------------------ senha dos pais
var unlockedUntil = 0;
function pin(ok) {
  if (Date.now() < unlockedUntil) { ok(); return; }
  var box = dialogBox(), e = input('', '');
  e.type = 'password'; e.inputMode = 'numeric'; e.setAttribute('pattern', '[0-9]*'); e.style.letterSpacing = '6px'; e.style.textAlign = 'center'; e.style.fontSize = '24px';
  box.appendChild(e);
  function go() {
    if (e.value === String(Db.settings().pin || '1234')) { unlockedUntil = Date.now() + 2 * 60 * 1000; ok(); }
    else { toast('Senha errada'); }
  }
  var d = dialog({ title: 'Área dos pais 👨‍👩‍👦', message: 'Digite a senha (PIN):', view: box, pos: ['Entrar', go], neg: ['Cancelar'], onShow: function () { e.focus(); } });
  e.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); d.close(); go(); } });
}

// ------------------------------------------------------------------ telas
var app = document.getElementById('app'), stack = [], current = null;
function screen(render, opts) {
  if (!app) app = document.getElementById('app');
  current = { render: render, opts: opts || {} };
  draw();
}
function draw() {
  var sc = app.firstChild && app.firstChild.querySelector ? app.firstChild.querySelector('.scroll') : null, top = sc ? sc.scrollTop : 0;
  app.innerHTML = '';
  var wrap = colBox({ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, background: col(BG) });
  var view = current.render();
  wrap.appendChild(view);
  app.appendChild(wrap);
  if (current.keep) { var s2 = wrap.querySelector('.scroll'); if (s2) s2.scrollTop = top; }
  current.keep = false;
}
function refresh() { if (current) { current.keep = true; draw(); } }
function go(render) { if (current) stack.push(current); screen(render); }
function back() { if (stack.length) { current = stack.pop(); current.keep = true; draw(); } else screen(mainScreen); }
function home() { stack = []; screen(mainScreen); }
/** Página com cabeçalho e rolagem. */
function page(title, withBack, right) {
  var outer = colBox({ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 });
  var head = row({ padding: 'calc(10px + env(safe-area-inset-top)) 14px 8px', flex: '0 0 auto' });
  if (withBack) {
    var b = tv('⬅', 24, PRIMARY, true); b.style.padding = '4px 12px 4px 2px';
    press(b, back); head.appendChild(b);
  }
  var t = tv(title, 22, PRIMARY, true); t.style.flex = '1'; head.appendChild(t);
  if (right) head.appendChild(right);
  outer.appendChild(head);
  var sc = colBox({ flex: '1 1 auto', overflowY: 'auto', WebkitOverflowScrolling: 'touch', padding: '6px 16px calc(24px + env(safe-area-inset-bottom))' });
  sc.className = 'scroll';
  outer.appendChild(sc);
  outer.body = sc;
  return outer;
}

// ------------------------------------------------------------------ tela inicial (MainActivity)
function mainScreen() {
  var p = page('Pequeno Herói ⭐', false), b = p.body;
  var sub = tv('Quem vai ser herói hoje?', 18, MUTED, false); sub.style.margin = '0 2px 14px'; b.appendChild(sub);
  Db.children().forEach(function (c) {
    var r = row({ background: 'linear-gradient(135deg,#ffffff,#F1EBFF)', borderRadius: '26px', padding: '14px', margin: '0 0 14px', boxShadow: '0 3px 10px rgba(108,74,224,.14)' });
    r.appendChild(avatarEl(c, 96));
    var info = colBox({ flex: '1', marginLeft: '14px' });
    info.appendChild(tv(c.name, 26, TEXT, true));
    info.appendChild(tv(Db.age(c) + (Db.age(c) === 1 ? ' ano' : ' anos'), 15, MUTED, false));
    info.appendChild(tv('⭐ ' + (c.balance || 0), 22, ORANGE, true));
    r.appendChild(info);
    r.appendChild(tv('▶', 26, PRIMARY, true));
    press(r, function () { go(function () { return homeScreen(c.id); }); }, function () { pin(function () { go(function () { return profileScreen(c.id); }); }); });
    b.appendChild(r);
  });
  var add = button('➕ Cadastrar criança', GREEN, function () { pin(function () { go(function () { return profileScreen(null); }); }); });
  add.style.margin = '6px 0 10px'; b.appendChild(add);
  b.appendChild(note('Toque e segure no cartão para editar o perfil e a foto.'));
  return p;
}
function firstRunInfo() {
  var s = Db.settings();
  if (!s.firstRun) return;
  dialog({ title: 'Bem-vindos ao Pequeno Herói ⭐', cancelable: false,
    message: '• A senha da área dos pais começa como 1234: troque em Pais → Regras e senha.\n\n'
      + '• O perfil inicial traz uma rotina de exemplo. Toque e segure no cartão para trocar o nome, pôr a foto e gerar o herói em pixel.\n\n'
      + '• ' + AVISO_ALARME.replace('⏰ ', '') + '\n\n'
      + '• Para usar o mesmo herói no celular do pai e no da mãe (Android ou iPhone), use Pais → 👥 Família ao vivo.',
    pos: ['👍 Combinado!', function () { s.firstRun = false; Db.save(); }] });
}

// ------------------------------------------------------------------ perfil (ProfileActivity)
function profileScreen(cid) {
  var c = cid ? Db.child(cid) : null;
  var st = current.opts;
  if (!st.init) {
    st.init = true;
    st.name = c ? c.name : ''; st.birth = c ? c.birth : (function () { var d = new Date(); d.setFullYear(d.getFullYear() - 5); return Db.dkey(d); })();
    st.shirt = c ? (c.shirt || BLUE) : BLUE; st.img = null; st.av = c ? avatarB64(c.id) : null; st.fromPhoto = !!st.av;
  }
  var p = page(c ? 'Perfil do ' + c.name : 'Nova criança', true), b = p.body;
  var cc = card({ alignItems: 'center' });
  var avB64 = st.img ? Pixel.make(st.img, st.shirt) : (st.av || Pixel.make(null, st.shirt, (cid || '').length));
  st.av = avB64;
  var im = el('img', { width: px(200 * 32 / 46), height: '200px', imageRendering: 'pixelated' }); im.src = 'data:image/png;base64,' + avB64; cc.appendChild(im);
  var cap = tv(st.fromPhoto ? 'Herói gerado com a foto ✨' : 'Tire ou escolha uma foto do rosto, de frente e com boa luz.', 15, MUTED, false); cap.style.textAlign = 'center'; cap.style.marginTop = '8px';
  cc.appendChild(cap);
  var br = row({ gap: '10px', marginTop: '12px', alignSelf: 'stretch' });
  function pick(capture) {
    var f = document.createElement('input'); f.type = 'file'; f.accept = 'image/*'; if (capture) f.setAttribute('capture', 'user');
    f.onchange = function () {
      var file = f.files && f.files[0]; if (!file) return;
      var u = URL.createObjectURL(file), img = new Image();
      img.onload = function () { st.img = img; st.fromPhoto = true; refresh(); Fx.coin(); };
      img.onerror = function () { toast('Não consegui ler a foto. Tente de novo.'); };
      img.src = u;
    };
    f.click();
  }
  var b1 = button('📷 Câmera', BLUE, function () { pick(true); }), b2 = button('🖼️ Galeria', PRIMARY2, function () { pick(false); });
  b1.style.flex = b2.style.flex = '1'; br.appendChild(b1); br.appendChild(b2); cc.appendChild(br);
  b.appendChild(cc);
  var c2 = card();
  c2.appendChild(label('Nome'));
  var nm = input('Nome da criança', st.name); nm.addEventListener('input', function () { st.name = nm.value; }); c2.appendChild(nm);
  c2.appendChild(label('Data de nascimento'));
  var bd = input('', st.birth); bd.type = 'date'; bd.style.minHeight = '44px'; bd.addEventListener('change', function () { if (bd.value) st.birth = bd.value; }); c2.appendChild(bd);
  c2.appendChild(label('Cor da roupa do herói'));
  var sw = row({ flexWrap: 'wrap', gap: '10px', padding: '4px 0' });
  SHIRTS.forEach(function (s) {
    var d = el('div', { width: '38px', height: '38px', borderRadius: '50%', background: col(s), border: ((s | 0) === (st.shirt | 0) ? '4px solid ' + col(TEXT) : '2px solid #fff'), boxShadow: '0 1px 4px rgba(0,0,0,.2)' });
    press(d, function () { st.shirt = s | 0; if (!st.img && st.av && st.fromPhoto) { toast('Para trocar a cor do herói da foto, escolha a foto de novo.'); } else if (!st.img) st.av = null; refresh(); });
    sw.appendChild(d);
  });
  c2.appendChild(sw);
  b.appendChild(c2);
  b.appendChild(button('💾 Salvar', GREEN, function () {
    var name = (st.name || '').trim();
    if (!name) { toast('Digite o nome'); return; }
    var k = c;
    if (!k) { k = Db.newChild(Db.nextId('c'), name); Db.children().push(k); }
    k.name = name; k.birth = st.birth; k.shirt = st.shirt | 0;
    if (st.img || st.fromPhoto) setAvatarB64(k.id, st.av); else setAvatarB64(k.id, null);
    save();
    Fx.win(); Fx.say('Olá, ' + name + '! Seu herói está pronto!');
    back();
  }));
  if (c && Db.children().length > 1) {
    var del = button('🗑️ Excluir perfil', RED, function () {
      confirmDlg('Excluir perfil?', 'Todo o histórico de ' + c.name + ' será apagado.', 'Excluir', function () {
        var a = Db.children(); a.splice(a.indexOf(c), 1); setAvatarB64(c.id, null); save(); home();
      });
    });
    del.style.marginTop = '12px'; b.appendChild(del);
  }
  return p;
}

// ------------------------------------------------------------------ tela da criança (HomeActivity)
function homeScreen(cid) {
  var c = Db.child(cid);
  if (!c) return mainScreen();
  var st = current.opts, key = Db.today(), now = new Date(), nowMin = now.getHours() * 60 + now.getMinutes();
  if (!st.greeted) { st.greeted = true; setTimeout(function () { Fx.say('Oi, ' + c.name + '! Vamos ser herói hoje?'); }, 400); }
  var p = page('', true), b = p.body;
  var d = Db.peekDay(c, key) || { tasks: {}, events: [], asked: [] }, sum = Db.summary(c, key);
  var h = row({ background: grad(PRIMARY, PRIMARY2), borderRadius: '28px', padding: '16px', margin: '0 0 12px', boxShadow: '0 4px 12px rgba(108,74,224,.3)' });
  var av = avatarEl(c, 120);
  press(av, function () { av.style.transition = 'transform .15s'; av.style.transform = 'scale(1.12) translateY(-6px)'; setTimeout(function () { av.style.transform = ''; }, 180); Fx.coin(); Fx.say('Você tem ' + (c.balance || 0) + ' estrelas, ' + c.name + '!'); });
  h.appendChild(av);
  var hi = colBox({ marginLeft: '14px', flex: '1' });
  hi.appendChild(tv('Oi, ' + c.name + '!', 24, WHITE, true));
  hi.appendChild(tv('⭐ ' + (c.balance || 0), 40, YELLOW, true));
  hi.appendChild(tv('Hoje: +' + sum.gain + ' · ' + sum.loss, 15, 0xFFEDE6FF, false));
  h.appendChild(hi);
  b.appendChild(h);
  if (F.ativo()) b.appendChild(liveBanner());
  var list = Db.tasksFor(c, key), real = list.filter(function (t) { return t.type !== 'livre'; });
  var done = real.filter(function (t) { return d.tasks[t.id]; }).length;
  var pc = card();
  pc.appendChild(tv('🏆 Missões de hoje: ' + done + ' de ' + real.length, 18, TEXT, true));
  var bar = el('div', { height: '14px', borderRadius: '7px', background: '#EDE8F7', marginTop: '8px', overflow: 'hidden' });
  bar.appendChild(el('div', { height: '100%', width: (real.length ? Math.round(100 * done / real.length) : 0) + '%', background: col(GREEN), borderRadius: '7px' }));
  pc.appendChild(bar); b.appendChild(pc);
  // missão agora
  var pend = real.filter(function (t) { return !d.tasks[t.id]; });
  var mc = card({ background: 'linear-gradient(135deg,#FFE8B0,#FFD27A)' });
  if (!real.length) {
    mc.appendChild(tv('Hoje é dia livre! 🎉', 22, TEXT, true));
    mc.appendChild(tv('Os pais podem criar tarefas de fim de semana em Pais → Tarefas. Bônus continuam valendo!', 15, TEXT, false));
  } else if (!pend.length) {
    mc.appendChild(tv('🎉 Todas as missões de hoje foram respondidas!', 20, TEXT, true));
  } else {
    var late = pend.filter(function (t) { return Db.mins(t.time) <= nowMin; }), cur = late.length ? late[late.length - 1] : pend[0];
    var isLate = Db.mins(cur.time) + 30 < nowMin, isNow = Db.mins(cur.time) <= nowMin;
    mc.appendChild(tv(isLate ? 'FALTA FAZER · era às ' + cur.time : isNow ? 'AGORA' : 'PRÓXIMA MISSÃO · ' + cur.time, 14, 0xFF8A5A00, true));
    var mr = row({ marginTop: '6px' });
    mr.appendChild(tv(cur.emoji, 54, TEXT, false));
    var mn = tv(cur.name, 24, TEXT, true); mn.style.flex = '1'; mn.style.marginLeft = '10px'; mr.appendChild(mn);
    var spk = tv('🔊', 28, TEXT, false); press(spk, function () { Fx.say((isNow ? 'Agora é hora de: ' : 'Próxima missão: ') + cur.name); }); mr.appendChild(spk);
    mc.appendChild(mr);
    var nx = pend[pend.indexOf(cur) + 1];
    if (nx) mc.appendChild(tv('Depois: ' + nx.emoji + ' ' + nx.name + ' às ' + nx.time, 14, 0xFF6B5300, false));
    press(mc, function () { pin(function () { taskDialog(c, cur, key); }); });
  }
  b.appendChild(mc);
  var dl = tv('📅 Rotina de ' + DIAS[now.getDay()], 18, TEXT, true); dl.style.margin = '6px 4px 8px'; b.appendChild(dl);
  var delay = +Db.settings().askDelay || 15;
  list.forEach(function (t) {
    var s = d.tasks[t.id], livre = t.type === 'livre';
    var icon = livre ? '🎈' : s ? (s.s === 'done' ? '✅' : '❌') : (Db.mins(t.time) + delay <= nowMin ? '⏳' : '⬜');
    var bgc = livre ? '#F3F9FF' : s ? (s.s === 'done' ? '#E3F8EC' : '#FDECEC') : icon === '⏳' ? '#FFF4D6' : '#fff';
    var r = row({ background: bgc, borderRadius: '18px', padding: '10px 12px', margin: '0 0 8px', boxShadow: '0 1px 4px rgba(43,33,64,.06)' });
    var tm = tv(t.allDay ? '💧' : t.time, 14, MUTED, true); tm.style.width = '48px'; r.appendChild(tm);
    r.appendChild(tv(t.emoji, 28, TEXT, false));
    var inf = colBox({ flex: '1', marginLeft: '10px' });
    inf.appendChild(tv(t.name, 17, TEXT, true));
    var tags = livre ? 'momento livre' : '+' + (t.gain || 0) + ' ⭐' + (t.important ? '  ·  ⭐ importante' : '') + (t.photo ? '  ·  📷 foto' : '') + (icon === '⏳' ? '  ·  esperando os pais' : '');
    inf.appendChild(tv(tags, 13, MUTED, false));
    r.appendChild(inf);
    r.appendChild(tv(icon, 24, TEXT, false));
    press(r, function () {
      var p2 = t.time.split(':');
      Fx.say(t.name + ', às ' + (+p2[0]) + (+p2[1] ? ' e ' + (+p2[1]) : '') + '.');
      if (!livre) pin(function () { taskDialog(c, t, key); });
    });
    b.appendChild(r);
  });
  // sessão rolando
  var ses = Sessao.get();
  if (ses && ses.cid === c.id) {
    var sr = button('⏳ ' + (ses.kind === 'ganhar' ? 'Ganhando estrelas: ' : 'Tempo de ') + ses.name + ' (toque para ver)', BLUE, function () { go(sessionScreen); });
    sr.style.margin = '8px 0'; b.appendChild(sr);
  }
  var spacer = el('div', { height: '84px', flex: '0 0 auto' }); b.appendChild(spacer);
  var bot = row({ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '10px 12px calc(10px + env(safe-area-inset-bottom))', gap: '10px', background: 'rgba(255,246,229,.96)' });
  var s1 = button('🛒 Loja', ORANGE, function () { go(function () { return storeScreen(c.id); }); });
  var s2 = button('⭐ ±', GREEN, function () { pin(function () { bonusDialog(c); }); });
  var s3 = button('👨‍👩‍👦 Pais', PRIMARY, function () { pin(function () { go(function () { return parentScreen(c.id); }); }); });
  s1.style.flex = '1.2'; s2.style.flex = '0.8'; s3.style.flex = '1.2';
  bot.appendChild(s1); bot.appendChild(s2); bot.appendChild(s3);
  p.appendChild(bot);
  if (closeDue(c)) setTimeout(function () { if (current && current.render && openDialogs.length === 0) closeBanner(c, p); }, 50);
  return p;
}
function celebrate(c, n) {
  Fx.win(); Fx.confetti();
  var ps = ['Muito bem', 'Mandou bem', 'Que orgulho', 'Você é demais', 'Isso aí, herói'];
  Fx.say(ps[Math.floor(Math.random() * ps.length)] + ', ' + c.name + '! ' + (n === 1 ? 'Mais uma estrela!' : 'Ganhou ' + n + ' estrelas!'));
}
function taskDialog(c, t, key) {
  var d = Db.day(c, key), s = d.tasks[t.id];
  var title = t.emoji + ' ' + t.name + (s ? (s.s === 'done' ? '  (feito ✅)' : '  (não feito ❌)') : '');
  var items = [], acts = [];
  if (t.photo) {
    items.push('📷 Fez — tirar a foto'); acts.push(function () { takePhoto(c, t, key); });
    items.push('✅ Fez — confirmar sem foto'); acts.push(function () { mark(c, t, key, 'done', null); });
  } else { items.push('✅ Fez'); acts.push(function () { mark(c, t, key, 'done', null); }); }
  if (s && s.p) { items.push('🖼️ Ver a foto'); acts.push(function () { showPhoto(s.p); }); }
  items.push('❌ Não fez'); acts.push(function () { mark(c, t, key, 'miss', null); });
  if (s) { items.push('↩️ Desmarcar'); acts.push(function () { Db.setTask(c, t, key, '', null); save(); refresh(); }); }
  dialog({ title: title, items: items, onItem: function (i) { acts[i](); }, neg: ['Cancelar'] });
}
function mark(c, t, key, status, photo) {
  var n = Db.setTask(c, t, key, status, photo);
  save(); refresh();
  if (status === 'done') celebrate(c, n);
  else { Fx.lose(); Fx.say('Não foi dessa vez. Amanhã você consegue!'); }
}
function takePhoto(c, t, key) {
  var f = document.createElement('input'); f.type = 'file'; f.accept = 'image/*'; f.setAttribute('capture', 'environment');
  f.onchange = function () {
    var file = f.files && f.files[0]; if (!file) return;
    var u = URL.createObjectURL(file), img = new Image();
    img.onload = function () {
      var m = 1280, sc = Math.min(1, m / Math.max(img.width, img.height)), cv = document.createElement('canvas');
      cv.width = Math.round(img.width * sc); cv.height = Math.round(img.height * sc);
      cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
      var data = cv.toDataURL('image/jpeg', 0.8), name = c.id + '_' + key + '_' + t.id + '.jpg';
      Fotos.put(name, data).then(function () { mark(c, t, key, 'done', name); }, function () { toast('Não consegui guardar a foto.'); mark(c, t, key, 'done', null); });
    };
    img.onerror = function () { toast('Não consegui abrir a foto.'); };
    img.src = u;
  };
  f.click();
}
function showPhoto(name) {
  Fotos.get(name).then(function (data) {
    if (!data) { dialog({ title: '📷 Foto da tarefa', message: 'Esta foto foi tirada no outro celular e ficou guardada lá (as fotos ficam em cada celular).', pos: ['OK'] }); return; }
    var im = el('img', { width: '100%', display: 'block', borderRadius: '8px' }); im.src = data;
    var bx = colBox({ padding: '8px 16px' }); bx.appendChild(im);
    dialog({ title: '📷 Foto da tarefa', view: bx, pos: ['OK'] });
  });
}
function bonusDialog(c) {
  var key = Db.today(), bx = colBox({ padding: '4px 16px 8px' }), dd;
  function sec(t, color) { var x = tv(t, 16, color, true); x.style.margin = '10px 4px 6px'; bx.appendChild(x); }
  function item(e, sign) {
    var r = row({ padding: '11px 10px', borderRadius: '14px', background: sign > 0 ? '#E3F8EC' : '#FDECEC', margin: '0 0 6px' });
    var nm = tv(e.emoji + '  ' + e.name, 16, TEXT, false); nm.style.flex = '1'; r.appendChild(nm);
    r.appendChild(tv((sign > 0 ? '+' : '−') + e.pts + ' ⭐', 16, sign > 0 ? GREEN : RED, true));
    press(r, function () { dd.close(); give(c, key, sign * e.pts, e.emoji, e.name, sign > 0 ? 'bonus' : 'perda'); });
    bx.appendChild(r);
  }
  sec('🌟 Atividades extras (ganha)', GREEN); (c.extras || []).forEach(function (e) { item(e, 1); });
  sec('🙈 Combinados quebrados (perde)', RED); (c.penalties || []).forEach(function (e) { item(e, -1); });
  var o = row({ padding: '11px 10px', borderRadius: '14px', background: '#F1EBFF', margin: '8px 0 6px' }); o.appendChild(tv('✏️ Outro motivo…', 16, PRIMARY, true));
  press(o, function () { dd.close(); freeBonus(c); }); bx.appendChild(o);
  bx.appendChild(note('Dica: elogie na hora e com detalhe ("você guardou tudo sozinho!"). Perdas: avise antes, uma vez, com calma.'));
  dd = dialog({ title: '⭐ Bônus e perdas — ' + c.name, view: bx, neg: ['Fechar'] });
}
function give(c, key, delta, emoji, label, kind) {
  if (kind === 'perda' && (+Db.settings().maxPenalty || 0) > 0 && Db.lostToday(c, key) >= +Db.settings().maxPenalty) {
    dialog({ title: '💛', message: 'Hoje já chegou no máximo de estrelas perdidas por comportamento. A partir daqui, funciona melhor conversar, dar um tempo para acalmar e combinar de novo. 💛', pos: ['OK'] });
    return;
  }
  var n = Db.applyDelta(c, key, delta, emoji, label, kind);
  save(); refresh();
  if (n > 0) celebrate(c, n);
  else if (n < 0) { Fx.lose(); Fx.say(label + '. Menos ' + (-n) + (n === -1 ? ' estrela' : ' estrelas') + '. Vamos tentar de novo?'); }
  else toast('Sem estrelas para tirar.');
}
function freeBonus(c) {
  var bx = dialogBox();
  bx.appendChild(label('Motivo (ex.: foi muito corajoso no médico)')); var m = input('', ''); bx.appendChild(m);
  bx.appendChild(label('Quantas estrelas? ⭐')); var n = input('', ''); n.inputMode = 'numeric'; n.setAttribute('pattern', '[0-9]*'); bx.appendChild(n);
  function val() { var v = parseInt(n.value, 10); if (!v || v < 0) { toast('Digite o número de estrelas'); return 0; } return v; }
  dialog({ title: '✍️ Bônus livre — ' + c.name, view: bx, onShow: function () { m.focus(); },
    neu: ['➖ Tirar', function () { var v = val(); if (v) give(c, Db.today(), -v, '✍️', m.value.trim() || 'Bônus especial dos pais', 'perda'); }, RED],
    neg: ['Cancelar'],
    pos: ['➕ Dar estrelas', function () { var v = val(); if (v) give(c, Db.today(), v, '✍️', m.value.trim() || 'Bônus especial dos pais', 'bonus'); }] });
}

// ------------------------------------------------------------------ loja (StoreActivity)
function minuteOptions(r) {
  var per = +r.per || 1, base = per >= 5 ? [5, 10, 15, 20, 30, 60] : per >= 2 ? [2, 4, 8, 12, 16] : [2, 5, 8, 10, 15, 20, 30];
  return base.filter(function (m) { return !(+r.maxPer > 0 && m > +r.maxPer); });
}
function costFor(r, m) { return Math.ceil(m * (+r.cost || 0) / (+r.per || 1)); }
function storeScreen(cid) {
  var c = Db.child(cid); if (!c) return mainScreen();
  var key = Db.today(), d = Db.peekDay(c, key), s = Db.settings();
  var p = page('🛒 Loja de estrelas', true), b = p.body;
  if (!current.opts.hi) { current.opts.hi = true; setTimeout(function () { Fx.say('Bem-vindo à loja de estrelas! Você tem ' + (c.balance || 0) + ' estrelas.'); }, 300); }
  var top = card({ alignItems: 'center', background: grad(ORANGE, YELLOW) });
  top.appendChild(tv('Você tem ⭐ ' + (c.balance || 0), 30, WHITE, true));
  var used = Db.screenUsed(c, key), cap = +s.screenCap || 0, tvR = (c.rewards || []).filter(function (r) { return r.kind === 'tv' && r.active !== false; })[0];
  var info = '📱 Tela hoje (TV, apps e inglês): ' + used + (cap ? ' de ' + cap : '') + ' min';
  if (tvR && +tvR.dayCap > 0) info += '\n📺 TV hoje: ' + Db.dayInt(d, 'tvMin') + ' de ' + tvR.dayCap + ' min';
  var it = tv(info, 15, WHITE, false); it.style.textAlign = 'center'; top.appendChild(it);
  b.appendChild(top);
  b.appendChild(aviso(AVISO_ALARME));
  var groups = [['📱 Trocar por tempo de tela', function (r) { return r.kind === 'app' || r.kind === 'tv'; }],
    ['📚 Ganhe estrelas', function (r) { return r.kind === 'ganhar'; }],
    ['🍬 Docinhos', function (r) { return r.kind === 'doce'; }],
    ['🎁 Prêmios grandes (junte estrelas!)', function (r) { return r.kind === 'premio'; }]];
  groups.forEach(function (g) {
    var rs = (c.rewards || []).filter(function (r) { return r.active !== false && g[1](r); });
    if (!rs.length) return;
    var h = tv(g[0], 18, TEXT, true); h.style.margin = '8px 4px 8px'; b.appendChild(h);
    rs.forEach(function (r) { b.appendChild(rewardRow(c, r, key)); });
  });
  b.appendChild(note('Dica: guardar estrelas para um prêmio grande ensina a esperar — e a conquista fica mais gostosa. 💛'));
  return p;
}
function rewardRow(c, r, key) {
  var d = Db.peekDay(c, key), bal = c.balance || 0;
  var rr = row({ background: '#fff', borderRadius: '20px', padding: '12px', margin: '0 0 10px', boxShadow: '0 2px 6px rgba(43,33,64,.07)' });
  rr.appendChild(tv(r.emoji, 34, TEXT, false));
  var inf = colBox({ flex: '1', marginLeft: '12px' });
  inf.appendChild(tv(r.name, 17, TEXT, true));
  var sub = '', extra = null;
  if (r.kind === 'app' || r.kind === 'tv') {
    sub = (+r.cost || 0) + ' ⭐ = ' + (+r.per || 1) + ' min' + (+r.maxPer > 0 ? ' · até ' + r.maxPer + ' min por vez' : '') + (r.kind === 'tv' ? ' · só cronômetro' : '');
  } else if (r.kind === 'ganhar') {
    var mm = +r.minMinutes || +r.note || 5;
    sub = '📚 ganha +' + r.cost + ' ⭐ a cada ' + mm + ' min · pais confirmam';
    if (+r.perDay > 0 && Db.dayInt(d, 'earn_' + r.id) >= +r.perDay) sub += ' · acabou por hoje';
  } else if (r.kind === 'doce') {
    sub = r.cost + ' ⭐ · ' + (+r.perDay || 0) + ' por dia · depois de refeição';
  } else {
    sub = r.cost + ' ⭐' + (+r.perDay > 0 ? ' · ' + r.perDay + ' por dia' : '');
    if (r.desc) extra = r.desc;
    if (+r.perDay > 0 && Db.dayInt(d, 'buy_' + r.id) >= +r.perDay) extra = '✅ Já escolhida hoje — amanhã tem outra!';
  }
  inf.appendChild(tv(sub, 13, MUTED, false));
  if (extra) inf.appendChild(tv(extra, 13, PRIMARY, false));
  if (r.kind === 'premio' && +r.cost > 0) {
    var bar = el('div', { height: '8px', borderRadius: '4px', background: '#EDE8F7', marginTop: '6px', overflow: 'hidden' });
    bar.appendChild(el('div', { height: '100%', width: Math.min(100, Math.round(100 * bal / r.cost)) + '%', background: col(ORANGE) }));
    inf.appendChild(bar);
  }
  rr.appendChild(inf);
  var can = r.kind === 'ganhar' || bal >= costFor(r, r.kind === 'app' || r.kind === 'tv' ? Math.min.apply(null, minuteOptions(r).concat([999])) : 1) || (r.kind !== 'app' && r.kind !== 'tv' && bal >= (+r.cost || 0));
  rr.style.opacity = can ? '1' : '0.6';
  press(rr, function () { buy(c, r); });
  return rr;
}
function buy(c, r) {
  var key = Db.today(), d = Db.day(c, key), s = Db.settings(), bal = c.balance || 0;
  var ses = Sessao.get();
  if ((r.kind === 'app' || r.kind === 'tv' || r.kind === 'ganhar') && ses) {
    dialog({ title: '⏳ Já tem um tempo rolando', message: 'Termine (ou encerre) o tempo atual antes de comprar outro.', pos: ['Ver o tempo', function () { go(sessionScreen); }], neg: ['OK'] });
    return;
  }
  if (r.kind === 'app' || r.kind === 'tv') {
    var cap = +s.screenCap || 0, left = cap ? cap - Db.screenUsed(c, key) : 9999;
    if (cap && left <= 0) { Fx.lose(); Fx.say('O tempo de tela de hoje acabou. Que tal brincar ou ler uma história?'); dialog({ title: 'Tela de hoje já acabou 🌙', message: 'O tempo de tela de hoje acabou. Que tal brincar ou ler uma história?', pos: ['OK'] }); return; }
    if (r.kind === 'tv' && +r.dayCap > 0) left = Math.min(left, +r.dayCap - Db.dayInt(d, 'tvMin'));
    if (left <= 0) { Fx.lose(); dialog({ title: 'Tela de hoje já acabou 🌙', message: 'O limite de hoje foi usado. Bora brincar, desenhar ou ler uma história? 📖', pos: ['OK'] }); return; }
    var opts = minuteOptions(r).filter(function (m) { return m <= left && costFor(r, m) <= bal; });
    if (!opts.length) { Fx.lose(); Fx.say('Ainda não dá. Faça mais missões para juntar estrelas!'); toast('Ainda não dá 😊 Faça mais missões para juntar estrelas!'); return; }
    dialog({ title: r.kind === 'tv' ? '📺 Tempo de TV' : '📱 Tempo de app (minutos)', message: r.emoji + ' ' + r.name + ' · você tem ⭐ ' + bal,
      items: opts.map(function (m) { return m + ' min · ' + costFor(r, m) + ' ⭐'; }), neg: ['Cancelar'],
      onItem: function (i) {
        var m = opts[i], cost = costFor(r, m);
        Db.applyDelta(c, key, -cost, r.emoji, r.name + ' (' + m + ' min)', 'compra');
        Db.add(d, r.kind === 'tv' ? 'tvMin' : 'screenMin', m);
        save();
        Sessao.start({ cid: c.id, rid: r.id, kind: r.kind, name: r.name, emoji: r.emoji, mins: m, cost: +r.cost || 0, per: +r.per || 1, start: Date.now(), end: Date.now() + m * 60000 });
        Fx.coin();
        Fx.say(r.kind === 'tv' ? 'Pode ligar a TV! Você tem ' + m + ' minutos.' : 'Divirta-se! Você tem ' + m + ' minutos de ' + r.name + '.');
        go(sessionScreen);
      } });
    return;
  }
  if (r.kind === 'ganhar') {
    if (+r.perDay > 0 && Db.dayInt(d, 'earn_' + r.id) >= +r.perDay) { dialog({ title: r.emoji + ' ' + r.name, message: 'As estrelas de hoje já foram ganhas — pode usar à vontade!', pos: ['OK'] }); return; }
    if (+r.maxStars > 0 && Db.dayInt(d, 'earnStars_' + r.id) >= +r.maxStars) { dialog({ title: r.emoji + ' ' + r.name, message: 'Você chegou no máximo de estrelas de hoje no ' + r.name + '. Pode usar à vontade! As estrelas de hoje você já ganhou.', pos: ['OK'] }); return; }
    if (r.countsScreen && +s.screenCap > 0 && Db.screenUsed(c, key) >= +s.screenCap) { dialog({ title: 'Tela de hoje já acabou 🌙', message: 'O tempo de tela de hoje acabou. Amanhã tem mais!', pos: ['OK'] }); return; }
    var mm = +r.minMinutes || +r.note || 5;
    Sessao.start({ cid: c.id, rid: r.id, kind: 'ganhar', name: r.name, emoji: r.emoji, block: mm, cost: +r.cost || 0, start: Date.now() });
    Fx.coin(); Fx.say('Vamos lá! A cada ' + mm + ' minutos você ganha ' + r.cost + ' estrelas.');
    go(sessionScreen);
    return;
  }
  if (bal < (+r.cost || 0)) { Fx.lose(); Fx.say('Ainda não dá. Faça mais missões para juntar estrelas!'); toast('Ainda não dá 😊 Faça mais missões para juntar estrelas!'); return; }
  if (r.kind === 'doce') {
    if (+r.perDay > 0 && Db.dayInt(d, 'buy_' + r.id) >= +r.perDay) { toast('Os docinhos de hoje já acabaram. Amanhã tem mais!'); Fx.say('Os docinhos de hoje já acabaram. Amanhã tem mais!'); return; }
    if (Db.countMealsDone(c, key) <= Db.dayInt(d, 'buy_' + r.id)) {
      Fx.say('Primeiro a refeição, depois o docinho!');
      dialog({ title: '🍽️ Primeiro a refeição', message: 'O docinho libera depois que os pais marcarem a refeição como feita (café, almoço, lanche ou jantar).', pos: ['OK'] });
      return;
    }
    confirmDlg(r.emoji + ' ' + r.name, 'Trocar ' + r.cost + ' ⭐ por ' + r.name + '?', 'Trocar', function () {
      Db.applyDelta(c, key, -r.cost, r.emoji, r.name, 'compra'); Db.add(d, 'buy_' + r.id, 1); save(); refresh();
      Fx.win(); Fx.say('Oba! Mostre para o papai ou a mamãe para pegar o docinho.');
      dialog({ title: '🍬', message: 'Oba! Mostre para o papai ou a mamãe para pegar o docinho.', pos: ['OK'] });
    });
    return;
  }
  // prêmio
  if (+r.perDay > 0 && Db.dayInt(d, 'buy_' + r.id) >= +r.perDay) { toast('A surpresa de hoje já foi escolhida. Amanhã tem outra!'); return; }
  Fx.say('Uau! Chame o papai ou a mamãe para confirmar o prêmio!');
  dialog({ title: r.emoji + ' ' + r.name, message: 'Uau! Chame o papai ou a mamãe para confirmar o prêmio!' + (r.desc ? '\n\n' + r.desc : '') + '\n\n' + r.cost + ' ⭐', neg: ['Agora não'],
    pos: ['🔒 Pais confirmam', function () { pin(function () {
      Db.applyDelta(c, key, -r.cost, r.emoji, r.name, 'compra'); Db.add(d, 'buy_' + r.id, 1); save(); refresh();
      Fx.win(); Fx.confetti(); Fx.say('Parabéns, ' + c.name + '! Você conquistou: ' + r.name);
      toast('Parabéns! Você conquistou: ' + r.name);
    }); }] });
}

// ------------------------------------------------------------------ cronômetro (SessionService + TimeUpActivity)
var Sessao = (function () {
  var K = 'heroi_sessao', wake = null, loopT = null, alarmT = null, alarmUntil = 0;
  function get() { try { return JSON.parse(localStorage.getItem(K) || 'null'); } catch (e) { return null; } }
  function set(s) { try { if (s) localStorage.setItem(K, JSON.stringify(s)); else localStorage.removeItem(K); } catch (e) { } }
  function lock() {
    try { if (navigator.wakeLock && document.visibilityState === 'visible' && !wake) navigator.wakeLock.request('screen').then(function (w) { wake = w; w.addEventListener('release', function () { wake = null; }); }, function () { }); } catch (e) { }
  }
  function unlock() { try { if (wake) wake.release(); } catch (e) { } wake = null; }
  function stopAlarm() { if (alarmT) clearInterval(alarmT); alarmT = null; }
  function ring() {
    stopAlarm(); alarmUntil = Date.now() + 90000;
    Fx.alarm();
    alarmT = setInterval(function () { if (Date.now() > alarmUntil || document.visibilityState !== 'visible') { stopAlarm(); return; } Fx.alarm(); }, 2600);
  }
  function tick() {
    var s = get();
    if (!s) { unlock(); return; }
    if (s.kind !== 'ganhar') lock();
    if (document.visibilityState !== 'visible' || s.kind === 'ganhar') { updateView(); return; }
    var left = (s.end - Date.now()) / 1000;
    if (left <= 30 && left > 0 && !s.warned) {
      s.warned = true; set(s);
      Fx.warn(); setTimeout(function () { Fx.say('Atenção! Faltam trinta segundos para acabar o tempo.'); }, 800);
      toast('⏰ Faltam 30 segundos de ' + s.name + '!');
    }
    if (left <= 0 && !s.ended) {
      s.ended = true; s.warned = true; set(s);
      ring();
      setTimeout(function () { Fx.say('Acabou o tempo! Combinado é combinado.'); }, 1800);
      if (!(current && current.render === sessionScreen)) go(sessionScreen);
    }
    updateView();
  }
  var view = null;
  function updateView() { if (view && view.isConnected && view.upd) view.upd(); }
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') { var s = get(); if (s && s.ended && !s.ack) ring(); tick(); } });
  return {
    get: get,
    start: function (s) { set(s); lock(); if (!loopT) loopT = setInterval(tick, 1000); },
    boot: function () { if (!loopT) loopT = setInterval(tick, 1000); var s = get(); if (s && s.kind !== 'ganhar' && Date.now() >= s.end && !s.ack) { s.ended = true; set(s); setTimeout(function () { go(sessionScreen); ring(); }, 300); } },
    finish: function () { stopAlarm(); unlock(); set(null); },
    ack: function () { stopAlarm(); var s = get(); if (s) { s.ack = true; set(null); } unlock(); },
    ring: ring, stopAlarm: stopAlarm,
    bind: function (v) { view = v; }
  };
})();
function sessionScreen() {
  var s = Sessao.get();
  if (!s) { return mainScreenOrBack(); }
  var c = Db.child(s.cid);
  var p = page(s.kind === 'ganhar' ? '📚 Ganhe estrelas' : (s.kind === 'tv' ? '📺 Tempo de TV' : '⏳ Tempo de ' + s.name), true), b = p.body;
  var big = card({ alignItems: 'center', background: grad(PRIMARY, PRIMARY2) });
  big.appendChild(tv(s.emoji, 64, WHITE, false));
  var clock = tv('', 64, WHITE, true); big.appendChild(clock);
  var sub = tv('', 18, WHITE, false); sub.style.textAlign = 'center'; big.appendChild(sub);
  b.appendChild(big);
  var msg = tv('', 18, TEXT, true); msg.style.textAlign = 'center'; msg.style.margin = '4px 8px 12px'; b.appendChild(msg);
  var acts = colBox({ gap: '10px' }); b.appendChild(acts);
  if (s.kind !== 'ganhar') b.appendChild(aviso(AVISO_ALARME + '\n\nDeixe esta tela aberta: o celular fica com a tela acesa enquanto o tempo corre. Se ele usar outro app neste mesmo iPhone, o alarme só toca quando o Pequeno Herói voltar para a tela.'));
  else b.appendChild(note('O tempo conta mesmo com outro app aberto. No fim, os pais confirmam com a senha e as estrelas entram.'));
  var mode = '';
  function upd() {
    var now = Date.now(), st = Sessao.get();
    if (!st) return;
    if (st.kind === 'ganhar') {
      var el2 = Math.floor((now - st.start) / 1000), blocks = Math.floor(el2 / 60 / st.block);
      clock.textContent = mmss(el2);
      var r = Db.rewardById(c, st.rid) || {};
      var cap = earnCap(c, r);
      var stars = Math.min(blocks * st.cost, cap);
      sub.textContent = 'Vamos lá! A cada ' + st.block + ' minutos você ganha ' + st.cost + ' ⭐\n' + (stars > 0 ? '⭐ ' + stars + ' até agora' : 'Próxima estrela em ' + mmss(st.block * 60 - el2 % (st.block * 60)));
      msg.textContent = stars > 0 ? 'Muito bem! Pode continuar 📖' : 'Continue! As estrelas já estão contando.';
      if (mode !== 'g') { mode = 'g'; acts.innerHTML = '';
        acts.appendChild(button('✅ Terminar (pais confirmam)', GREEN, function () { pin(function () { endEarn(c); }); }));
        var x = button('Cancelar sem estrelas', MUTED, function () { confirmDlg('Cancelar?', 'O tempo para e nenhuma estrela entra.', 'Cancelar o tempo', function () { Sessao.finish(); back(); }); }); acts.appendChild(x);
      }
      return;
    }
    var left = (st.end - now) / 1000;
    if (left > 0) {
      clock.textContent = mmss(left);
      sub.textContent = st.mins + ' min · termina às ' + hhmm(st.end);
      msg.textContent = left <= 30 ? '⏰ Faltam 30 segundos!' : (st.kind === 'tv' ? 'O celular está marcando o tempo. Ele toca o alarme 30 segundos antes e quando acabar — aí é hora de desligar a TV. 💛' : 'O tempo comprado com estrelas está correndo');
      if (mode !== 'r') { mode = 'r'; acts.innerHTML = '';
        acts.appendChild(button('⏹️ Encerrar agora (devolve minutos)', RED, function () { pin(function () { endEarly(c); }); }));
      }
    } else {
      clock.textContent = '0:00';
      sub.textContent = '⏰ Acabou o tempo de ' + st.name + '!';
      msg.textContent = (st.kind === 'tv' ? 'Hora de desligar a TV 📺\n' : '') + 'Combinado é combinado.\nVocê foi um herói! 💛';
      if (mode !== 'e') { mode = 'e'; acts.innerHTML = '';
        if (!Fx.ok()) acts.appendChild(button('🔊 Tocar o alarme', ORANGE, function () { Sessao.ring(); }));
        acts.appendChild(button('👍 Combinado!', GREEN, function () { Sessao.ack(); Fx.win(); home(); }));
      }
    }
  }
  upd();
  p.upd = upd;
  Sessao.bind(p);
  return p;
}
function mainScreenOrBack() { setTimeout(function () { back(); }, 0); return colBox({}); }
function earnCap(c, r) {
  var d = Db.peekDay(c, Db.today()), cap = 1e9;
  if (+r.maxStars > 0) cap = +r.maxStars - Db.dayInt(d, 'earnStars_' + r.id);
  if (!r.repeat) cap = Math.min(cap, +r.cost || 0);
  return Math.max(0, cap);
}
function endEarn(c) {
  var s = Sessao.get(); if (!s) return;
  var key = Db.today(), d = Db.day(c, key), r = Db.rewardById(c, s.rid) || { id: s.rid, cost: s.cost };
  var minutes = Math.floor((Date.now() - s.start) / 60000), blocks = Math.floor(minutes / s.block);
  var stars = Math.min(blocks * s.cost, earnCap(c, r));
  if (r.countsScreen && minutes > 0) Db.add(d, 'learnMin', minutes);
  Sessao.finish();
  if (stars > 0) {
    Db.applyDelta(c, key, stars, s.emoji, s.name + ' (' + minutes + ' min)', 'ganhar');
    Db.add(d, 'earn_' + r.id, 1); Db.add(d, 'earnStars_' + r.id, stars);
    save(); celebrate(c, stars);
  } else { save(); toast('Ainda não completou ' + s.block + ' minutos.'); }
  back();
}
function endEarly(c) {
  var s = Sessao.get(); if (!s) return;
  var key = Db.today(), d = Db.day(c, key), leftMin = Math.floor((s.end - Date.now()) / 60000);
  Sessao.finish();
  if (leftMin > 0) {
    var refund = Math.floor(leftMin * s.cost / s.per);
    if (refund > 0) Db.applyDelta(c, key, refund, '↩️', 'Devolução: ' + leftMin + ' min de ' + s.name, 'reembolso');
    var k = s.kind === 'tv' ? 'tvMin' : 'screenMin'; d[k] = Math.max(0, (+d[k] || 0) - leftMin);
    save();
    toast('↩️ Devolução: ' + leftMin + ' min de ' + s.name + (refund > 0 ? ' · +' + refund + ' ⭐' : ''));
  }
  back();
}

// ------------------------------------------------------------------ área dos pais (ParentActivity)
function parentScreen(cid) {
  var c = Db.child(cid); if (!c) return mainScreen();
  var lb = row({ background: col(0xFF0C1E3E), border: '1.5px solid ' + col(0xFF7CC3F5), borderRadius: '16px', padding: '7px 10px' });
  lb.appendChild(tv(F.ativo() ? '👥 Ao vivo' : '👥 Família ao vivo', 13, WHITE, true));
  press(lb, liveMenu);
  var p = page('Área dos pais', true, lb), b = p.body;
  var hc = row({ margin: '0 0 12px' }); hc.appendChild(avatarEl(c, 60));
  var hi = colBox({ marginLeft: '12px' }); hi.appendChild(tv(c.name, 22, TEXT, true)); hi.appendChild(tv('⭐ ' + (c.balance || 0), 18, ORANGE, true)); hc.appendChild(hi);
  b.appendChild(hc);
  var g = el('div', { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', margin: '0 0 12px' });
  function tile(e, t, color, fn) {
    var x = colBox({ background: col(color), borderRadius: '20px', padding: '14px 12px', minHeight: '96px', justifyContent: 'space-between', boxShadow: '0 3px 0 rgba(0,0,0,.12)' });
    x.appendChild(tv(e, 30, WHITE, false)); x.appendChild(tv(t, 15, WHITE, true));
    press(x, fn); g.appendChild(x);
  }
  tile('⭐', 'Dar bônus / tirar estrela agora', GREEN, function () { bonusDialog(c); });
  tile('✍️', 'Bônus livre (digitar estrelas)', 0xFFD9480F, function () { freeBonus(c); });
  tile('📋', 'Tarefas e rotina', PRIMARY, function () { go(function () { return tasksScreen(cid); }); });
  tile('🛒', 'Loja e prêmios', ORANGE, function () { go(function () { return rewardsScreen(cid); }); });
  tile('🌟', 'Atividades extras', 0xFF2E9E6B, function () { go(function () { return pointsScreen(cid, 'extras'); }); });
  tile('🙈', 'Perdas', RED, function () { go(function () { return pointsScreen(cid, 'penalties'); }); });
  tile('📜', 'Histórico e fotos', BLUE, function () { go(function () { return historyScreen(cid); }); });
  tile('🌙', 'Fechar o dia', 0xFF3B2A7A, function () { closeDay(c, Db.today()); });
  tile('⚙️', 'Regras e senha', 0xFF5A5470, function () { go(rulesScreen); });
  tile('💡', 'Dicas da especialista', 0xFFC77700, function () { go(tipsScreen); });
  tile('📤', 'Enviar estrelas p/ outro celular', 0xFF1F7A8C, function () { sendMenu(c); });
  tile('📥', 'Receber do outro celular', 0xFF2E8B57, function () { go(function () { return receiveScreen(''); }); });
  tile('👤', 'Perfil e foto', PRIMARY2, function () { go(function () { return profileScreen(cid); }); });
  b.appendChild(g);
  b.appendChild(aviso(AVISO_ALARME));
  return p;
}

// ---- tarefas
var DOW = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
function daysText(m) {
  m = +m || 0;
  if ((m & Db.TODOS) === Db.TODOS) return 'todos os dias';
  if (m === Db.SEG_SEX) return 'seg–sex';
  var a = []; for (var i = 0; i < 7; i++) if (m & (1 << (i + 1))) a.push(DOW[i].toLowerCase());
  return a.join(', ') || 'nenhum dia';
}
function tasksScreen(cid) {
  var c = Db.child(cid), p = page('📋 Tarefas e rotina', true), b = p.body;
  b.appendChild(note('Toque para editar. ⭐ = importante · 📷 = pede foto · 🍽️ = refeição (libera docinho) · 🎈 = momento livre (sem cobrança). No iPhone, a tarefa que passou do horário aparece como "esperando os pais" na tela da criança ' + (Db.settings().askDelay || 15) + ' min depois do horário.'));
  var add = button('➕ Nova tarefa', GREEN, function () { go(function () { return taskEdit(cid, null); }); }); add.style.marginBottom = '12px'; b.appendChild(add);
  (c.tasks || []).slice().sort(function (x, y) { return Db.mins(x.time) - Db.mins(y.time); }).forEach(function (t) {
    var r = row({ background: '#fff', borderRadius: '18px', padding: '10px 12px', margin: '0 0 8px', opacity: t.active === false ? '0.5' : '1' });
    var tm = tv(t.time, 14, MUTED, true); tm.style.width = '48px'; r.appendChild(tm);
    r.appendChild(tv(t.emoji, 26, TEXT, false));
    var inf = colBox({ flex: '1', marginLeft: '10px' });
    inf.appendChild(tv(t.name, 16, TEXT, true));
    var tag = t.type === 'livre' ? '🎈 livre' : '+' + (t.gain || 0) + (t.loss ? ' / −' + t.loss : '') + ' ⭐' + (t.important ? ' · ⭐' : '') + (t.photo ? ' · 📷' : '') + (t.meal ? ' · 🍽️' : '') + (t.allDay ? ' · 💧' : '');
    inf.appendChild(tv(tag + ' · ' + daysText(t.days) + (t.active === false ? ' · desligada' : ''), 13, MUTED, false));
    r.appendChild(inf);
    press(r, function () { go(function () { return taskEdit(cid, t.id); }); });
    b.appendChild(r);
  });
  return p;
}
function check(text, on, fn) {
  var r = row({ padding: '8px 0' }), x = document.createElement('input'); x.type = 'checkbox'; x.checked = !!on; x.className = 'chk';
  x.addEventListener('change', function () { fn(x.checked); });
  var t = tv(text, 16, TEXT, false); t.style.marginLeft = '10px'; t.style.flex = '1';
  r.appendChild(x); r.appendChild(t); press(t, function () { x.checked = !x.checked; fn(x.checked); });
  return r;
}
function numInput(v) { var e = input('', v == null ? '' : String(v)); e.inputMode = 'numeric'; e.setAttribute('pattern', '[0-9]*'); return e; }
function taskEdit(cid, tid) {
  var c = Db.child(cid), t0 = tid ? Db.taskById(c, tid) : null, st = current.opts;
  if (!st.t) st.t = t0 ? J.copy(t0) : { id: Db.nextId('t'), time: '08:00', emoji: '⭐', name: '', type: 'tarefa', important: false, photo: false, meal: false, gain: 3, loss: 0, days: Db.SEG_SEX, active: true, allDay: false };
  var t = st.t, p = page(t0 ? 'Editar tarefa' : 'Nova tarefa', true), b = p.body, cc = card();
  cc.appendChild(label('Horário')); var hr = input('', t.time); hr.type = 'time'; hr.style.minHeight = '44px'; hr.addEventListener('change', function () { if (hr.value) t.time = hr.value; }); cc.appendChild(hr);
  cc.appendChild(label('Ícone (emoji)')); var em = input('', t.emoji); em.addEventListener('input', function () { t.emoji = em.value.trim() || '⭐'; }); cc.appendChild(em);
  cc.appendChild(label('Nome')); var nm = input('', t.name); nm.addEventListener('input', function () { t.name = nm.value; }); cc.appendChild(nm);
  cc.appendChild(check('Momento livre 🎈 (sem pergunta, sem pontos)', t.type === 'livre', function (v) { t.type = v ? 'livre' : 'tarefa'; }));
  cc.appendChild(label('Estrelas se fizer')); var gn = numInput(t.gain); gn.addEventListener('input', function () { t.gain = parseInt(gn.value, 10) || 0; }); cc.appendChild(gn);
  cc.appendChild(label('Estrelas que perde se não fizer (0 = não perde)')); var ls = numInput(t.loss); ls.addEventListener('input', function () { t.loss = parseInt(ls.value, 10) || 0; }); cc.appendChild(ls);
  cc.appendChild(check('⭐ Importante', t.important, function (v) { t.important = v; }));
  cc.appendChild(check('📷 Precisa de foto para confirmar', t.photo, function (v) { t.photo = v; }));
  cc.appendChild(check('🍽️ É refeição (libera docinho)', t.meal, function (v) { t.meal = v; }));
  cc.appendChild(check('💧 Desafio do dia todo (apurado no horário acima)', t.allDay, function (v) { t.allDay = v; }));
  cc.appendChild(label('Dias'));
  var dr = row({ flexWrap: 'wrap', gap: '6px' });
  DOW.forEach(function (n, i) {
    var bit = 1 << (i + 1), on = (t.days & bit) !== 0, x = tv(n, 14, on ? WHITE : TEXT, true);
    x.style.padding = '8px 10px'; round(x, on ? PRIMARY : 0xFFEDE8F7, 12);
    press(x, function () { t.days ^= bit; refresh(); }); dr.appendChild(x);
  });
  cc.appendChild(dr);
  var qr = row({ gap: '8px', marginTop: '8px' });
  [['seg–sex', Db.SEG_SEX], ['todos', Db.TODOS]].forEach(function (q) { var x = tv(q[0], 14, PRIMARY, true); x.style.padding = '6px 10px'; round(x, 0xFFF1EBFF, 12); press(x, function () { t.days = q[1]; refresh(); }); qr.appendChild(x); });
  cc.appendChild(qr);
  cc.appendChild(check('Ativa', t.active !== false, function (v) { t.active = v; }));
  b.appendChild(cc);
  b.appendChild(button('💾 Salvar', GREEN, function () {
    if (!(t.name || '').trim()) { toast('Digite o nome'); return; }
    t.name = t.name.trim();
    if (t0) { for (var k in t) t0[k] = t[k]; } else c.tasks.push(t);
    save(); back();
  }));
  if (t0) { var del = button('🗑️ Excluir', RED, function () { confirmDlg('Excluir tarefa?', t0.emoji + ' ' + t0.name, 'Excluir', function () { c.tasks.splice(c.tasks.indexOf(t0), 1); save(); back(); }); }); del.style.marginTop = '12px'; b.appendChild(del); }
  return p;
}

// ---- loja
var KINDS = [['app', '📱 App: tempo de tela (cronômetro)'], ['tv', '📺 Tempo de TV (só cronômetro)'], ['doce', '🍬 Docinho'], ['premio', '🎁 Prêmio (passeio, brinquedo…)'], ['ganhar', '📚 Ganhe estrelas (ex.: leitura)']];
function rewardsScreen(cid) {
  var c = Db.child(cid), p = page('🛒 Loja e prêmios', true), b = p.body;
  b.appendChild(note('📱 App e 📺 TV: troca estrelas por minutos com cronômetro e alarme (no iPhone o app não abre nem fecha outros apps). 🍬 Doce: limite por dia e só depois de refeição. 🎁 Prêmio: os pais confirmam com a senha. 📚 Ganhar: o cronômetro conta o tempo e os pais confirmam as estrelas (com limite por dia). Teto de tela hoje: ' + (Db.settings().screenCap || 0) + ' min.'));
  var add = button('➕ Novo item da loja', GREEN, function () { go(function () { return rewardEdit(cid, null); }); }); add.style.marginBottom = '12px'; b.appendChild(add);
  (c.rewards || []).forEach(function (r) {
    var rr = row({ background: '#fff', borderRadius: '18px', padding: '10px 12px', margin: '0 0 8px', opacity: r.active === false ? '0.5' : '1' });
    rr.appendChild(tv(r.emoji, 26, TEXT, false));
    var inf = colBox({ flex: '1', marginLeft: '10px' }); inf.appendChild(tv(r.name, 16, TEXT, true));
    var k = KINDS.filter(function (x) { return x[0] === r.kind; })[0];
    inf.appendChild(tv((k ? k[1] : r.kind) + ' · ' + r.cost + ' ⭐' + (r.active === false ? ' · desligado' : ''), 13, MUTED, false));
    rr.appendChild(inf);
    press(rr, function () { go(function () { return rewardEdit(cid, r.id); }); });
    b.appendChild(rr);
  });
  return p;
}
function rewardEdit(cid, rid) {
  var c = Db.child(cid), r0 = rid ? Db.rewardById(c, rid) : null, st = current.opts;
  if (!st.r) st.r = r0 ? J.copy(r0) : { id: Db.nextId('r'), emoji: '🎁', name: '', kind: 'premio', pkg: '', match: '', cost: 10, per: 1, perDay: 0, maxPer: 0, dayCap: 0, active: true, note: '', desc: '' };
  var r = st.r, p = page(r0 ? 'Editar item' : 'Novo item', true), b = p.body, cc = card();
  function num(lbl, k) { cc.appendChild(label(lbl)); var e = numInput(r[k] || 0); e.addEventListener('input', function () { r[k] = parseInt(e.value, 10) || 0; }); cc.appendChild(e); }
  cc.appendChild(label('Ícone (emoji)')); var em = input('', r.emoji); em.addEventListener('input', function () { r.emoji = em.value.trim() || '🎁'; }); cc.appendChild(em);
  cc.appendChild(label('Nome')); var nm = input('', r.name); nm.addEventListener('input', function () { r.name = nm.value; }); cc.appendChild(nm);
  cc.appendChild(label('Tipo'));
  var sel = document.createElement('select'); sel.className = 'inp';
  KINDS.forEach(function (k) { var o = document.createElement('option'); o.value = k[0]; o.textContent = k[1]; if (k[0] === r.kind) o.selected = true; sel.appendChild(o); });
  sel.addEventListener('change', function () { r.kind = sel.value; refresh(); }); cc.appendChild(sel);
  if (r.kind === 'app' || r.kind === 'tv') {
    num('Estrelas por vez', 'cost'); num('Minutos que essas estrelas compram', 'per');
    num('Máximo de minutos por compra (TV/app · 0 = sem limite)', 'maxPer');
    if (r.kind === 'tv') num('Máximo de minutos de TV por dia (0 = só o teto de tela)', 'dayCap');
  } else if (r.kind === 'ganhar') {
    num('Estrelas ganhas a cada bloco', 'cost'); num('Minutos mínimos de uso para ganhar (só "ganhar")', 'minMinutes');
    num('Vezes por dia (0 = sem limite)', 'perDay'); num('Máximo de estrelas por dia (0 = sem limite)', 'maxStars');
    cc.appendChild(check('🔁 Repete (ganha a cada bloco)', !!r.repeat, function (v) { r.repeat = v; }));
    cc.appendChild(check('📱 Conta no tempo de tela', !!r.countsScreen, function (v) { r.countsScreen = v; }));
  } else {
    num('Estrelas', 'cost'); num('Por dia (0 = sem limite)', 'perDay');
    if (r.kind === 'premio') { cc.appendChild(label('Descrição (aparece na loja)')); var ds = input('', r.desc); ds.addEventListener('input', function () { r.desc = ds.value; }); cc.appendChild(ds); }
  }
  cc.appendChild(check('Ativo', r.active !== false, function (v) { r.active = v; }));
  b.appendChild(cc);
  b.appendChild(button('💾 Salvar', GREEN, function () {
    if (!(r.name || '').trim()) { toast('Digite o nome'); return; }
    r.name = r.name.trim(); if (r.kind === 'ganhar') r.note = String(r.minMinutes || 5);
    if (r0) { for (var k in r) r0[k] = r[k]; } else c.rewards.push(r);
    save(); back();
  }));
  if (r0) { var del = button('🗑️ Excluir', RED, function () { confirmDlg('Excluir item?', r0.emoji + ' ' + r0.name, 'Excluir', function () { c.rewards.splice(c.rewards.indexOf(r0), 1); save(); back(); }); }); del.style.marginTop = '12px'; b.appendChild(del); }
  return p;
}

// ---- extras e perdas
function pointsScreen(cid, which) {
  var c = Db.child(cid), extras = which === 'extras', arr = c[which] || (c[which] = []);
  var p = page(extras ? '🌟 Atividades extras' : '🙈 Perdas', true), b = p.body;
  b.appendChild(note(extras ? 'Coisas boas fora da rotina que valem estrelas. Use na tela da criança no botão ⭐ ±.'
    : 'Combinados quebrados que tiram estrelas. Há um limite de perdas por dia (Regras). Dica: avise antes ("se continuar, perde 1 estrela") e aplique com calma.'));
  function edit(i) {
    var e = i >= 0 ? arr[i] : { emoji: extras ? '🌟' : '🙈', name: '', pts: extras ? 3 : 2 };
    var bx = dialogBox(); bx.appendChild(label('Ícone (emoji)')); var em = input('', e.emoji); bx.appendChild(em);
    bx.appendChild(label('Nome')); var nm = input('', e.name); bx.appendChild(nm);
    bx.appendChild(label('Estrelas')); var pt = numInput(e.pts); bx.appendChild(pt);
    dialog({ title: i >= 0 ? 'Editar' : '➕ Adicionar', view: bx,
      neu: i >= 0 ? ['Excluir', function () { arr.splice(i, 1); save(); refresh(); }, RED] : null, neg: ['Cancelar'],
      pos: ['Salvar', function () { var n = nm.value.trim(); if (!n) { toast('Digite o nome'); return; } var o = { emoji: em.value.trim() || e.emoji, name: n, pts: Math.max(1, parseInt(pt.value, 10) || 1) }; if (i >= 0) arr[i] = o; else arr.push(o); save(); refresh(); }] });
  }
  var add = button('➕ Adicionar', GREEN, function () { edit(-1); }); add.style.marginBottom = '12px'; b.appendChild(add);
  arr.forEach(function (e, i) {
    var r = row({ background: '#fff', borderRadius: '18px', padding: '12px', margin: '0 0 8px' });
    var t = tv(e.emoji + '  ' + e.name, 16, TEXT, false); t.style.flex = '1'; r.appendChild(t);
    r.appendChild(tv((extras ? '+' : '−') + e.pts + ' ⭐', 16, extras ? GREEN : RED, true));
    press(r, function () { edit(i); }); b.appendChild(r);
  });
  return p;
}

// ---- regras
function rulesScreen() {
  var s = Db.settings(), p = page('⚙️ Regras e senha', true), b = p.body, cc = card(), v = {};
  function num(lbl, k) { cc.appendChild(label(lbl)); var e = numInput(s[k]); v[k] = e; cc.appendChild(e); }
  cc.appendChild(label('Senha da área dos pais (PIN)')); var pn = numInput(s.pin); pn.type = 'password'; cc.appendChild(pn);
  num('Teto de tela por dia em minutos (TV, apps e inglês)', 'screenCap');
  num('Máximo de estrelas perdidas por comportamento no dia', 'maxPenalty');
  num('Minutos depois do horário para a tarefa aparecer como "esperando os pais"', 'askDelay');
  cc.appendChild(label('Horário do fechamento do dia')); var ct = input('', s.closeTime || '21:00'); ct.type = 'time'; ct.style.minHeight = '44px'; cc.appendChild(ct);
  var neg = !!s.allowNegative; cc.appendChild(check('Permitir saldo negativo (não recomendado)', neg, function (x) { neg = x; }));
  b.appendChild(cc);
  b.appendChild(button('💾 Salvar regras', GREEN, function () {
    var np = pn.value.trim();
    if (!/^\d{4,}$/.test(np)) { toast('Use pelo menos 4 números'); return; }
    s.pin = np; ['screenCap', 'maxPenalty', 'askDelay'].forEach(function (k) { s[k] = parseInt(v[k].value, 10) || 0; });
    s.closeTime = ct.value || '21:00'; s.allowNegative = neg;
    save(); toast('Regras salvas ✅'); back();
  }));
  return p;
}

// ---- histórico
function historyScreen(cid) {
  var c = Db.child(cid), p = page('📜 Histórico', true), b = p.body;
  var keys = Object.keys(c.days || {}).sort().reverse();
  if (!keys.length) b.appendChild(note('Ainda não há dias registrados.'));
  keys.forEach(function (k) {
    var d = c.days[k], sm = Db.summary(c, k), cc = card();
    var dt = Db.parseKey(k);
    cc.appendChild(tv(DIAS[dt.getDay()] + ', ' + fmtDate(k), 17, TEXT, true));
    cc.appendChild(tv('+' + sm.gain + ' · ' + sm.loss + ' ⭐' + (d.closed ? ' · 🌙 ' + ({ guardar: 'guardou', metade: 'metade', zerar: 'zerou' }[d.closed] || '') : ''), 14, MUTED, false));
    (d.events || []).forEach(function (e) {
      var r = row({ padding: '4px 0' });
      var t = tv((e.t || '') + '  ' + (e.e || '') + ' ' + (e.l || ''), 14, TEXT, false); t.style.flex = '1'; r.appendChild(t);
      if (e.d) r.appendChild(tv((e.d > 0 ? '+' : '') + e.d, 14, e.d > 0 ? GREEN : RED, true));
      cc.appendChild(r);
    });
    var fotos = Object.keys(d.tasks || {}).filter(function (id) { return d.tasks[id].p; });
    if (fotos.length) {
      var fr = row({ flexWrap: 'wrap', gap: '8px', marginTop: '8px' });
      fotos.forEach(function (id) {
        var t = Db.taskById(c, id), x = tv('📷 ' + (t ? t.name : id), 13, PRIMARY, true); x.style.padding = '6px 10px'; round(x, 0xFFF1EBFF, 12);
        press(x, function () { showPhoto(d.tasks[id].p); }); fr.appendChild(x);
      });
      cc.appendChild(fr);
    }
    if (!d.closed && k === Db.today()) { var cb = button('🌙 Abrir fechamento deste dia', 0xFF3B2A7A, function () { closeDay(c, k); }); cb.style.marginTop = '10px'; cc.appendChild(cb); }
    b.appendChild(cc);
  });
  return p;
}

// ---- fechamento do dia (CloseDayActivity)
function closeDue(c) {
  var key = Db.today(), d = Db.peekDay(c, key), now = new Date();
  return !(d && d.closed) && now.getHours() * 60 + now.getMinutes() >= Db.mins(Db.settings().closeTime || '21:00');
}
function closeBanner(c, p) {
  var bn = row({ position: 'absolute', left: '12px', right: '12px', top: 'calc(54px + env(safe-area-inset-top))', background: col(0xFF3B2A7A), color: '#fff', borderRadius: '16px', padding: '12px 14px', zIndex: 20, boxShadow: '0 4px 12px rgba(0,0,0,.25)' });
  bn.appendChild(tv('🌙 Fechar o dia do ' + c.name + ' (pais)', 15, WHITE, true));
  press(bn, function () { pin(function () { closeDay(c, Db.today()); }); });
  p.appendChild(bn);
}
function closeDay(c, key) {
  var d = Db.day(c, key), sm = Db.summary(c, key), bal = c.balance || 0;
  if (d.closed) { toast('Este dia já foi fechado.'); return; }
  function fim(choice, delta, label, emoji) {
    if (delta) Db.applyDelta(c, key, delta, emoji, label, 'fechamento');
    else d.events.push({ t: Db.nowHHMM(), e: emoji, l: label, d: 0, k: 'fechamento', raw: 0 });
    d.closed = choice; save(); refresh();
    Fx.win(); Fx.say('Boa noite, ' + c.name + '! Amanhã tem mais aventura.');
  }
  dialog({ title: '💭 E as estrelas de hoje?', message: c.name + ' · hoje: +' + sm.gain + ' · ' + sm.loss + '\nSaldo: ' + bal + ' ⭐. Guardar para amanhã ou começar do zero?\n\nSugestão: guarde as estrelas na maioria dos dias — juntar para algo maior ensina a esperar. Zerar funciona melhor como "recomeço" combinado, nunca como castigo extra. Termine sempre lembrando de algo bom que ele fez hoje. 💛',
    items: ['💰 Guardar tudo para amanhã', '✂️ Guardar metade', '🔄 Começar do zero amanhã'], neg: ['Agora não'],
    onItem: function (i) {
      if (i === 0) fim('guardar', 0, 'estrelas guardadas para amanhã 💰', '🌙');
      else if (i === 1) fim('metade', -Math.floor(bal / 2), 'metade guardada ✂️', '✂️');
      else fim('zerar', -bal, 'começa do zero amanhã 🔄', '🔄');
    } });
}

// ---- dicas
function tipsScreen() {
  var p = page('💡 Dicas da especialista', true), b = p.body;
  [['🎯 Elogie o esforço, na hora', 'Com 5 anos, o reforço funciona quando é imediato e específico: "Você guardou todos os carrinhos sozinho!" vale mais que "bom menino". A estrela é o símbolo; o abraço e a palavra são o prêmio de verdade.'],
   ['🗣️ Avise antes de tirar', 'Antes de tirar estrela, dê um aviso calmo e claro: "Se continuar na TV, perde 1 estrela". Cumpra sem sermão. Nunca tire estrelas por emoções (choro, medo) — só por combinados.'],
   ['⚖️ Mais ganhos que perdas', 'Mantenha pelo menos 3 a 5 elogios para cada correção. Por isso o app tem limite de perdas por dia e o saldo não fica negativo: criança "no vermelho" desiste do jogo.'],
   ['🎈 Brincar não é tarefa', 'Os horários de brincar ficam como "momento livre": brincar é necessidade, não obrigação. Assim ele não aprende que brincar é algo que se cobra.'],
   ['🍽️ Comida não é moeda', 'O docinho fica limitado e depois da refeição, mas evite usar comida como prêmio principal ou castigo. Valorize o prato vazio pelo esforço, sem forçar quantidade.'],
   ['📱 Tela com teto', 'Para 2–5 anos, a Sociedade Brasileira de Pediatria e a OMS recomendam até 1 hora de tela por dia, com conteúdo adequado e um adulto por perto. O teto do app vem em 60 min. Prefira YouTube Kids; Instagram é para maiores de 13 anos.'],
   ['😴 Nada de tela antes de dormir', 'Evite tempo de tela na última 1 hora antes de dormir. A rotina da noite (jantar, livro, cama) ajuda o sono — a leitura vale estrela sozinha.'],
   ['💰 Guardar ou zerar', 'Guardar estrelas ensina a esperar por algo maior (o passeio!). Zerar funciona melhor como recomeço combinado do que como castigo. Termine o dia lembrando de algo bom que ele fez.'],
   ['🔄 Ajuste com o tempo', 'Quando uma tarefa vira hábito (ex.: levantar sozinho), reduza para 0 estrela ou desligue e coloque um novo desafio. O objetivo é a autonomia, não depender do prêmio para sempre.'],
   ['👨‍👩‍👦 Combine em família', 'Mostre a rotina para ele, explique as regras e deixe ele escolher alguns prêmios. Todos os adultos da casa devem seguir os mesmos combinados.'],
   ['⏰ Alarme no iPhone', AVISO_ALARME.replace('⏰ ', '')]].forEach(function (x) {
    var cc = card(); cc.appendChild(tv(x[0], 17, PRIMARY, true)); var t = tv(x[1], 15, TEXT, false); t.style.marginTop = '6px'; cc.appendChild(t); b.appendChild(cc);
  });
  return p;
}

// ------------------------------------------------------------------ enviar e receber estrelas (Transfer.java)
var TAG = 'HEROI1:';
function b64url(bytes) { var s = ''; for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_'); }
function unb64url(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; var b = atob(s), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; }
function streamBytes(bytes, T) {
  var cs = new T('gzip'), w = cs.writable.getWriter(); w.write(bytes); w.close();
  return new Response(cs.readable).arrayBuffer().then(function (ab) { return new Uint8Array(ab); });
}
function encode(o) {
  if (!window.CompressionStream) return Promise.reject(new Error('Este iPhone precisa do iOS 16.4 ou mais novo.'));
  return streamBytes(new TextEncoder().encode(JSON.stringify(o)), CompressionStream).then(function (b) { return TAG + b64url(b); });
}
function decode(text) {
  var m = /HEROI1:([A-Za-z0-9_\-=]+)/.exec(text || '');
  if (m) { // o Android pode quebrar o código em linhas de 76 letras
    var resto = String(text).slice(m.index + 7 + m[1].length).split(/\r?\n/), parte = m[1], i = 1;
    while (parte.length === 76 && resto[0] === '' && i < resto.length && /^[A-Za-z0-9_\-=]+$/.test(resto[i])) { parte = resto[i]; m[1] += parte; i++; }
  }
  if (!m || !window.DecompressionStream) return Promise.resolve(null);
  try {
    return streamBytes(unb64url(m[1]), DecompressionStream).then(function (b) {
      var o = JSON.parse(new TextDecoder().decode(b)); return o && o.v === 1 ? o : null;
    }).catch(function () { return null; });
  } catch (e) { return Promise.resolve(null); }
}
function buildTransfer(c) {
  var key = Db.today(), d = Db.peekDay(c, key), p = { v: 1, name: c.name, birth: c.birth, date: key, bal: c.balance || 0,
    nonce: Date.now().toString(16) + Math.floor(Math.random() * 65535).toString(16), tasks: {}, events: [], counters: {} };
  if (d) {
    Object.keys(d.tasks || {}).forEach(function (id) { var s = d.tasks[id], t = Db.taskById(c, id); p.tasks[id] = { s: s.s, d: s.d || 0, t: s.t || '', name: t ? t.name : '' }; });
    (d.events || []).forEach(function (e) { if (e.k !== 'transfer') p.events.push(e); });
    Object.keys(d).forEach(function (k) { if (k === 'screenMin' || k === 'tvMin' || k.indexOf('earn_') === 0 || k.indexOf('buy_') === 0) p.counters[k] = +d[k] || 0; });
  }
  return p;
}
function findChild(p) {
  var kids = Db.children(), n = String(p.name || '').trim().toLowerCase();
  for (var i = 0; i < kids.length; i++) if (String(kids[i].name).trim().toLowerCase() === n) return kids[i];
  return kids.length === 1 ? kids[0] : null;
}
function applyTransfer(p, c, allowRepeat) {
  var r = Db.get();
  if (!allowRepeat && (r.imported || []).indexOf(p.nonce) >= 0) return null;
  var date = p.date || Db.today(), d = Db.day(c, date), merged = 0;
  Object.keys(p.tasks || {}).forEach(function (id) {
    var st = p.tasks[id], local = Db.taskById(c, id), nm = String(st.name || '').toLowerCase();
    if (!local || String(local.name).toLowerCase() !== nm) { local = null; (c.tasks || []).forEach(function (t) { if (!local && String(t.name).toLowerCase() === nm) local = t; }); }
    if (!local || d.tasks[local.id]) return;
    d.tasks[local.id] = { s: st.s, d: st.d || 0, t: st.t || '', imp: true };
    if (d.asked.indexOf(local.id) < 0) d.asked.push(local.id);
    merged++;
  });
  (p.events || []).forEach(function (e) {
    var dup = d.events.some(function (x) { return x.t === e.t && x.l === e.l && (x.d || 0) === (e.d || 0); });
    if (dup) return; e.imp = true; d.events.push(e);
  });
  Object.keys(p.counters || {}).forEach(function (k) { d[k] = (+d[k] || 0) + (+p.counters[k] || 0); });
  var bal = +p.bal || 0;
  c.balance = (c.balance || 0) + bal;
  d.events.push({ t: Db.nowHHMM(), e: '📥', l: 'Recebeu ' + bal + ' ⭐ do outro celular', d: bal, k: 'transfer' });
  if (!r.imported) r.imported = [];
  r.imported.push(p.nonce);
  while (r.imported.length > 60) r.imported.shift();
  save();
  return 'Recebido: ' + bal + ' ⭐ e ' + merged + ' tarefa(s). Saldo agora: ' + c.balance + ' ⭐';
}
function sendMenu(c) {
  var s = Db.settings(), last = s.lastExport || '';
  if (!last || s.lastExportChild !== c.id) { sendNow(c); return; }
  dialog({ title: '📤 Enviar estrelas', items: ['📤 Enviar agora (' + (c.balance || 0) + ' ⭐)', '↩️ Desfazer o último envio (só se o outro celular NÃO recebeu)'], neg: ['Cancelar'],
    onItem: function (w) {
      if (w === 0) { sendNow(c); return; }
      decode(last).then(function (p) {
        if (!p) return;
        applyTransfer(p, c, true); s.lastExport = ''; save(); refresh();
        toast('↩️ Envio desfeito: ' + p.bal + ' ⭐ voltaram para este celular.');
      });
    } });
}
function sendNow(c) {
  var p = buildTransfer(c), bal = c.balance || 0, nt = Object.keys(p.tasks).length;
  confirmDlg('📤 Enviar para o outro celular', 'Vai enviar ' + bal + ' ⭐ e ' + nt + ' tarefa(s) de hoje do ' + c.name + '.\n\nEste celular fica com 0 ⭐. No outro celular: abra a mensagem, copie e toque em Pais → 📥 Receber.', 'Enviar', function () {
    encode(p).then(function (code) {
      var d = Db.day(c, Db.today());
      c.balance = 0;
      d.events.push({ t: Db.nowHHMM(), e: '📤', l: 'Enviou ' + bal + ' ⭐ para o outro celular', d: -bal, k: 'transfer' });
      var s = Db.settings(); s.lastExport = code; s.lastExportChild = c.id; save(); refresh();
      var msg = '⭐ Pequeno Herói — ' + c.name + ': ' + bal + ' estrelas e ' + nt + ' tarefas de hoje (' + fmtDate(Db.today()) + ').\n'
        + 'Para receber: toque e segure nesta mensagem → Compartilhar → Pequeno Herói (ou copie e abra Pais → 📥 Receber).\n\n' + code;
      shareText(msg, 'Enviar estrelas para…');
    }, function (e) { toast('Erro ao enviar: ' + e.message); });
  });
}
function shareText(msg, title) {
  if (navigator.share) { navigator.share({ text: msg }).catch(function () { copyText(msg); }); return; }
  copyText(msg);
}
function copyText(msg) {
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(msg).then(function () { toast('Copiado. Cole no WhatsApp.'); }, function () { showCopy(msg); });
  else showCopy(msg);
}
function showCopy(msg) { var bx = dialogBox(), t = document.createElement('textarea'); t.className = 'inp'; t.value = msg; t.readOnly = true; bx.appendChild(t); dialog({ title: 'Copie a mensagem', view: bx, pos: ['OK'], onShow: function () { t.select(); } }); }
function receiveScreen(text) {
  var st = current.opts; if (st.text == null) st.text = text || '';
  var p = page('📥 Receber do outro celular', true), b = p.body;
  if (st.p === undefined) {
    st.p = null;
    decode(st.text).then(function (o) { if (o) { st.p = o; refresh(); } });
  }
  if (!st.p) {
    b.appendChild(note('Cole aqui a mensagem que o outro celular enviou (começa com ⭐ Pequeno Herói e tem um código HEROI1:…).'));
    var t = document.createElement('textarea'); t.className = 'inp'; t.placeholder = 'Colar a mensagem aqui'; t.value = st.text; b.appendChild(t);
    if (navigator.clipboard && navigator.clipboard.readText) {
      var pc = button('📋 Colar', BLUE, function () { navigator.clipboard.readText().then(function (x) { t.value = x; }, function () { toast('Toque e segure no campo e escolha Colar.'); }); });
      pc.style.marginTop = '10px'; b.appendChild(pc);
    }
    var ok = button('Continuar', PRIMARY, function () {
      st.text = t.value;
      decode(st.text).then(function (o) { if (!o) toast('Código não reconhecido'); else { st.p = o; refresh(); } });
    });
    ok.style.marginTop = '10px'; b.appendChild(ok);
    return p;
  }
  var pp = st.p, c = findChild(pp), cc = card({ alignItems: 'center' });
  cc.appendChild(tv('⭐ ' + pp.bal, 44, ORANGE, true));
  var tt = tv(pp.name + ' · ' + fmtDate(pp.date) + '\n' + Object.keys(pp.tasks || {}).length + ' tarefa(s) respondidas no outro celular', 17, TEXT, false); tt.style.textAlign = 'center'; cc.appendChild(tt);
  b.appendChild(cc);
  if (!c) { b.appendChild(note('Não achei o perfil "' + pp.name + '" neste celular. Cadastre a criança com o mesmo nome e tente de novo.')); return p; }
  if ((Db.get().imported || []).indexOf(pp.nonce) >= 0) { b.appendChild(note('✅ Este código já foi recebido antes — nada a fazer.')); return p; }
  if (pp.date !== Db.today()) b.appendChild(note('⚠️ Este código é de ' + fmtDate(pp.date) + ', não de hoje. As tarefas vão para aquele dia.'));
  b.appendChild(note('O saldo deste celular (' + (c.balance || 0) + ' ⭐) vai somar com as estrelas recebidas, e as tarefas de hoje ficam iguais às do outro celular.'));
  b.appendChild(button('📥 Receber ' + pp.bal + ' ⭐', GREEN, function () {
    var r = applyTransfer(pp, c, false);
    if (!r) { toast('✅ Este código já foi recebido antes — nada a fazer.'); return; }
    Fx.win(); Fx.confetti(); Fx.say('Estrelas recebidas! ' + c.name + ' agora tem ' + c.balance + ' estrelas.');
    toast(r);
    setTimeout(function () { stack = []; screen(mainScreen); go(function () { return homeScreen(c.id); }); }, 1800);
  }));
  return p;
}

// ------------------------------------------------------------------ Família ao vivo (AoVivo.java)
var liveTimer = null, liveBusy = false, liveWait = 0, pendingRemote = false;
function liveDoc() { var d = J.shared(Db.get()); d._avatares = avatarsMap(); return d; }
function applyAvatars(r) {
  var av = r._avatares; delete r._avatares;
  if (av && typeof av === 'object') Object.keys(av).forEach(function (k) { var m = /^avatar_(.+)\.png$/.exec(k); if (m && typeof av[k] === 'string') setAvatarB64(m[1], av[k]); });
}
function busyScreen() {
  if (openDialogs.length) return true;
  if (!current) return false;
  var r = current.render;
  return r === sessionScreen || (current.opts && (current.opts.t || current.opts.r || current.opts.init));
}
function liveTick() {
  if (!F.ativo() || liveBusy || Date.now() < liveWait) return;
  liveBusy = true;
  F.sync(liveDoc()).then(function (res) {
    liveBusy = false;
    if (res.erro) liveWait = Date.now() + 9000;
    if (res.fora) { toast('👥 Este celular não faz mais parte da família ao vivo. Os dados daqui continuam.'); refresh(); return; }
    if (res.juntou) {
      var root = Db.get(), m = res.m;
      var av = m._avatares; delete m._avatares;
      var mudou = J.patch(root, m);
      if (av) applyAvatars({ _avatares: av });
      Db.save();
      if (mudou) {
        var por = F.por();
        if (busyScreen()) { pendingRemote = true; showRemoteBanner(); }
        else { toast('🔄 Atualizado' + (por ? ' por ' + por : '')); refresh(); }
      }
    }
  }, function () { liveBusy = false; liveWait = Date.now() + 9000; });
}
function liveSoon() { if (F.ativo()) setTimeout(liveTick, 300); }
function startLive() { if (!liveTimer) liveTimer = setInterval(function () { if (document.visibilityState === 'visible') liveTick(); }, 3000); }
document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') liveSoon(); });
function showRemoteBanner() {
  if (document.getElementById('remoto')) return;
  var bn = row({ position: 'fixed', left: '12px', right: '12px', top: 'calc(8px + env(safe-area-inset-top))', background: col(0xFFE8354F), borderRadius: '16px', padding: '12px 14px', zIndex: 4000, boxShadow: '0 4px 12px rgba(0,0,0,.25)' });
  bn.id = 'remoto';
  bn.appendChild(tv('🔄 O outro celular mudou algo. Toque para ver.', 15, WHITE, true));
  press(bn, function () { bn.remove(); pendingRemote = false; if (current && current.opts) { delete current.opts.t; delete current.opts.r; delete current.opts.init; } refresh(); });
  document.body.appendChild(bn);
}
function liveBanner() {
  var s = row({ background: '#E8F3FD', borderRadius: '14px', padding: '8px 12px', margin: '0 0 12px' });
  var nm = F.nomes(F.outros());
  s.appendChild(tv('👥 Ao vivo' + (nm ? ' com ' + nm : '') + (F.offline() ? ' · ⚠️ sem conexão' : ''), 14, 0xFF0C1E3E, true));
  return s;
}
function motivoTexto(m) {
  if (m === 'codigo') return 'Código não encontrado. Confira as 8 letras e números.';
  if (m === 'espere') return 'Muitas tentativas. Espere 15 minutos e tente de novo.';
  if (m === 'cheia') return 'Essa família já tem o máximo de 6 celulares.';
  if (m === 'grande') return 'Os dados ficaram grandes demais para compartilhar.';
  return 'Sem conexão com o servidor. Confira a internet e tente de novo.';
}
function liveMenu() {
  if (!F.ativo()) {
    dialog({ title: '👥 Família ao vivo',
      message: 'Use o Pequeno Herói no celular do pai e no da mãe ao mesmo tempo: a mesma criança, as mesmas tarefas, estrelas e prêmios. O que um marca aparece no outro em poucos segundos.\n\nPrecisa de internet. As fotos das tarefas ficam em cada celular.\n\nQuem já usa o app cria o convite. O outro celular toca em "Tenho um código".\n\nFunciona entre iPhone e Android. No iPhone, a sincronização acontece com o app aberto.',
      neu: ['Agora não'], neg: ['Tenho um código', function () { pedirNome(pedirCodigo); }], pos: ['Criar convite', function () { pedirNome(criar); }] });
    return;
  }
  var nm = F.nomes(F.outros()), msg = nm ? 'Ao vivo com ' + nm + '.' : 'Ao vivo.';
  if (F.por()) msg += '\nÚltima mudança: ' + F.por() + (F.em() ? ', ' + haQuanto(new Date(F.em()).getTime()) : '');
  if (F.offline()) msg += '\n\n⚠️ Sem conexão com o servidor agora. As mudanças deste celular vão quando a internet voltar.';
  msg += '\n\nCódigo da família: ' + F.codigo();
  dialog({ title: '👥 Família ao vivo', message: msg, neu: ['Fechar'],
    neg: ['Parar de compartilhar', confirmarSair, RED], pos: ['Convidar de novo', function () { compartilhar(F.codigo()); }] });
}
function pedirNome(next) {
  if (F.nome()) { next(); return; }
  var bx = dialogBox(), e = input('Ex.: Renato, Mamãe', ''); bx.appendChild(e);
  function ok() { var n = e.value.replace(/[<>&"'`]/g, '').trim().slice(0, 30); if (!n) { toast('Digite um nome.'); return; } F.setNome(n); next(); }
  var d = dialog({ title: 'Seu nome', message: 'Aparece para o outro celular (ex.: "última mudança: Ana").', view: bx, pos: ['OK', ok], neg: ['Cancelar'], onShow: function () { e.focus(); } });
  e.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); d.close(); ok(); } });
}
function espera(t) { return dialog({ message: t, cancelable: false }); }
function criar() {
  var w = espera('Criando o convite…');
  F.criar(liveDoc()).then(function (r) {
    w.close();
    if (!r.ok) { dialog({ title: '👥 Família ao vivo', message: motivoTexto(r.motivo), pos: ['OK'] }); return; }
    startLive(); refresh(); compartilhar(r.codigo);
  });
}
function compartilhar(code) {
  dialog({ title: 'Convite pronto ✅', message: 'No outro celular: abra o Pequeno Herói, entre na Área dos pais, toque em "👥 Família ao vivo" e depois em "Tenho um código".\n\nCódigo: ' + code,
    neg: ['Mandar no WhatsApp', function () { shareText(F.convite(F.nome(), code), 'Convite'); }], pos: ['OK'] });
}
function pedirCodigo() {
  var bx = dialogBox(), e = input('Ex.: K7PQ-2M9X', ''); e.setAttribute('autocapitalize', 'characters'); bx.appendChild(e);
  function ok() {
    var k = F.limpaCodigo(e.value);
    if (!k) { toast('O código tem 8 letras e números, ex.: K7PQ-2M9X.'); return; }
    confirmDlg('Trocar os dados deste celular?', 'Este celular passa a mostrar a criança, as tarefas, as estrelas e os prêmios da família. O que estava aqui é trocado (uma cópia fica guardada no celular).', 'Entrar na família', function () { entrar(k); });
  }
  dialog({ title: 'Código da família', view: bx, pos: ['OK', ok], neg: ['Cancelar'], onShow: function () { e.focus(); } });
}
function entrar(k) {
  var w = espera('Entrando na família…');
  F.entrar(k).then(function (res) {
    w.close();
    if (!res.ok) { dialog({ title: '👥 Família ao vivo', message: motivoTexto(res.motivo), pos: ['OK'] }); return; }
    try {
      var root = Db.get();
      try { localStorage.setItem('heroi_antes_da_familia', JSON.stringify(root)); } catch (e) { }
      var d = J.copy(res.r.d), av = d._avatares; delete d._avatares;
      J.patch(root, d);
      if (av) applyAvatars({ _avatares: av });
      if (!Db.save()) throw new Error('save');
      F.entrou(res.r); startLive();
      var nm = F.nomes(F.outros());
      toast('👥 Pronto! Este celular agora está junto com ' + (nm || 'a família') + '.');
      home();
    } catch (e) { dialog({ message: 'Não consegui trocar os dados deste celular.', pos: ['OK'] }); }
  });
}
function confirmarSair() {
  confirmDlg('Parar de compartilhar?', 'Este celular continua com tudo o que está aqui agora, mas deixa de receber e mandar mudanças.', 'Parar', function () {
    F.sair(); toast('Este celular parou de compartilhar.'); refresh();
  });
}

// ------------------------------------------------------------------ início
function boot() {
  Db.load();
  // Este aparelho: identificação local (não vai para a família)
  var s = Db.settings(); if (!s.deviceId) { s.deviceId = 'ios-' + Math.random().toString(36).slice(2, 10); s.deviceName = 'iPhone'; Db.save(); }
  screen(mainScreen);
  Sessao.boot();
  if (F.ativo()) { startLive(); liveSoon(); }
  setTimeout(firstRunInfo, 500);
}
window.HeroiApp = { Db: Db, Junta: J, Familia: F, Fx: Fx, Sessao: Sessao, encode: encode, decode: decode, applyTransfer: applyTransfer, buildTransfer: buildTransfer, liveTick: liveTick,
  screens: { main: mainScreen, home: homeScreen, store: storeScreen, parent: parentScreen, session: sessionScreen }, go: go, buy: buy, refresh: refresh, current: function () { return current; } };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
