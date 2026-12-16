/* HeGu Listas 1.4 para iPhone. Tradução da tela do app Android (MainActivity.java), com as mesmas telas,
   textos e cores, e a mesma lista ao vivo (mesmo servidor do Android, então Android e iPhone mexem juntos). */
(function () {
'use strict';
var M = window.Modelo, AV = window.AoVivo;
var Item = M.Item, Group = M.Group, ListData = M.ListData;

var C_PRIMARY = 0xFF1E88E5, C_PRIMARY_DARK = 0xFF0D2A5E, C_LIGHT = 0xFF4FB3EC, C_ACCENT = 0xFFE53935, C_BG = 0xFFF2F5F7,
    C_CARD = 0xFFFFFFFF, C_TEXT = 0xFF1E2A30, C_MUTED = 0xFF7D8A92, C_LINE = 0xFFE3E8EB, C_DONE = 0xFF2EAD5B,
    C_DONE_BG = 0xFFEAF7EE, C_QTY_BG = 0xFFE3F1FD, C_WA = 0xFF1FAF55, C_RED = 0xFFC62828, C_SEL = 0xFF3949AB,
    C_SEL_BG = 0xFFE8EAF6, WHITE = 0xFFFFFFFF;
var APP_NAME = 'HeGu Listas', APP_VERSION = '1.4', SLOGAN = 'HeGu Apps — Aplicativos para festas, família e seu negócio';

var TEMPLATES = [
        ["🍖  Churrasco", "📋 *Churrasco*\n*Carnes*\n1. (2 kg) Picanha\n2. (2 kg) Linguiça\n3. (2 kg) Coxa e sobrecoxa\n4. (1 kg) Pão de alho\n5. (1 kg) Queijo coalho\n"
            + "*Bebidas*\n6. (2) Refrigerante 2 L\n7. (24) Cerveja\n8. (2) Água 1,5 L\n9. (2 kg) Gelo\n*Acompanhamentos*\n10. (1) Farofa pronta\n11. (1 kg) Arroz\n12. (1) Vinagrete (tomate, cebola, pimentão)\n13. (1) Pão francês\n"
            + "*Outros*\n14. (1) Carvão\n15. (1) Sal grosso\n16. (1) Copos e pratos descartáveis\n17. (1) Guardanapo\n18. (1) Saco de lixo\n"],
        ["🧳  Viagem", "📋 *Viagem*\n*Roupas*\n1. (5) Camiseta\n2. (3) Calça ou bermuda\n3. (5) Roupa íntima\n4. (5) Meias\n5. (1) Casaco\n6. (1) Pijama\n7. (1) Calçado extra\n"
            + "*Higiene*\n8. (1) Escova e pasta de dente\n9. (1) Desodorante\n10. (1) Shampoo\n11. (1) Protetor solar\n12. (1) Remédios de uso diário\n"
            + "*Documentos e eletrônicos*\n13. (1) Documento com foto\n14. (1) Cartões e dinheiro\n15. (1) Carregador do celular\n16. (1) Fone de ouvido\n17. (1) Passagens e reservas\n"
            + "*Antes de sair*\n18. (1) Desligar o gás e os aparelhos\n19. (1) Fechar janelas\n20. (1) Tirar o lixo\n"],
        ["🎒  Material escolar", "📋 *Material escolar*\n*Cadernos e papel*\n1. (4) Caderno 96 folhas\n2. (1) Caderno de desenho\n3. (1) Bloco de papel sulfite\n"
            + "*Estojo*\n4. (6) Lápis preto\n5. (2) Borracha\n6. (2) Apontador\n7. (4) Caneta azul\n8. (1) Caneta vermelha\n9. (1) Régua 30 cm\n10. (1) Tesoura sem ponta\n11. (2) Cola branca\n12. (1) Lápis de cor 12 cores\n13. (1) Canetinha\n"
            + "*Outros*\n14. (1) Mochila\n15. (1) Lancheira\n16. (1) Garrafinha de água\n17. (1) Etiquetas com o nome\n18. (1) Encapar os cadernos\n"],
        ["📦  Mudança", "📋 *Mudança*\n*Antes*\n1. (1) Orçamento de caminhão ou frete\n2. (30) Caixas de papelão\n3. (3) Fita adesiva\n4. (1) Plástico bolha\n5. (1) Canetão para marcar as caixas\n6. (1) Avisar o condomínio\n"
            + "*Contas e endereço*\n7. (1) Transferir luz\n8. (1) Transferir água\n9. (1) Transferir internet\n10. (1) Mudar endereço no banco\n11. (1) Mudar endereço nas lojas e entregas\n"
            + "*Dia da mudança*\n12. (1) Separar uma caixa com o essencial (roupa, remédio, carregador)\n13. (1) Conferir os cômodos vazios\n14. (1) Ler o relógio de luz e água\n15. (1) Entregar as chaves\n"],
        ["🍼  Chá de bebê", "📋 *Chá de bebê*\n*Convites e decoração*\n1. (1) Lista de convidados\n2. (1) Convites\n3. (1) Balões\n4. (1) Painel ou toalha de mesa\n5. (1) Lembrancinhas\n"
            + "*Comidas e bebidas*\n6. (100) Salgadinhos\n7. (100) Docinhos\n8. (1) Bolo\n9. (4) Refrigerante 2 L\n10. (4) Suco\n11. (1) Copos, pratos e talheres descartáveis\n"
            + "*Brincadeiras*\n12. (1) Fita para medir a barriga\n13. (1) Prêmios para as brincadeiras\n14. (1) Caderno de recados para o bebê\n"
            + "*Sugestão de fraldas para os convidados*\n15. (1) Fralda RN\n16. (1) Fralda P\n17. (1) Fralda M\n18. (1) Lenço umedecido\n"],
        ["🛒  Mercado do mês", "📋 *Mercado do mês*\n*Mercearia*\n1. (1) Arroz 5 kg\n2. (2) Feijão 1 kg\n3. (2) Macarrão\n4. (2) Óleo\n5. (1) Açúcar 5 kg\n6. (2) Café\n7. (1) Sal\n8. (2) Molho de tomate\n"
            + "*Frios e laticínios*\n9. (12) Leite\n10. (1) Manteiga\n11. (2) Iogurte\n12. (30) Ovos\n"
            + "*Limpeza*\n13. (2) Detergente\n14. (1) Sabão em pó\n15. (1) Amaciante\n16. (1) Água sanitária\n"
            + "*Higiene*\n17. (12) Papel higiênico\n18. (3) Sabonete\n19. (1) Pasta de dente\n20. (1) Shampoo\n"]];

var lists = [], current = null, fs = 1;
var undoJson = null, undoText = null, undoBar = null, undoTimer = null;
var homeContainer = null, search = '';
var listContainer, listTitleView, listProgressText, listProgressFill, groupChip, quickQty, quickName;
var selectedGroup = 0, selMode = false, selected = new Set(), backBtn, selCountView, actionsRow, quickBar, selBar;
var viewGroup = -1, tabsRow, tabsScroll, listScroll, liveStatusView;

// ------------------------------------------------------------------ guardar no aparelho
var PFX = 'hegu_listas_';
var prefs = {
  get: function (k, d) { try { var v = localStorage.getItem(PFX + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set: function (k, v) { try { localStorage.setItem(PFX + k, JSON.stringify(v)); } catch (e) { toast('Erro ao salvar: ' + e.message); } }
};

function col(n) { n = n >>> 0; return 'rgba(' + ((n >>> 16) & 255) + ',' + ((n >>> 8) & 255) + ',' + (n & 255) + ',' + (((n >>> 24) & 255) / 255).toFixed(3) + ')'; }
function px(v) { return v + 'px'; }
function el(tag, css, kids) {
  var e = document.createElement(tag);
  if (css) for (var k in css) e.style[k] = css[k];
  if (kids) kids.forEach(function (c) { if (c) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
  return e;
}
function tv(text, sp, color, bold) {
  var t = el('div', { fontSize: px(sp * fs), color: col(color), fontWeight: bold ? '700' : '400', whiteSpace: 'pre-wrap', lineHeight: '1.3' });
  t.textContent = text;
  return t;
}
function round(e, color, r, stroke) {
  e.style.background = color == null ? 'transparent' : col(color);
  e.style.borderRadius = px(r);
  if (stroke) e.style.border = '1.2px solid ' + col(stroke);
  return e;
}
function pill(text, bg, fg, stroke) {
  var b = tv(text, 14, fg, true);
  b.style.textAlign = 'center'; b.style.padding = '10px 14px';
  round(b, bg, 22, stroke);
  b.className = 'tap';
  return b;
}
function row(css) { var r = el('div', css); r.style.display = 'flex'; r.style.alignItems = 'center'; return r; }
function colBox(css) { var r = el('div', css); r.style.display = 'flex'; r.style.flexDirection = 'column'; return r; }
function grad(dir, cs) { return 'linear-gradient(' + dir + ',' + cs.map(col).join(',') + ')'; }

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
      var x = el('div', { padding: '10px 10px', fontSize: px(14 * fs), fontWeight: '700', color: b[2] ? col(b[2]) : '#00897B', textTransform: 'uppercase',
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

/** Campo de item com sugestões dos itens que você mais usa (como o AutoCompleteTextView). */
function itemInput(hint, value, above, onPick) {
  var wrap = el('div', { position: 'relative' });
  var e = input(hint, value); e.style.width = '100%';
  var dd = el('div', { position: 'absolute', left: 0, right: 0, background: '#fff', boxShadow: '0 4px 14px rgba(0,0,0,.25)', borderRadius: '6px', zIndex: 50,
    maxHeight: '220px', overflowY: 'auto', display: 'none' });
  dd.className = 'sug';
  if (above) dd.style.bottom = 'calc(100% + 4px)'; else dd.style.top = 'calc(100% + 4px)';
  var freq = frequentItems();
  function fill() {
    var q = e.value.toLowerCase();
    dd.innerHTML = '';
    if (q.length < 2) { dd.style.display = 'none'; return; }
    var m = freq.filter(function (s) {
      var v = s.toLowerCase(); if (v.indexOf(q) === 0) return true;
      return v.split(' ').some(function (w) { return w.indexOf(q) === 0; });
    });
    if (m.length === 1 && m[0] === e.value) m = [];
    if (!m.length) { dd.style.display = 'none'; return; }
    m.forEach(function (s) {
      var o = el('div', { padding: '12px 14px', fontSize: px(16 * fs), color: col(C_TEXT), borderBottom: '1px solid ' + col(C_LINE) });
      o.className = 'tap'; o.textContent = s;
      o.addEventListener('mousedown', function (ev) { ev.preventDefault(); });
      o.addEventListener('click', function () { e.value = s; dd.style.display = 'none'; if (onPick) onPick(); });
      dd.appendChild(o);
    });
    dd.style.display = 'block';
  }
  e.addEventListener('input', fill);
  e.addEventListener('blur', function () { setTimeout(function () { dd.style.display = 'none'; }, 150); });
  wrap.appendChild(e); wrap.appendChild(dd);
  wrap.input = e;
  return wrap;
}
function frequentItems() {
  var cnt = new Map(), shown = {};
  lists.forEach(function (l) { l.groups.forEach(function (g) { g.items.forEach(function (i) {
    var k = M.norm(i.name); if (!k) return;
    cnt.set(k, (cnt.get(k) || 0) + 1); if (!(k in shown)) shown[k] = i.name.trim();
  }); }); });
  var keys = Array.from(cnt.keys());
  keys.sort(function (a, b) { return cnt.get(b) - cnt.get(a); });
  return keys.slice(0, 400).map(function (k) { return shown[k]; });
}

// ------------------------------------------------------------------ tela + barra "Desfazer"
function setScreen(content, undoBottomDp) {
  var app = document.getElementById('app');
  app.innerHTML = '';
  content.style.position = 'absolute'; content.style.left = 0; content.style.top = 0; content.style.right = 0; content.style.bottom = 0;
  app.appendChild(content);
  var bar = row({ position: 'absolute', left: '12px', right: '12px', bottom: 'calc(' + undoBottomDp + 'px + env(safe-area-inset-bottom))', padding: '10px 8px 10px 16px',
    background: 'rgba(38,50,56,.94)', borderRadius: '12px', boxShadow: '0 6px 16px rgba(0,0,0,.3)', display: 'none', zIndex: 40 });
  undoText = tv('', 14, WHITE, false); undoText.style.flex = '1';
  bar.appendChild(undoText);
  var u = tv('DESFAZER', 14, 0xFF80D8FF, true); u.style.padding = '6px 12px';
  press(u, doUndo);
  bar.appendChild(u);
  app.appendChild(bar);
  undoBar = bar;
}
function snapshot() { try { undoJson = JSON.stringify(listsJson()); } catch (e) { undoJson = null; } }
function showUndo(msg) {
  if (!undoBar || undoJson == null) { toast(msg); return; }
  undoText.textContent = msg;
  undoBar.style.display = 'flex';
  clearTimeout(undoTimer);
  undoTimer = setTimeout(function () { if (undoBar) undoBar.style.display = 'none'; undoJson = null; }, 7000);
}
function doUndo() {
  if (undoJson == null) return;
  var curId = current ? current.id : 0;
  var liveNow = {};
  lists.forEach(function (l) { if (l.liveCode != null) liveNow[l.liveCode] = l; });
  try { lists = parseLists(JSON.parse(undoJson)); } catch (e) { toast('Não deu para desfazer'); return; }
  undoJson = null;
  lists.forEach(function (l) {
    var n = l.liveCode == null ? null : liveNow[l.liveCode];
    if (n) { l.liveVersion = n.liveVersion; l.liveBase = n.liveBase; l.liveBy = n.liveBy; l.liveAt = n.liveAt; l.liveMembers = n.liveMembers; }
  });
  save();
  var back = null;
  lists.forEach(function (l) { if (l.id === curId) back = l; });
  if (back) { var vg = viewGroup; openList(back); if (vg < back.groups.length) { viewGroup = vg; refreshList(); } }
  else showHome();
  toast('Desfeito');
}

// ------------------------------------------------------------------ guardar as listas (mesmo formato do Android)
function listsJson() {
  return lists.map(function (l) {
    var o = { id: l.id, title: l.title, updated: l.updated };
    if (l.example) o.ex = true;
    if (l.remindAt > 0) o.r = l.remindAt;
    if (l.liveCode != null) { o.sh = l.liveCode; o.sv = l.liveVersion; if (l.liveBase != null) o.sb = l.liveBase; o.sby = l.liveBy; o.sat = l.liveAt; o.sm = l.liveMembers; }
    o.groups = l.groups.map(function (g) {
      return { name: g.name, u: g.uid, items: g.items.map(function (i) { var io = { q: i.qty, n: i.name, d: i.done, u: i.uid }; if (i.price > 0) io.p = i.price; return io; }) };
    });
    return o;
  });
}
function parseLists(arr) {
  return arr.map(function (o) {
    var l = new ListData();
    l.id = Number(o.id) || 0; l.title = o.title == null ? '' : String(o.title); l.updated = Number(o.updated) || 0;
    l.example = !!o.ex; l.remindAt = Number(o.r) || 0;
    if (o.sh != null) { l.liveCode = String(o.sh); l.liveVersion = Number(o.sv) || 0; l.liveBase = o.sb == null ? null : String(o.sb); l.liveBy = o.sby || ''; l.liveAt = Number(o.sat) || 0; l.liveMembers = o.sm || ''; }
    (o.groups || []).forEach(function (go) {
      var g = new Group(go.name == null ? '' : String(go.name)); if (go.u) g.uid = go.u;
      (go.items || []).forEach(function (io) { var it = new Item(io.q == null ? '1' : String(io.q), io.n == null ? '' : String(io.n), !!io.d); it.price = Number(io.p) || 0; if (io.u) it.uid = io.u; g.items.push(it); });
      l.groups.push(g);
    });
    return l;
  });
}
function save() { prefs.set('data', listsJson()); liveSoon(); }
function load() { try { lists = parseLists(prefs.get('data', [])); } catch (e) { lists = []; toast('Erro ao carregar listas'); } }
function touch(l) { l.updated = Date.now(); save(); }
var idSeq = 0;
function newId() { return Date.now() + Math.floor(Math.random() * 1000) + (idSeq++); }

function createSamples() {
  var txts = [
    '📋 *Viagem (exemplo)*\n*Roupas*\n1. (5) Camiseta\n2. (3) Calça ou bermuda\n3. (1) Casaco\n4. (1) Calçado extra\n'
    + '*Higiene*\n5. (1) Escova e pasta de dente\n6. (1) Desodorante\n7. (1) Protetor solar\n'
    + '*Documentos*\n8. (1) Documento com foto\n9. (1) Carregador do celular\n',
    '📋 *Mercado (exemplo)*\n*Hortifrúti*\n1. (6) Banana\n2. (1 kg) Tomate\n3. (1) Alface\n'
    + '*Mercearia*\n4. (2) Arroz 5 kg\n5. (1) Feijão\n6. (2) Leite\n7. (1) Café\n'
    + '*Limpeza*\n8. (1) Detergente\n9. (1) Sabão em pó\n'];
  var now = Date.now();
  txts.forEach(function (t, k) { var l = M.parse(t); l.id = newId() + k; l.updated = now - k; l.example = true; lists.push(l); });
}
function exampleCount() { return lists.filter(function (l) { return l.example; }).length; }
function deleteExamples() {
  var n = exampleCount();
  if (!n) return;
  confirmDlg('Apagar listas de exemplo?', (n === 1 ? 'A lista marcada' : 'As ' + n + ' listas marcadas') + ' como EXEMPLO ' + (n === 1 ? 'será apagada' : 'serão apagadas')
    + '. Suas listas não são tocadas.\n\nDica: se quiser manter um exemplo como seu, renomeie a lista antes.', 'Apagar', function () {
      snapshot(); lists = lists.filter(function (l) { return !l.example; }); save(); refreshHome(); showUndo('Exemplos apagados');
    });
}

// ------------------------------------------------------------------ LISTA AO VIVO (igual ao Android 1.4)
var liveBusy = false, liveResumed = true, liveOffline = false, liveTimer = null, liveGone = {};
function anyShared() { return lists.some(function (l) { return l.liveCode != null; }); }
function liveToken() {
  var t = prefs.get('aoVivoToken', null);
  if (!t || t.length < 24) {
    var b = new Uint8Array(20); crypto.getRandomValues(b);
    t = Array.prototype.map.call(b, function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
    prefs.set('aoVivoToken', t);
  }
  return t;
}
function liveName() { return prefs.get('aoVivoNome', ''); }
function liveKnown() { return prefs.get('aoVivoCodigos', []).slice(); }
function liveRemember(code, add) { var s = liveKnown().filter(function (c) { return c !== code; }); if (add) s.push(code); prefs.set('aoVivoCodigos', s); }
function livePending(l) { return l.liveCode != null && AV.docString(l) !== l.liveBase; }
function liveSchedule(ms) {
  clearTimeout(liveTimer);
  if (!liveResumed) return;
  if (!anyShared() && !liveKnown().length) return;
  liveTimer = setTimeout(function () { liveTick(false); }, ms);
}
function liveDelay() { return current && current.liveCode != null ? 3000 : 10000; }
function liveSoon() { if (liveResumed && current && livePending(current)) liveSchedule(600); }
function liveTick(flushOnly) {
  if (liveBusy) { if (!flushOnly) liveSchedule(liveDelay()); return; }
  var token = liveToken(), nome = liveName(), req = [], sent = {}, have = {};
  lists.forEach(function (l) {
    if (l.liveCode == null || have[l.liveCode]) return;
    have[l.liveCode] = 1;
    var pend = livePending(l);
    if (flushOnly && !pend) return;
    var o = { c: l.liveCode, v: l.liveVersion };
    if (pend) { var d = AV.docString(l); sent[l.liveCode] = d; o.d = JSON.parse(d); }
    req.push(o);
  });
  var now = Date.now(), leave = [];
  liveKnown().forEach(function (k) {
    if (have[k]) { delete liveGone[k]; return; }
    var since = liveGone[k];
    if (since == null) liveGone[k] = now; else if (now - since > 8000) leave.push(k);
  });
  if (!req.length && !leave.length) { if (!flushOnly) liveSchedule(liveDelay()); return; }
  liveBusy = true;
  AV.call.keepalive = flushOnly;
  var left = [];
  var chain = Promise.resolve();
  leave.forEach(function (k) { chain = chain.then(function () { return AV.sair(token, k); }).then(function () { left.push(k); }); });
  chain.then(function () { return req.length ? AV.sync(token, nome, req) : null; })
    .then(function (res) { done(res, false); }, function () { done(null, true); });
  AV.call.keepalive = false;
  function done(res, fail) {
    liveBusy = false;
    left.forEach(function (k) { liveRemember(k, false); delete liveGone[k]; });
    var wasOff = liveOffline;
    liveOffline = fail;
    if (res) liveApply(res, sent);
    else if (wasOff !== liveOffline) liveRefreshStatus();
    if (!flushOnly) liveSchedule(fail ? 8000 : liveDelay());
  }
}
function liveApply(res, sent) {
  var r = res && res.r;
  if (!Array.isArray(r)) return;
  var changed = false, again = false;
  for (var k = 0; k < r.length; k++) {
    var o = r[k];
    if (!o) continue;
    var code = o.c == null ? '' : String(o.c);
    for (var a = 0; a < lists.length; a++) {
      var l = lists[a];
      if (code !== l.liveCode) continue;
      if (o.fora) {
        l.liveCode = null; l.liveBase = null; l.liveVersion = 0; l.liveMembers = ''; l.liveBy = '';
        liveRemember(code, false);
        toast('“' + l.title + '” não é mais compartilhada. Ela continua aqui, só neste celular.');
        changed = true;
        break;
      }
      var v = o.v != null ? Number(o.v) : l.liveVersion;
      if (o.por != null) l.liveBy = String(o.por);
      if (o.em != null) l.liveAt = Number(o.em);
      var mem = AV.membersText(o.m);
      if (mem) l.liveMembers = mem;
      if (o.salvo) { l.liveVersion = v; l.liveBase = sent[code]; changed = true; }
      else if (o.d && v !== l.liveVersion) {
        if (selMode && current === l) { again = true; break; }
        var remote = AV.fromDoc(o.d), remoteStr = AV.docString(remote), base = AV.fromDoc(l.liveBase), before = AV.docString(l);
        AV.merge3(base, l, remote);
        l.liveVersion = v; l.liveBase = remoteStr;
        if (AV.docString(l) !== before) l.updated = Date.now();
        changed = true;
        if (livePending(l)) again = true;
      }
      break;
    }
  }
  if (changed) {
    prefs.set('data', listsJson());
    if (current) { if (lists.indexOf(current) < 0) showHome(); else refreshList(); }
    else refreshHome();
  } else liveRefreshStatus();
  if (again) liveSchedule(400);
}
function liveRefreshStatus() {
  if (!liveStatusView || !current) return;
  var l = current;
  if (l.liveCode == null) { liveStatusView.style.display = 'none'; return; }
  liveStatusView.style.display = 'block';
  var s = '👥 Ao vivo' + (l.liveMembers ? ' com ' + l.liveMembers : '');
  if (liveOffline) s += '  •  sem internet, as mudanças vão quando voltar';
  else if (l.liveAt > 0 && l.liveBy) s += '  •  última mudança: ' + l.liveBy + ', ' + whenShort(l.liveAt);
  liveStatusView.textContent = s;
}
function two(n) { return (n < 10 ? '0' : '') + n; }
function sameDay(a, b) { return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate(); }
function whenShort(t) {
  var d = Date.now() - t;
  if (d < 60000) return 'agora';
  if (d < 3600000) return 'há ' + Math.floor(d / 60000) + ' min';
  var c = new Date(t), hm = two(c.getHours()) + ':' + two(c.getMinutes());
  if (sameDay(c, new Date())) return 'hoje ' + hm;
  return two(c.getDate()) + '/' + two(c.getMonth() + 1) + ' ' + hm;
}
function liveAskName(then) {
  if (liveName()) { then(); return; }
  askText('Seu nome', 'Seu nome (aparece para quem divide a lista)', '', 'Continuar', function (s) {
    s = s.trim(); if (s.length > 40) s = s.substring(0, 40);
    if (!s) { toast('Digite seu nome'); return; }
    prefs.set('aoVivoNome', s); then();
  });
}
function liveMenu(l) {
  if (l.liveCode == null) {
    dialog({ title: '👥 Usar esta lista junto', message: 'Você e outra pessoa (ex.: sua esposa ou seu marido) mexem na mesma lista, cada um no seu celular. '
      + 'O que um marca ou acrescenta aparece no outro em poucos segundos.\n\n'
      + 'Precisa de internet. A lista vai para o servidor da HeGu Apps e só quem tem o código do convite consegue abrir.',
      pos: ['Compartilhar', function () { liveAskName(function () { liveCreate(l); }); }], neg: ['Agora não'] });
    return;
  }
  var msg = 'Código do convite: ' + l.liveCode + (l.liveMembers ? '\n\nNa lista: ' + l.liveMembers : '')
    + '\n\nQuem tem o código entra em “👥 Entrar numa lista”, na tela inicial do HeGu Listas.';
  dialog({ title: '👥 Lista ao vivo', message: msg,
    pos: ['Convidar no WhatsApp', function () { sendWhatsApp(AV.inviteText(l, liveName())); }],
    neu: ['Parar de compartilhar', function () {
      confirmDlg('Parar de compartilhar?', 'A lista continua neste celular, mas deixa de receber e mandar mudanças. Quem mais está na lista continua com a cópia dele.', 'Parar', function () { liveStop(l); });
    }],
    neg: ['Fechar'] });
}
function liveStop(l) {
  var code = l.liveCode; if (code == null) return;
  var token = liveToken();
  l.liveCode = null; l.liveBase = null; l.liveVersion = 0; l.liveMembers = ''; l.liveBy = '';
  save();
  if (current === l) openList(l);
  AV.sair(token, code).then(function () { liveRemember(code, false); }, function () { });
  toast('Lista só neste celular agora');
}
function wait(msg) { return dialog({ message: msg, cancelable: false }); }
function liveCreate(l) {
  if (l.liveCode != null) { liveMenu(l); return; }
  var token = liveToken(), nome = liveName(), doc = AV.docString(l);
  var w = wait('Compartilhando…');
  AV.call('listas_criar', { p_token: token, p_nome: nome, p_doc: JSON.parse(doc) }).then(function (r) { return r; }, function () { return null; }).then(function (fr) {
    w.close();
    if (!fr) { toast('Sem conexão com o servidor. Confira a internet e tente de novo.'); return; }
    if (!fr.ok) {
      var m = fr.motivo || '';
      toast(m === 'grande' ? 'A lista é grande demais para compartilhar' : m === 'espere' ? 'Muitas listas criadas hoje. Tente amanhã.' : 'Não deu para compartilhar agora');
      return;
    }
    l.liveCode = String(fr.c); l.liveVersion = fr.v != null ? Number(fr.v) : 1; l.liveBase = doc;
    l.liveBy = fr.por != null ? String(fr.por) : nome; l.liveAt = fr.em != null ? Number(fr.em) : Date.now();
    l.liveMembers = AV.membersText(fr.m);
    l.example = false;
    liveRemember(l.liveCode, true);
    save();
    if (current === l) openList(l); else refreshHome();
    liveSchedule(liveDelay());
    dialog({ title: '✅ Lista compartilhada', message: 'Código do convite: ' + l.liveCode + '\n\nMande o convite para quem vai usar a lista com você. '
      + 'A pessoa instala o HeGu Listas, toca em “👥 Entrar numa lista” e digita o código.',
      pos: ['Mandar no WhatsApp', function () { sendWhatsApp(AV.inviteText(l, liveName())); }], neg: ['Depois'] });
  });
}
function liveJoinDialog(prefill) {
  askText('👥 Entrar numa lista', 'Código do convite (ex.: K7PQ-2M9X)', prefill || '', 'Entrar', function (s) {
    var code = AV.cleanCode(s);
    if (!code) { toast('O código tem 8 letras e números, como K7PQ-2M9X'); return; }
    liveAskName(function () { liveJoin(code); });
  });
}
function liveJoin(code) {
  for (var i = 0; i < lists.length; i++) if (lists[i].liveCode === code) { openList(lists[i]); toast('Você já está nesta lista'); return; }
  var token = liveToken(), nome = liveName();
  var w = wait('Entrando na lista…');
  AV.call('listas_entrar', { p_token: token, p_nome: nome, p_codigo: code }).then(function (r) { return r; }, function () { return null; }).then(function (fr) {
    w.close();
    if (!fr) { toast('Sem conexão com o servidor. Confira a internet e tente de novo.'); return; }
    if (!fr.ok) {
      var m = fr.motivo || '';
      toast(m === 'cheia' ? 'Essa lista já tem gente demais (máximo 20)' : m === 'espere' ? 'Muitas tentativas. Espere 15 minutos.' : 'Código não encontrado. Confira as letras.');
      return;
    }
    var l = AV.fromDoc(fr.d);
    l.id = newId(); l.updated = Date.now();
    if (!l.title || !l.title.trim()) l.title = 'Lista compartilhada';
    l.liveCode = fr.c != null ? String(fr.c) : code; l.liveVersion = fr.v != null ? Number(fr.v) : 0;
    l.liveBase = AV.docString(l);
    l.liveBy = fr.por != null ? String(fr.por) : ''; l.liveAt = fr.em != null ? Number(fr.em) : 0;
    l.liveMembers = AV.membersText(fr.m);
    lists.push(l);
    liveRemember(l.liveCode, true);
    save();
    openList(l);
    toast('Pronto! Você está na lista “' + l.title + '”');
  });
}

// ------------------------------------------------------------------ BOAS-VINDAS
function appIcon(size) { var i = el('img', { width: px(size), height: px(size), borderRadius: px(size * 0.22), flex: '0 0 auto' }); i.src = 'icone.png'; i.alt = ''; return i; }
function showWelcome() {
  current = null; homeContainer = null;
  var sc = el('div', { overflowY: 'auto', WebkitOverflowScrolling: 'touch', background: grad('135deg', [C_PRIMARY_DARK, C_PRIMARY, C_LIGHT]) });
  var box = colBox({ alignItems: 'center', padding: 'calc(40px + env(safe-area-inset-top)) 24px calc(24px + env(safe-area-inset-bottom))', minHeight: '100%', boxSizing: 'border-box' });
  sc.appendChild(box);
  box.appendChild(appIcon(112));
  var t = tv(APP_NAME, 30, WHITE, true); t.style.textAlign = 'center'; t.style.padding = '14px 0 4px'; box.appendChild(t);
  var st = tv('Suas listas organizadas, prontas para o WhatsApp', 15, 0xEEFFFFFF, false); st.style.textAlign = 'center'; box.appendChild(st);
  var card = round(colBox({ padding: '16px 18px', marginTop: '24px', alignSelf: 'stretch' }), WHITE, 18);
  card.appendChild(tv('O que dá para fazer', 16, C_PRIMARY_DARK, true));
  ['📝  Criar listas com subgrupos (ex.: Roupas, Higiene)', '🔢  Itens numerados, com quantidade ao lado', '✅  Tocar no item para marcar como concluído',
   '📤  Enviar a lista no WhatsApp e 📥 colar uma lista recebida', '🔍  Procurar qualquer lista ou item pelo nome'].forEach(function (p) {
    var x = tv(p, 14, C_TEXT, false); x.style.paddingTop = '8px'; card.appendChild(x);
  });
  var need = tv('Você não precisa de conta nem de cadastro: é só dar um nome para a lista e começar. Tudo fica guardado só no seu celular.', 13, C_MUTED, false);
  need.style.paddingTop = '12px'; card.appendChild(need);
  var lab = el('label', { display: 'flex', alignItems: 'flex-start', gap: '10px', marginTop: '10px', fontSize: px(13 * fs), color: col(C_TEXT) });
  var ex = document.createElement('input'); ex.type = 'checkbox'; ex.checked = true; ex.className = 'chk';
  lab.appendChild(ex); lab.appendChild(document.createTextNode('Mostrar 2 listas de exemplo (Viagem e Mercado). Dá para apagar depois com um toque.'));
  card.appendChild(lab);
  box.appendChild(card);
  var go = pill('Começar', C_ACCENT, WHITE, 0); go.style.fontSize = px(17 * fs); go.style.padding = '14px'; go.style.marginTop = '22px'; go.style.alignSelf = 'stretch';
  go.id = 'comecar';
  press(go, function () {
    if (ex.checked && !lists.length) createSamples();
    prefs.set('welcomeDone', true);
    save(); showHome();
  });
  box.appendChild(go);
  box.appendChild(el('div', { flex: '1' }));
  var foot = tv(SLOGAN, 12, 0xCCFFFFFF, false); foot.style.textAlign = 'center'; foot.style.paddingTop = '24px'; box.appendChild(foot);
  setScreen(sc, 24);
}
function showAbout() {
  var box = dialogBox();
  var r = row({ margin: '12px 0 8px' });
  r.appendChild(appIcon(56));
  var c = colBox({ paddingLeft: '12px' });
  c.appendChild(tv(APP_NAME, 20, C_PRIMARY_DARK, true)); c.appendChild(tv('Versão ' + APP_VERSION + ' para iPhone', 13, C_MUTED, false));
  r.appendChild(c); box.appendChild(r);
  box.appendChild(tv('Como usar:\n'
    + '• + Nova lista cria uma lista; dentro dela, + Subgrupo separa os itens.\n'
    + '• Toque no item para marcar como concluído; toque na quantidade para mudar.\n'
    + '• Segure um item para selecionar vários e mover para outro subgrupo ou outra lista.\n'
    + '• 📤 WhatsApp envia a lista; 📥 Colar cria uma lista a partir de um texto do WhatsApp.\n'
    + '• No WhatsApp, segure a mensagem › Copiar, e aqui toque em 📥 Colar.\n'
    + '• Lista com outra pessoa: quando ela mandar a lista de volta pelo WhatsApp, cole aqui e o app junta com a sua: itens novos entram e o que ela marcou fica marcado.\n'
    + '• 👥 Usar junto: a mesma lista ao vivo em dois ou mais celulares, iPhone ou Android.\n'
    + '• 🎤 na barra de baixo adiciona itens falando. Ex.: “2 leites, arroz e feijão”.\n'
    + '• Coloque o preço no ✎ do item para ver o total da compra.\n\n'
    + 'Suas listas ficam guardadas só neste celular. Nenhuma conta é necessária.', 14, C_TEXT, false));
  var lab = el('label', { display: 'flex', alignItems: 'center', gap: '10px', marginTop: '10px', fontSize: px(15 * fs), color: col(C_TEXT) });
  var big = document.createElement('input'); big.type = 'checkbox'; big.checked = fs > 1; big.className = 'chk';
  lab.appendChild(big); lab.appendChild(document.createTextNode('Letras maiores'));
  box.appendChild(lab);
  var foot = tv(SLOGAN, 12, C_MUTED, true); foot.style.padding = '14px 0 6px'; box.appendChild(foot);
  dialog({ title: 'Sobre', view: box, pos: ['OK', function () { if ((fs > 1) !== big.checked) setBigText(big.checked); }] });
}
function setBigText(on) {
  fs = on ? 1.25 : 1;
  prefs.set('bigText', on);
  if (current) openList(current); else showHome();
  toast(on ? 'Letras maiores ligadas' : 'Letras no tamanho normal');
}

// ------------------------------------------------------------------ TELA INICIAL
function showHome() {
  current = null;
  var root = colBox({ background: col(C_BG) });
  var header = colBox({ padding: 'calc(22px + env(safe-area-inset-top)) 20px 18px', background: grad('135deg', [C_PRIMARY_DARK, C_PRIMARY, C_LIGHT]), flex: '0 0 auto' });
  var brand = row();
  brand.appendChild(appIcon(44));
  var appTitle = tv(APP_NAME, 26, WHITE, true); appTitle.style.paddingLeft = '12px'; appTitle.style.flex = '1'; brand.appendChild(appTitle);
  var aa = tv(fs > 1 ? 'Aa−' : 'Aa+', 18, WHITE, true); aa.style.width = '52px'; aa.style.height = '44px'; aa.style.display = 'flex'; aa.style.alignItems = 'center'; aa.style.justifyContent = 'center';
  press(aa, function () { setBigText(fs <= 1); }); aa.id = 'aa';
  var info = tv('ⓘ', 24, WHITE, false); info.style.width = '44px'; info.style.height = '44px'; info.style.display = 'flex'; info.style.alignItems = 'center'; info.style.justifyContent = 'center';
  press(info, showAbout); info.id = 'sobre';
  brand.appendChild(aa); brand.appendChild(info);
  header.appendChild(brand);
  var sub = tv('Procure, abra e organize suas listas', 14, 0xDDFFFFFF, false); sub.style.padding = '2px 0 14px'; header.appendChild(sub);
  var sb = input('🔍  Digite para procurar uma lista ou item...', search);
  sb.type = 'search'; sb.id = 'busca'; sb.setAttribute('enterkeyhint', 'search');
  sb.style.borderRadius = '26px'; sb.style.background = '#fff'; sb.style.border = '0'; sb.style.padding = '12px 18px';
  sb.addEventListener('input', function () { search = sb.value; refreshHome(); });
  sb.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') sb.blur(); });
  header.appendChild(sb);
  root.appendChild(header);

  var actions = row({ padding: '14px 14px 4px', flex: '0 0 auto' });
  var btnNew = pill('+  Nova lista', C_ACCENT, WHITE, 0); btnNew.style.flex = '1'; btnNew.style.margin = '0 6px 0 4px'; btnNew.id = 'nova';
  press(btnNew, newListDialog);
  var btnPaste = pill('📥  Colar do WhatsApp', WHITE, C_WA, C_WA); btnPaste.style.flex = '1.25'; btnPaste.style.margin = '0 4px 0 6px'; btnPaste.id = 'colar';
  press(btnPaste, function () { showPasteDialog(null, null); });
  actions.appendChild(btnNew); actions.appendChild(btnPaste);
  root.appendChild(actions);
  var tpl = tv('📑  Usar um modelo pronto (churrasco, viagem, material escolar…)', 14, C_PRIMARY, true); tpl.style.padding = '10px 20px 4px'; tpl.id = 'modelos';
  press(tpl, templateChooser); root.appendChild(tpl);
  var join = tv('👥  Entrar numa lista que alguém compartilhou com você', 14, C_SEL, true); join.style.padding = '8px 20px 4px'; join.id = 'entrar';
  press(join, function () { liveJoinDialog(null); }); root.appendChild(join);

  var sc = el('div', { flex: '1 1 auto', minHeight: '0', overflowY: 'auto', WebkitOverflowScrolling: 'touch' });
  homeContainer = colBox({ padding: '6px 14px calc(24px + env(safe-area-inset-bottom))' });
  sc.appendChild(homeContainer);
  root.appendChild(sc);
  setScreen(root, 24);
  refreshHome();
}
function refreshHome() {
  if (!homeContainer) return;
  homeContainer.innerHTML = '';
  var sorted = lists.slice().sort(function (a, b) { return b.updated - a.updated; });
  var q = M.norm(search), shown = 0;
  var sec = tv(q ? 'RESULTADOS DA BUSCA' : 'SUAS LISTAS (' + lists.length + ')', 12, C_MUTED, true); sec.style.padding = '10px 0 6px 6px';
  homeContainer.appendChild(sec);
  if (!q && exampleCount() > 0) {
    var ban = round(row({ padding: '10px 10px 10px 14px', margin: '2px 2px 6px' }), 0xFFFFF3F2, 14, 0xFFF5C2BF);
    var bt = tv('As listas marcadas como EXEMPLO são só para você ver como funciona.', 13, C_TEXT, false); bt.style.flex = '1'; ban.appendChild(bt);
    var bd = pill('Apagar exemplos', C_ACCENT, WHITE, 0); bd.style.fontSize = px(12 * fs); bd.style.padding = '7px 12px'; bd.style.marginLeft = '8px'; bd.id = 'apagar-exemplos';
    press(bd, deleteExamples); ban.appendChild(bd);
    homeContainer.appendChild(ban);
  }
  sorted.forEach(function (l) {
    var match = null;
    if (q) {
      if (M.norm(l.title).indexOf(q) < 0) {
        for (var a = 0; a < l.groups.length && !match; a++) {
          var g = l.groups[a];
          if (M.norm(g.name).indexOf(q) >= 0) { match = 'subgrupo: ' + g.name; break; }
          for (var b = 0; b < g.items.length; b++) if (M.norm(g.items[b].name).indexOf(q) >= 0) { match = 'contém: ' + g.items[b].name; break; }
        }
        if (!match) return;
      }
    }
    homeContainer.appendChild(listCard(l, match));
    shown++;
  });
  if (!shown) {
    var empty = tv(!q ? 'Você ainda não tem listas.\n\nToque em + Nova lista para criar uma, ou em 📥 Colar do WhatsApp se copiou uma lista de uma conversa.'
      : 'Nenhuma lista encontrada para “' + search.trim() + '”.', 15, C_MUTED, false);
    empty.style.textAlign = 'center'; empty.style.padding = '40px 20px 20px';
    homeContainer.appendChild(empty);
  } else if (!q) {
    var tip = tv('Dica: toque numa lista para abrir • segure para renomear, duplicar ou excluir', 12, C_MUTED, false);
    tip.style.textAlign = 'center'; tip.style.padding = '14px 10px 0'; homeContainer.appendChild(tip);
  }
  var foot = tv(SLOGAN, 12, C_MUTED, false); foot.style.textAlign = 'center'; foot.style.padding = '24px 10px 0';
  homeContainer.appendChild(foot);
}
function progress(max, val, color, back, h) {
  var bar = el('div', { height: px(h || 6), background: col(back), borderRadius: '3px', overflow: 'hidden' });
  var f = el('div', { height: '100%', width: (Math.min(1, val / Math.max(max, 1)) * 100) + '%', background: col(color), borderRadius: '3px' });
  bar.appendChild(f); bar.fill = f;
  return bar;
}
function listCard(l, match) {
  var card = round(row({ padding: '14px 12px 14px 16px', margin: '6px 2px', boxShadow: '0 1px 3px rgba(0,0,0,.14)' }), C_CARD, 16);
  card.className = 'card';
  var total = l.total(), done = l.doneCount(), complete = total > 0 && done === total;
  var icon = round(tv(complete ? '✅' : '📝', 24, C_TEXT, false), complete ? C_DONE_BG : C_QTY_BG, 14);
  icon.style.width = '48px'; icon.style.height = '48px'; icon.style.display = 'flex'; icon.style.alignItems = 'center'; icon.style.justifyContent = 'center'; icon.style.marginRight = '12px'; icon.style.flex = '0 0 auto';
  card.appendChild(icon);
  var c = colBox({ flex: '1', minWidth: '0' });
  function badge(text, color) { var b = round(tv(text, 10, WHITE, true), color, 8); b.style.padding = '2px 8px'; b.style.marginBottom = '3px'; b.style.alignSelf = 'flex-start'; return b; }
  if (l.example) c.appendChild(badge('EXEMPLO', C_ACCENT));
  if (l.liveCode != null) c.appendChild(badge('👥 AO VIVO' + (l.liveMembers ? ' • ' + l.liveMembers : ''), C_SEL));
  c.appendChild(tv(l.title, 17, C_TEXT, true));
  var inf = tv(l.groups.length + (l.groups.length === 1 ? ' subgrupo' : ' subgrupos') + '  •  ' + total + (total === 1 ? ' item' : ' itens'), 13, C_MUTED, false);
  inf.style.padding = '2px 0 6px'; c.appendChild(inf);
  if (l.remindAt > Date.now()) { var rm = tv('⏰ ' + whenText(l.remindAt), 13, C_ACCENT, true); rm.style.paddingBottom = '6px'; c.appendChild(rm); }
  if (l.hasPrices()) { var pr = tv('💰 ' + M.money(l.totalPrice(false)), 13, C_PRIMARY_DARK, true); pr.style.paddingBottom = '6px'; c.appendChild(pr); }
  if (match != null) { var mt = tv('🔎 ' + match, 13, C_PRIMARY, true); mt.style.paddingBottom = '6px'; c.appendChild(mt); }
  c.appendChild(progress(total, done, complete ? C_DONE : C_PRIMARY, 0xFFB0BEC5));
  var pt = tv(complete ? 'Lista completa!' : done + ' de ' + total + ' concluídos', 12, complete ? C_DONE : C_MUTED, complete); pt.style.paddingTop = '4px';
  c.appendChild(pt);
  card.appendChild(c);
  var arrow = tv('›', 30, C_MUTED, false); arrow.style.padding = '0 4px 0 10px'; card.appendChild(arrow);
  press(card, function () { hideKeyboard(); openList(l); }, function () { listMenu(l); });
  return card;
}
function listMenu(l) {
  dialog({ title: l.title, items: ['📂  Abrir', '✏️  Renomear', '📄  Duplicar (desmarcado)', '📤  Enviar no WhatsApp', '🗑️  Excluir lista', '⏰  Lembrete', '🖨  Imprimir ou salvar em PDF'],
    onItem: function (w) {
      if (w === 0) openList(l);
      else if (w === 1) renameList(l);
      else if (w === 2) duplicate(l);
      else if (w === 3) exportDialog(l);
      else if (w === 4) confirmDlg('Excluir lista?', '“' + l.title + '” e todos os seus itens serão apagados'
          + (l.liveCode != null ? ' deste celular. Você sai da lista compartilhada; quem mais está nela continua com a lista.' : '.'), 'Excluir', function () {
          snapshot(); lists.splice(lists.indexOf(l), 1); save(); refreshHome(); showUndo('Lista excluída');
        });
      else if (w === 5) reminderDialog(l);
      else if (w === 6) printList(l);
    } });
}
function renameList(l) {
  askText('Renomear lista', 'Nome da lista', l.title, 'Salvar', function (s) { l.title = s; l.example = false; touch(l); if (current === l) refreshList(); else refreshHome(); });
}
function duplicate(src) {
  var l = new ListData(); l.id = newId(); l.title = src.title + ' (cópia)'; l.updated = Date.now();
  src.groups.forEach(function (g) { var ng = new Group(g.name); g.items.forEach(function (i) { var c = new Item(i.qty, i.name, false); c.price = i.price; ng.items.push(c); }); l.groups.push(ng); });
  lists.push(l); save(); refreshHome(); toast('Lista duplicada');
}
function newListDialog() {
  var box = dialogBox();
  box.appendChild(label('Nome da lista')); var name = input('Ex.: Viagem de férias', null); box.appendChild(name);
  box.appendChild(label('Primeiro subgrupo (opcional)')); var grp = input('Ex.: Roupas', null); box.appendChild(grp);
  dialog({ title: 'Nova lista', view: box, onShow: function () { name.focus(); },
    pos: ['Criar', function () {
      var t = name.value.trim(); if (!t) { toast('Digite o nome da lista'); return; }
      var l = new ListData(); l.id = newId(); l.title = t;
      var g = grp.value.trim(); l.groups.push(new Group(g || 'Itens'));
      lists.push(l); touch(l); openList(l);
    }], neg: ['Cancelar'], neu: ['Modelos', templateChooser] });
}
function templateChooser() {
  dialog({ title: 'Escolha um modelo', items: TEMPLATES.map(function (t) { return t[0]; }), onItem: function (w) {
    var l = M.parse(TEMPLATES[w][1]); l.id = newId(); lists.push(l); touch(l);
    toast('Lista criada do modelo. Ajuste à vontade!'); openList(l);
  } });
}

// ------------------------------------------------------------------ LEMBRETE, IMPRESSÃO E SEÇÕES
var DIAS = ['dom.', 'seg.', 'ter.', 'qua.', 'qui.', 'sex.', 'sáb.'];
function whenText(t) {
  var c = new Date(t), now = new Date(), day;
  if (sameDay(c, now)) day = 'hoje';
  else { var am = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1); day = sameDay(c, am) ? 'amanhã' : DIAS[c.getDay()] + ', ' + two(c.getDate()) + '/' + two(c.getMonth() + 1); }
  return day + ' às ' + two(c.getHours()) + ':' + two(c.getMinutes());
}
function reminderDialog(l) {
  if (l.remindAt > Date.now()) {
    dialog({ title: '⏰ Lembrete', message: 'Marcado para ' + whenText(l.remindAt) + '.',
      pos: ['Mudar', function () { pickReminder(l); }],
      neu: ['Tirar lembrete', function () { l.remindAt = 0; save(); if (current === l) refreshList(); else refreshHome(); toast('Lembrete retirado'); }],
      neg: ['Fechar'] });
  } else pickReminder(l);
}
function localValue(d) { return d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()) + 'T' + two(d.getHours()) + ':' + two(d.getMinutes()); }
function pickReminder(l) {
  var c = new Date(); c.setHours(c.getHours() + 1, 0, 0, 0);
  var box = dialogBox();
  var e = document.createElement('input'); e.type = 'datetime-local'; e.className = 'inp'; e.value = localValue(c); e.min = localValue(new Date()); e.style.marginTop = '8px';
  box.appendChild(e);
  dialog({ title: 'Dia do lembrete', view: box, neg: ['Cancelar'], pos: ['OK', function () {
    var t = e.value ? new Date(e.value).getTime() : NaN;
    if (isNaN(t)) { toast('Escolha o dia e a hora'); return; }
    if (t <= Date.now()) { toast('Escolha um horário que ainda não passou'); return; }
    l.remindAt = t; save();
    if (current === l) refreshList(); else refreshHome();
    toast('Lembrete marcado para ' + whenText(l.remindAt));
    calendarOffer(l);
  }] });
}
/** No iPhone um app web só avisa com o app aberto; a agenda do iPhone avisa mesmo com ele fechado. */
function calendarOffer(l) {
  dialog({ title: '⏰ Aviso com o app fechado', message: 'No iPhone, o HeGu Listas avisa quando está aberto. Para o iPhone avisar mesmo com o app fechado, ponha o lembrete também na agenda do iPhone.',
    pos: ['Pôr na agenda', function () { calendarFile(l); }], neg: ['Agora não'] });
}
function icsDate(t) { var d = new Date(t); return d.getUTCFullYear() + two(d.getUTCMonth() + 1) + two(d.getUTCDate()) + 'T' + two(d.getUTCHours()) + two(d.getUTCMinutes()) + '00Z'; }
function icsEsc(s) { return String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n'); }
function calendarFile(l) {
  var title = '⏰ ' + (l.title || 'Sua lista');
  var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//HeGu Apps//HeGu Listas//PT', 'BEGIN:VEVENT', 'UID:' + l.id + '-' + l.remindAt + '@heguapps',
    'DTSTAMP:' + icsDate(Date.now()), 'DTSTART:' + icsDate(l.remindAt), 'DTEND:' + icsDate(l.remindAt + 15 * 60000), 'SUMMARY:' + icsEsc(title),
    'DESCRIPTION:' + icsEsc('Lista no HeGu Listas'), 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsEsc(title), 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  var f = null;
  try { f = new File([ics], 'lembrete.ics', { type: 'text/calendar' }); } catch (e) { }
  if (f && navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f] }).catch(function () { }); return; }
  var a = document.createElement('a'); a.href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics); a.download = 'lembrete.ics';
  document.body.appendChild(a); a.click(); a.remove();
}
/** Hora do lembrete com o app aberto: mostra o aviso (como a notificação do Android). */
function checkReminders() {
  var now = Date.now();
  lists.forEach(function (l) {
    if (!(l.remindAt > 0 && l.remindAt <= now)) return;
    l.remindAt = 0; prefs.set('data', listsJson());
    var pend = l.total() - l.doneCount(), names = [], shown = 0;
    l.groups.forEach(function (g) { g.items.forEach(function (i) { if (i.done || shown >= 6) return; names.push(i.name); shown++; }); });
    var txt = pend === 0 ? 'Tudo já está marcado nesta lista.' : (pend === 1 ? '1 item pendente: ' : pend + ' itens pendentes: ') + names.join(', ') + (pend > shown ? '…' : '');
    if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
    dialog({ title: '⏰ ' + (l.title || 'Sua lista'), message: txt, pos: ['Abrir', function () { openList(l); }], neg: ['Fechar'] });
    if (current === l) refreshList(); else refreshHome();
  });
}
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function printList(l) {
  if (l.total() === 0) { toast('A lista está vazia'); return; }
  var h = "<html><head><meta charset='utf-8'><title>" + esc(l.title || APP_NAME) + "</title><style>body{font-family:sans-serif;color:#1E2A30;margin:24px}h1{color:#0D2A5E;margin:0 0 4px}"
    + 'h2{color:#0D2A5E;font-size:17px;border-bottom:2px solid #E53935;padding-bottom:3px;margin:18px 0 6px}'
    + 'table{width:100%;border-collapse:collapse}td{padding:5px 4px;border-bottom:1px solid #E3E8EB;font-size:14px}'
    + '.b{width:22px;font-size:17px}.q{width:70px;color:#0D2A5E;font-weight:bold}.p{text-align:right;white-space:nowrap;color:#555}'
    + '.d{color:#999;text-decoration:line-through}.f{margin-top:22px;font-size:11px;color:#888;text-align:center}.t{font-weight:bold;text-align:right;margin-top:10px}</style></head><body>';
  h += '<h1>' + esc(l.title) + "</h1><div style='color:#7D8A92;font-size:13px'>" + l.total() + (l.total() === 1 ? ' item' : ' itens') + '</div>';
  l.groups.forEach(function (g) {
    if (!g.items.length) return;
    h += '<h2>' + esc(g.name) + '</h2><table>';
    g.items.forEach(function (i) {
      h += "<tr class='" + (i.done ? 'd' : '') + "'><td class='b'>" + (i.done ? '☑' : '☐') + "</td><td class='q'>" + esc(i.qty) + '</td><td>' + esc(i.name) + "</td><td class='p'>"
        + (i.price > 0 ? M.money(M.itemTotal(i)) : '') + '</td></tr>';
    });
    h += '</table>';
  });
  if (l.hasPrices()) h += "<div class='t'>Total: " + M.money(l.totalPrice(false)) + '</div>';
  h += "<div class='f'>" + esc(APP_NAME + ' • ' + SLOGAN) + '</div></body></html>';
  var old = document.getElementById('impressao'); if (old) old.remove();
  var f = el('iframe', { position: 'fixed', width: '1px', height: '1px', right: '0', bottom: '0', border: '0', opacity: '0' });
  f.id = 'impressao';
  document.body.appendChild(f);
  try {
    var d = f.contentWindow.document; d.open(); d.write(h); d.close();
    setTimeout(function () { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { toast('Este celular não abriu a impressão'); } }, 250);
  } catch (e) { toast('Este celular não abriu a impressão'); }
}
function organizeBySection() {
  if (current.total() === 0) { toast('A lista está vazia'); return; }
  confirmDlg('Organizar por seção do mercado?', 'Os itens vão para subgrupos como Hortifrúti, Açougue, Frios, Mercearia, Bebidas, Limpeza e Higiene, na ordem dos corredores. Se não gostar, toque em Desfazer.', 'Organizar', function () {
    snapshot();
    var l = current, ng = M.SECTIONS.map(function (s) { return new Group(s); });
    l.groups.forEach(function (g) { g.items.forEach(function (i) { var s = M.sectionOf(i.name); for (var k = 0; k < ng.length; k++) if (ng[k].name === s) { ng[k].items.push(i); break; } }); });
    l.groups = ng.filter(function (g) { return g.items.length > 0; });
    viewGroup = -1; selectedGroup = 0;
    touch(l); refreshList(); showUndo('Itens separados por seção');
  });
}

// ------------------------------------------------------------------ VOZ
var NUM_WORDS = [['um', '1'], ['uma', '1'], ['dois', '2'], ['duas', '2'], ['tres', '3'], ['quatro', '4'], ['cinco', '5'], ['seis', '6'], ['sete', '7'], ['oito', '8'], ['nove', '9'], ['dez', '10'], ['doze', '12'], ['meia duzia', '6'], ['uma duzia', '12']];
function spokenItems(text) {
  var out = [];
  if (text == null) return out;
  String(text).split(/\s*(?:,|;|\.|\s+e\s+|\s+mais\s+)\s*/).forEach(function (p) {
    var t = p.trim(); if (!t) return;
    var n = M.norm(t);
    for (var k = 0; k < NUM_WORDS.length; k++) {
      var nw = NUM_WORDS[k];
      if (n.indexOf(nw[0] + ' ') === 0) {
        var cut = t.indexOf(' ', nw[0].indexOf(' ') >= 0 ? t.indexOf(' ') + 1 : 0);
        if (cut > 0) t = nw[1] + t.substring(cut);
        break;
      }
    }
    var it = M.parseItem(t, false);
    if (!it) return;
    var low = it.name.toLocaleLowerCase('pt-BR');
    if (low.indexOf('de ') === 0 || low.indexOf('do ') === 0 || low.indexOf('da ') === 0) it.name = it.name.substring(3).trim();
    if (!it.name) return;
    it.name = it.name.substring(0, 1).toLocaleUpperCase('pt-BR') + it.name.substring(1);
    out.push(it);
  });
  return out;
}
function voiceResult(text) {
  if (!current) return;
  var items = spokenItems(text);
  if (!items.length) { toast('Não entendi. Tente de novo'); return; }
  var l = current;
  if (!l.groups.length) { l.groups.push(new Group('Itens')); selectedGroup = 0; }
  Array.prototype.push.apply(l.groups[selectedGroup].items, items);
  touch(l); refreshList();
  toast((items.length === 1 ? 'Adicionado: ' : items.length + ' itens adicionados: ') + items.map(function (i) { return i.name; }).join(', '));
}
/** Sem reconhecimento de voz no navegador: usa o microfone do teclado do iPhone. */
function voiceByKeyboard() {
  var box = dialogBox();
  var t = tv('Toque no 🎤 do teclado do iPhone e fale os itens. Ex.: 2 leites, arroz e feijão', 14, C_TEXT, false); box.appendChild(t);
  var a = document.createElement('textarea'); a.className = 'inp'; a.rows = 3; a.style.marginTop = '10px'; a.setAttribute('autocapitalize', 'sentences');
  box.appendChild(a);
  dialog({ title: '🎤 Adicionar falando', view: box, onShow: function () { a.focus(); }, pos: ['Adicionar', function () { voiceResult(a.value); }], neg: ['Cancelar'] });
}
function startVoice() {
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { voiceByKeyboard(); return; }
  var rec, got = false, d;
  try { rec = new SR(); } catch (e) { voiceByKeyboard(); return; }
  rec.lang = 'pt-BR'; rec.interimResults = false; rec.maxAlternatives = 1;
  d = dialog({ title: '🎤 Fale os itens', message: 'Ex.: 2 leites, arroz e feijão', neg: ['Cancelar', function () { try { rec.abort(); } catch (e) { } }], cancelable: false });
  rec.onresult = function (ev) { got = true; d.close(); var r = ev.results && ev.results[0] && ev.results[0][0]; voiceResult(r ? r.transcript : ''); };
  rec.onerror = function (ev) {
    d.close();
    if (got) return; got = true;
    if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed' || ev.error === 'audio-capture') voiceByKeyboard();
    else if (ev.error !== 'aborted') toast('Não entendi. Tente de novo');
  };
  rec.onend = function () { if (!got) { got = true; d.close(); } };
  try { rec.start(); } catch (e) { d.close(); voiceByKeyboard(); }
}

// ------------------------------------------------------------------ COLAR do WhatsApp
function showPasteDialog(target, prefill) {
  var box = dialogBox();
  box.appendChild(tv(target == null ? 'Cole aqui a lista copiada do WhatsApp. Ela vira uma nova lista.'
    : 'Cole itens copiados do WhatsApp. Eles serão adicionados a esta lista (subgrupos com o mesmo nome são juntados).', 14, C_TEXT, false));
  var fmt = round(tv('Formato:\n📋 *Título da lista*\n*Subgrupo*\n1. (2) Nome do item\n2. ~(1) Item concluído~ ✅', 12, C_MUTED, false), 0xFFF6F8F9, 8);
  fmt.style.fontFamily = 'ui-monospace,Menlo,monospace'; fmt.style.padding = '8px 10px'; fmt.style.margin = '8px 0';
  box.appendChild(fmt);
  var area = document.createElement('textarea'); area.className = 'inp'; area.placeholder = 'Cole a lista aqui...'; area.rows = 6; area.id = 'area-colar';
  area.style.fontSize = px(Math.max(16, 14 * fs));
  if (prefill != null) area.value = prefill;
  box.appendChild(area);
  var pb = pill('📋  Colar da área de transferência', C_QTY_BG, C_PRIMARY_DARK, 0); pb.style.margin = '10px 0 6px';
  press(pb, function () {
    if (!navigator.clipboard || !navigator.clipboard.readText) { toast('Toque e segure no campo acima e escolha Colar'); area.focus(); return; }
    navigator.clipboard.readText().then(function (c) { if (c) area.value = c; else toast('A área de transferência está vazia'); },
      function () { toast('Toque e segure no campo acima e escolha Colar'); area.focus(); });
  });
  box.appendChild(pb);
  dialog({ title: target == null ? '📥 Colar lista do WhatsApp' : '📥 Colar itens', view: box,
    pos: [target == null ? 'Criar lista' : 'Adicionar', function () { importText(target, area.value); }], neg: ['Cancelar'] });
}
function importText(target, text) {
  var invite = target == null ? AV.codeInInvite(text) : null;
  if (invite) {
    dialog({ title: '👥 Convite para lista ao vivo', message: 'Este texto é um convite para usar uma lista junto, no seu celular. Entrar na lista ' + invite + '?',
      pos: ['Entrar', function () { liveAskName(function () { liveJoin(invite); }); }], neg: ['Cancelar'] });
    return;
  }
  var parsed = M.parse(text, target != null), n = parsed.total();
  if (!n) { toast('Não encontrei itens no texto colado'); return; }
  if (target == null) {
    var same = parsed.title ? findByTitle(parsed.title) : null;
    if (same) { askMerge(same, parsed); return; }
    if (!parsed.title) parsed.title = 'Lista colada';
    parsed.id = newId(); lists.push(parsed); touch(parsed);
    toast('Lista criada com ' + n + (n === 1 ? ' item' : ' itens'));
    openList(parsed);
  } else {
    snapshot();
    parsed.groups.forEach(function (g) { var ex = target.findGroup(g.name); if (!ex) target.groups.push(g); else Array.prototype.push.apply(ex.items, g.items); });
    touch(target); refreshList();
    showUndo(n + (n === 1 ? ' item adicionado' : ' itens adicionados'));
  }
}
function findByTitle(t) { var k = M.norm(t); for (var i = 0; i < lists.length; i++) if (M.norm(lists[i].title) === k) return lists[i]; return null; }
function askMerge(same, parsed) {
  dialog({ title: 'Você já tem “' + same.title + '”', message: 'Quer juntar com a sua lista? Itens novos entram e o que foi marcado na outra lista fica marcado na sua. Nada é apagado.\n\nOu crie uma lista separada.',
    pos: ['Juntar', function () {
      snapshot(); var r = M.merge(same, parsed); touch(same); openList(same);
      showUndo(r[0] === 0 && r[1] === 0 ? 'Sua lista já estava igual' : r[0] + (r[0] === 1 ? ' item novo' : ' itens novos') + ' e ' + r[1] + (r[1] === 1 ? ' marcado' : ' marcados'));
    }],
    neu: ['Lista separada', function () { parsed.title = parsed.title + ' (recebida)'; parsed.id = newId(); lists.push(parsed); touch(parsed); openList(parsed); }],
    neg: ['Cancelar'] });
}

// ------------------------------------------------------------------ ENVIAR para o WhatsApp
function copyText(s) {
  function old() { var a = document.createElement('textarea'); a.value = s; a.style.position = 'fixed'; a.style.opacity = '0'; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); } catch (e) { } a.remove(); }
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(s).catch(old); else old();
}
function exportDialog(l) {
  if (l.total() === 0) { toast('A lista está vazia'); return; }
  dialog({ title: 'Enviar para o WhatsApp', items: ['📤  Enviar lista completa', '⏳  Enviar só os pendentes', '📋  Copiar texto', '🖨  Imprimir ou salvar em PDF'], onItem: function (w) {
    if (w === 3) { printList(l); return; }
    if (w === 2) { copyText(M.toWhatsApp(l, false)); toast('Texto copiado! Agora é só colar no WhatsApp'); return; }
    if (w === 1 && l.doneCount() === l.total()) { toast('Não há itens pendentes'); return; }
    sendWhatsApp(M.toWhatsApp(l, w === 1));
  } });
}
/** No iPhone abre o menu Compartilhar (o WhatsApp aparece nele). Sem esse menu, copia o texto. */
function sendWhatsApp(text) {
  if (navigator.share) { navigator.share({ text: text }).catch(function (e) { if (e && e.name !== 'AbortError') { copyText(text); toast('Texto copiado! Agora é só colar no WhatsApp'); } }); return; }
  copyText(text); toast('Texto copiado! Agora é só colar no WhatsApp');
}

// ------------------------------------------------------------------ TELA DA LISTA
function addAction(parent, text, bg, fg, stroke, fn, id) {
  var b = pill(text, bg, fg, stroke); b.style.fontSize = px(13 * fs); b.style.padding = '8px 14px'; b.style.marginRight = '8px'; b.style.whiteSpace = 'nowrap'; b.style.flex = '0 0 auto';
  if (id) b.id = id;
  press(b, fn); parent.appendChild(b);
}
function openList(l) {
  current = l; selectedGroup = 0; selMode = false; selected = new Set(); viewGroup = -1;
  var root = colBox({ background: col(C_BG) });
  var top = colBox({ padding: 'calc(10px + env(safe-area-inset-top)) 16px 14px 8px', background: grad('135deg', [C_PRIMARY_DARK, C_PRIMARY]), flex: '0 0 auto' });
  var r0 = row();
  backBtn = tv('←', 26, WHITE, true); backBtn.style.padding = '2px 14px 2px 10px'; backBtn.id = 'voltar';
  press(backBtn, function () { if (selMode) exitSelection(); else { hideKeyboard(); showHome(); } });
  r0.appendChild(backBtn);
  listTitleView = tv('', 21, WHITE, true); listTitleView.style.flex = '1'; listTitleView.id = 'titulo';
  press(listTitleView, function () { if (!selMode) renameList(current); });
  r0.appendChild(listTitleView);
  top.appendChild(r0);
  listProgressText = tv('', 13, 0xEEFFFFFF, false); listProgressText.style.padding = '4px 0 6px 46px'; top.appendChild(listProgressText);
  var pbw = el('div', { marginLeft: '46px' }); var pb = progress(1, 0, C_ACCENT, WHITE); pbw.appendChild(pb); listProgressFill = pb.fill; top.appendChild(pbw);
  liveStatusView = tv('', 12, WHITE, true); liveStatusView.style.padding = '6px 0 0 46px'; liveStatusView.style.display = 'none'; liveStatusView.id = 'aovivo-status';
  press(liveStatusView, function () { if (!selMode) liveMenu(current); });
  top.appendChild(liveStatusView);
  root.appendChild(top);

  var hs = el('div', { overflowX: 'auto', WebkitOverflowScrolling: 'touch', flex: '0 0 auto' }); hs.className = 'noscroll';
  var acts = row({ padding: '10px 10px 6px' });
  addAction(acts, '📤 WhatsApp', C_WA, WHITE, 0, function () { exportDialog(current); }, 'a-whatsapp');
  addAction(acts, l.liveCode != null ? '👥 Ao vivo' : '👥 Usar junto', WHITE, C_SEL, C_SEL, function () { liveMenu(current); }, 'a-junto');
  addAction(acts, '📥 Colar', WHITE, C_WA, C_WA, function () { showPasteDialog(current, null); }, 'a-colar');
  addAction(acts, '☑ Selecionar', WHITE, C_SEL, C_SEL, function () { if (current.total() === 0) { toast('A lista está vazia'); return; } enterSelection(null); }, 'a-selecionar');
  addAction(acts, '+ Subgrupo', WHITE, C_PRIMARY, C_PRIMARY, newGroupDialog, 'a-subgrupo');
  addAction(acts, '🛒 Por seção', WHITE, C_PRIMARY, C_PRIMARY, organizeBySection, 'a-secao');
  addAction(acts, '⏰ Lembrete', WHITE, C_ACCENT, C_ACCENT, function () { reminderDialog(current); }, 'a-lembrete');
  addAction(acts, '🖨 Imprimir / PDF', WHITE, C_PRIMARY_DARK, C_LINE, function () { printList(current); }, 'a-imprimir');
  addAction(acts, '↺ Desmarcar tudo', WHITE, C_MUTED, C_LINE, function () {
    if (current.doneCount() === 0) { toast('Nenhum item marcado'); return; }
    confirmDlg('Desmarcar tudo?', 'Todos os itens voltam a ficar pendentes. Ótimo para reutilizar a lista na próxima vez.', 'Desmarcar', function () {
      current.groups.forEach(function (g) { g.items.forEach(function (i) { i.done = false; }); }); touch(current); refreshList();
    });
  }, 'a-desmarcar');
  addAction(acts, '🧹 Apagar concluídos', WHITE, C_RED, 0xFFF2C4C3, function () {
    var n = current.doneCount();
    if (!n) { toast('Nenhum item concluído'); return; }
    confirmDlg('Apagar concluídos?', n + (n === 1 ? ' item marcado será apagado.' : ' itens marcados serão apagados.'), 'Apagar', function () {
      snapshot(); current.groups.forEach(function (g) { g.items = g.items.filter(function (i) { return !i.done; }); });
      touch(current); refreshList(); showUndo(n + (n === 1 ? ' item apagado' : ' itens apagados'));
    });
  }, 'a-apagar-concluidos');
  hs.appendChild(acts); root.appendChild(hs); actionsRow = hs;

  tabsScroll = el('div', { overflowX: 'auto', WebkitOverflowScrolling: 'touch', flex: '0 0 auto' }); tabsScroll.className = 'noscroll';
  tabsRow = row({ padding: '2px 10px 8px' }); tabsScroll.appendChild(tabsRow); root.appendChild(tabsScroll);

  listScroll = el('div', { flex: '1 1 auto', minHeight: '0', overflowY: 'auto', WebkitOverflowScrolling: 'touch' });
  listContainer = colBox({ padding: '4px 12px 20px' }); listScroll.appendChild(listContainer); root.appendChild(listScroll);

  var bottom = colBox({ background: '#fff', boxShadow: '0 -3px 10px rgba(0,0,0,.12)', padding: '8px 10px calc(10px + env(safe-area-inset-bottom))', flex: '0 0 auto', position: 'relative', zIndex: 5 });
  var r1 = row(); r1.appendChild(tv('Adicionar em:', 13, C_MUTED, false));
  groupChip = round(tv('', 13, C_PRIMARY_DARK, true), C_QTY_BG, 14); groupChip.style.padding = '5px 12px'; groupChip.style.marginLeft = '8px'; groupChip.id = 'chip-subgrupo';
  press(groupChip, chooseGroup); r1.appendChild(groupChip); bottom.appendChild(r1);
  var r2 = row({ marginTop: '6px' });
  quickQty = input('Qtd', '1'); quickQty.style.width = '64px'; quickQty.style.flex = '0 0 64px'; quickQty.style.textAlign = 'center'; quickQty.style.marginRight = '6px'; quickQty.id = 'qtd';
  quickQty.setAttribute('inputmode', 'text');
  quickQty.addEventListener('focus', function () { setTimeout(function () { try { quickQty.select(); } catch (e) { } }, 0); });
  r2.appendChild(quickQty);
  var qw = itemInput('Novo item...', null, true, quickAdd); qw.style.flex = '1'; qw.style.marginRight = '6px'; quickName = qw.input; quickName.id = 'item-novo';
  quickName.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); quickAdd(); } });
  r2.appendChild(qw);
  var mic = round(tv('🎤', 20, C_PRIMARY_DARK, false), C_QTY_BG, 24); mic.style.width = '44px'; mic.style.height = '48px'; mic.style.flex = '0 0 44px';
  mic.style.display = 'flex'; mic.style.alignItems = 'center'; mic.style.justifyContent = 'center'; mic.style.marginRight = '6px'; mic.id = 'microfone';
  press(mic, startVoice); r2.appendChild(mic);
  var addBtn = round(tv('+', 24, WHITE, true), C_ACCENT, 24); addBtn.style.width = '48px'; addBtn.style.height = '48px'; addBtn.style.flex = '0 0 48px';
  addBtn.style.display = 'flex'; addBtn.style.alignItems = 'center'; addBtn.style.justifyContent = 'center'; addBtn.id = 'adicionar';
  addBtn.addEventListener('mousedown', function (ev) { ev.preventDefault(); });
  addBtn.addEventListener('touchend', function (ev) { ev.preventDefault(); quickAdd(); });
  addBtn.addEventListener('click', quickAdd); addBtn.className = 'tap';
  r2.appendChild(addBtn); bottom.appendChild(r2);
  root.appendChild(bottom); quickBar = bottom;

  var sb = colBox({ background: '#fff', boxShadow: '0 -3px 10px rgba(0,0,0,.12)', padding: '8px 10px calc(10px + env(safe-area-inset-bottom))', flex: '0 0 auto' });
  var sr1 = row(); selCountView = tv('', 14, C_SEL, true); selCountView.style.flex = '1'; sr1.appendChild(selCountView);
  var all = round(tv('Selecionar todos', 13, C_SEL, true), C_SEL_BG, 14); all.style.padding = '6px 12px'; all.id = 's-todos';
  press(all, function () {
    var vis = [];
    current.groups.forEach(function (g, gi) { if (viewGroup < 0 || gi === viewGroup) Array.prototype.push.apply(vis, g.items); });
    var allSel = vis.length > 0 && vis.every(function (i) { return selected.has(i); });
    vis.forEach(function (i) { if (allSel) selected.delete(i); else selected.add(i); });
    refreshList();
  });
  sr1.appendChild(all); sb.appendChild(sr1);
  var sr2 = row({ paddingTop: '8px' });
  var toGroup = pill('📂 Subgrupo', C_SEL, WHITE, 0); toGroup.style.fontSize = px(13 * fs); toGroup.style.flex = '1'; toGroup.style.marginRight = '6px'; toGroup.id = 's-subgrupo';
  press(toGroup, function () { if (needSelection()) moveSelectedToGroupDialog(); });
  var toList = pill('➡ Outra lista', C_ACCENT, WHITE, 0); toList.style.fontSize = px(13 * fs); toList.style.flex = '1.1'; toList.style.marginRight = '6px'; toList.id = 's-lista';
  press(toList, function () { if (needSelection()) chooseTargetList(); });
  var del = pill('🗑', WHITE, C_RED, 0xFFF2C4C3); del.style.width = '54px'; del.style.flex = '0 0 54px'; del.style.boxSizing = 'border-box'; del.id = 's-excluir';
  press(del, function () {
    if (!needSelection()) return;
    var n = selected.size;
    confirmDlg('Excluir selecionados?', n + (n === 1 ? ' item será apagado.' : ' itens serão apagados.'), 'Excluir', function () {
      snapshot(); current.groups.forEach(function (g) { g.items = g.items.filter(function (i) { return !selected.has(i); }); });
      touch(current); exitSelection(); showUndo(n + (n === 1 ? ' item excluído' : ' itens excluídos'));
    });
  });
  sr2.appendChild(toGroup); sr2.appendChild(toList); sr2.appendChild(del); sb.appendChild(sr2);
  root.appendChild(sb); selBar = sb;

  setScreen(root, 130);
  refreshList();
  if (l.liveCode != null) liveSchedule(300);
}
function refreshList() {
  var l = current;
  if (!l || !listContainer) return;
  listTitleView.textContent = selMode ? 'Selecionar itens' : l.title + '  ✏️';
  backBtn.textContent = selMode ? '✕' : '←';
  actionsRow.style.display = selMode ? 'none' : '';
  quickBar.style.display = selMode ? 'none' : 'flex';
  selBar.style.display = selMode ? 'flex' : 'none';
  var ns = selected.size;
  selCountView.textContent = ns === 0 ? 'Toque nos itens para selecionar' : ns + (ns === 1 ? ' item selecionado' : ' itens selecionados');
  var total = l.total(), done = l.doneCount();
  listProgressText.textContent = (total === 0 ? 'Lista vazia' : (done === total ? '🎉 Tudo pronto! ' : '') + done + ' de ' + total + ' concluídos')
    + (l.hasPrices() ? '   •   💰 ' + M.money(l.totalPrice(false)) + ' (no carrinho ' + M.money(l.totalPrice(true)) + ')' : '')
    + (l.remindAt > Date.now() ? '\n⏰ ' + whenText(l.remindAt) : '');
  listProgressFill.style.width = (Math.min(1, done / Math.max(total, 1)) * 100) + '%';
  liveRefreshStatus();
  if (selectedGroup >= l.groups.length) selectedGroup = Math.max(0, l.groups.length - 1);
  groupChip.textContent = !l.groups.length ? 'Itens ▾' : '📂 ' + l.groups[selectedGroup].name + '  ▾';
  if (viewGroup >= l.groups.length) viewGroup = -1;
  if (viewGroup >= 0) selectedGroup = viewGroup;
  buildTabs(l);
  listContainer.innerHTML = '';
  if (total === 0) {
    var h = round(tv('👋 Como usar:\n\n1. Escreva o item e a quantidade na barra de baixo e toque em +.\n2. Use + Subgrupo para separar (ex.: Roupas, Higiene).\n'
      + '3. Toque num item para marcar como concluído.\n4. Toque no ✎ para editar, mover ou excluir. Segure um item para selecionar vários e transferir.\n'
      + '5. 📤 WhatsApp envia a lista; 📥 Colar traz uma lista do WhatsApp.', 14, C_TEXT, false), WHITE, 14);
    h.style.padding = '16px'; h.style.margin = '10px 2px'; listContainer.appendChild(h);
  }
  var num = 1;
  l.groups.forEach(function (g, gi) {
    if (viewGroup >= 0 && gi !== viewGroup) { num += g.items.length; return; }
    listContainer.appendChild(groupHeader(g, gi));
    var card = round(colBox({ padding: '4px 0', margin: '0 2px 6px', boxShadow: '0 1px 2px rgba(0,0,0,.12)', overflow: 'hidden' }), C_CARD, 14);
    if (!g.items.length) { var e = tv('Nenhum item ainda — toque em + para adicionar', 13, C_MUTED, false); e.style.padding = '14px 16px'; card.appendChild(e); }
    else {
      var ch = row({ padding: '4px 10px 2px' });
      var h1 = tv('', 11, C_MUTED, true); h1.style.width = '32px'; ch.appendChild(h1);
      var h2 = tv('No', 11, C_MUTED, true); h2.style.width = '30px'; h2.style.textAlign = 'center'; ch.appendChild(h2);
      var h3 = tv('QTD', 11, C_MUTED, true); h3.style.width = '48px'; h3.style.textAlign = 'center'; h3.style.margin = '0 10px 0 4px'; ch.appendChild(h3);
      ch.appendChild(tv('ITEM', 11, C_MUTED, true));
      card.appendChild(ch);
    }
    g.items.forEach(function (it, ii) {
      if (ii > 0) card.appendChild(el('div', { height: '1px', background: col(C_LINE), margin: '0 10px 0 50px' }));
      card.appendChild(itemRow(g, it, num++));
    });
    listContainer.appendChild(card);
  });
  if (l.groups.length) {
    var tip = tv(selMode ? 'Toque nos itens ou no nome do subgrupo para selecionar • ✕ no topo para sair'
      : (viewGroup >= 0 ? 'Mostrando só “' + l.groups[viewGroup].name + '” • toque em Todos para ver a lista inteira\n' : '') + 'Toque no item para marcar • toque na quantidade para mudar • segure para selecionar vários', 12, C_MUTED, false);
    tip.style.textAlign = 'center'; tip.style.padding = '12px 10px 0'; listContainer.appendChild(tip);
  }
}
function groupHeader(g, gIndex) {
  var h = row({ padding: '14px 0 6px 4px' });
  h.className = 'grupo';
  var bar = round(el('div', { width: '5px', height: '22px', marginRight: '10px', flex: '0 0 5px' }), C_ACCENT, 3); h.appendChild(bar);
  var gd = g.items.filter(function (i) { return i.done; }).length;
  var name = tv(g.name, 18, C_PRIMARY_DARK, true); h.appendChild(name);
  var cnt = tv('  ' + gd + '/' + g.items.length, 13, C_MUTED, false); cnt.style.flex = '1'; h.appendChild(cnt);
  if (selMode) {
    var sel = g.items.filter(function (i) { return selected.has(i); }).length;
    var allSel = sel > 0 && sel === g.items.length;
    var t = round(tv(allSel ? '☑ Todos' : '☐ Todos', 13, C_SEL, true), C_SEL_BG, 14); t.style.padding = '6px 12px';
    var toggle = function () { if (!g.items.length) return; g.items.forEach(function (i) { if (allSel) selected.delete(i); else selected.add(i); }); refreshList(); };
    press(t, toggle); press(name, toggle);
    h.appendChild(t);
    return h;
  }
  var add = round(tv('+', 20, C_PRIMARY, true), C_QTY_BG, 18); add.style.width = '36px'; add.style.height = '36px'; add.style.display = 'flex'; add.style.alignItems = 'center'; add.style.justifyContent = 'center'; add.style.marginRight = '6px';
  press(add, function () { selectedGroup = gIndex; itemDialog(g, -1); }); add.className += ' g-add';
  h.appendChild(add);
  var more = tv('⋮', 20, C_MUTED, true); more.style.width = '36px'; more.style.height = '36px'; more.style.display = 'flex'; more.style.alignItems = 'center'; more.style.justifyContent = 'center';
  press(more, function () { groupMenu(g, gIndex); }); more.className += ' g-menu';
  h.appendChild(more);
  return h;
}
function itemRow(g, it, number) {
  var r = row({ padding: '10px 4px 10px 10px', WebkitUserSelect: 'none', userSelect: 'none', WebkitTouchCallout: 'none' });
  r.className = 'item';
  var isSel = selMode && selected.has(it);
  r.style.background = isSel ? col(C_SEL_BG) : it.done ? col(C_DONE_BG) : 'transparent';
  var check;
  if (selMode) { check = tv(isSel ? '✓' : '', 16, WHITE, true); if (isSel) round(check, C_SEL, 6); else round(check, WHITE, 6, C_SEL); }
  else { check = tv(it.done ? '✓' : '', 16, WHITE, true); if (it.done) round(check, C_DONE, 13); else round(check, WHITE, 13, 0xFFB0BEC5); }
  check.style.width = '26px'; check.style.height = '26px'; check.style.flex = '0 0 26px'; check.style.boxSizing = 'border-box'; check.style.display = 'flex'; check.style.alignItems = 'center'; check.style.justifyContent = 'center'; check.style.marginRight = '6px';
  r.appendChild(check);
  var n = tv(number + '.', 14, C_MUTED, true); n.style.width = '30px'; n.style.flex = '0 0 30px'; n.style.textAlign = 'center'; r.appendChild(n);
  var q = round(tv(it.qty, 15, it.done ? C_MUTED : C_PRIMARY_DARK, true), it.done ? 0xFFDDEFE3 : C_QTY_BG, 10);
  q.style.width = '48px'; q.style.flex = '0 0 48px'; q.style.boxSizing = 'border-box'; q.style.textAlign = 'center'; q.style.whiteSpace = 'nowrap'; q.style.overflow = 'hidden'; q.style.textOverflow = 'ellipsis';
  q.style.padding = '6px 4px'; q.style.margin = '0 10px 0 4px'; q.className = 'qtd';
  if (!selMode) press(q, function () { qtyDialog(it); });
  r.appendChild(q);
  var name = tv(it.name, 16, it.done ? C_MUTED : C_TEXT, false); name.className = 'nome';
  if (it.done) name.style.textDecoration = 'line-through';
  if (it.price > 0) {
    var nc = colBox({ flex: '1', minWidth: '0' }); nc.appendChild(name);
    var qn = M.qtyNumber(it.qty);
    nc.appendChild(tv(qn !== 1 ? M.money(it.price) + ' cada  •  ' + M.money(M.itemTotal(it)) : M.money(it.price), 12, it.done ? C_MUTED : C_PRIMARY, true));
    r.appendChild(nc);
  } else { name.style.flex = '1'; name.style.minWidth = '0'; r.appendChild(name); }
  if (!selMode) {
    var edit = tv('✎', 18, C_MUTED, false); edit.style.width = '40px'; edit.style.height = '40px'; edit.style.flex = '0 0 40px'; edit.style.display = 'flex'; edit.style.alignItems = 'center'; edit.style.justifyContent = 'center';
    edit.className = 'editar'; press(edit, function () { itemMenu(g, it); });
    r.appendChild(edit);
  }
  press(r, function () {
    if (selMode) { if (selected.has(it)) selected.delete(it); else selected.add(it); refreshList(); }
    else { it.done = !it.done; touch(current); refreshList(); }
  }, function () {
    if (selMode) { if (selected.has(it)) selected.delete(it); else selected.add(it); refreshList(); }
    else enterSelection(it);
  });
  return r;
}

// ------------------------------------------------------------------ ABAS, SELEÇÃO E TRANSFERÊNCIA
function buildTabs(l) {
  tabsRow.innerHTML = '';
  tabsScroll.style.display = l.groups.length > 1 ? '' : 'none';
  if (l.groups.length <= 1) return;
  var selTab = null;
  for (var i = -1; i < l.groups.length; i++) {
    (function (idx) {
      var text;
      if (idx < 0) text = 'Todos  ' + l.doneCount() + '/' + l.total();
      else { var g = l.groups[idx]; text = g.name + '  ' + g.items.filter(function (x) { return x.done; }).length + '/' + g.items.length; }
      var on = viewGroup === idx;
      var t = round(tv(text, 13, on ? WHITE : C_PRIMARY_DARK, true), on ? C_PRIMARY : WHITE, 18, on ? 0 : 0xFFBBDEFB);
      t.style.padding = '7px 14px'; t.style.marginRight = '8px'; t.style.whiteSpace = 'nowrap'; t.style.flex = '0 0 auto'; t.className = 'aba';
      press(t, function () { viewGroup = idx; if (idx >= 0) selectedGroup = idx; refreshList(); if (listScroll) listScroll.scrollTop = 0; });
      tabsRow.appendChild(t);
      if (on) selTab = t;
    })(i);
  }
  if (selTab) { var st = selTab; setTimeout(function () { var x = st.offsetLeft - (tabsScroll.clientWidth - st.offsetWidth) / 2; tabsScroll.scrollTo ? tabsScroll.scrollTo({ left: Math.max(0, x), behavior: 'smooth' }) : (tabsScroll.scrollLeft = Math.max(0, x)); }, 0); }
}
function enterSelection(first) { hideKeyboard(); selMode = true; selected = new Set(); if (first) selected.add(first); refreshList(); }
function exitSelection() { selMode = false; selected = new Set(); refreshList(); }
function needSelection() { if (!selected.size) { toast('Selecione pelo menos um item'); return false; } return true; }
function selectedInOrder(groupNames) {
  var out = [];
  current.groups.forEach(function (g) { g.items.forEach(function (i) { if (selected.has(i)) { out.push(i); if (groupNames) groupNames.push(g.name); } }); });
  return out;
}
function itensTxt(n) { return n + (n === 1 ? ' item' : ' itens'); }
function moveSelectedToGroupDialog() {
  var l = current;
  var ops = l.groups.map(function (g) { return '📂  ' + g.name; }).concat(['+  Novo subgrupo...']);
  dialog({ title: 'Mover ' + itensTxt(selected.size) + ' para qual subgrupo?', items: ops, onItem: function (w) {
    if (w === l.groups.length) askText('Novo subgrupo', 'Ex.: Roupas, Higiene', null, 'Criar e mover', function (s) { var g = l.findGroup(s); if (!g) { g = new Group(s); l.groups.push(g); } moveSelectedToGroup(g); });
    else moveSelectedToGroup(l.groups[w]);
  } });
}
function moveSelectedToGroup(target) {
  var items = selectedInOrder(null), moved = 0;
  items.forEach(function (it) {
    if (target.items.indexOf(it) >= 0) return;
    current.groups.forEach(function (g) { var k = g.items.indexOf(it); if (k >= 0) g.items.splice(k, 1); });
    target.items.push(it); moved++;
  });
  touch(current); exitSelection();
  toast(moved === 0 ? 'Os itens já estavam em “' + target.name + '”' : itensTxt(moved) + (moved === 1 ? ' movido' : ' movidos') + ' para “' + target.name + '”');
}
function chooseTargetList() {
  var others = lists.filter(function (x) { return x !== current; }).sort(function (a, b) { return b.updated - a.updated; });
  var ops = others.map(function (o) { return '📝  ' + o.title + '  (' + itensTxt(o.total()) + ')'; }).concat(['+  Nova lista...']);
  dialog({ title: 'Transferir ' + itensTxt(selected.size) + ' para qual lista?', items: ops, onItem: function (w) {
    if (w === others.length) askText('Nova lista', 'Nome da nova lista', null, 'Criar', function (s) { var nl = new ListData(); nl.id = newId(); nl.title = s; nl.updated = Date.now(); lists.push(nl); chooseTargetGroup(nl); });
    else chooseTargetGroup(others[w]);
  } });
}
function chooseTargetGroup(dest) {
  var n = dest.groups.length;
  var ops = ['🔁  Manter os mesmos subgrupos (recomendado)'].concat(dest.groups.map(function (g) { return '📂  ' + g.name; }), ['+  Novo subgrupo...']);
  dialog({ title: 'Em qual subgrupo de “' + dest.title + '”?', items: ops, onItem: function (w) {
    if (w === 0) confirmTransfer(dest, null);
    else if (w <= n) confirmTransfer(dest, dest.groups[w - 1].name);
    else askText('Novo subgrupo em “' + dest.title + '”', 'Ex.: Roupas', null, 'OK', function (s) { confirmTransfer(dest, s); });
  } });
}
function confirmTransfer(dest, groupName) {
  var where = '“' + dest.title + '”' + (groupName == null ? '' : ' › ' + groupName);
  dialog({ title: 'Transferir ' + itensTxt(selected.size), message: 'Para ' + where + '.\n\n• MOVER: os itens saem desta lista.\n• COPIAR: os itens ficam nas duas listas.',
    pos: ['Mover', function () { transfer(dest, groupName, true); }], neu: ['Copiar', function () { transfer(dest, groupName, false); }], neg: ['Cancelar'] });
}
function transfer(dest, groupName, move) {
  var srcGroups = [], items = selectedInOrder(srcGroups);
  items.forEach(function (it, k) {
    var gName = groupName != null ? groupName : srcGroups[k];
    var g = dest.findGroup(gName);
    if (!g) { g = new Group(gName); dest.groups.push(g); }
    if (move) { current.groups.forEach(function (sg) { var p = sg.items.indexOf(it); if (p >= 0) sg.items.splice(p, 1); }); g.items.push(it); }
    else g.items.push(new Item(it.qty, it.name, it.done));
  });
  dest.updated = Date.now();
  var n = items.length;
  touch(current); exitSelection();
  var msg = itensTxt(n) + (move ? (n === 1 ? ' movido' : ' movidos') : (n === 1 ? ' copiado' : ' copiados')) + ' para “' + dest.title + '”';
  dialog({ message: '✅ ' + msg, pos: ['Abrir “' + dest.title + '”', function () { openList(dest); }], neg: ['Ficar aqui'] });
}
function itemMenu(g, it) {
  dialog({ title: it.name, items: ['✏️  Editar', '⬆️  Mover para cima', '⬇️  Mover para baixo', '📂  Mover para outro subgrupo', '🗑️  Excluir', '☑  Selecionar vários'], onItem: function (w) {
    var i = g.items.indexOf(it);
    if (w === 0) itemDialog(g, i);
    else if (w === 1) moveItem(g, i, -1);
    else if (w === 2) moveItem(g, i, 1);
    else if (w === 3) itemDialog(g, i);
    else if (w === 4) deleteItem(g, it);
    else if (w === 5) enterSelection(it);
  } });
}
function moveItem(g, i, dir) {
  var l = current, gi = l.groups.indexOf(g), j = i + dir;
  if (j >= 0 && j < g.items.length) { var t = g.items[i]; g.items[i] = g.items[j]; g.items[j] = t; }
  else if (dir < 0 && gi > 0) l.groups[gi - 1].items.push(g.items.splice(i, 1)[0]);
  else if (dir > 0 && gi < l.groups.length - 1) l.groups[gi + 1].items.unshift(g.items.splice(i, 1)[0]);
  else return;
  touch(l); refreshList();
}
function deleteItem(g, it) {
  snapshot();
  var k = g.items.indexOf(it); if (k >= 0) g.items.splice(k, 1);
  touch(current); refreshList(); showUndo('“' + it.name + '” excluído');
}
function qtyDialog(it) {
  var box = dialogBox();
  var r = row({ justifyContent: 'center', margin: '12px 0 6px' });
  var e = input('Qtd', it.qty); e.style.textAlign = 'center'; e.style.fontSize = px(22 * fs); e.style.width = '110px'; e.style.margin = '0 12px'; e.id = 'qtd-valor';
  function step(d) { var v = parseInt(e.value.trim(), 10); if (!/^-?\d+$/.test(e.value.trim())) v = 1; v = Math.max(1, v + d); e.value = String(v); }
  var minus = pill('−', C_QTY_BG, C_PRIMARY_DARK, 0); minus.style.fontSize = px(22 * fs); minus.style.width = '60px'; minus.style.boxSizing = 'border-box'; press(minus, function () { step(-1); }); minus.id = 'qtd-menos';
  var plus = pill('+', C_QTY_BG, C_PRIMARY_DARK, 0); plus.style.fontSize = px(22 * fs); plus.style.width = '60px'; plus.style.boxSizing = 'border-box'; press(plus, function () { step(1); }); plus.id = 'qtd-mais';
  r.appendChild(minus); r.appendChild(e); r.appendChild(plus); box.appendChild(r);
  var hint = tv('Pode ser número ou texto (ex.: 2 pares, 500 g)', 12, C_MUTED, false); hint.style.textAlign = 'center'; box.appendChild(hint);
  dialog({ title: 'Quantidade — ' + it.name, view: box, pos: ['Salvar', function () { var s = e.value.trim(); it.qty = s || '1'; touch(current); refreshList(); }], neg: ['Cancelar'] });
}
function itemDialog(g, idx) {
  var l = current, isNew = idx < 0, it = isNew ? new Item() : g.items[idx];
  var box = dialogBox();
  box.appendChild(label('Item'));
  var nw = itemInput('Ex.: Camiseta', isNew ? null : it.name, false, null); var name = nw.input; name.id = 'item-nome'; box.appendChild(nw);
  var qp = row({ alignItems: 'flex-start' });
  var qc = colBox({ flex: '1' }); qc.appendChild(label('Quantidade')); var qty = input('1', isNew ? '1' : it.qty); qty.id = 'item-qtd'; qc.appendChild(qty); qp.appendChild(qc);
  var pc = colBox({ flex: '1.2', marginLeft: '10px' }); pc.appendChild(label('Preço R$ (opcional)'));
  var price = input('0,00', it.price > 0 ? it.price.toFixed(2).replace('.', ',') : null); price.setAttribute('inputmode', 'decimal'); price.id = 'item-preco';
  price.addEventListener('input', function () { var v = price.value.replace(/[^0-9.,]/g, ''); if (v !== price.value) price.value = v; });
  pc.appendChild(price); qp.appendChild(pc); box.appendChild(qp);
  var ph = tv('Quantidade só em número (ex.: 3): preço de cada um. Com unidade (ex.: 500 g): preço daquela quantidade.', 11, C_MUTED, false); ph.style.paddingTop = '4px'; box.appendChild(ph);
  box.appendChild(label('Subgrupo'));
  var sp = document.createElement('select'); sp.className = 'inp'; sp.id = 'item-subgrupo';
  l.groups.forEach(function (x, i) { var o = document.createElement('option'); o.value = String(i); o.textContent = x.name; sp.appendChild(o); });
  sp.value = String(Math.max(0, l.groups.indexOf(g)));
  box.appendChild(sp);
  var cb = null;
  if (!isNew) {
    var lab = el('label', { display: 'flex', alignItems: 'center', gap: '10px', marginTop: '12px', fontSize: px(15 * fs), color: col(C_TEXT) });
    cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = it.done; cb.className = 'chk'; cb.id = 'item-concluido';
    lab.appendChild(cb); lab.appendChild(document.createTextNode('Concluído')); box.appendChild(lab);
  }
  var o = { title: isNew ? 'Novo item em “' + g.name + '”' : 'Editar item', view: box, neg: ['Cancelar'],
    pos: [isNew ? 'Adicionar' : 'Salvar', function () {
      var n = name.value.trim(); if (!n) { toast('Digite o nome do item'); return; }
      var q = qty.value.trim(); it.name = n; it.qty = q || '1';
      var pv = M.parseMoney(price.value); it.price = pv > 0 ? Math.round(pv * 100) / 100 : 0;
      if (!isNew) it.done = cb.checked;
      var target = l.groups[parseInt(sp.value, 10)] || g;
      if (isNew) target.items.push(it);
      else if (target !== g) { g.items.splice(g.items.indexOf(it), 1); target.items.push(it); }
      touch(l); refreshList();
    }] };
  if (isNew) o.onShow = function () { name.focus(); };
  else o.neu = ['Excluir', function () { deleteItem(g, it); }, C_RED];
  dialog(o);
}
function quickAdd() {
  var l = current; if (!l) return;
  var n = quickName.value.trim();
  if (!n) { toast('Digite o nome do item'); quickName.focus(); return; }
  var q = quickQty.value.trim();
  if (!l.groups.length) { l.groups.push(new Group('Itens')); selectedGroup = 0; }
  l.groups[selectedGroup].items.push(new Item(q || '1', n, false));
  touch(l);
  quickName.value = ''; quickQty.value = '1';
  quickName.focus();
  refreshList();
}
function chooseGroup() {
  var l = current;
  dialog({ title: 'Adicionar itens em qual subgrupo?', items: l.groups.map(function (g) { return '📂  ' + g.name; }).concat(['+  Novo subgrupo...']), onItem: function (w) {
    if (w === l.groups.length) newGroupDialog();
    else { selectedGroup = w; if (viewGroup >= 0) viewGroup = w; refreshList(); }
  } });
}
function newGroupDialog() {
  askText('Novo subgrupo', 'Ex.: Roupas, Higiene, Documentos', null, 'Criar', function (s) {
    var ex = current.findGroup(s);
    if (ex) { selectedGroup = current.groups.indexOf(ex); toast('Esse subgrupo já existe'); }
    else { current.groups.push(new Group(s)); selectedGroup = current.groups.length - 1; }
    if (viewGroup >= 0) viewGroup = selectedGroup;
    touch(current); refreshList();
  });
}
function groupMenu(g, gi) {
  dialog({ title: g.name, items: ['+  Adicionar item', '✏️  Renomear subgrupo', '⬆️  Mover para cima', '⬇️  Mover para baixo', '🗑️  Excluir subgrupo'], onItem: function (w) {
    var l = current, t;
    if (w === 0) { selectedGroup = gi; itemDialog(g, -1); }
    else if (w === 1) askText('Renomear subgrupo', 'Nome', g.name, 'Salvar', function (s) { g.name = s; touch(l); refreshList(); });
    else if (w === 2 && gi > 0) { t = l.groups[gi]; l.groups[gi] = l.groups[gi - 1]; l.groups[gi - 1] = t; if (viewGroup === gi) viewGroup = gi - 1; else if (viewGroup === gi - 1) viewGroup = gi; touch(l); refreshList(); }
    else if (w === 3 && gi < l.groups.length - 1) { t = l.groups[gi]; l.groups[gi] = l.groups[gi + 1]; l.groups[gi + 1] = t; if (viewGroup === gi) viewGroup = gi + 1; else if (viewGroup === gi + 1) viewGroup = gi; touch(l); refreshList(); }
    else if (w === 4) confirmDlg('Excluir subgrupo?', '“' + g.name + '”' + (g.items.length ? ' e seus ' + g.items.length + ' itens' : '') + ' serão apagados.', 'Excluir', function () {
      snapshot(); l.groups.splice(l.groups.indexOf(g), 1); viewGroup = -1; touch(l); refreshList(); showUndo('Subgrupo excluído');
    });
  } });
}

// ------------------------------------------------------------------ início e ciclo de vida (onPause/onResume do Android)
function fitViewport() {
  var app = document.getElementById('app'), vv = window.visualViewport;
  if (!app || !vv) return;
  app.style.height = vv.height + 'px';
  if (window.scrollY) window.scrollTo(0, 0);
}
function pause() {
  if (!liveResumed) return;
  save();
  liveResumed = false;
  clearTimeout(liveTimer);
  if (lists.some(livePending)) liveTick(true);
}
function resume() { if (liveResumed) return; liveResumed = true; liveSchedule(300); checkReminders(); }
function start() {
  fs = prefs.get('bigText', false) ? 1.25 : 1;
  load();
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () { });
  if (!prefs.get('welcomeDone', false)) showWelcome();
  else {
    showHome();
    var m = /[?&]lista=(\d+)/.exec(location.search);
    if (m) for (var i = 0; i < lists.length; i++) if (String(lists[i].id) === m[1]) { openList(lists[i]); break; }
  }
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') pause(); else resume(); });
  window.addEventListener('pagehide', pause);
  window.addEventListener('pageshow', resume);
  if (window.visualViewport) { visualViewport.addEventListener('resize', fitViewport); visualViewport.addEventListener('scroll', fitViewport); }
  setInterval(checkReminders, 20000);
  checkReminders();
  liveResumed = document.visibilityState !== 'hidden';
  liveSchedule(300);
}
window.HeGuListas = { start: start, _estado: function () { return { lists: lists, current: current }; }, _tick: function () { liveTick(false); }, spokenItems: spokenItems };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
