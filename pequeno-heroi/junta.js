/* HeGu Pequeno Herói no iPhone: "Família ao vivo". Tradução de Junta.java e Familia.java do app Android,
   com o mesmo servidor (funções heroi_* no Supabase da HeGu), então Android e iPhone ficam juntos. */
(function () {
'use strict';
var LOCAL = ['deviceId', 'deviceName', 'rokuIp', 'rokuLast', 'usageAsked', 'firstRun', 'lastExport', 'lastExportChild',
  'lastEventQuery', 'unlockedUntil', 'myIp', 'activePkg', 'fgPkg', 'permRow', 'perms'];
var LOC = {}; LOCAL.forEach(function (k) { LOC[k] = 1; });
function isObj(x) { return x !== null && typeof x === 'object' && !Array.isArray(x); }
function same(a, b) {
  if (a === b) return true;
  if (a === undefined || b === undefined || a === null || b === null) return a === b;
  if (typeof a === 'number' && typeof b === 'number') return a === b;
  if (Array.isArray(a)) { if (!Array.isArray(b) || a.length !== b.length) return false; for (var i = 0; i < a.length; i++) if (!same(a[i], b[i])) return false; return true; }
  if (isObj(a)) {
    if (!isObj(b)) return false;
    var ka = Object.keys(a), kb = Object.keys(b);
    if (ka.length !== kb.length) return false;
    for (var j = 0; j < ka.length; j++) { if (!(ka[j] in b) || !same(a[ka[j]], b[ka[j]])) return false; }
    return true;
  }
  return false;
}
function canon(v) {
  if (Array.isArray(v)) return '[' + v.map(canon).join(',') + ']';
  if (isObj(v)) return '{' + Object.keys(v).sort().filter(function (k) { return v[k] !== undefined; }).map(function (k) { return JSON.stringify(k) + ':' + canon(v[k]); }).join(',') + '}';
  if (v === undefined) return 'null';
  return JSON.stringify(v);
}
function copy(v) { return v === undefined ? undefined : JSON.parse(JSON.stringify(v)); }
function shared(v) {
  if (Array.isArray(v)) return v.map(shared);
  if (isObj(v)) { var o = {}; Object.keys(v).forEach(function (k) { if (!LOC[k] && v[k] !== undefined) o[k] = shared(v[k]); }); return o; }
  return v;
}
function smallInt(x) { return typeof x === 'number' && Math.floor(x) === x && Math.abs(x) < 1e7; }

function merge(b, l, r) {
  if (smallInt(b) && smallInt(l) && smallInt(r) && l !== b && r !== b) return l + r - b;
  if (same(l, r)) return l;
  if (same(l, b)) return r;
  if (same(r, b)) return l;
  if (l === undefined) return r;
  if (r === undefined) return l;
  if (isObj(l) && isObj(r)) return mergeObj(isObj(b) ? b : {}, l, r);
  if (Array.isArray(l) && Array.isArray(r)) return mergeArr(Array.isArray(b) ? b : [], l, r);
  return r;
}
function mergeObj(b, l, r) {
  var out = {}, ks = Object.keys(l);
  Object.keys(r).forEach(function (k) { if (ks.indexOf(k) < 0) ks.push(k); });
  ks.forEach(function (k) { var v = merge(b[k], l[k], r[k]); if (v !== undefined) out[k] = v; });
  return out;
}
function byId(a) {
  var seen = {};
  for (var i = 0; i < a.length; i++) {
    var x = a[i];
    if (!isObj(x) || typeof x.id !== 'string' || !x.id || seen[x.id]) return false;
    seen[x.id] = 1;
  }
  return true;
}
function mergeArr(b, l, r) {
  if (byId(b) && byId(l) && byId(r) && l.length + r.length > 0) return mergeById(b, l, r);
  return mergeLog(b, l, r);
}
function ids(a) { return a.map(function (x) { return x.id; }); }
function mapOf(a) { var m = {}; a.forEach(function (x) { m[x.id] = x; }); return m; }
function mergeById(b, l, r) {
  var bm = mapOf(b), lm = mapOf(l), rm = mapOf(r), bo = ids(b), lo = ids(l), ro = ids(r);
  function common(a) { return a.filter(function (k) { return k in bm && k in lm && k in rm; }); }
  var cb = common(bo), cl = common(lo), cr = common(ro);
  var lMoved = cb.join('\u0001') !== cl.join('\u0001'), rMoved = cb.join('\u0001') !== cr.join('\u0001');
  var order, other;
  if (lMoved && !rMoved) { order = lo.slice(); other = ro; } else { order = ro.slice(); other = lo; }
  for (var i = 0; i < other.length; i++) {
    var k = other[i];
    if (order.indexOf(k) >= 0) continue;
    var j = i - 1;
    while (j >= 0 && order.indexOf(other[j]) < 0) j--;
    order.splice(j < 0 ? 0 : order.indexOf(other[j]) + 1, 0, k);
  }
  var out = [];
  order.forEach(function (k) { var v = merge(bm[k], lm[k], rm[k]); if (v !== undefined) out.push(v); });
  return out;
}
function count(a, c) { var n = 0; for (var i = 0; i < a.length; i++) if (canon(a[i]) === c) n++; return n; }
function mergeLog(b, l, r) {
  var out = [], seenL = {};
  l.forEach(function (x) {
    var c = canon(x), u = seenL[c] || 0; seenL[c] = u + 1;
    if (u < count(b, c) && u >= count(r, c)) return;
    out.push(x);
  });
  var seenR = {};
  r.forEach(function (x) {
    var c = canon(x), n = (seenR[c] || 0) + 1; seenR[c] = n;
    if (n > count(b, c) && n > count(l, c)) out.push(x);
  });
  return out;
}
/** Muda alvo no lugar para ficar igual a fonte (menos as chaves só deste aparelho). Diz se mudou algo. */
function patch(alvo, fonte) {
  var mudou = false;
  Object.keys(alvo).forEach(function (k) { if (!LOC[k] && !(k in fonte)) { delete alvo[k]; mudou = true; } });
  Object.keys(fonte).forEach(function (k) {
    if (LOC[k]) return;
    var a = alvo[k], f = fonte[k];
    if (isObj(a) && isObj(f)) { if (patch(a, f)) mudou = true; }
    else if (Array.isArray(a) && Array.isArray(f)) { if (patchArr(a, f)) mudou = true; }
    else if (!same(a, f)) { alvo[k] = copy(f); mudou = true; }
  });
  return mudou;
}
function patchArr(a, f) {
  var antes = canon(shared(a));
  var porId = {};
  a.forEach(function (x) { if (isObj(x) && typeof x.id === 'string') porId[x.id] = x; });
  var novo = f.map(function (fi) {
    if (isObj(fi) && typeof fi.id === 'string' && porId[fi.id]) { var o = porId[fi.id]; delete porId[fi.id]; patch(o, fi); return o; }
    return copy(fi);
  });
  a.length = 0;
  novo.forEach(function (x) { a.push(x); });
  return antes !== canon(shared(a));
}

// ------------------------------------------------------------------ Família ao vivo (servidor)
var URL_BASE = 'https://dffdtvgfdwglefnijezf.supabase.co/rest/v1/rpc/';
var CHAVE_API = 'sb_publishable_31Bw3JlwRffZCtzQpRxUkQ_vSgPehD4';
var K = 'heroi_familia';
function ler() { try { return JSON.parse(localStorage.getItem(K) || '{}') || {}; } catch (e) { return {}; } }
var st = ler();
function gravar() { try { localStorage.setItem(K, JSON.stringify(st)); } catch (e) { } }
function token() {
  if (!st.token || st.token.length !== 48) {
    var a = new Uint8Array(24);
    if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(a); else for (var i = 0; i < 24; i++) a[i] = Math.floor(Math.random() * 256);
    st.token = Array.prototype.map.call(a, function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
    gravar();
  }
  return st.token;
}
function rpc(fn, body) {
  var ctl = window.AbortController ? new AbortController() : null;
  if (ctl) setTimeout(function () { ctl.abort(); }, 20000);
  return fetch(URL_BASE + fn, { method: 'POST', headers: { 'Content-Type': 'application/json', 'apikey': CHAVE_API }, body: JSON.stringify(body), signal: ctl && ctl.signal })
    .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
}
function limpaCodigo(s) {
  var k = String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  return k.length === 8 ? k.slice(0, 4) + '-' + k.slice(4) : null;
}
function nomes(m) {
  var a = (m || []).map(function (x) { return x && x.n ? String(x.n) : ''; }).filter(function (x) { return x; });
  if (!a.length) return '';
  if (a.length === 1) return a[0];
  return a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1];
}
function guardaInfo(r) {
  if (r.c) st.codigo = r.c;
  if (r.m) st.membros = r.m;
  if (r.por !== undefined) st.por = r.por;
  if (r.em !== undefined) st.em = r.em;
}

var Familia = {
  ativo: function () { return !!st.codigo; },
  codigo: function () { return st.codigo || null; },
  nome: function () { return st.nome || ''; },
  setNome: function (n) { st.nome = n; gravar(); },
  membros: function () { return st.membros || []; },
  outros: function () { var eu = st.nome || ''; return (st.membros || []).filter(function (x) { return x && x.n !== eu; }); },
  por: function () { return st.por || ''; },
  em: function () { return st.em || null; },
  offline: function () { return !!st.offline; },
  nomes: nomes,
  limpaCodigo: limpaCodigo,
  /** criar(doc) -> Promise({ok, motivo}) */
  criar: function (doc) {
    return rpc('heroi_criar', { p_token: token(), p_nome: st.nome || '', p_doc: doc }).then(function (r) {
      if (!r || !r.ok) return { ok: false, motivo: r && r.motivo };
      guardaInfo(r); st.versao = r.v; st.base = canon(doc); st.offline = false; gravar();
      return { ok: true, codigo: st.codigo };
    }, function () { return { ok: false, motivo: 'rede' }; });
  },
  /** entrar(codigo) -> Promise({ok, motivo, d}) : quem chama troca os dados e depois chama entrou(d) */
  entrar: function (codigo) {
    return rpc('heroi_entrar', { p_token: token(), p_nome: st.nome || '', p_codigo: codigo }).then(function (r) {
      if (!r || !r.ok || !isObj(r.d)) return { ok: false, motivo: r && r.motivo };
      return { ok: true, r: r };
    }, function () { return { ok: false, motivo: 'rede' }; });
  },
  entrou: function (r) { guardaInfo(r); st.versao = r.v; st.base = canon(r.d); st.offline = false; gravar(); },
  sair: function () {
    var c = st.codigo; st.codigo = null; st.versao = null; st.base = null; st.membros = []; gravar();
    if (c) return rpc('heroi_sair', { p_token: token(), p_codigo: c }).catch(function () { });
    return Promise.resolve();
  },
  /** Um passo da sincronização. docLocal = shared(raiz) + _avatares. Responde {fora} ou {juntou, m} ou {}. */
  sync: function (docLocal) {
    if (!st.codigo) return Promise.resolve({});
    var c = canon(docLocal), manda = c !== st.base ? docLocal : null, versao = st.versao, codigo = st.codigo;
    return rpc('heroi_sync', { p_token: token(), p_nome: st.nome || '', p_codigo: codigo, p_versao: versao, p_doc: manda }).then(function (r) {
      if (st.codigo !== codigo) return {};
      st.offline = false;
      if (r && r.fora) { st.codigo = null; st.versao = null; st.base = null; gravar(); return { fora: true }; }
      if (!r || !r.ok) { gravar(); return { erro: r && r.motivo }; }
      guardaInfo(r);
      if (r.salvo && st.versao === versao) { st.versao = r.v; st.base = c; gravar(); return {}; }
      if (isObj(r.d) && r.v !== st.versao) {
        var base = {};
        try { base = st.base ? JSON.parse(st.base) : {}; } catch (e) { base = {}; }
        var m = merge(base, docLocal, r.d);
        st.versao = r.v; st.base = canon(r.d); gravar();
        return { juntou: true, m: m };
      }
      gravar();
      return {};
    }, function () { st.offline = true; gravar(); return { erro: 'rede' }; });
  },
  convite: function (nome, codigo) {
    return (nome ? '⭐ ' + nome + ' chamou você para' : '⭐ Vamos') + ' usar junto o HeGu Pequeno Herói, cada um no seu celular: a mesma criança, as mesmas tarefas, estrelas e prêmios.\n\n'
      + 'No app, abra a Área dos pais, toque em "👥 Família ao vivo", depois em "Tenho um código" e digite:\n*' + codigo + '*';
  }
};

window.Junta = { LOCAL: LOCAL, same: same, canon: canon, copy: copy, shared: shared, merge: merge, patch: patch };
window.Familia = Familia;
})();
