/* HeGu Listas para iPhone: modelo de dados, texto do WhatsApp e lista ao vivo.
   Tradução fiel de Model.java e AoVivo.java do app Android 1.4 (mesmo formato no servidor). */
(function (G) {
'use strict';
var UID_ALF = 'abcdefghijkmnpqrstuvwxyz23456789';
function newUid() {
  var b = new Uint8Array(12), s = '';
  (G.crypto || require('crypto').webcrypto).getRandomValues(b);
  for (var i = 0; i < 12; i++) s += UID_ALF.charAt(b[i] % UID_ALF.length);
  return s;
}
function Item(qty, name, done) { this.uid = newUid(); this.qty = qty == null ? '1' : qty; this.name = name == null ? '' : name; this.done = !!done; this.price = 0; }
function Group(name) { this.uid = newUid(); this.name = name; this.items = []; }
function ListData() {
  this.id = 0; this.title = ''; this.updated = 0; this.example = false; this.remindAt = 0; this.plainTitleLine = null;
  this.liveCode = null; this.liveVersion = 0; this.liveBase = null; this.liveBy = ''; this.liveAt = 0; this.liveMembers = '';
  this.groups = [];
}
ListData.prototype.total = function () { var n = 0; this.groups.forEach(function (g) { n += g.items.length; }); return n; };
ListData.prototype.doneCount = function () { var n = 0; this.groups.forEach(function (g) { g.items.forEach(function (i) { if (i.done) n++; }); }); return n; };
ListData.prototype.hasPrices = function () { return this.groups.some(function (g) { return g.items.some(function (i) { return i.price > 0; }); }); };
ListData.prototype.totalPrice = function (onlyDone) { var t = 0; this.groups.forEach(function (g) { g.items.forEach(function (i) { if (!onlyDone || i.done) t += itemTotal(i); }); }); return t; };
ListData.prototype.findGroup = function (name) { var k = norm(name); for (var i = 0; i < this.groups.length; i++) if (norm(this.groups[i].name) === k) return this.groups[i]; return null; };

function norm(s) { if (s == null) return ''; return String(s).normalize('NFD').replace(/\p{M}+/gu, '').toLowerCase().trim(); }
function money(v) { return 'R$ ' + Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
var PLAIN_QTY = /^(\d+(?:[.,]\d+)?)\s*(?:x|un|und|unid|unidades?|pçs?|pcs?)?\.?$/iu;
function qtyNumber(q) {
  if (q == null) return 1;
  var m = PLAIN_QTY.exec(String(q).trim());
  if (!m) return 1;
  var v = parseFloat(m[1].replace(',', '.'));
  return v > 0 ? v : 1;
}
function itemTotal(i) { return i.price > 0 ? i.price * qtyNumber(i.qty) : 0; }
function parseMoney(t) {
  if (t == null) return -1;
  var x = String(t).replace(/[^0-9,.]/g, '');
  if (!x) return -1;
  var c = x.lastIndexOf(','), d = x.lastIndexOf('.');
  if (c >= 0 && d >= 0) x = c > d ? x.split('.').join('').replace(/,/g, '.') : x.split(',').join('');
  else if (c >= 0) x = x.replace(/,/g, '.');
  else if (d >= 0 && x.length - d - 1 === 3) x = x.split('.').join('');
  if (!/^\d*\.?\d+$|^\d+\.$/.test(x)) return -1;
  var v = parseFloat(x);
  return isNaN(v) ? -1 : v;
}

var SECTIONS = ['Hortifrúti', 'Açougue e peixaria', 'Frios e laticínios', 'Padaria', 'Mercearia', 'Bebidas', 'Limpeza', 'Higiene', 'Bebê', 'Pet', 'Outros'];
var SECTION_WORDS = [
        ["banana", "maca", "tomate", "alface", "cebola", "alho", "batata", "cenoura", "laranja", "limao", "mamao", "melancia", "melao",
         "abacaxi", "uva", "morango", "pepino", "pimentao", "abobrinha", "abobora", "chuchu", "couve", "repolho", "brocolis", "verdura",
         "verduras", "legume", "legumes", "fruta", "frutas", "salsinha", "cebolinha", "coentro", "cheiro verde", "mandioca", "aipim",
         "beterraba", "manga", "abacate", "kiwi", "pera", "tangerina", "mexerica", "rucula", "agriao", "espinafre", "inhame", "gengibre", "milho verde"],
        ["carne", "carne moida", "frango", "peixe", "linguica", "picanha", "costela", "alcatra", "patinho", "acem", "bife", "file", "coxa",
         "sobrecoxa", "asa", "asinha", "carre", "porco", "lombo", "bacon", "peito de frango", "camarao", "salsicha", "hamburguer", "maminha",
         "fraldinha", "cupim", "contra file", "pernil", "tilapia", "salmao", "coracao", "medalhao", "almondega"],
        ["leite", "queijo", "presunto", "mussarela", "muçarela", "iogurte", "manteiga", "margarina", "requeijao", "creme de leite", "nata",
         "mortadela", "peito de peru", "salame", "ovo", "ovos", "queijo ralado", "parmesao", "provolone", "cream cheese", "coalhada"],
        ["pao", "paes", "pao frances", "pao de forma", "pao de queijo", "bolo", "torrada", "bisnaguinha", "sonho", "broa", "rosca", "croissant", "baguete"],
        ["arroz", "feijao", "macarrao", "oleo", "azeite", "acucar", "sal", "cafe", "farinha", "fuba", "molho", "molho de tomate", "extrato",
         "milho", "ervilha", "atum", "sardinha", "biscoito", "bolacha", "cereal", "aveia", "achocolatado", "leite condensado", "gelatina",
         "tempero", "vinagre", "maionese", "ketchup", "catchup", "mostarda", "chocolate", "pipoca", "farofa", "granola", "mel", "geleia",
         "leite de coco", "amido", "fermento", "lentilha", "grao de bico", "azeitona", "palmito", "creme de leite de caixinha", "doce de leite", "miojo"],
        ["agua", "agua mineral", "agua com gas", "refrigerante", "refri", "suco", "cerveja", "vinho", "cha", "energetico", "coca", "guarana",
         "vodka", "cachaca", "whisky", "gelo", "isotonico", "espumante"],
        ["detergente", "sabao", "sabao em po", "amaciante", "desinfetante", "agua sanitaria", "alvejante", "esponja", "saco de lixo",
         "vassoura", "rodo", "pano", "pano de chao", "limpador", "multiuso", "lustra moveis", "cloro", "papel toalha", "luva", "inseticida",
         "tira manchas", "lava roupas", "lava loucas", "palha de aco", "bom ar", "desengordurante"],
        ["papel higienico", "sabonete", "shampoo", "xampu", "condicionador", "pasta de dente", "creme dental", "escova de dente",
         "desodorante", "absorvente", "fio dental", "cotonete", "algodao", "barbeador", "lamina", "aparelho de barbear", "hidratante",
         "protetor solar", "enxaguante", "creme de cabelo", "esmalte", "acetona"],
        ["fralda", "fraldas", "lenco umedecido", "lencos umedecidos", "pomada de assadura", "mamadeira", "chupeta", "papinha", "leite em po infantil"],
        ["racao", "areia de gato", "areia para gato", "petisco", "sache", "tapete higienico"]];
function sectionOf(name) {
  var n = ' ' + norm(name).replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
  var best = null, bestLen = 0;
  for (var s = 0; s < SECTION_WORDS.length; s++)
    for (var w = 0; w < SECTION_WORDS[s].length; w++) {
      var k = norm(SECTION_WORDS[s][w]);
      if (k.length > bestLen && (n.indexOf(' ' + k + ' ') >= 0 || n.indexOf(' ' + k + 's ') >= 0)) { best = SECTIONS[s]; bestLen = k.length; }
    }
  return best == null ? 'Outros' : best;
}

/** Junta uma lista recebida pelo WhatsApp com a que já existe. Devolve [novos, marcados]. */
function merge(into, from) {
  var added = 0, marked = 0;
  from.groups.forEach(function (fg) {
    var tg = into.findGroup(fg.name);
    fg.items.forEach(function (fi) {
      var found = null, k = norm(fi.name), a, b;
      if (tg) for (a = 0; a < tg.items.length; a++) if (norm(tg.items[a].name) === k) { found = tg.items[a]; break; }
      if (!found) for (a = 0; a < into.groups.length && !found; a++) for (b = 0; b < into.groups[a].items.length; b++) if (norm(into.groups[a].items[b].name) === k) { found = into.groups[a].items[b]; break; }
      if (!found) {
        if (!tg) { tg = new Group(fg.name); into.groups.push(tg); }
        var ni = new Item(fi.qty, fi.name, fi.done); ni.price = fi.price; tg.items.push(ni);
        added++;
      } else {
        if (fi.done && !found.done) { found.done = true; marked++; }
        if (fi.qty != null && fi.qty !== '1') found.qty = fi.qty;
        if (fi.price > 0) found.price = fi.price;
      }
    });
  });
  return [added, marked];
}

function toWhatsApp(l, onlyPending) {
  var sb = '📋 *' + l.title.trim() + '*\n', num = 1;
  l.groups.forEach(function (g) {
    var items = g.items.filter(function (i) { return !onlyPending || !i.done; });
    if (!items.length) return;
    sb += '\n*' + g.name.trim() + '*\n';
    items.forEach(function (i) {
      var q = i.qty == null || !String(i.qty).trim() ? '1' : String(i.qty).trim();
      var body = '(' + q + ') ' + i.name.trim() + (i.price > 0 ? ' — ' + money(i.price) : '');
      sb += (num++) + '. ' + (i.done ? '~' + body + '~ ✅' : body) + '\n';
    });
  });
  if (l.hasPrices()) sb += '\n💰 Total: ' + money(l.totalPrice(false));
  return sb.trim();
}

var NUMBERED = /^(\d{1,4})\s*[.)\-–:]\s*(.*)$/u;
var BULLET = /^(?:[-•▪◦·●‣]|\*(?=\s))\s*(.+)$/u;
var CHECKBOX = /^([☐☑☒⬜✅✔✓❌]️?)\s*(.+)$/u;
var QTY_PAREN = /^[(\[]\s*([^)\]]*?)\s*[)\]]\s*(.+)$/u;
var QTY_X = /^(\d+(?:[.,]\d+)?)\s*[xX×]\s+(.+)$/u;
var QTY_NUM = /^(\d+(?:[.,]\d+)?)\s+(.+)$/u;
var QTY_UNIT = /^((?:\d+\/\d+|\d+(?:[.,]\d+)?)\s*(?:kg|g|gr|grs|gramas?|quilos?|l|lt|lts|litros?|ml|un|und|unid|unidades?|pct|pcts|pacotes?|cx|caixas?|dz|dúzias?|duzias?|latas?|garrafas?|fardos?|maços?|macos?|bandejas?|potes?|sacos?|rolos?|metros?|m|cm)\.?)\s+(?:de\s+|do\s+|da\s+)?(.+)$/iu;
var QTY_END = /^(.+?)\s*[-–(\[]\s*(\d+(?:[.,]\d+)?)\s*(?:x|un|und|unid)?\s*[)\]]?$/iu;
var PRICE_END = /^(.*?)\s*(?:[—–-]\s*)?R\$\s*(\d[\d.,]*)\s*$/iu;
var TITLE_WORDS = /\b(lista|compras?|mercado|supermercado|feira|viagem|festa|churrasco|mudança|mudanca|farmácia|farmacia|tarefas?|afazeres|checklist|aniversário|aniversario|escola|material|obra|casa|presentes?|natal|ano novo|praia|acampamento|semana|mês|mes)\b/iu;

function rep(s, a, b) { return s.split(a).join(b); }
function stripFormat(s) { return rep(rep(rep(s, '*', ''), '_', ' '), '~', '').replace(/\s+/g, ' ').trim(); }
function isDoneMark(s) { return s.indexOf('✅') >= 0 || s.indexOf('✔') >= 0 || s.indexOf('☑') >= 0 || s.indexOf('✓') >= 0 || (s.charAt(0) === '~' && s.indexOf('~', 1) > 0); }

function parseItem(rest, doneHint) {
  var s = String(rest).trim();
  var done = doneHint || isDoneMark(s);
  ['✅', '✔', '☑', '☐', '✓', '⬜', '️'].forEach(function (c) { s = rep(s, c, ''); });
  s = rep(rep(s, '~', ''), '*', '').trim();
  var price = 0, m = PRICE_END.exec(s);
  if (m && m[1].trim()) { var v = parseMoney(m[2]); if (v > 0) { price = v; s = m[1].trim(); } }
  var qty = '1';
  if ((m = QTY_PAREN.exec(s))) { qty = m[1].trim(); s = m[2].trim(); }
  else if ((m = QTY_UNIT.exec(s))) { qty = m[1].trim(); s = m[2].trim(); }
  else if ((m = QTY_X.exec(s))) { qty = m[1]; s = m[2].trim(); }
  else if ((m = QTY_NUM.exec(s))) { qty = m[1]; s = m[2].trim(); }
  else if ((m = QTY_END.exec(s))) { qty = m[2]; s = m[1].trim(); }
  if (!qty) qty = '1';
  if (!s) return null;
  var it = new Item(qty, s, done); it.price = price;
  return it;
}

/** Lê um texto copiado do WhatsApp. intoExisting = itens para uma lista que já existe. */
function parse(text, intoExisting) {
  var l = new ListData();
  if (text == null) return l;
  var formattedItems = false, cur = null, anyContent = false;
  String(text).replace(/\r/g, '').split('\n').forEach(function (raw) {
    var t = raw.trim();
    if (!t) return;
    if (t.indexOf('💰') === 0) return;
    if (t.charAt(0) === '_' && t.charAt(t.length - 1) === '_' && t.length > 2 && anyContent) return;
    var it = null, m;
    if ((m = NUMBERED.exec(t))) it = parseItem(m[2], false);
    else if ((m = CHECKBOX.exec(t))) {
      var mark = m[1];
      var done = mark.indexOf('☐') !== 0 && mark.indexOf('⬜') !== 0 && mark.indexOf('❌') !== 0;
      it = parseItem(m[2], done);
    } else if ((m = BULLET.exec(t))) it = parseItem(m[1], false);
    if (it) formattedItems = true;
    if (it) {
      if (!cur) { cur = new Group('Itens'); l.groups.push(cur); }
      cur.items.push(it); anyContent = true; return;
    }
    var noEmoji = rep(t, '📋', '').trim();
    var bold = noEmoji.charAt(0) === '*' && noEmoji.charAt(noEmoji.length - 1) === '*' && noEmoji.length > 2;
    var colon = noEmoji.charAt(noEmoji.length - 1) === ':';
    var clean = stripFormat(noEmoji);
    if (colon) clean = clean.substring(0, clean.length - 1).trim();
    if (!clean) return;
    if (!l.title && !anyContent && !l.groups.length) {
      l.title = clean;
      if (!bold && !colon && t.indexOf('📋') < 0) l.plainTitleLine = t;
      anyContent = true;
    } else if (bold || colon) {
      var ex = l.findGroup(clean);
      if (ex) cur = ex; else { cur = new Group(clean); l.groups.push(cur); }
    } else {
      var plain = parseItem(t, false);
      if (plain) { if (!cur) { cur = new Group('Itens'); l.groups.push(cur); } cur.items.push(plain); }
    }
  });
  if (l.plainTitleLine != null && (intoExisting || (!formattedItems && !TITLE_WORDS.test(l.title)))) {
    var first = parseItem(l.plainTitleLine, false);
    if (first) {
      var g0 = l.groups.length ? l.groups[0] : null;
      if (!g0 || g0.name !== 'Itens') { g0 = new Group('Itens'); l.groups.unshift(g0); }
      g0.items.unshift(first);
    }
    l.title = ''; l.plainTitleLine = null;
  }
  l.groups = l.groups.filter(function (g) { return g.items.length > 0; });
  return l;
}

// ------------------------------------------------------------------ lista ao vivo (AoVivo.java)
var URL_BASE = 'https://dffdtvgfdwglefnijezf.supabase.co/rest/v1/rpc/';
var CHAVE_API = 'sb_publishable_31Bw3JlwRffZCtzQpRxUkQ_vSgPehD4';

function toDoc(l) {
  return { t: l.title == null ? '' : l.title, g: l.groups.map(function (g) {
    return { u: g.uid, n: g.name == null ? '' : g.name, i: g.items.map(function (i) {
      var o = { u: i.uid, q: i.qty == null ? '1' : i.qty, n: i.name == null ? '' : i.name };
      if (i.done) o.d = true;
      if (i.price > 0) o.p = i.price;
      return o;
    }) };
  }) };
}
function docString(l) { return JSON.stringify(toDoc(l)); }
function fromDoc(o) {
  if (typeof o === 'string') { try { o = JSON.parse(o); } catch (e) { o = null; } }
  var l = new ListData();
  if (!o || typeof o !== 'object') return l;
  l.title = typeof o.t === 'string' ? o.t : (o.t == null ? '' : String(o.t));
  var seen = {};
  (Array.isArray(o.g) ? o.g : []).forEach(function (go) {
    if (!go || typeof go !== 'object') return;
    var g = new Group(go.n == null ? '' : String(go.n));
    var gu = go.u == null ? '' : String(go.u);
    if (gu && !seen['g:' + gu]) { seen['g:' + gu] = 1; g.uid = gu; }
    (Array.isArray(go.i) ? go.i : []).forEach(function (io) {
      if (!io || typeof io !== 'object') return;
      var it = new Item(io.q == null ? '1' : String(io.q), io.n == null ? '' : String(io.n), io.d === true || io.d === 'true');
      var p = Number(io.p); it.price = isNaN(p) || p < 0 ? 0 : p;
      var iu = io.u == null ? '' : String(io.u);
      if (iu && !seen['i:' + iu]) { seen['i:' + iu] = 1; it.uid = iu; }
      g.items.push(it);
    });
    l.groups.push(g);
  });
  return l;
}

function itemsMap(l) { var m = new Map(); l.groups.forEach(function (g) { g.items.forEach(function (i) { if (!m.has(i.uid)) m.set(i.uid, { it: i, g: g.uid }); }); }); return m; }
function groupsMap(l) { var m = new Map(); l.groups.forEach(function (g) { if (!m.has(g.uid)) m.set(g.uid, g); }); return m; }
function sameItem(a, b) { return a.g === b.g && a.it.qty === b.it.qty && a.it.name === b.it.name && a.it.done === b.it.done && Math.abs(a.it.price - b.it.price) < 0.005; }
function pick(base, local, remote) { return local === base ? remote : local; }
function filterKeep(l, keep) { var o = []; l.forEach(function (k) { if (keep.has(k) && o.indexOf(k) < 0) o.push(k); }); return o; }
function relative(l, only) { return l.filter(function (k) { return only.indexOf(k) >= 0; }); }
function sameArr(a, b) { return a.length === b.length && a.every(function (x, i) { return x === b[i]; }); }
function insertMissing(out, src) {
  for (var i = 0; i < src.length; i++) {
    var k = src[i];
    if (out.indexOf(k) >= 0) continue;
    var at = 0;
    for (var j = i - 1; j >= 0; j--) { var p = out.indexOf(src[j]); if (p >= 0) { at = p + 1; break; } }
    out.splice(at, 0, k);
  }
}
function order(base, local, remote, keep) {
  var b = filterKeep(base, keep), lo = filterKeep(local, keep), r = filterKeep(remote, keep);
  var common = lo.filter(function (k) { return b.indexOf(k) >= 0 && r.indexOf(k) >= 0; });
  var localMoved = !sameArr(relative(lo, common), relative(b, common));
  var remoteMoved = !sameArr(relative(r, common), relative(b, common));
  var first = localMoved && !remoteMoved ? lo : r, second = first === lo ? r : lo, out = [];
  first.forEach(function (k) { if (out.indexOf(k) < 0) out.push(k); });
  insertMissing(out, second);
  keep.forEach(function (k) { if (out.indexOf(k) < 0) out.push(k); });
  return out;
}
function uids(g) { return g ? g.items.map(function (i) { return i.uid; }) : []; }

/** Junta base (última em comum), local (este aparelho) e remote (servidor). O resultado fica em local. */
function merge3(base, local, remote) {
  var B = itemsMap(base), L = itemsMap(local), R = itemsMap(remote);
  var GB = groupsMap(base), GL = groupsMap(local), GR = groupsMap(remote);
  var res = new Map(), all = new Set();
  R.forEach(function (v, k) { all.add(k); }); L.forEach(function (v, k) { all.add(k); });
  all.forEach(function (u) {
    var b = B.get(u), l = L.get(u), r = R.get(u);
    if (!b) res.set(u, l || r);
    else if (!l && !r) return;
    else if (!l) { if (!sameItem(b, r)) res.set(u, r); }
    else if (!r) { if (!sameItem(b, l)) res.set(u, l); }
    else {
      var m = new Item(pick(b.it.qty, l.it.qty, r.it.qty), pick(b.it.name, l.it.name, r.it.name), l.it.done !== b.it.done ? l.it.done : r.it.done);
      m.price = Math.abs(l.it.price - b.it.price) >= 0.005 ? l.it.price : r.it.price;
      m.uid = u;
      res.set(u, { it: m, g: pick(b.g, l.g, r.g) });
    }
  });
  var keepG = new Set(), allG = new Set();
  GR.forEach(function (v, k) { allG.add(k); }); GL.forEach(function (v, k) { allG.add(k); });
  allG.forEach(function (g) { if (!GB.has(g) || (GL.has(g) && GR.has(g))) keepG.add(g); });
  res.forEach(function (p) { keepG.add(p.g); });
  var gname = {};
  keepG.forEach(function (g) {
    var b = GB.get(g), l = GL.get(g), r = GR.get(g), n;
    if (l && r) n = b ? pick(b.name, l.name, r.name) : l.name;
    else if (l) n = l.name; else if (r) n = r.name; else n = b ? b.name : 'Itens';
    gname[g] = n;
  });
  var gOrder = order(Array.from(GB.keys()), Array.from(GL.keys()), Array.from(GR.keys()), keepG);
  var out = [];
  gOrder.forEach(function (g) {
    var tg = GL.get(g);
    if (!tg) { tg = new Group(gname[g]); tg.uid = g; }
    tg.name = gname[g];
    var mine = new Set();
    res.forEach(function (p, k) { if (p.g === g) mine.add(k); });
    var io = order(uids(GB.get(g)), uids(GL.get(g)), uids(GR.get(g)), mine);
    tg.items = io.map(function (u) {
      var src = res.get(u).it, lp = L.get(u), tgt = lp ? lp.it : new Item();
      tgt.uid = u; tgt.qty = src.qty; tgt.name = src.name; tgt.done = src.done; tgt.price = src.price;
      return tgt;
    });
    out.push(tg);
  });
  local.title = pick(base.title, local.title, remote.title);
  local.groups = out;
}

function call(fn, body) {
  return fetch(URL_BASE + fn, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: CHAVE_API }, body: JSON.stringify(body), keepalive: !!call.keepalive })
    .then(function (r) { return r.text().then(function (t) { if (r.status !== 200) throw new Error('HTTP ' + r.status + ' ' + t); return JSON.parse(t); }); });
}
function sync(token, nome, listas) { return call('listas_sync', { p_token: token, p_nome: nome, p_listas: listas }); }
function sair(token, codigo) { return call('listas_sair', { p_token: token, p_codigo: codigo }); }
function cleanCode(s) {
  if (s == null) return null;
  var k = String(s).toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (k.length !== 8) return null;
  return k.substring(0, 4) + '-' + k.substring(4);
}
var INVITE = /c[oó]digo[^A-Z0-9]{0,12}([23456789A-HJ-KM-NP-Z]{4})-?([23456789A-HJ-KM-NP-Z]{4})/i;
function codeInInvite(text) {
  if (text == null || String(text).indexOf('HeGu Listas') < 0) return null;
  var m = INVITE.exec(text);
  return m ? (m[1] + '-' + m[2]).toUpperCase() : null;
}
function inviteText(l, nome) {
  return '📋 ' + (!nome ? 'Vamos' : nome + ' chamou você para') + ' usar juntos a lista *' + l.title.trim()
    + '* no HeGu Listas, cada um no seu celular.\n\n'
    + 'No app, toque em "👥 Entrar numa lista" e digite o código:\n*' + l.liveCode + '*\n\n'
    + '(ou segure esta mensagem, toque em Compartilhar e escolha HeGu Listas)';
}
function membersText(m) {
  if (!Array.isArray(m)) return '';
  var n = [];
  m.forEach(function (o) { var s = o && o.n != null ? String(o.n).trim() : ''; if (s && n.indexOf(s) < 0) n.push(s); });
  if (!n.length) return '';
  if (n.length === 1) return n[0];
  return n.slice(0, -1).join(', ') + ' e ' + n[n.length - 1];
}

G.Modelo = { newUid: newUid, Item: Item, Group: Group, ListData: ListData, norm: norm, money: money, qtyNumber: qtyNumber, itemTotal: itemTotal,
  parseMoney: parseMoney, SECTIONS: SECTIONS, sectionOf: sectionOf, merge: merge, toWhatsApp: toWhatsApp, parseItem: parseItem, parse: parse };
G.AoVivo = { toDoc: toDoc, docString: docString, fromDoc: fromDoc, merge3: merge3, call: call, sync: sync, sair: sair, cleanCode: cleanCode,
  codeInInvite: codeInInvite, inviteText: inviteText, membersText: membersText, URL_BASE: URL_BASE };
})(typeof window !== 'undefined' ? window : globalThis);
