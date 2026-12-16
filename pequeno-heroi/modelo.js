/* HeGu Pequeno Herói no iPhone: os dados (mesmo formato do app Android, para a Família ao vivo funcionar entre os dois). */
(function () {
'use strict';
var SEG_SEX = 124, TODOS = 254, KEY = 'heroi_data';

function pad(n) { return (n < 10 ? '0' : '') + n; }
function dkey(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function today() { return dkey(new Date()); }
function nowHHMM() { var d = new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
function parseKey(k) { var p = String(k).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
function dowBit(d) { return 1 << (d.getDay() + 1); }
function mins(hhmm) { var p = String(hhmm || '0:0').split(':'); return (+p[0] || 0) * 60 + (+p[1] || 0); }

function task(id, time, emoji, name, gain, loss, o) {
  var t = { id: id, time: time, emoji: emoji, name: name, type: 'tarefa', important: false, photo: false, meal: false, gain: gain, loss: loss, days: SEG_SEX, active: true, allDay: false };
  if (o) for (var k in o) t[k] = o[k];
  return t;
}
function defaultTasks() {
  var L = { type: 'livre', gain: 0, loss: 0, days: TODOS };
  return [
    task('t01', '06:15', '⏰', 'Levantar da cama', 3, 0),
    task('t02', '06:30', '🛁', 'Tomar banho', 3, 0),
    task('t03', '06:50', '🥣', 'Tomar café da manhã', 3, 0, { meal: true }),
    task('t03b', '07:00', '🪥', 'Escovar os dentes', 3, 0, { active: false }),
    task('t04', '07:10', '🎒', 'Ir para a escola', 3, 0),
    task('t05', '12:10', '🧸', 'Arrumar a sala', 5, 1, { important: true, photo: true }),
    task('t06', '12:30', '🍽️', 'Almoçar (prato vazio)', 5, 1, { important: true, photo: true, meal: true }),
    task('t16', '12:50', '🍽️', 'Levar a louça para a pia', 3, 0),
    task('t07', '14:00', '🤸', 'Brincar', 0, 0, L),
    task('t08', '15:00', '🍎', 'Lanche da tarde', 3, 0, { meal: true }),
    task('t09', '16:00', '🧩', 'Brincar', 0, 0, L),
    task('t10', '17:00', '📚', 'Lição de casa e ler a agenda', 5, 1, { important: true, photo: true }),
    task('t11', '19:00', '🍲', 'Jantar (prato vazio)', 5, 1, { important: true, photo: true, meal: true }),
    task('t17', '19:25', '🍽️', 'Levar a louça para a pia', 3, 0),
    task('t12', '19:30', '🚂', 'Brincar', 0, 0, L),
    task('t12b', '19:50', '🪥', 'Escovar os dentes', 3, 0, { active: false }),
    task('t13', '20:00', '📖', 'Ler um livro', 3, 0),
    task('t14', '20:30', '😴', 'Hora de dormir', 3, 0),
    task('t15', '20:40', '💧', "Tomar a garrafa d'água toda", 5, 1, { allDay: true, days: TODOS })
  ];
}
function reward(id, emoji, name, kind, cost, o) {
  var r = { id: id, emoji: emoji, name: name, kind: kind, pkg: '', match: '', cost: cost, per: 1, perDay: 0, maxPer: 0, dayCap: 0, active: true, note: '', desc: '' };
  if (o) for (var k in o) r[k] = o[k];
  return r;
}
function defaultRewards() {
  return [
    reward('r1', '▶️', 'YouTube', 'app', 1, { maxPer: 10, match: 'youtube' }),
    reward('r2', '🧒', 'YouTube Kids', 'app', 1, { maxPer: 10, match: 'youtube kids' }),
    reward('r3', '📸', 'Instagram', 'app', 1, { maxPer: 10, match: 'instagram' }),
    reward('r4', '🎵', 'Spotify', 'app', 1, { maxPer: 10, match: 'spotify' }),
    reward('r9', '📺', 'Tempo de TV', 'tv', 1, { per: 2, maxPer: 16, dayCap: 60 }),
    reward('r5', '📖', 'Hora da Historinha', 'ganhar', 3, { perDay: 1, minMinutes: 5, note: '5' }),
    reward('r12', '🇺🇸', 'Aula de inglês (no app)', 'ganhar', 3, { minMinutes: 5, note: '5', repeat: true, maxStars: 20, countsScreen: true }),
    reward('r6', '🍬', 'Docinho', 'doce', 5, { perDay: 2 }),
    reward('r11', '🎁', 'Surpresa do dia', 'premio', 15, { perDay: 1, desc: 'Ele escolhe e combina com a mamãe e o papai' }),
    reward('r7', '🍦', 'Sorvete no fim de semana', 'premio', 80),
    reward('r8', '🎡', 'Passeio especial no parque', 'premio', 150),
    reward('r10', '🧸', 'Brinquedo dos sonhos', 'premio', 300, { desc: 'Os pais escrevem aqui qual é o brinquedo 💛' })
  ];
}
function defaultExtras() {
  return [['🏠', 'Ajudou em casa', 3], ['🍽️', 'Levou a louça para a pia', 3], ['🧸', 'Guardou os brinquedos sem pedir', 5], ['🤝', 'Dividiu / ajudou alguém', 3],
    ['🌱', 'Regou as plantas', 3], ['🎨', 'Atividade criativa (desenho, massinha)', 3], ['💪', 'Fez sozinho algo novo', 5]]
    .map(function (a) { return { emoji: a[0], name: a[1], pts: a[2] }; });
}
function defaultPenalties() {
  return [['📺', 'Ficou muito tempo na TV', 2], ['🍬', 'Comeu doce antes da refeição', 2], ['🙉', 'Desobedeceu', 2], ['😤', 'Birra / gritou', 2], ['🥊', 'Bateu / brigou', 3]]
    .map(function (a) { return { emoji: a[0], name: a[1], pts: a[2] }; });
}
function newChild(id, name) {
  var b = new Date(); b.setFullYear(b.getFullYear() - 5);
  return { id: id, name: name, birth: dkey(b), shirt: 0xFF2D9CDB | 0, balance: 0, tasks: defaultTasks(), rewards: defaultRewards(),
    extras: defaultExtras(), penalties: defaultPenalties(), days: {} };
}
function fresh() {
  return { version: 3, settings: { pin: '1234', askDelay: 15, screenCap: 60, maxPenalty: 6, allowNegative: false, closeTime: '21:00', firstRun: true },
    children: [newChild('c1', 'Herói')], nextId: 100, imported: [] };
}

var root = null;
function load() {
  try { root = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { root = null; }
  if (!root || typeof root !== 'object') root = fresh();
  if (!root.settings) root.settings = fresh().settings;
  if (!Array.isArray(root.children)) root.children = [];
  if (!root.imported) root.imported = [];
  if (!root.nextId) root.nextId = 100;
  return root;
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(root)); return true; } catch (e) { return false; } }
function get() { return root || load(); }
function settings() { return get().settings; }
function children() { return get().children; }
function child(id) { var a = children(); for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i]; return null; }
function nextId(p) { var r = get(); var n = r.nextId || 100; r.nextId = n + 1; return p + n + Math.random().toString(36).slice(2, 5); }

function day(c, key) {
  if (!c.days) c.days = {};
  var d = c.days[key];
  if (!d) {
    d = c.days[key] = { tasks: {}, events: [], asked: [] };
    var ks = Object.keys(c.days).sort();
    while (ks.length > 45) delete c.days[ks.shift()];
  }
  if (!d.tasks) d.tasks = {};
  if (!d.events) d.events = [];
  if (!d.asked) d.asked = [];
  return d;
}
function peekDay(c, key) { return c.days && c.days[key] || null; }
function dayInt(d, k) {
  if (!d) return 0;
  var n = +d[k] || 0;
  if (d.remote) for (var dev in d.remote) n += +(d.remote[dev] && d.remote[dev][k]) || 0;
  return n;
}
function add(d, k, n) { d[k] = (+d[k] || 0) + n; }

function taskById(c, id) { var a = c.tasks || []; for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i]; return null; }
function rewardById(c, id) { var a = c.rewards || []; for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i]; return null; }
function tasksFor(c, key) {
  var bit = dowBit(parseKey(key));
  return (c.tasks || []).filter(function (t) { return t.active !== false && ((+t.days || 0) & bit); })
    .sort(function (a, b) { return mins(a.time) - mins(b.time); });
}
function lostToday(c, key) {
  var d = peekDay(c, key), n = 0;
  if (d) d.events.forEach(function (e) { if (e.k === 'perda' && e.d < 0) n -= e.d; });
  return n;
}
/** Soma ou tira estrelas, com o limite de perdas por dia e sem deixar negativo (como no Android). */
function applyDelta(c, key, delta, emoji, label, kind) {
  var s = settings();
  if (kind === 'perda' && delta < 0) {
    var max = +s.maxPenalty || 0;
    if (max > 0) {
      var lost = lostToday(c, key);
      if (lost >= max) return 0;
      if (-delta > max - lost) delta = -(max - lost);
    }
  }
  if (delta < 0 && !s.allowNegative && (c.balance || 0) + delta < 0) delta = -Math.max(0, c.balance || 0);
  var raw = delta;
  c.balance = (c.balance || 0) + delta;
  day(c, key).events.push({ t: nowHHMM(), e: emoji, l: label, d: delta, k: kind, raw: raw });
  return delta;
}
/** Marca a tarefa: "done", "miss" ou "" (desmarcar). Devolve as estrelas aplicadas. */
function setTask(c, t, key, status, photo) {
  var d = day(c, key), prev = d.tasks[t.id];
  if (prev && prev.s === status && (photo == null || prev.p === photo)) return 0;
  if (!prev && !status) return 0;
  var keepPhoto = prev && prev.p;
  if (prev) {
    if (prev.d) applyDelta(c, key, -prev.d, '↩️', 'Correção: ' + t.name, 'correcao');
    delete d.tasks[t.id];
  }
  if (status === 'done' || status === 'miss') {
    var delta = status === 'done' ? (+t.gain || 0) : -(+t.loss || 0);
    var applied = delta ? applyDelta(c, key, delta, t.emoji, (status === 'done' ? 'Fez: ' : 'Não fez: ') + t.name, 'tarefa') : 0;
    var o = { s: status, d: applied, t: nowHHMM() };
    var p = photo || (status === 'done' ? keepPhoto : null);
    if (p) o.p = p;
    d.tasks[t.id] = o;
    if (d.asked.indexOf(t.id) < 0) d.asked.push(t.id);
    return applied;
  }
  return 0;
}
function summary(c, key) {
  var d = peekDay(c, key), g = 0, l = 0;
  if (d) d.events.forEach(function (e) {
    if (e.k === 'compra' || e.k === 'fechamento' || e.k === 'reembolso' || e.k === 'transfer') return;
    if (e.d > 0) g += e.d; else l += e.d;
  });
  return { gain: g, loss: l };
}
function countMealsDone(c, key) {
  var d = peekDay(c, key), n = 0;
  if (!d) return 0;
  (c.tasks || []).forEach(function (t) { if (t.meal && d.tasks[t.id] && d.tasks[t.id].s === 'done') n++; });
  return n;
}
function age(c) {
  var b = parseKey(c.birth || today()), n = new Date(), a = n.getFullYear() - b.getFullYear();
  if (n.getMonth() < b.getMonth() || (n.getMonth() === b.getMonth() && n.getDate() < b.getDate())) a--;
  return Math.max(0, a);
}
function screenUsed(c, key) { var d = peekDay(c, key); return dayInt(d, 'screenMin') + dayInt(d, 'tvMin') + dayInt(d, 'learnMin'); }

window.Db = { SEG_SEX: SEG_SEX, TODOS: TODOS, load: load, save: save, get: get, settings: settings, children: children, child: child, nextId: nextId,
  newChild: newChild, defaultTasks: defaultTasks, defaultRewards: defaultRewards, fresh: fresh, setRoot: function (r) { root = r; },
  day: day, peekDay: peekDay, dayInt: dayInt, add: add, taskById: taskById, rewardById: rewardById, tasksFor: tasksFor, lostToday: lostToday,
  applyDelta: applyDelta, setTask: setTask, summary: summary, countMealsDone: countMealsDone, age: age, screenUsed: screenUsed,
  today: today, nowHHMM: nowHHMM, dkey: dkey, parseKey: parseKey, dowBit: dowBit, mins: mins, pad: pad };
})();
