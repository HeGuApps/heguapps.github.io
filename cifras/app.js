/* HeGu Cifras — app principal */
'use strict';
const M = window.Music;
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const HAS_NATIVE = typeof window.Native !== 'undefined';
const fmtDur = s => s ? Math.floor(s / 60) + ':' + String(Math.round(s % 60)).padStart(2, '0') : '';
const parseDur = t => { t = String(t || '').trim(); if (!t) return 0; const m = /^(\d+)[:.,](\d{1,2})$/.exec(t); if (m) return +m[1] * 60 + +m[2]; const n = parseFloat(t); return isNaN(n) ? 0 : (n < 20 ? n * 60 : n); };

/* =========================== STORE =========================== */
const DEFAULT_SETTINGS = {
  instrument: 'violao', notation: 'auto', theme: 'dark', baseFont: 18, minFont: 13, maxFont: 34, fit: true,
  beatsPerLine: 4, defaultBpm: 90, countIn: 4, clickSound: true, beatDot: true, keepOn: true, metroBtn: true, metroBeats: 4, palcoScale: 1.3, strip: true, sort: 'recent',
  a4: 440, lyricScale: 1, sheetBg: 'auto', lyricColor: 'auto', chordScale: 1.2, chordColor: 'auto', listenLang: 'pt-BR', followPos: 25, followTempo: true
};
const Store = {
  data: { v: 1, songs: [], lists: [], settings: { ...DEFAULT_SETTINGS } },
  load() {
    let raw = '';
    try { raw = HAS_NATIVE ? Native.load('palco.json') : localStorage.getItem('palco.json'); } catch (e) { }
    if (raw) {
      try { const d = JSON.parse(raw); this.data = d; } catch (e) { }
    } else {
      this.data.songs = Samples.songs(); this.data.lists = Samples.lists(this.data.songs);
    }
    this.data.settings = Object.assign({ ...DEFAULT_SETTINGS }, this.data.settings || {});
    if (!this.data.settings._fp2) { if (+this.data.settings.followPos >= 35) this.data.settings.followPos = 25; this.data.settings._fp2 = true; }
    if (!Array.isArray(this.data.songs)) this.data.songs = [];
    if (!Array.isArray(this.data.lists)) this.data.lists = [];
    const idOk = id => typeof id === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(id);
    this.data.songs = this.data.songs.filter(s => s && typeof s === 'object');
    this.data.songs.forEach(s => { if (!idOk(s.id)) s.id = uid(); s.title = String(s.title || 'Sem título'); s.artist = String(s.artist || ''); s.text = String(s.text || ''); });
    this.data.lists = this.data.lists.filter(l => l && typeof l === 'object');
    this.data.lists.forEach(l => { if (!idOk(l.id)) l.id = uid(); l.name = String(l.name || 'Lista'); if (!Array.isArray(l.songIds)) l.songIds = []; l.songIds = l.songIds.filter(idOk); });
  },
  _t: null,
  save(now) {
    clearTimeout(this._t);
    const doit = () => {
      const s = JSON.stringify(this.data);
      try { if (HAS_NATIVE) Native.save('palco.json', s); else localStorage.setItem('palco.json', s); } catch (e) { }
    };
    if (now) doit(); else this._t = setTimeout(doit, 400);
  },
  get S() { return this.data.settings; },
  song(id) { return this.data.songs.find(s => s.id === id); },
  list(id) { return this.data.lists.find(l => l.id === id); }
};

/* =========================== SAMPLES (domínio público) =========================== */
const Samples = {
  songs() {
    const now = Date.now();
    return [
      {
        id: uid(), title: 'Ciranda, Cirandinha', artist: 'Folclore brasileiro', key: 'C', bpm: 100, duration: 0, capo: 0, transpose: 0, speed: 1, zoom: 1, plays: 0, created: now, updated: now,
        text: `[Intro] C  G7  C

C                    G7
Ciranda, cirandinha, vamos todos cirandar
                                      C
Vamos dar a meia volta, volta e meia vamos dar

C                     G7
O anel que tu me deste era vidro e se quebrou
                                         C
O amor que tu me tinhas era pouco e se acabou

[Refrão]
C              F      G7       C
Por isso, dona Rosa, entre dentro desta roda
C              F       G7          C
Diga um verso bem bonito, diga adeus e vá-se embora`
      },
      {
        id: uid(), title: 'Peixe Vivo', artist: 'Folclore mineiro', key: 'G', bpm: 96, duration: 0, capo: 0, transpose: 0, speed: 1, zoom: 1, plays: 0, created: now - 1000, updated: now - 1000,
        text: `[Intro] G  D7  G

G                  D7
Como pode o peixe vivo
                 G
Viver fora da água fria?
G                  D7
Como pode o peixe vivo
                 G
Viver fora da água fria?

[Refrão]
         C          G
Como poderei viver,
         D7         G
Como poderei viver,
          C          G
Sem a tua, sem a tua,
        D7          G
Sem a tua companhia?`
      },
      {
        id: uid(), title: 'Amazing Grace', artist: 'John Newton (1779)', key: 'G', bpm: 66, duration: 0, capo: 0, transpose: 0, speed: 1, zoom: 1, plays: 0, created: now - 2000, updated: now - 2000,
        text: `[Intro] G  C  G  D7

G              G7        C        G
Amazing grace! How sweet the sound
                            D
That saved a wretch like me!
G            G7         C          G
I once was lost, but now am found;
          Em      D7       G
Was blind, but now I see.

G                 G7          C         G
'Twas grace that taught my heart to fear,
                          D
And grace my fears relieved;
G              G7          C        G
How precious did that grace appear
          Em     D7       G
The hour I first believed.`
      }
    ];
  },
  lists(songs) {
    return [{ id: uid(), name: 'Exemplo: Roda de violão', songIds: songs.map(s => s.id), created: Date.now() }];
  }
};

/* =========================== UI helpers =========================== */
const UI = {
  tab: 'songs',
  toast(msg, ms) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(this._tt); this._tt = setTimeout(() => t.classList.remove('show'), ms || 2200);
  },
  sheet(html, onClose) {
    $('#sheet').innerHTML = '<div class="grip"></div>' + html;
    $('#sheetBg').classList.add('show'); $('#sheet').classList.add('show');
    this._onClose = onClose; App.sheetOpen = true;
  },
  closeSheet() {
    $('#sheetBg').classList.remove('show'); $('#sheet').classList.remove('show'); App.sheetOpen = false;
    if (this._onClose) { const f = this._onClose; this._onClose = null; f(); }
  },
  options(title, opts) { // opts: [{ic,label,fn,sel}]
    UI._opts = opts;
    UI.sheet((title ? `<h3>${esc(title)}</h3>` : '') + opts.map((o, i) =>
      `<button class="opt ${o.sel ? 'sel' : ''}" onclick="UI._pick(${i})"><span class="ic">${o.ic || ''}</span><span>${esc(o.label)}</span></button>`).join(''));
  },
  _pick(i) { const o = UI._opts[i]; UI.closeSheet(); setTimeout(() => o.fn && o.fn(), 10); },
  prompt(title, value, cb, placeholder) {
    UI.sheet(`<h3>${esc(title)}</h3><input id="pIn" value="${esc(value || '')}" placeholder="${esc(placeholder || '')}">
      <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" onclick="UI.closeSheet()">Cancelar</button>
      <button class="btn primary" id="pOk">OK</button></div>`);
    const inp = $('#pIn'); setTimeout(() => { inp.focus(); inp.select(); }, 120);
    const ok = () => { const v = inp.value.trim(); UI.closeSheet(); if (v) cb(v); };
    $('#pOk').onclick = ok; inp.onkeydown = e => { if (e.key === 'Enter') ok(); };
  },
  confirm(msg, cb, okLabel) {
    UI.sheet(`<h3>${esc(msg)}</h3><div class="row" style="justify-content:flex-end;margin-top:12px">
      <button class="btn" onclick="UI.closeSheet()">Cancelar</button><button class="btn primary" id="cOk" style="background:var(--red);border-color:var(--red);color:#fff">${esc(okLabel || 'Excluir')}</button></div>`);
    $('#cOk').onclick = () => { UI.closeSheet(); cb(); };
  },
  setTab(t) {
    this.tab = t;
    $$('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === t));
    $$('#homeBody .tab').forEach(d => d.classList.toggle('on', d.id === 'tab-' + t));
    $('#fab').style.display = (t === 'online' || t === 'tuner') ? 'none' : '';
    if (t === 'tuner') Tuner.open(); else Tuner.stop();
    if (t === 'online') { const q = $('#q').value.trim(); if (q && !$('#oq').value) $('#oq').value = q; }
    Home.render();
  },
  fab() { if (this.tab === 'lists') Lists.create(); else Editor.open(null); },
  clearSearch() { $('#q').value = ''; Home.render(); },
  pickInstrument(after) {
    UI.options('Instrumento', Object.entries(M.INSTRUMENTS).map(([k, v]) => ({
      ic: v.icon, label: v.name, sel: Store.S.instrument === k,
      fn: () => { Store.S.instrument = k; Store.save(); UI.updateInstChip(); if (after) after(); }
    })));
  },
  updateInstChip() { const i = M.INSTRUMENTS[Store.S.instrument]; $('#instChip').textContent = i.icon + ' ' + i.name; },
  openSettings() { Settings.render(); App.show('settings'); },
  applyTheme() {
    document.body.classList.toggle('light', Store.S.theme === 'light');
    const c = Store.S.chordColor;
    if (c && c !== 'auto') document.body.style.setProperty('--chord', c); else document.body.style.removeProperty('--chord');
    const bg = Store.S.sheetBg, ly = Store.S.lyricColor;
    if (bg && bg !== 'auto') document.body.style.setProperty('--sheetBg', bg); else document.body.style.removeProperty('--sheetBg');
    if (ly && ly !== 'auto') document.body.style.setProperty('--lyric', ly); else document.body.style.removeProperty('--lyric');
  },
  // exporta texto como arquivo (Android: compartilha o arquivo; navegador: baixa)
  exportText(txt, filename, title) {
    if (HAS_NATIVE) { if (Native.shareFile) Native.shareFile(filename, txt, title); else Native.share(txt, title); }
    else { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'application/json' })); a.download = filename; a.click(); }
  }
};

/* =========================== HOME =========================== */
const Home = {
  render() {
    const q = norm($('#q').value.trim());
    $('#qClear').style.visibility = q ? 'visible' : 'hidden';
    if (UI.tab === 'songs') this.renderSongs(q);
    else if (UI.tab === 'lists') this.renderLists(q);
  },
  matchSong(s, q) {
    if (!q) return { score: 1 };
    const words = q.split(/\s+/).filter(Boolean);
    const head = norm(s.title + ' ' + s.artist);
    if (words.every(w => head.includes(w))) return { score: norm(s.title).startsWith(words[0]) ? 3 : 2 };
    const body = norm(s.text);
    const phrase = q;
    const idx = body.indexOf(phrase);
    if (idx >= 0 || words.every(w => body.includes(w) || head.includes(w))) {
      const lines = s.text.split('\n'); const nl = lines.map(norm);
      const li = nl.findIndex(l => l.includes(words[0]));
      return { score: 1, snip: li >= 0 ? lines[li].trim() : '' };
    }
    return null;
  },
  hl(text, q) {
    if (!q) return esc(text);
    const n = norm(text); let out = ''; let i = 0;
    const words = q.split(/\s+/).filter(w => w.length > 1);
    const marks = new Array(text.length).fill(false);
    for (const w of words) { let p = n.indexOf(w); while (p >= 0) { for (let k = p; k < p + w.length; k++) marks[k] = true; p = n.indexOf(w, p + 1); } }
    while (i < text.length) {
      if (marks[i]) { let j = i; while (j < text.length && marks[j]) j++; out += '<mark class="hl">' + esc(text.slice(i, j)) + '</mark>'; i = j; }
      else { out += esc(text[i]); i++; }
    }
    return out;
  },
  sorted(arr) {
    const s = Store.S.sort; const a = arr.slice();
    if (s === 'title') a.sort((x, y) => x.title.localeCompare(y.title, 'pt'));
    else if (s === 'artist') a.sort((x, y) => (x.artist || '').localeCompare(y.artist || '', 'pt') || x.title.localeCompare(y.title, 'pt'));
    else if (s === 'used') a.sort((x, y) => (y.plays || 0) - (x.plays || 0));
    else a.sort((x, y) => (y.lastPlayed || y.updated || 0) - (x.lastPlayed || x.updated || 0));
    return a;
  },
  songItem(s, q, m, extra) {
    const key = M.keyName(s.key, s.transpose || 0, Store.S.notation);
    const meta = [s.artist, s.bpm ? s.bpm + ' bpm' : '', s.capo ? 'capo ' + s.capo : ''].filter(Boolean).join(' · ');
    return `<div class="item" onclick="Viewer.open('${s.id}')">
      ${extra || ''}
      <div class="main"><div class="t">${this.hl(s.title, q)}</div><div class="s">${this.hl(meta, q)}</div>
      ${m && m.snip ? `<div class="snip">“${this.hl(m.snip, q)}”</div>` : ''}</div>
      <span class="badge">${esc(key)}</span>
      <button class="icon" onclick="event.stopPropagation();Songs.menu('${s.id}')">⋮</button></div>`;
  },
  renderSongs(q) {
    const res = [];
    for (const s of Store.data.songs) { const m = this.matchSong(s, q); if (m) res.push({ s, m }); }
    let list = q ? res.sort((a, b) => b.m.score - a.m.score) : this.sorted(res.map(r => r.s)).map(s => ({ s, m: { score: 1 } }));
    $('#songCount').textContent = q ? `${list.length} encontrada(s)` : `${Store.data.songs.length} música(s)`;
    $('#sortSel').value = Store.S.sort;
    if (!list.length) {
      $('#songList').innerHTML = q ? `<div class="empty">Nada encontrado para “${esc($('#q').value)}” na sua biblioteca.<br><br>
        <button class="btn primary" onclick="UI.setTab('online');Online.search()">🔎 Buscar online</button></div>`
        : `<div class="empty"><b>Sua biblioteca está vazia.</b><br>Toque em ＋ para colar uma cifra ou use <b>Buscar online</b>.</div>`;
      return;
    }
    $('#songList').innerHTML = list.slice(0, 300).map(r => this.songItem(r.s, q, r.m)).join('') + (list.length > 300 ? `<div class="empty">Mostrando 300 de ${list.length}. Use a busca para achar as outras. 🔎</div>` : '');
  },
  renderLists(q) {
    const bar = `<div class="list-actions" style="border:0;background:none"><button class="btn" onclick="Transfer.exportLists()">↗ Exportar todas</button><button class="btn" onclick="Transfer.importMenu()">⬇ Importar listas</button></div>`;
    const ls = Store.data.lists.filter(l => !q || norm(l.name).includes(q) || l.songIds.some(id => { const s = Store.song(id); return s && norm(s.title + ' ' + s.artist).includes(q); }));
    if (!ls.length) {
      $('#listList').innerHTML = bar + `<div class="empty">${q ? 'Nenhuma lista encontrada.' : '<b>Crie listas</b> para seus repertórios: missa, ensaio, show de sábado, aula…<br>Toque em ＋.'}</div>`;
      return;
    }
    $('#listList').innerHTML = bar + ls.map(l => {
      const names = l.songIds.map(id => Store.song(id)).filter(Boolean).map(s => s.title);
      return `<div class="item listcard" onclick="Lists.open('${l.id}')"><div class="ic">📋</div>
      <div class="main"><div class="t">${this.hl(l.name, q)}</div><div class="s">${names.length} música(s) · ${esc(names.slice(0, 4).join(', '))}${names.length > 4 ? '…' : ''}</div></div>
      <button class="icon" onclick="event.stopPropagation();Lists.play(0,'${l.id}')">▶</button></div>`;
    }).join('');
  }
};

/* =========================== SONGS =========================== */
const Songs = {
  menu(id) {
    const s = Store.song(id);
    UI.options(s.title, [
      { ic: '▶', label: 'Abrir', fn: () => Viewer.open(id) },
      { ic: '📋', label: 'Adicionar a uma lista', fn: () => Lists.addToList(id) },
      { ic: '✎', label: 'Editar', fn: () => Editor.open(id) },
      { ic: '⧉', label: 'Duplicar', fn: () => { const c = { ...s, id: uid(), title: s.title + ' (cópia)', created: Date.now(), updated: Date.now() }; Store.data.songs.push(c); Store.save(); Home.render(); } },
      { ic: '↗', label: 'Compartilhar cifra', fn: () => Songs.share(s) },
      { ic: '🗑', label: 'Excluir', fn: () => UI.confirm(`Excluir “${s.title}”?`, () => Songs.remove(id)) }
    ]);
  },
  remove(id) {
    Store.data.songs = Store.data.songs.filter(s => s.id !== id);
    Store.data.lists.forEach(l => l.songIds = l.songIds.filter(x => x !== id));
    Store.save(); Home.render(); UI.toast('Música excluída');
  },
  textFor(s, semis) {
    const key = M.keyName(s.key, s.transpose || 0, Store.S.notation);
    const flats = M.useFlats(M.keyName(s.key, semis, 'auto'), Store.S.notation);
    const body = Viewer.prepText(s.text).split('\n').map(l => M.classify(l).type === 'chords' ? M.transposeLine(l, semis, flats) : l).join('\n');
    return `${s.title}${s.artist ? ' — ' + s.artist : ''}\nTom: ${key}${s.capo ? ' (capo ' + s.capo + 'ª casa)' : ''}${s.bpm ? ' · ' + s.bpm + ' BPM' : ''}\n\n${body}\n`;
  },
  share(s) {
    const txt = this.textFor(s, (s.transpose || 0) - (s.capo || 0));
    if (HAS_NATIVE) Native.share(txt, s.title); else { navigator.clipboard && navigator.clipboard.writeText(txt); UI.toast('Copiado'); }
  }
};

/* =========================== LISTS =========================== */
const Lists = {
  cur: null, reorder: false,
  create(cb) {
    UI.prompt('Nova lista', '', name => {
      const l = { id: uid(), name, songIds: [], created: Date.now() };
      Store.data.lists.unshift(l); Store.save(); Home.render();
      if (cb) cb(l); else Lists.open(l.id);
    }, 'Ex.: Show sábado, Missa, Ensaio…');
  },
  open(id) { this.cur = id; this.reorder = false; this.render(); App.show('listView'); },
  render() {
    const l = Store.list(this.cur); if (!l) return;
    $('#lvTitle').textContent = l.name;
    $('#lvReorder').classList.toggle('primary', this.reorder);
    $('#lvReorder').textContent = this.reorder ? '✓ Pronto' : '↕ Ordenar';
    const songs = l.songIds.map(id => Store.song(id)).filter(Boolean);
    if (!songs.length) { $('#lvBody').innerHTML = `<div class="empty">Lista vazia.<br><br><button class="btn primary" onclick="Lists.addSongs()">＋ Adicionar músicas</button></div>`; return; }
    $('#lvBody').innerHTML = songs.map((s, i) => {
      const key = M.keyName(s.key, s.transpose || 0, Store.S.notation);
      if (this.reorder) return `<div class="item"><span class="num">${i + 1}</span><div class="main"><div class="t">${esc(s.title)}</div><div class="s">${esc(s.artist || '')}</div></div>
        <button class="icon" onclick="Lists.move(${i},-1)" ${i === 0 ? 'disabled style="opacity:.3"' : ''}>▲</button>
        <button class="icon" onclick="Lists.move(${i},1)" ${i === songs.length - 1 ? 'disabled style="opacity:.3"' : ''}>▼</button>
        <button class="icon" onclick="Lists.removeAt(${i})" style="color:var(--red)">✕</button></div>`;
      return `<div class="item" onclick="Lists.play(${i})"><span class="num">${i + 1}</span>
        <div class="main"><div class="t">${esc(s.title)}</div><div class="s">${esc([s.artist, s.bpm ? s.bpm + ' bpm' : ''].filter(Boolean).join(' · '))}</div></div>
        <span class="badge">${esc(key)}</span></div>`;
    }).join('');
  },
  toggleReorder() { this.reorder = !this.reorder; this.render(); },
  move(i, d) {
    const l = Store.list(this.cur); const ids = l.songIds.filter(id => Store.song(id)); l.songIds = ids;
    const j = i + d; if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]]; Store.save(); this.render();
  },
  removeAt(i) { const l = Store.list(this.cur); l.songIds = l.songIds.filter(id => Store.song(id)); l.songIds.splice(i, 1); Store.save(); this.render(); },
  play(i, listId) {
    if (listId) this.cur = listId;
    const l = Store.list(this.cur); const ids = l.songIds.filter(id => Store.song(id));
    if (!ids.length) { UI.toast('Lista vazia'); return; }
    Viewer.open(ids[i], { listId: l.id, index: i });
  },
  menu() {
    const l = Store.list(this.cur);
    UI.options(l.name, [
      { ic: '✎', label: 'Renomear', fn: () => UI.prompt('Renomear lista', l.name, n => { l.name = n; Store.save(); this.render(); }) },
      { ic: '⧉', label: 'Duplicar lista', fn: () => { const c = { ...l, id: uid(), name: l.name + ' (cópia)', songIds: l.songIds.slice() }; Store.data.lists.unshift(c); Store.save(); this.open(c.id); } },
      { ic: '💾', label: 'Exportar esta lista (arquivo para importar em outro celular)', fn: () => Transfer.exportOne(l.id) },
      { ic: '↗', label: 'Compartilhar repertório (nomes e tons)', fn: () => this.shareList(l, false) },
      { ic: '📄', label: 'Compartilhar repertório com as cifras', fn: () => this.shareList(l, true) },
      { ic: '🖨', label: 'Exportar repertório em PDF (para imprimir)', fn: () => Pdf.share(l.songIds.map(id => Store.song(id)).filter(Boolean), l.name, true) },
      { ic: '🗑', label: 'Excluir lista', fn: () => UI.confirm(`Excluir a lista “${l.name}”? (as músicas continuam na biblioteca)`, () => { Store.data.lists = Store.data.lists.filter(x => x.id !== l.id); Store.save(); App.back(); }) }
    ]);
  },
  shareList(l, full) {
    const songs = l.songIds.map(id => Store.song(id)).filter(Boolean);
    let txt = `🎵 ${l.name}\n\n` + songs.map((s, i) => `${i + 1}. ${s.title}${s.artist ? ' — ' + s.artist : ''} (${M.keyName(s.key, s.transpose || 0, Store.S.notation)})`).join('\n');
    if (full) txt += '\n\n' + songs.map(s => '━━━━━━━━━━━━\n' + Songs.textFor(s, (s.transpose || 0) - (s.capo || 0))).join('\n');
    if (HAS_NATIVE) Native.share(txt, l.name); else UI.toast('Compartilhar a lista é só no app Android');
  },
  addSongs() {
    const l = Store.list(this.cur);
    const render = (q) => {
      q = norm(q || '');
      const songs = Home.sorted(Store.data.songs).filter(s => !q || norm(s.title + ' ' + s.artist).includes(q));
      $('#pickList').innerHTML = songs.map(s => `<label class="check"><input type="checkbox" value="${s.id}" ${l.songIds.includes(s.id) ? 'checked' : ''}>
        <div><b>${esc(s.title)}</b><div class="muted small">${esc(s.artist || '')}</div></div></label>`).join('') || '<p class="muted">Nenhuma música.</p>';
      $$('#pickList input').forEach(cb => cb.onchange = () => {
        if (cb.checked) { if (!l.songIds.includes(cb.value)) l.songIds.push(cb.value); }
        else l.songIds = l.songIds.filter(x => x !== cb.value);
        Store.save();
      });
    };
    UI.sheet(`<h3>Adicionar à “${esc(l.name)}”</h3><input id="pickQ" type="search" placeholder="Filtrar…"><div id="pickList" style="margin-top:6px"></div>
      <button class="btn primary" style="width:100%;margin-top:12px" onclick="UI.closeSheet()">Concluir</button>`, () => this.render());
    render(''); $('#pickQ').oninput = e => render(e.target.value);
  },
  addToList(songId) {
    const opts = Store.data.lists.map(l => ({
      ic: l.songIds.includes(songId) ? '✓' : '📋', label: l.name, sel: l.songIds.includes(songId),
      fn: () => { if (!l.songIds.includes(songId)) { l.songIds.push(songId); Store.save(); UI.toast(`Adicionada em “${l.name}”`); } else UI.toast('Já está nessa lista'); }
    }));
    opts.push({ ic: '＋', label: 'Nova lista…', fn: () => this.create(l => { l.songIds.push(songId); Store.save(); UI.toast(`Adicionada em “${l.name}”`); }) });
    UI.options('Adicionar à lista', opts);
  }
};

/* =========================== VIEWER =========================== */
const Viewer = {
  song: null, ctx: null, playing: false, pos: 0, raf: 0, lastT: 0, base: 30, font: 18, touching: false, stage: false,
  diagIdx: {},
  prepText(t) {
    t = String(t || '').replace(/\r/g, '').replace(/\t/g, '    ')
      .replace(/[\u00a0\u1680\u2000-\u200a\u202f\u205f\u3000]/g, ' ')
      .replace(/[\u00ad\u200b-\u200f\u2028\u2029\u202a-\u202e\u2060-\u206f\ufeff\ufe0e\ufe0f]/g, '');
    t = M.fromChordPro(t);
    return t.split('\n').map(l => l.replace(/\s+$/, '')).join('\n').replace(/^\n+|\n+$/g, '').replace(/\n{3,}/g, '\n\n');
  },
  open(id, ctx) {
    const s = Store.song(id); if (!s) return;
    this.stopScroll();
    this.song = s; this.ctx = ctx || null; this.diagIdx = {};
    s.plays = (s.plays || 0) + 1; s.lastPlayed = Date.now(); Store.save();
    App.show('viewer');
    $('#vScroll').scrollTop = 0; this.pos = 0;
    const stg = !!(this.stage && this.ctx && this.ctx.listId); this.setStage(stg); Metro.sync();
    if (HAS_NATIVE) { Native.setViewerMode(true); if (Store.S.keepOn || stg) Native.keepScreenOn(true); }
    requestAnimationFrame(() => this.render());
  },
  close() {
    Follow.stop(); Metro.stop(); this.stopScroll(); this.setStage(false);
    if (HAS_NATIVE) { Native.setViewerMode(false); Native.keepScreenOn(false); }
  },
  semis() { return (this.song.transpose || 0) - (this.song.capo || 0); },
  flats() {
    const sounding = M.keyName(this.song.key, this.semis(), 'auto');
    return M.useFlats(sounding, Store.S.notation);
  },
  render() {
    const s = this.song; if (!s) return;
    const S = Store.S;
    $('#vTitle').textContent = s.title;
    const sk = M.keyName(s.key, s.transpose || 0, S.notation);
    $('#vSub').textContent = [s.artist, s.capo ? `Capo ${s.capo}ª · formas em ${M.keyName(s.key, this.semis(), S.notation)}` : '', M.INSTRUMENTS[S.instrument].name].filter(Boolean).join(' · ');
    $('#vKey').textContent = sk + (s.transpose ? (s.transpose > 0 ? ' +' : ' ') + s.transpose : '');
        // nav lista
    const nav = $('#vNav');
    if (this.ctx) {
      const l = Store.list(this.ctx.listId); const ids = l ? l.songIds.filter(id => Store.song(id)) : [];
      this.ctx.ids = ids;
      const i = this.ctx.index;
      nav.classList.add('show');
      $('#vPos').textContent = `${l ? l.name : ''} · ${i + 1}/${ids.length}`;
      const p = Store.song(ids[i - 1]), n = Store.song(ids[i + 1]);
      $('#vPrev').style.visibility = p ? 'visible' : 'hidden'; $('#vPrev').textContent = p ? '◀ ' + p.title : '';
      $('#vNext').style.visibility = n ? 'visible' : 'hidden'; $('#vNext').textContent = n ? n.title + ' ▶' : '';
    } else nav.classList.remove('show');

    // ---- linhas ----
    const semis = this.semis(), flats = this.flats();
    const lines = this.prepText(s.text).split('\n').map(t => {
      const c = M.classify(t);
      return { type: c.type, text: c.type === 'chords' ? M.transposeLine(t, semis, flats) : t };
    });
    this.musicLines = lines.filter(l => l.type === 'chords' || l.type === 'lyric' || l.type === 'tab').length;
    // ---- enquadramento: largura ----
    const box = $('#vScroll'); const avail = box.clientWidth - 22;
    const cw = this.charW();
    const R = this.ratio();
    const maxLen = Math.max(8, ...lines.filter(l => l.type !== 'tab').map(l => l.type === 'chords' ? this.extent(l.text, R) : l.text.length));
    let font;
    if (S.fit) font = Math.max(S.minFont, Math.min(S.maxFont, avail / (maxLen * cw)));
    else font = S.baseFont;
    font = Math.floor(font * (s.zoom || 1) * (+S.lyricScale || 1) * (this.stage ? (+S.palcoScale || 1) : 1) * 10) / 10;
    font = Math.max(9, Math.min(60, font));
    this.font = font;
    const maxCols = Math.max(12, Math.floor(avail / (font * cw) + 0.02));
    const tabLen = Math.max(0, ...lines.filter(l => l.type === 'tab').map(l => l.text.length));
    const tabFont = tabLen ? Math.max(7, Math.min(font, Math.floor(avail / (tabLen * cw) * 10) / 10)) : font;
    const out = this.wrap(lines, maxCols, R);
    // ---- HTML ----
    const used = [];
    const html = out.map(l => {
      if (l.type === 'blank') return '<div class="gap"></div>';
      if (l.type === 'tab') return `<div class="ln tab" style="font-size:${tabFont}px">${esc(l.text)}</div>`;
      if (l.type === 'section') return `<div class="ln sec">${esc(l.text)}</div>`;
      if (l.type === 'chords') return `<div class="ln cl" style="height:${(font * R * 1.22).toFixed(1)}px">${this.chordHTML(l.text, used, font, R, cw)}</div>`;
      const t = /^\s*\[[^\]]+\]\s*$/.test(l.text) ? `<span class="sec">${esc(l.text)}</span>` : esc(l.text);
      return `<div class="ln ly">${t || ' '}</div>`;
    }).join('');
    const sheet = $('#vContent');
    sheet.style.fontSize = font + 'px';
    sheet.style.setProperty('--cr', R);
    sheet.innerHTML = html;
    this.renderStrip(used);
    this.renderEnd();
    Follow.index();
    this.computeBase();
    this.updateSpeedLabel();
  },
  charW() {
    if (this._cw) return this._cw;
    const c = document.createElement('canvas').getContext('2d');
    c.font = '100px ' + getComputedStyle($('#vContent')).fontFamily;
    this._cw = (c.measureText('MMMMMMMMMM').width / 10) / 100 || 0.6;
    return this._cw;
  },
  ratio() { return Math.max(0.7, Math.min(2.2, +Store.S.chordScale || 1.2)); },
  // largura (em colunas da letra) ocupada por uma linha de acordes com fonte maior
  extent(line, R) {
    let right = 0;
    for (const tk of M.tokenize(line)) { const left = Math.max(tk.i, right ? right + 0.6 : 0); right = left + tk.t.length * R; }
    return Math.ceil(right);
  },
  // acordes posicionados na coluna da sílaba, com fonte maior que a letra
  chordHTML(line, used, font, R, cw) {
    const colW = cw * font, chW = cw * font * R;
    let out = ''; let right = 0;
    for (const tk of M.tokenize(line)) {
      const left = Math.max(tk.i * colW, right ? right + 0.6 * colW : 0);
      right = left + tk.t.length * chW;
      const pos = `style="left:${left.toFixed(1)}px"`;
      const inner = tk.t.replace(/^\(+|\)+$/g, '');
      const c = M.parseChord(inner);
      if (c) {
        const name = inner.replace(/[.,;:]+$/, '');
        if (!used.includes(name)) used.push(name);
        out += `<span class="ch" data-c="${esc(name)}" ${pos}>${esc(tk.t)}</span>`;
      } else if (/^\[.*\]$/.test(tk.t) || /:$/.test(tk.t)) out += `<span class="sec" ${pos}>${esc(tk.t)}</span>`;
      else out += `<span class="cx" ${pos}>${esc(tk.t)}</span>`;
    }
    return out;
  },
  // quebra inteligente: mantém acorde alinhado à sílaba
  wrap(lines, max, R) {
    R = R || 1; const ext = t => this.extent(t, R);
    const out = [];
    const cut = (txt) => {
      const res = [];
      while (txt.length > max) {
        let br = txt.lastIndexOf(' ', max);
        if (br < max * 0.4) br = max;
        res.push(txt.slice(0, br).replace(/\s+$/, '')); txt = txt.slice(br).replace(/^\s+/, '');
      }
      res.push(txt); return res;
    };
    for (let i = 0; i < lines.length; i++) {
      const L = lines[i];
      if (L.type === 'chords' && lines[i + 1] && lines[i + 1].type === 'lyric') {
        let c = L.text, l = lines[i + 1].text; i++;
        while (Math.max(ext(c), l.length) > max) {
          let br = -1;
          const okChord = k => !(c[k - 1] && c[k - 1] !== ' ' && c[k] && c[k] !== ' ') && ext(c.slice(0, k)) <= max;
          for (let k = max; k >= Math.floor(max * 0.45); k--) if ((l[k] === ' ' || k >= l.length) && okChord(k)) { br = k; break; }
          if (br < 0) for (let k = max; k >= Math.floor(max * 0.3); k--) if (okChord(k)) { br = k; break; }
          if (br < 0) br = max;
          out.push({ type: 'chords', text: c.slice(0, br).replace(/\s+$/, '') }, { type: 'lyric', text: l.slice(0, br).replace(/\s+$/, '') });
          c = c.slice(br); l = l.slice(br);
          const lead = s => s.trim() ? s.length - s.replace(/^\s+/, '').length : Infinity;
          let k = Math.min(lead(c), lead(l)); if (!isFinite(k)) k = 0;
          c = c.slice(k); l = l.slice(k);
        }
        if (c.trim()) out.push({ type: 'chords', text: c });
        out.push({ type: 'lyric', text: l });
      } else if (L.type === 'tab' || (L.type === 'chords' ? ext(L.text) : L.text.length) <= max) out.push(L);
      else if (L.type === 'chords') {
        let c = L.text; let guard = 0;
        while (ext(c) > max && guard++ < 50) { let br = c.lastIndexOf(' ', Math.floor(max / R)); if (br < 4) br = Math.floor(max / R); out.push({ type: 'chords', text: c.slice(0, br).replace(/\s+$/, '') }); c = c.slice(br).replace(/^\s+/, ''); }
        out.push({ type: 'chords', text: c });
      } else cut(L.text).forEach(t => out.push({ type: L.type, text: t }));
    }
    return out;
  },
  renderStrip(used) {
    const st = $('#chordStrip');
    if (!Store.S.strip || !used.length) { st.innerHTML = ''; return; }
    const inst = Store.S.instrument;
    st.innerHTML = used.map(c => `<div class="cd" onclick="Viewer.chordInfo('${esc(c)}')"><b>${esc(c)}</b>${M.diagramSVG(inst, c, this.diagIdx[c] || 0, false)}</div>`).join('');
  },
  renderEnd() {
    const e = $('#vEnd');
    let h = '';
    if (this.ctx) { const n = Store.song(this.ctx.ids[this.ctx.index + 1]); if (n) h = `<button class="btn primary" onclick="Viewer.nextSong()">Próxima: ${esc(n.title)} ▶</button>`; else h = `<span class="muted">Fim do repertório 🎉</span>`; }
    else h = '<span class="muted">— fim —</span>';
    e.innerHTML = h;
  },
  chordInfo(name) {
    const inst = Store.S.instrument; const I = M.INSTRUMENTS[inst];
    const vs = M.voicings(inst, name);
    const idx = this.diagIdx[name] || 0;
    const nVo = I.type === 'keys' ? 1 : vs.length;
    UI.sheet(`<h3>${esc(name)} <span class="muted small">· ${esc(I.name)}</span></h3>
      <div class="diagbig">${M.diagramSVG(inst, name, idx, true)}
      <div class="muted small">${esc(M.chordNotesText(name, this.flats()))}</div>
      ${nVo > 1 ? `<div class="row"><button class="btn" onclick="Viewer.cycle('${esc(name)}',-1)">◀</button><span class="muted">Forma ${idx % nVo + 1} de ${nVo}</span><button class="btn" onclick="Viewer.cycle('${esc(name)}',1)">▶</button></div>` : ''}
      ${!vs.length && I.type !== 'keys' ? '<div class="muted small">Sem forma encontrada para este instrumento.</div>' : ''}</div>
      <button class="btn" style="width:100%" onclick="UI.closeSheet();UI.pickInstrument(()=>Viewer.render())">Trocar instrumento</button>`);
  },
  cycle(name, d) {
    const n = Math.max(1, M.voicings(Store.S.instrument, name).length);
    this.diagIdx[name] = ((this.diagIdx[name] || 0) + d + n) % n;
    this.chordInfo(name); this.renderStrip([...new Set($$('#vContent .ch').map(e => e.dataset.c))]);
  },
  transpose(d) {
    const s = this.song; s.transpose = (((s.transpose || 0) + d + 17) % 12) - 5; // -5..+6
    Store.save(); this.render();
  },
  zoom(d, abs) {
    const s = this.song;
    const z = abs ? abs : (s.zoom || 1) * (d > 0 ? 1.1 : 1 / 1.1);
    s.zoom = Math.max(0.5, Math.min(3, Math.round(z * 100) / 100));
    if (Math.abs(s.zoom - 1) < 0.03) s.zoom = 1;
    Store.save(); const box = $('#vScroll'); const ratio = box.scrollTop / Math.max(1, box.scrollHeight);
    this.render(); box.scrollTop = ratio * box.scrollHeight; this.pos = box.scrollTop;
    this.pop('Zoom ' + Math.round(s.zoom * 100) + '%  ·  ' + Math.round(this.font) + 'px');
  },
  fitToggle() {
    Store.S.fit = !Store.S.fit; Store.save(); this.render();
    UI.toast(Store.S.fit ? 'Ajuste automático à largura da tela' : 'Tamanho de fonte fixo');
  },
  // ----- rolagem automática -----
  bpm() { return this.song.bpm || Store.S.defaultBpm; },
  computeBase() {
    const box = $('#vScroll'); const sheetH = $('#vContent').offsetHeight;
    const travel = Math.max(50, sheetH - box.clientHeight * 0.35);
    let T;
    if (this.song.duration > 0) T = this.song.duration;
    else T = Math.max(1, this.musicLines) * Store.S.beatsPerLine * 60 / this.bpm();
    T = Math.max(10, T);
    this.base = travel / T; // px por segundo
    this.totalT = T;
  },
  eff() { return this.base * (this.song.speed || 1); },
  updateSpeedLabel() {
    const s = this.song; const f = s.speed || 1;
    if (s.duration > 0) { $('#bpmLbl').textContent = 'duração'; $('#vSpeed').textContent = fmtDur(s.duration / f); }
    else { $('#bpmLbl').textContent = s.bpm ? 'BPM' : 'BPM?'; $('#vSpeed').textContent = Math.round(this.bpm() * f); }
  },
  speed(d) {
    const s = this.song; s.speed = Math.max(0.3, Math.min(3, Math.round(((s.speed || 1) * (d > 0 ? 1.05 : 1 / 1.05)) * 1000) / 1000));
    if (Math.abs(s.speed - 1) < 0.02) s.speed = 1;
    Store.save(); this.updateSpeedLabel();
    this.pop((s.speed > 1 ? '+' : '') + Math.round((s.speed - 1) * 100) + '%  ' + $('#vSpeed').textContent + ' ' + ($('#bpmLbl').textContent === 'duração' ? '' : 'bpm') + '\nsalvo nesta música');
  },
  pop(t) {
    let p = $('.speedpop'); if (!p) { p = document.createElement('div'); p.className = 'speedpop'; $('#viewer').appendChild(p); }
    p.textContent = t; p.style.display = 'block'; clearTimeout(this._pt); this._pt = setTimeout(() => p.style.display = 'none', 900);
  },
  toggleScroll() { if (Follow.on) { Follow.stop(); return; } if (this.playing || this.counting) this.stopScroll(); else this.startScroll(); },
  startScroll() {
    const box = $('#vScroll');
    if (box.scrollTop + box.clientHeight >= box.scrollHeight - 4) box.scrollTop = 0;
    this.pos = box.scrollTop;
    const go = () => {
      this.counting = false;
      this.playing = true; $('#playBtn').textContent = '❚❚'; $('#playBtn').classList.add('on');
      this.lastT = performance.now(); this.beatT = this.lastT;
      cancelAnimationFrame(this.raf); this.raf = requestAnimationFrame(t => this.tick(t));
    };
    $('#playBtn').textContent = '❚❚'; $('#playBtn').classList.add('on');
    if (Store.S.countIn > 0 && !Metro.on) this.countIn(Store.S.countIn, go); else go();
  },
  stopScroll() {
    this.playing = false; this.counting = false; cancelAnimationFrame(this.raf); clearTimeout(this._ct);
    $('#countIn').classList.remove('show'); $('#beatDot').classList.remove('on');
    const b = $('#playBtn'); if (b) { b.textContent = '▶'; b.classList.remove('on'); }
  },
  countIn(n, done) {
    this.counting = true;
    const beat = 60000 / (this.bpm() * (this.song.duration > 0 ? 1 : (this.song.speed || 1)));
    let k = 1; const el = $('#countIn');
    const step = () => {
      if (!this.counting) return;
      if (k > n) { el.classList.remove('show'); done(); return; }
      el.textContent = k; el.classList.add('show'); this.click(k === 1);
      k++; this._ct = setTimeout(step, beat);
    };
    step();
  },
  click(accent) {
    if (!Store.S.clickSound) return;
    try {
      this.ac = this.ac || new (window.AudioContext || window.webkitAudioContext)();
      const o = this.ac.createOscillator(), g = this.ac.createGain(); const t = this.ac.currentTime;
      o.frequency.value = accent ? 1500 : 1000; g.gain.setValueAtTime(0.35, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
      o.connect(g); g.connect(this.ac.destination); o.start(t); o.stop(t + 0.07);
    } catch (e) { }
  },
  tick(t) {
    if (!this.playing) return;
    const dt = Math.min(0.1, (t - this.lastT) / 1000); this.lastT = t;
    const box = $('#vScroll');
    if (!this.touching) {
      if (Math.abs(box.scrollTop - this.pos) > 2) this.pos = box.scrollTop; // usuário rolou
      this.pos += this.eff() * dt;
      box.scrollTop = this.pos;
      if (box.scrollTop + box.clientHeight >= box.scrollHeight - 2) { this.stopScroll(); return; }
    }
    if (Store.S.beatDot && !Metro.on) {
      const beat = 60000 / (this.bpm() * (this.song.duration > 0 ? 1 : (this.song.speed || 1)));
      const ph = ((t - this.beatT) % beat) / beat;
      $('#beatDot').classList.toggle('on', ph < 0.18);
    }
    this.raf = requestAnimationFrame(tt => this.tick(tt));
  },
  setStage(on) {
    const prev = !!this.stage;
    this.stage = on; $('#viewer').classList.toggle('stage', on);
    if (HAS_NATIVE) { Native.fullscreen(on); Native.keepScreenOn(!!(on || Store.S.keepOn)); }
    else { try { if (on && navigator.wakeLock) navigator.wakeLock.request('screen').then(l => this._wl = l).catch(() => { }); else if (!on && this._wl) { this._wl.release(); this._wl = null; } } catch (e) { } }
    if (prev !== !!on && this.song && (+Store.S.palcoScale || 1) !== 1 && App.stack[App.stack.length - 1] === 'viewer') {
      const vs = $('#vScroll'); const r = vs.scrollTop / Math.max(1, vs.scrollHeight);
      this.render(); vs.scrollTop = r * vs.scrollHeight; this.pos = vs.scrollTop; if (this.playing) this.computeBase();
    }
    if (on && !Store.S.palcoDica) { Store.S.palcoDica = 1; Store.save(); UI.toast('Modo palco: tela sempre ligada. Toque na esquerda para voltar, na direita para avançar, no meio para sair.', 5000); }
  },
  key(cmd) {
    const box = $('#vScroll');
    if (cmd === 'play') this.toggleScroll();
    else { const d = box.clientHeight * 0.7 * (cmd === 'down' ? 1 : -1); box.scrollBy({ top: d, behavior: 'smooth' }); setTimeout(() => this.pos = box.scrollTop, 400); }
  },
  prevSong() { if (!this.ctx) return; const i = this.ctx.index - 1; if (i < 0) return; this.open(this.ctx.ids[i], { listId: this.ctx.listId, index: i }); },
  nextSong() { if (!this.ctx) return; const i = this.ctx.index + 1; if (i >= this.ctx.ids.length) return; const auto = this.playing; this.open(this.ctx.ids[i], { listId: this.ctx.listId, index: i }); },
  editCurrent() { this.stopScroll(); Editor.open(this.song.id); },
  tempoSheet() {
    const s = this.song;
    UI.sheet(`<h3>Andamento de “${esc(s.title)}”</h3>
      <p class="muted small">A rolagem parte do ritmo original: se informar a <b>duração</b>, a cifra rola exatamente nesse tempo; senão usa o <b>BPM</b> (${Store.S.beatsPerLine} tempos por linha). Ajuste fino com − / +.</p>
      <div class="grid3"><label>BPM<input id="tBpm" type="number" inputmode="numeric" value="${s.bpm || ''}" placeholder="${Store.S.defaultBpm}"></label>
      <label>Duração<input id="tDur" value="${fmtDur(s.duration)}" placeholder="mm:ss"></label>
      <label>Ajuste<input id="tSpd" type="number" value="${Math.round((s.speed || 1) * 100)}" inputmode="numeric"></label></div>
      <div class="row wrap"><button class="btn" id="tTap">👆 Tap tempo</button><button class="btn" onclick="Editor.findBpm(Viewer.song)">🔎 Pesquisar BPM</button></div>
      <button class="btn primary" style="width:100%;margin-top:8px" id="tOk">Aplicar</button>`);
    const tap = Tap(bpm => { $('#tBpm').value = bpm; $('#tTap').textContent = '👆 ' + bpm + ' BPM'; });
    $('#tTap').onclick = tap;
    $('#tOk').onclick = () => {
      s.bpm = parseInt($('#tBpm').value) || 0; s.duration = parseDur($('#tDur').value); s.speed = Math.max(0.3, Math.min(3, (parseInt($('#tSpd').value) || 100) / 100));
      Store.save(); UI.closeSheet(); this.computeBase(); this.updateSpeedLabel();
    };
  },
  menu() {
    const s = this.song; const S = Store.S;
    UI.options(s.title, [
      { ic: '🎤', label: Follow.on ? 'Parar de seguir o canto' : 'Seguir o canto (microfone)', fn: () => Follow.toggle() },
      { ic: '⏱', label: `Andamento / BPM (${s.bpm ? s.bpm + ' bpm' : 'não informado'}${s.duration ? ' · ' + fmtDur(s.duration) : ''})`, fn: () => this.tempoSheet() },
      { ic: '🎼', label: 'Escolher tom', fn: () => this.keySheet() },
      { ic: '📌', label: `Capotraste (${s.capo ? s.capo + 'ª casa' : 'sem capo'})`, fn: () => this.capoSheet() },
      { ic: M.INSTRUMENTS[S.instrument].icon, label: 'Instrumento: ' + M.INSTRUMENTS[S.instrument].name, fn: () => UI.pickInstrument(() => this.render()) },
      { ic: '⇔', label: 'Ajustar à largura da tela: ' + (S.fit ? 'ligado' : 'desligado'), fn: () => this.fitToggle() },
      { ic: '▦', label: S.strip ? 'Ocultar diagramas de acordes' : 'Mostrar diagramas de acordes', fn: () => { S.strip = !S.strip; Store.save(); this.render(); } },
      { ic: '♯', label: 'Notação: ' + ({ auto: 'automática', '#': 'sustenidos (♯)', b: 'bemóis (♭)' })[S.notation], fn: () => { S.notation = S.notation === 'auto' ? '#' : S.notation === '#' ? 'b' : 'auto'; Store.save(); this.render(); } },
      { ic: '🥁', label: 'Metrônomo: ' + (Metro.on ? 'ligado (toque para desligar)' : 'desligado (toque para ligar)'), fn: () => Metro.toggle() },
      { ic: '⛶', label: this.stage ? 'Sair do modo palco' : 'Modo palco (tela cheia, letra grande)', fn: () => this.setStage(!this.stage) },
      { ic: '🎯', label: 'Abrir o afinador', fn: () => { while (App.stack.length > 1) App.back(); UI.setTab('tuner'); } },
      { ic: '🖨', label: 'Exportar esta cifra em PDF', fn: () => Pdf.share([s], s.title) },
      { ic: '⟳', label: 'Girar tela: retrato / paisagem / auto', fn: () => this.orient() },
      { ic: '📋', label: 'Adicionar a uma lista', fn: () => Lists.addToList(s.id) },
      { ic: '↗', label: 'Compartilhar cifra (no tom atual)', fn: () => Songs.share(s) },
      { ic: '↺', label: 'Restaurar tom, fonte e velocidade originais', fn: () => { s.transpose = 0; s.zoom = 1; s.speed = 1; Store.save(); this.render(); } }
    ]);
  },
  orient() {
    const modes = ['auto', 'landscape', 'portrait'];
    this._or = modes[(modes.indexOf(this._or || 'auto') + 1) % 3];
    if (HAS_NATIVE) Native.orientation(this._or);
    UI.toast({ auto: 'Rotação automática', landscape: 'Paisagem', portrait: 'Retrato' }[this._or]);
    setTimeout(() => this.render(), 500);
  },
  keySheet() {
    const s = this.song; const p = M.parseKey(s.key);
    if (!p) { UI.toast('Informe o tom original no editor'); return; }
    const opts = [];
    for (let d = -5; d <= 6; d++) opts.push({ ic: d === 0 ? '★' : (d > 0 ? '+' + d : d), label: M.keyName(s.key, d, Store.S.notation) + (d === 0 ? ' (original)' : ''), sel: (s.transpose || 0) === d, fn: () => { s.transpose = d; Store.save(); this.render(); } });
    UI.options('Tom', opts);
  },
  capoSheet() {
    const s = this.song; const opts = [];
    for (let c = 0; c <= 9; c++) opts.push({ ic: c || '–', label: c ? `${c}ª casa → formas em ${M.keyName(s.key, (s.transpose || 0) - c, Store.S.notation)}` : 'Sem capotraste', sel: (s.capo || 0) === c, fn: () => { s.capo = c; Store.save(); this.render(); } });
    UI.options('Capotraste (o tom que soa não muda)', opts);
  }
};

function Tap(cb) {
  let times = [];
  return () => {
    const t = performance.now();
    if (times.length && t - times[times.length - 1] > 2500) times = [];
    times.push(t); if (times.length > 8) times.shift();
    if (times.length >= 3) {
      const iv = []; for (let i = 1; i < times.length; i++) iv.push(times[i] - times[i - 1]);
      cb(Math.round(60000 / (iv.reduce((a, b) => a + b) / iv.length)));
    } else cb('…');
  };
}

/* =========================== EDITOR =========================== */
const Editor = {
  id: null,
  open(id, preset) {
    this.id = id;
    const s = id ? Store.song(id) : (preset || {});
    $('#edHead').textContent = id ? 'Editar cifra' : 'Nova cifra';
    $('#edTitle').value = s.title || ''; $('#edArtist').value = s.artist || ''; $('#edKey').value = s.key || '';
    $('#edBpm').value = s.bpm || ''; $('#edDur').value = fmtDur(s.duration);
    $('#edCapo').innerHTML = Array.from({ length: 10 }, (_, i) => `<option value="${i}">${i ? i + 'ª casa' : 'sem'}</option>`).join('');
    $('#edCapo').value = s.capo || 0;
    $('#edText').value = s.text || '';
    $('#edDel').style.display = id ? '' : 'none';
    $('#tapBtn').textContent = '👆 Tap tempo';
    this._tap = Tap(b => { if (typeof b === 'number') $('#edBpm').value = b; $('#tapBtn').textContent = '👆 ' + b + (typeof b === 'number' ? ' BPM' : ''); });
    App.show('editor');
  },
  tap() { this._tap(); },
  findBpm(song) {
    const t = song ? song.title + ' ' + (song.artist || '') : ($('#edTitle').value + ' ' + $('#edArtist').value);
    if (!t.trim()) { UI.toast('Preencha o título primeiro'); return; }
    const url = 'https://www.google.com/search?q=' + encodeURIComponent(t.trim() + ' bpm tempo');
    if (HAS_NATIVE) Native.openBrowser(url); else window.open(url);
  },
  save() {
    const title = $('#edTitle').value.trim();
    let text = Viewer.prepText($('#edText').value);
    if (!title) { UI.toast('Informe o título'); return; }
    if (!text.trim()) { UI.toast('Cole ou digite a cifra'); return; }
    const key = $('#edKey').value.trim() || M.detectKey(text);
    const fields = { title, artist: $('#edArtist').value.trim(), key, bpm: parseInt($('#edBpm').value) || 0, duration: parseDur($('#edDur').value), capo: +$('#edCapo').value || 0, text, updated: Date.now() };
    let s;
    if (this.id) { s = Store.song(this.id); const keyChanged = s.key !== key; Object.assign(s, fields); if (keyChanged) s.transpose = 0; }
    else { s = { id: uid(), transpose: 0, speed: 1, zoom: 1, plays: 0, created: Date.now(), ...fields }; Store.data.songs.push(s); }
    Store.save(true);
    UI.toast(key && !$('#edKey').value.trim() ? `Salvo · tom detectado: ${key}` : 'Salvo');
    const wasViewer = App.stack[App.stack.length - 2] === 'viewer';
    App.stack.pop();
    if (wasViewer) { App.stack.pop(); Viewer.open(s.id, Viewer.ctx); }
    else Viewer.open(s.id);
  },
  remove() { const s = Store.song(this.id); UI.confirm(`Excluir “${s.title}”?`, () => { Songs.remove(this.id); App.stack = ['home']; App.show('home', true); }); }
};

/* =========================== ONLINE =========================== */
const Online = {
  cbs: {},
  fetch(url) {
    return new Promise((res, rej) => {
      if (HAS_NATIVE) { const id = uid(); this.cbs[id] = { res, rej }; Native.fetch(url, id); }
      else fetch(url).then(r => r.ok ? r.text() : Promise.reject(r.status)).then(res, rej);
    });
  },
  onFetch(id, ok, body) { const c = this.cbs[id]; if (!c) return; delete this.cbs[id]; ok ? c.res(body) : c.rej(body); },
  async search() {
    const q = $('#oq').value.trim() || $('#q').value.trim();
    if (!q) { UI.toast('Digite o nome da música ou artista'); return; }
    $('#oq').value = q;
    const box = $('#onlineResults');
    box.innerHTML = '<div class="empty">Buscando…</div>';
    try {
      const raw = await this.fetch('https://solr.sscdn.co/cc/c7/?q=' + encodeURIComponent(q) + '&limit=30');
      const json = JSON.parse(raw.trim().replace(/^[^({]*\(/, '').replace(/\)\s*;?\s*$/, ''));
      const docs = (json.response && json.response.docs) || json.docs || [];
      const items = docs.map(d => ({
        type: String(d.t || d.type || (d.u ? '2' : '1')),
        song: d.m || d.txt || d.title || d.n || '', artist: d.a || d.art || d.artist || '', aUrl: d.d || d.dns || '', sUrl: d.u || d.url || ''
      })).filter(x => x.aUrl);
      if (!items.length) throw new Error('vazio');
      this.items = items;
      box.innerHTML = items.map((x, i) => x.sUrl && x.type !== '1'
        ? `<div class="item" onclick="Online.importItem(${i})"><div class="main"><div class="t">${esc(x.song)}</div><div class="s">${esc(x.artist)}</div></div><span class="badge">⬇</span></div>`
        : `<div class="item" onclick="Online.openArtist(${i})"><div class="main"><div class="t">👤 ${esc(x.artist || x.song)}</div><div class="s">Artista · ver músicas no navegador</div></div><span class="badge">↗</span></div>`).join('');
    } catch (e) {
      if (HAS_NATIVE) { UI.toast('Abrindo resultados do Cifra Club…'); this.openSite('cifraclub'); }
      box.innerHTML = `<div class="empty">A busca rápida não respondeu agora.<br><br>
        <button class="btn primary" onclick="Online.openSite('cifraclub')">Buscar “${esc(q)}” no Cifra Club</button><br><br>
        <button class="btn" onclick="Online.openSite('banana')">🍌 Buscar no Banana Cifras</button><br><br>
        <button class="btn" onclick="Online.openSite('google')">Buscar no Google</button><br><br>
        <span class="small">Abra a página da música e toque em <b>⬇ Importar cifra</b> no topo.</span></div>`;
    }
  },
  openSite(which) {
    const q = $('#oq').value.trim() || $('#q').value.trim();
    const url = which === 'google' ? 'https://www.google.com/search?q=' + encodeURIComponent((q || '') + ' cifra')
      : which === 'banana' ? (q ? 'https://www.google.com/search?q=' + encodeURIComponent('site:bananacifras.com ' + q) : 'https://www.bananacifras.com/')
      : (q ? 'https://www.google.com/search?q=' + encodeURIComponent('site:cifraclub.com.br ' + q) : 'https://www.cifraclub.com.br/');
    if (HAS_NATIVE) Native.openBrowser(url); else window.open(url);
  },
  openArtist(i) { const x = this.items[i]; const url = 'https://www.cifraclub.com.br/' + x.aUrl + '/'; HAS_NATIVE ? Native.openBrowser(url) : window.open(url); },
  importItem(i) {
    const x = this.items[i]; const url = `https://www.cifraclub.com.br/${x.aUrl}/${x.sUrl}/`;
    UI.toast('Abrindo a música — a importação começa sozinha quando a página carregar', 4000);
    if (HAS_NATIVE) Native.openBrowserImport(url); else window.open(url);
  },
  saveImported(d) {
    // remove cabeçalhos do site no começo ("Tom: X", "Capotraste ...", "Afinação ...")
    const raw = String(d.text || '').replace(/\r/g, '').split('\n');
    for (let k = 0; k < Math.min(8, raw.length); k++) {
      const l = raw[k].trim();
      const mt = /^tom\s*:?\s*([A-G][#b]?m?)\b/i.exec(l);
      if (mt) { if (!d.key) d.key = mt[1]; raw.splice(k--, 1); continue; }
      if (/^(capotraste|capo|afina[cç][aã]o|ritmo|cifra:|composi[cç][aã]o)\b/i.test(l)) raw.splice(k--, 1);
    }
    d.text = raw.join('\n');
    const text = Viewer.prepText(d.text || '');
    if (!text.trim()) { UI.toast('Não encontrei a cifra na página'); return; }
    let key = String(d.key || '').replace(/^\s*tom:?\s*/i, '').trim().split(/\s/)[0];
    if (!M.parseKey(key)) key = M.detectKey(text);
    const title = String(d.title || 'Sem título').trim(), artist = String(d.artist || '').trim();
    const dup = Store.data.songs.find(s => norm(s.title) === norm(title) && norm(s.artist) === norm(artist));
    const s = { id: uid(), title: dup ? title + ' (2)' : title, artist, key, text, bpm: 0, duration: 0, capo: 0, transpose: 0, speed: 1, zoom: 1, plays: 0, source: d.url || '', created: Date.now(), updated: Date.now() };
    Store.data.songs.push(s); Store.save(true);
    UI.toast(`“${s.title}” importada · tom ${key || '?'} — informe o BPM em ⋮ › Andamento`, 3500);
    Viewer.open(s.id);
  }
};

/* =========================== SETTINGS =========================== */
const Settings = {
  render() {
    const S = Store.S;
    const sw = (k) => `<label class="switch"><input type="checkbox" ${S[k] ? 'checked' : ''} onchange="Settings.set('${k}',this.checked)"><span></span></label>`;
    const sel = (k, opts) => `<select onchange="Settings.set('${k}',this.value)">${opts.map(([v, l]) => `<option value="${v}" ${String(S[k]) === String(v) ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
    const step = (k, d, min, max) => `<div class="stepper"><button class="vb" onclick="Settings.step('${k}',-${d},${min},${max})">−</button><b id="st_${k}">${Math.round((+S[k] || 1) * 100)}%</b><button class="vb" onclick="Settings.step('${k}',${d},${min},${max})">+</button></div>`;
    const colors = (k, list) => `<div class="swatches"><button class="sw auto ${S[k] === 'auto' ? 'on' : ''}" onclick="Settings.color('${k}','auto')">Padrão</button>${list.map(([c, n]) => `<button class="sw ${S[k] === c ? 'on' : ''}" title="${n}" style="background:${c}" onclick="Settings.color('${k}','${c}')"></button>`).join('')}<label class="sw pick" title="Outra cor"><input type="color" value="${S[k] && S[k] !== 'auto' ? S[k] : '#888888'}" onchange="Settings.color('${k}',this.value)">🎨</label></div>`;
    const num = (k, min, max) => `<input type="number" min="${min}" max="${max}" value="${S[k]}" onchange="Settings.set('${k}',Math.max(${min},Math.min(${max},+this.value||${S[k]})))">`;
    $('#setBody').innerHTML = `
    <div class="setsec">Instrumento e notação</div>
    <div class="setrow"><div class="l">Instrumento<small>Define os diagramas de acordes</small></div>${sel('instrument', Object.entries(M.INSTRUMENTS).map(([k, v]) => [k, v.name]))}</div>
    <div class="setrow"><div class="l">Acidentes<small>Automático segue o tom (ex.: F usa B♭)</small></div>${sel('notation', [['auto', 'Automático'], ['#', 'Sustenidos ♯'], ['b', 'Bemóis ♭']])}</div>
    <div class="setrow"><div class="l">Diagramas no topo da cifra</div>${sw('strip')}</div>
    <div class="setrow"><div class="l">Cor das cifras</div>${sel('chordColor', [['auto', 'Padrão do tema'], ['#ffd60a', 'Amarelo'], ['#ff9f1c', 'Laranja'], ['#4cc2ff', 'Azul'], ['#3ddc84', 'Verde'], ['#ff5d5d', 'Vermelho'], ['#ff6bd6', 'Rosa']])}</div>
    <div class="setsec">Tamanho e cores da cifra</div>
    <div class="setrow"><div class="l">Tamanho da letra<small>Multiplica o tamanho calculado para a tela</small></div>${step('lyricScale', 0.1, 0.6, 2.5)}</div>
    <div class="setrow"><div class="l">Tamanho dos acordes<small>Em relação à letra (sempre em negrito)</small></div>${step('chordScale', 0.1, 0.7, 2.2)}</div>
    <div class="setrow col"><div class="l">Cor do fundo</div>${colors('sheetBg', [['#081633', 'Azul'], ['#000000', 'Preto'], ['#1b1b1b', 'Grafite'], ['#0f2d1f', 'Verde'], ['#ffffff', 'Branco'], ['#fff8e7', 'Creme']])}</div>
    <div class="setrow col"><div class="l">Cor da letra</div>${colors('lyricColor', [['#ffffff', 'Branco'], ['#000000', 'Preto'], ['#e8ebf2', 'Gelo'], ['#ffe9a8', 'Amarelo claro'], ['#9fe0ff', 'Azul claro'], ['#b8b8b8', 'Cinza']])}</div>
    <div class="setrow col"><div class="l">Cor dos acordes</div>${colors('chordColor', [['#ffd60a', 'Amarelo'], ['#ff9f1c', 'Laranja'], ['#4cc2ff', 'Azul'], ['#3ddc84', 'Verde'], ['#ff3b3b', 'Vermelho'], ['#ff6bd6', 'Rosa'], ['#c25e00', 'Laranja escuro']])}</div>
    <div class="preview" id="setPrev"></div>
    <div class="setsec">Enquadramento</div>
    <div class="setrow"><div class="l">Ajustar à largura da tela<small>Maior fonte possível sem quebrar linhas; se não couber, quebra mantendo acorde sobre a sílaba</small></div>${sw('fit')}</div>
    <div class="setrow"><div class="l">Fonte mínima (px)<small>Abaixo disso o app quebra a linha</small></div>${num('minFont', 9, 24)}</div>
    <div class="setrow"><div class="l">Fonte máxima (px)</div>${num('maxFont', 16, 60)}</div>
    <div class="setrow"><div class="l">Fonte fixa (quando o ajuste está desligado)</div>${num('baseFont', 10, 48)}</div>
    <div class="setrow"><div class="l">Tema</div>${sel('theme', [['dark', 'Azul veloz (palco)'], ['light', 'Claro (dia)']])}</div>
    <div class="setsec">Rolagem automática</div>
    <div class="setrow"><div class="l">Tempos por linha<small>Base do cálculo pelo BPM (4 = 1 compasso 4/4 por linha)</small></div>${num('beatsPerLine', 1, 16)}</div>
    <div class="setrow"><div class="l">BPM padrão<small>Usado quando a música não tem BPM</small></div>${num('defaultBpm', 40, 220)}</div>
    <div class="setrow"><div class="l">Contagem antes de rolar</div>${sel('countIn', [[0, 'Sem contagem'], [2, '2 tempos'], [3, '3 tempos'], [4, '4 tempos'], [8, '2 compassos']])}</div>
    <div class="setrow"><div class="l">Clique sonoro na contagem</div>${sw('clickSound')}</div>
    <div class="setrow"><div class="l">Pulso visual do BPM</div>${sw('beatDot')}</div>
    <div class="setrow"><div class="l">Manter a tela ligada na cifra</div>${sw('keepOn')}</div>
    <div class="setsec">Metrônomo e modo palco</div>
    <div class="setrow"><div class="l">Botão do metrônomo 🥁 na cifra<small>O metrônomo só toca quando você liga no botão</small></div>${sw('metroBtn')}</div>
    <div class="setrow"><div class="l">Tempos por compasso no metrônomo<small>O primeiro tempo soa mais forte</small></div>${sel('metroBeats', [[2, '2'], [3, '3'], [4, '4'], [6, '6']])}</div>
    <div class="setrow"><div class="l">Letra no modo palco<small>No palco: toque na esquerda volta, na direita avança</small></div>${sel('palcoScale', [[1, 'Mesmo tamanho'], [1.2, '20% maior'], [1.3, '30% maior'], [1.5, '50% maior']])}</div>
    <div class="setsec">Seguir o canto (microfone 🎤)</div>
    <div class="setrow"><div class="l">Idioma do canto</div>${sel('listenLang', [['pt-BR', 'Português (BR)'], ['en-US', 'Inglês'], ['es-ES', 'Espanhol'], ['it-IT', 'Italiano'], ['fr-FR', 'Francês']])}</div>
    <div class="setrow"><div class="l">Posição da linha cantada<small>% da altura da tela, a partir do topo (menor = mais em cima)</small></div>${sel('followPos', [[15, '15%'], [20, '20%'], [25, '25% (padrão)'], [30, '30%'], [35, '35%'], [40, '40%'], [50, '50% (meio)']])}</div>
    <div class="setrow"><div class="l">Avançar pelo ritmo entre trechos reconhecidos<small>Enquanto houver som; para no silêncio</small></div>${sw('followTempo')}</div>
    <p class="muted small">Pedal Bluetooth / teclas de volume: ↓ desce a página, ↑ sobe, Enter/Play inicia ou pausa a rolagem.</p>
    <div class="setsec">Listas</div>
    <div class="row wrap"><button class="btn" onclick="Transfer.exportLists()">↗ Exportar todas as listas</button><button class="btn" onclick="Transfer.importMenu()">⬇ Importar listas</button></div>
    <div class="setsec">Backup</div>
    <div class="row wrap"><button class="btn" onclick="Settings.exportData()">↗ Exportar backup</button>
    <button class="btn" onclick="$('#impFile').click()">⬆ Importar backup</button>
    <input type="file" id="impFile" accept=".json,.txt,application/json,text/plain" style="display:none" onchange="Settings.importFile(this)"></div>
    <div class="row wrap"><button class="btn" onclick="Settings.restoreSamples()">＋ Recolocar exemplos</button></div>
    <p class="muted small" style="margin-top:24px">HeGu Cifras 1.20 · ${Store.data.songs.length} músicas · ${Store.data.lists.length} listas</p>`;
    this.preview();
  },
  step(k, d, min, max) {
    const v = Math.round(Math.max(min, Math.min(max, (+Store.S[k] || 1) + d)) * 100) / 100;
    Store.S[k] = v; Store.save(); $('#st_' + k).textContent = Math.round(v * 100) + '%'; this.preview();
  },
  color(k, c) { Store.S[k] = c; Store.save(); UI.applyTheme(); this.render(); },
  preview() {
    const p = $('#setPrev'); if (!p) return;
    const f = 17 * (+Store.S.lyricScale || 1), R = Viewer.ratio();
    p.innerHTML = `<div class="muted small" style="margin-bottom:6px">Prévia</div><div class="sheet" style="font-size:${f}px;padding:8px 10px;white-space:pre"><div class="ln cl" style="height:${(f * R * 1.22).toFixed(1)}px"><span class="ch" style="left:0">C</span><span class="ch" style="left:${(f * Viewer.charW() * 12).toFixed(1)}px">G7</span></div><div class="ln ly">Ciranda, cirandinha</div></div>`;
    p.querySelector('.sheet').style.setProperty('--cr', R);
  },
  set(k, v) {
    Store.S[k] = v; Store.save(); setTimeout(() => this.preview(), 0);
    if (k === 'chordScale' || k === 'followPos' || k === 'lyricScale') Store.S[k] = +v;
    if (k === 'theme' || k === 'chordColor') UI.applyTheme();
    if (k === 'instrument') UI.updateInstChip();
    if (k === 'metroBeats' || k === 'palcoScale') Store.S[k] = +v;
    if (k === 'metroBtn') { if (!v) Metro.stop(); Metro.sync(); }
  },
  exportData() {
    const txt = JSON.stringify({ app: 'hegu-cifras', tipo: 'backup', ...Store.data });
    UI.exportText(txt, 'hegu-cifras-backup-' + new Date().toISOString().slice(0, 10) + '.json', 'Backup HeGu Cifras');
  },
  importFile(inp) {
    const f = inp.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const d = JSON.parse(r.result); if (!Array.isArray(d.songs)) throw 0;
        Transfer.run(d);
      } catch (e) {
        // texto simples: vira uma música
        Editor.open(null, { title: f.name.replace(/\.\w+$/, ''), text: String(r.result) });
      }
      inp.value = '';
    };
    r.readAsText(f);
  },
  restoreSamples() {
    const s = Samples.songs(); Store.data.songs.push(...s); Store.data.lists.push(...Samples.lists(s)); Store.save(); UI.toast('Exemplos adicionados'); this.render();
  }
};

/* =========================== EXPORTAR / IMPORTAR LISTAS =========================== */
// Importa músicas e listas sem duplicar: iguais são ignoradas; diferentes perguntam e mostram a diferença.
const Transfer = {
  pack(lists) {
    const ids = new Set(); lists.forEach(l => l.songIds.forEach(id => ids.add(id)));
    return JSON.stringify({ app: 'hegu-cifras', tipo: 'listas', exportado: new Date().toISOString(), lists, songs: Store.data.songs.filter(s => ids.has(s.id)) });
  },
  exportLists() {
    if (!Store.data.lists.length) { UI.toast('Você ainda não tem listas'); return; }
    UI.exportText(this.pack(Store.data.lists), 'hegu-cifras-listas-' + new Date().toISOString().slice(0, 10) + '.json', 'Listas — HeGu Cifras');
  },
  exportOne(id) {
    const l = Store.list(id); const nm = norm(l.name).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'lista';
    UI.exportText(this.pack([l]), 'lista-' + nm + '.json', 'Lista ' + l.name);
  },
  importMenu() {
    UI.sheet(`<h3>Importar listas</h3>
      <p class="muted small">Escolha o arquivo .json exportado pelo HeGu Cifras (pode ter vindo pelo WhatsApp, Drive ou e-mail) ou cole o texto. Músicas iguais às que você já tem são ignoradas; se houver diferenças, o app mostra e pergunta.</p>
      <button class="btn primary" style="width:100%" onclick="$('#trFile').click()">📁 Escolher arquivo</button>
      <input type="file" id="trFile" accept=".json,.txt,application/json,text/plain" style="display:none">
      <textarea id="trTxt" placeholder="…ou cole aqui o texto exportado" style="min-height:22vh;margin-top:10px"></textarea>
      <button class="btn" style="width:100%;margin-top:8px" id="trOk">Importar texto colado</button>`);
    $('#trFile').onchange = e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { UI.closeSheet(); this.parse(String(r.result)); }; r.readAsText(f); };
    $('#trOk').onclick = () => { const t = $('#trTxt').value.trim(); if (!t) { UI.toast('Cole o texto exportado'); return; } UI.closeSheet(); this.parse(t); };
  },
  parse(txt) {
    let d; try { d = JSON.parse(txt.slice(txt.indexOf('{'), txt.lastIndexOf('}') + 1)); } catch (e) { d = null; }
    if (!d || !Array.isArray(d.songs)) { UI.toast('Arquivo não reconhecido. Use um arquivo exportado pelo HeGu Cifras.', 4000); return; }
    this.run(d);
  },
  key(s) { return norm(s.title).replace(/[^a-z0-9]/g, '') + '|' + norm(s.artist || '').replace(/[^a-z0-9]/g, ''); },
  _bc: new WeakMap(),
  body(s) { let b = this._bc.get(s); if (b === undefined) { b = Viewer.prepText(s.text || '').split('\n').map(l => l.replace(/\s+$/, '')).join('\n').trim(); this._bc.set(s, b); } return b; },
  same(a, b) { return this.body(a) === this.body(b) && norm(a.title) === norm(b.title) && norm(a.artist || '') === norm(b.artist || ''); },
  run(d) {
    const st = { novas: 0, iguais: 0, minha: 0, trocadas: 0, ambas: 0, lNovas: 0, lIguais: 0, lJuntas: 0, lTrocadas: 0, lAmbas: 0, lMinha: 0 };
    const idMap = {}; const conflicts = [];
    const seenIncoming = new Set();
    for (const s0 of d.songs) {
      if (!s0 || !s0.text) continue;
      const s = { ...s0 };
      const k = this.key(s);
      if (seenIncoming.has(k + '#' + this.body(s))) { // duplicada dentro do próprio arquivo
        const prev = d.songs.find(x => x !== s0 && idMap[x.id] && this.key(x) === k && this.body(x) === this.body(s));
        if (prev) { idMap[s.id] = idMap[prev.id]; st.iguais++; continue; }
      }
      seenIncoming.add(k + '#' + this.body(s));
      const ex = Store.data.songs.find(x => x.id === s.id && this.key(x) === k) || Store.data.songs.find(x => this.key(x) === k && this.body(x) === this.body(s)) || Store.data.songs.find(x => this.key(x) === k);
      if (!ex) { const n = this.addSong(s); idMap[s.id] = n.id; st.novas++; }
      else if (this.same(ex, s)) { idMap[s.id] = ex.id; st.iguais++; ['bpm', 'duration', 'key'].forEach(f => { if (!ex[f] && s[f]) ex[f] = s[f]; }); }
      else conflicts.push({ ex, s });
    }
    this.resolveSongs(conflicts, 0, null, idMap, st, () => this.importLists(d.lists || [], idMap, st));
  },
  addSong(s) {
    const n = { ...s, id: (/^[A-Za-z0-9_-]{1,64}$/.test(s.id || '') && !Store.song(s.id)) ? s.id : uid(), title: String(s.title || 'Sem título'), artist: String(s.artist || ''), text: String(s.text || ''), created: s.created || Date.now(), updated: Date.now() };
    Store.data.songs.push(n); return n;
  },
  // ---- diferença linha a linha (LCS) ----
  diff(a, b) {
    const A = a.split('\n'), B = b.split('\n'), n = A.length, m = B.length;
    if (n * m > 400000) return [{ t: '~', s: `(textos grandes: ${n} × ${m} linhas)` }];
    const L = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    const out = []; let i = 0, j = 0;
    while (i < n && j < m) { if (A[i] === B[j]) { out.push({ t: '=', s: A[i] }); i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) out.push({ t: '-', s: A[i++] }); else out.push({ t: '+', s: B[j++] }); }
    while (i < n) out.push({ t: '-', s: A[i++] }); while (j < m) out.push({ t: '+', s: B[j++] });
    return out;
  },
  diffHTML(a, b) {
    const d = this.diff(a, b); let html = '', shown = 0, skipped = 0;
    d.forEach((x, k) => {
      const near = d.slice(Math.max(0, k - 1), k + 2).some(y => y.t !== '=');
      if (x.t === '=' && !near) { skipped++; return; }
      if (skipped) { html += `<div class="dskip">··· ${skipped} linha(s) iguais ···</div>`; skipped = 0; }
      if (shown++ > 80) return;
      html += `<div class="d${x.t === '-' ? 'del' : x.t === '+' ? 'add' : 'eq'}">${x.t === '-' ? '−' : x.t === '+' ? '+' : ' '} ${esc(x.s) || ' '}</div>`;
    });
    if (skipped) html += `<div class="dskip">··· ${skipped} linha(s) iguais ···</div>`;
    return html;
  },
  meta(a, b) {
    const out = [];
    const f = (lbl, x, y) => { if (String(x || '') !== String(y || '')) out.push(`<li>${lbl}: <span class="ddel">${esc(x || '—')}</span> → <span class="dadd">${esc(y || '—')}</span></li>`); };
    f('Título', a.title, b.title); f('Artista', a.artist, b.artist); f('Tom', a.key, b.key); f('BPM', a.bpm, b.bpm); f('Capo', a.capo, b.capo);
    return out.length ? `<ul class="dmeta">${out.join('')}</ul>` : '';
  },
  resolveSongs(list, i, always, idMap, st, done) {
    if (i >= list.length) { done(); return; }
    const { ex, s } = list[i];
    const apply = (c) => {
      if (c === 'minha') { idMap[s.id] = ex.id; st.minha++; }
      else if (c === 'importada') { Object.assign(ex, { title: s.title, artist: s.artist, key: s.key, text: s.text, bpm: s.bpm || ex.bpm, duration: s.duration || ex.duration, capo: s.capo || 0, updated: Date.now() }); idMap[s.id] = ex.id; st.trocadas++; }
      else { const n = this.addSong({ ...s, title: s.title + ' (importada)' }); idMap[s.id] = n.id; st.ambas++; }
      Store.save();
      this.resolveSongs(list, i + 1, always, idMap, st, done);
    };
    if (always) { apply(always); return; }
    const rest = list.length - i - 1;
    UI.sheet(`<h3>“${esc(ex.title)}” já existe, com diferenças</h3>
      <p class="muted small">Música ${i + 1} de ${list.length} com diferença. <span class="ddel">− vermelho</span> = a sua · <span class="dadd">+ verde</span> = a importada.</p>
      ${this.meta(ex, s)}<div class="diffbox">${this.diffHTML(this.body(ex), this.body(s))}</div>
      <div class="dchoices">
        <button class="btn" data-c="minha">Manter a minha</button>
        <button class="btn primary" data-c="importada">Usar a importada</button>
        <button class="btn" data-c="ambas">Manter as duas</button>
      </div>
      ${rest ? `<label class="check" style="border:0"><input type="checkbox" id="dAll"> Usar a mesma escolha para as outras ${rest}</label>` : ''}`, () => { if (!this._picked) apply('minha'); });
    this._picked = false;
    $$('#sheet .dchoices button').forEach(b => b.onclick = () => {
      this._picked = true; const c = b.dataset.c; const all = $('#dAll') && $('#dAll').checked;
      UI.closeSheet(); setTimeout(() => { if (all) always = c; apply(c); }, 30);
    });
  },
  importLists(lists, idMap, st) {
    const conflicts = [];
    for (const l0 of lists) {
      const ids = (l0.songIds || []).map(id => idMap[id]).filter(Boolean).filter((v, k, a) => a.indexOf(v) === k);
      const ex = Store.data.lists.find(x => x.id === l0.id) || Store.data.lists.find(x => norm(x.name) === norm(l0.name));
      if (!ex) { Store.data.lists.push({ id: (/^[A-Za-z0-9_-]{1,64}$/.test(l0.id || '') && !Store.list(l0.id)) ? l0.id : uid(), name: String(l0.name || 'Lista'), songIds: ids, created: l0.created || Date.now() }); st.lNovas++; }
      else if (ex.songIds.join(',') === ids.join(',')) st.lIguais++;
      else conflicts.push({ ex, name: l0.name, ids });
    }
    Store.save();
    this.resolveLists(conflicts, 0, null, st);
  },
  resolveLists(list, i, always, st) {
    if (i >= list.length) { this.summary(st); return; }
    const { ex, name, ids } = list[i];
    const apply = (c) => {
      if (c === 'juntar') { ids.forEach(id => { if (!ex.songIds.includes(id)) ex.songIds.push(id); }); st.lJuntas++; }
      else if (c === 'importada') { ex.songIds = ids.slice(); st.lTrocadas++; }
      else if (c === 'ambas') { Store.data.lists.push({ id: uid(), name: name + ' (importada)', songIds: ids.slice(), created: Date.now() }); st.lAmbas++; }
      else st.lMinha++;
      Store.save(); this.resolveLists(list, i + 1, always, st);
    };
    if (always) { apply(always); return; }
    const title = id => { const s = Store.song(id); return s ? s.title : '?'; };
    const mine = ex.songIds.filter(id => Store.song(id)).map(title).join('\n'), theirs = ids.map(title).join('\n');
    const rest = list.length - i - 1;
    UI.sheet(`<h3>A lista “${esc(ex.name)}” já existe, com diferenças</h3>
      <p class="muted small"><span class="ddel">− vermelho</span> = só na sua · <span class="dadd">+ verde</span> = só na importada (ou ordem diferente).</p>
      <div class="diffbox">${this.diffHTML(mine, theirs)}</div>
      <div class="dchoices">
        <button class="btn primary" data-c="juntar">Juntar (acrescentar as que faltam)</button>
        <button class="btn" data-c="importada">Substituir pela importada</button>
        <button class="btn" data-c="ambas">Manter as duas</button>
        <button class="btn" data-c="minha">Manter a minha</button>
      </div>
      ${rest ? `<label class="check" style="border:0"><input type="checkbox" id="dAll"> Usar a mesma escolha para as outras ${rest}</label>` : ''}`, () => { if (!this._picked) apply('minha'); });
    this._picked = false;
    $$('#sheet .dchoices button').forEach(b => b.onclick = () => {
      this._picked = true; const c = b.dataset.c; const all = $('#dAll') && $('#dAll').checked;
      UI.closeSheet(); setTimeout(() => { if (all) always = c; apply(c); }, 30);
    });
  },
  summary(st) {
    Store.save(true); Home.render(); if (App.stack[App.stack.length - 1] === 'settings') Settings.render();
    const L = [];
    if (st.novas) L.push(`✅ ${st.novas} música(s) nova(s)`);
    if (st.iguais) L.push(`♻️ ${st.iguais} música(s) idêntica(s) ignorada(s)`);
    if (st.trocadas) L.push(`🔁 ${st.trocadas} substituída(s) pela importada`);
    if (st.minha) L.push(`📌 ${st.minha} mantida(s) como estavam`);
    if (st.ambas) L.push(`➕ ${st.ambas} mantida(s) em duplicata “(importada)”`);
    if (st.lNovas) L.push(`📋 ${st.lNovas} lista(s) nova(s)`);
    if (st.lIguais) L.push(`♻️ ${st.lIguais} lista(s) idêntica(s) ignorada(s)`);
    if (st.lJuntas) L.push(`🔗 ${st.lJuntas} lista(s) juntada(s)`);
    if (st.lTrocadas) L.push(`🔁 ${st.lTrocadas} lista(s) substituída(s)`);
    if (st.lAmbas) L.push(`➕ ${st.lAmbas} lista(s) duplicada(s) “(importada)”`);
    if (st.lMinha) L.push(`📌 ${st.lMinha} lista(s) mantida(s)`);
    UI.sheet(`<h3>Importação concluída</h3><div style="line-height:1.9">${L.join('<br>') || 'Nada novo para importar.'}</div>
      <button class="btn primary" style="width:100%;margin-top:14px" onclick="UI.closeSheet();UI.setTab('lists');App.stack=['home'];App.show('home',true)">Ver listas</button>`);
  }
};

/* =========================== AFINADOR =========================== */
const NOTE_PT = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const Tuner = {
  on: false, hist: [], target: null, auto: true, cents: 0, shown: 0, raf: 0, lastF: 0, okSince: 0,
  midiF(m) { return (Store.S.a4 || 440) * Math.pow(2, (m - 69) / 12); },
  inst() { const k = Store.S.tunerInst; return k && M.INSTRUMENTS[k] ? k : Store.S.instrument; },
  setInst(k) { Store.S.tunerInst = k; Store.save(); this.target = null; this.auto = true; this.hist = []; this.updRef(); this.renderStrings(); },
  pickInst() { UI.options('Afinar qual instrumento?', Object.entries(M.INSTRUMENTS).map(([k, v]) => ({ ic: v.icon, label: v.name, sel: k === this.inst(), fn: () => this.setInst(k) }))); },
  open() { this.renderStrings(); this.drawGauge(null); this.updRef(); },
  updRef() { $('#tRef').textContent = 'A4 = ' + (Store.S.a4 || 440) + ' Hz'; $('#tMode').textContent = this.auto ? 'Auto' : 'Corda fixa'; },
  strings() {
    const I = M.INSTRUMENTS[this.inst()];
    if (I.type === 'keys') return [];
    return I.tuning.map((m, i) => ({ m, i }));
  },
  renderStrings() {
    const I = M.INSTRUMENTS[this.inst()];
    $('#tInst').textContent = I.icon + ' ' + I.name;
    const bx = $('#tInsts'); if (bx) bx.innerHTML = Object.entries(M.INSTRUMENTS).map(([k, v]) => `<button class="chip ${k === this.inst() ? 'on' : ''}" onclick="Tuner.setInst('${k}')">${v.icon} ${esc(v.name)}</button>`).join('');
    const st = this.strings();
    const n = st.length;
    $('#tStrings').innerHTML = st.length ? st.map(s => `<button data-m="${s.m}" onclick="Tuner.pick(${s.m})">${NOTE_PT[s.m % 12]}<small>${n - s.i}ª</small></button>`).join('')
      : '<span class="muted small">Teclado: modo cromático (qualquer nota)</span>';
    this.markStrings();
  },
  markStrings(okM) {
    $$('#tStrings button').forEach(b => { const m = +b.dataset.m; b.classList.toggle('on', this.target === m); b.classList.toggle('ok', okM === m); });
  },
  toggleMode() { this.auto = !this.auto; if (this.auto) this.target = null; this.updRef(); this.markStrings(); },
  pick(m) {
    this.target = m; this.auto = false; this.updRef(); this.markStrings();
    this.tone(this.midiF(m));
  },
  tone(f) {
    try {
      this.ac = this.ac || new (window.AudioContext || window.webkitAudioContext)();
      const ac = this.ac, t = ac.currentTime, g = ac.createGain();
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.3, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
      [1, 2, 3].forEach((h, i) => { const o = ac.createOscillator(); o.type = i ? 'sine' : 'triangle'; o.frequency.value = f * h; const gg = ac.createGain(); gg.gain.value = [1, .35, .15][i]; o.connect(gg); gg.connect(g); o.start(t); o.stop(t + 1.7); });
      g.connect(ac.destination);
    } catch (e) { }
  },
  refSheet() {
    UI.options('Referência do Lá (A4)', [432, 435, 438, 440, 442, 444].map(v => ({ ic: v === 440 ? '★' : '', label: v + ' Hz' + (v === 440 ? ' (padrão)' : ''), sel: (Store.S.a4 || 440) === v, fn: () => { Store.S.a4 = v; Store.save(); this.updRef(); } })));
  },
  toggle() { this.on ? this.stop() : this.start(); },
  async start() {
    this.on = true; this.hist = []; $('#tBtn').textContent = '⏹ Desligar afinador'; $('#tBtn').classList.remove('primary');
    if (HAS_NATIVE) { Native.tunerStart(); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      this.ac = this.ac || new (window.AudioContext || window.webkitAudioContext)();
      const src = this.ac.createMediaStreamSource(stream); const an = this.ac.createAnalyser(); an.fftSize = 4096; src.connect(an);
      this.web = { stream, an, buf: new Float32Array(4096), d: new Float32Array(2048) };
      const loop = () => {
        if (!this.on || !this.web) return;
        an.getFloatTimeDomainData(this.web.buf);
        let s = 0; for (const v of this.web.buf) s += v * v; const rms = Math.sqrt(s / this.web.buf.length);
        this.onPitch(rms > 0.004 ? yinJS(this.web.buf, this.web.d, this.ac.sampleRate) : 0, rms);
        this.raf = setTimeout(loop, 80);
      };
      loop();
    } catch (e) { this.err('web'); }
  },
  stop() {
    if (!this.on) return;
    this.on = false;
    if (HAS_NATIVE) Native.tunerStop();
    if (this.web) { try { this.web.stream.getTracks().forEach(t => t.stop()); } catch (e) { } this.web = null; }
    clearTimeout(this.raf);
    const b = $('#tBtn'); if (b) { b.textContent = '🎤 Ligar afinador'; b.classList.add('primary'); }
    this.drawGauge(null); $('#tNote').textContent = '—'; $('#tOct').textContent = ''; $('#tCents').textContent = 'toque uma corda'; $('#tHz').textContent = ''; $('#tLevel').style.width = '0';
  },
  err(e) {
    this.stop();
    UI.toast(e === 'permissao' ? 'Permita o microfone para usar o afinador' : e === 'web' ? 'O navegador não liberou o microfone aqui. O afinador funciona no app Android.' : 'Não consegui abrir o microfone', 4500);
  },
  onPitch(f, lv) {
    if (!this.on) return;
    $('#tLevel').style.width = Math.min(100, lv * 900) + '%';
    if (!f || f < 25 || f > 1500) { if (performance.now() - this.lastF > 1500) { this.hist = []; $('#tNote').className = 'tnote'; } return; }
    // mediana das últimas leituras (descarta oitavas erradas isoladas)
    this.hist.push(f); if (this.hist.length > 5) this.hist.shift();
    const med = this.hist.slice().sort((a, b) => a - b)[this.hist.length >> 1];
    if (Math.abs(1200 * Math.log2(f / med)) > 80 && this.hist.length >= 3) return;
    this.lastF = performance.now();
    let m;
    const st = this.strings();
    if (!this.auto && this.target != null) m = this.target;
    else if (st.length) { // corda mais próxima
      const midi = 69 + 12 * Math.log2(med / (Store.S.a4 || 440));
      m = st.reduce((b, s) => Math.abs(s.m - midi) < Math.abs(b - midi) ? s.m : b, st[0].m);
      if (Math.abs(m - midi) > 2.5) m = Math.round(midi); // longe de qualquer corda: modo cromático
    } else m = Math.round(69 + 12 * Math.log2(med / (Store.S.a4 || 440)));
    const cents = 1200 * Math.log2(med / this.midiF(m));
    this.cents = Math.max(-50, Math.min(50, cents));
    const ok = Math.abs(cents) < 4;
    $('#tNote').textContent = NOTE_PT[((m % 12) + 12) % 12]; $('#tOct').textContent = Math.floor(m / 12) - 1;
    $('#tNote').parentElement; const tn = $('.tnote'); tn.className = 'tnote ' + (ok ? 'ok' : Math.abs(cents) < 15 ? 'near' : 'far');
    $('#tCents').textContent = ok ? '✔ afinado' : (cents > 0 ? '▲ ' + Math.round(cents) + ' cents (alto, solte)' : '▼ ' + Math.round(-cents) + ' cents (baixo, aperte)');
    $('#tHz').textContent = med.toFixed(1) + ' Hz';
    if (!this.auto) this.markStrings(ok ? m : null); else { this.target = null; this.markStrings(ok ? m : null); $$('#tStrings button').forEach(b => { if (+b.dataset.m === m) b.classList.add('on'); }); }
    this.drawGauge(this.cents);
  },
  drawGauge(c) {
    const g = $('#tGauge'); if (!g) return;
    const cx = 150, cy = 150, r = 120;
    const pt = (deg, rr) => [cx + rr * Math.cos((deg - 90) * Math.PI / 180), cy + rr * Math.sin((deg - 90) * Math.PI / 180)];
    let s = '';
    for (let k = -50; k <= 50; k += 5) {
      const deg = k * 1.4; const big = k % 25 === 0; const [x1, y1] = pt(deg, r); const [x2, y2] = pt(deg, r - (big ? 18 : 10));
      s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${k === 0 ? 'var(--grn)' : 'var(--mut)'}" stroke-width="${big ? 3 : 1.5}" stroke-linecap="round"/>`;
    }
    const [a1, b1] = pt(-5.6, r + 8), [a2, b2] = pt(5.6, r + 8);
    s += `<path d="M${a1} ${b1} A${r + 8} ${r + 8} 0 0 1 ${a2} ${b2}" stroke="var(--grn)" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    s += `<text x="${pt(-70, r + 4)[0]}" y="${pt(-70, r + 4)[1] + 18}" fill="var(--mut)" font-size="13" text-anchor="middle">♭</text><text x="${pt(70, r + 4)[0]}" y="${pt(70, r + 4)[1] + 18}" fill="var(--mut)" font-size="13" text-anchor="middle">♯</text>`;
    if (c != null) {
      this.shown = this.shown + (c - this.shown) * 0.5;
      const ok = Math.abs(this.shown) < 4; const [nx, ny] = pt(this.shown * 1.4, r - 4);
      s += `<line x1="${cx}" y1="${cy}" x2="${nx}" y2="${ny}" stroke="${ok ? 'var(--grn)' : Math.abs(this.shown) < 15 ? 'var(--acc)' : 'var(--red)'}" stroke-width="5" stroke-linecap="round"/>`;
    }
    s += `<circle cx="${cx}" cy="${cy}" r="9" fill="var(--bg3)" stroke="var(--line)" stroke-width="2"/>`;
    g.innerHTML = s;
  }
};
function yinJS(x, d, sr) {
  const tauMin = Math.floor(sr / 1300), tauMax = Math.min(Math.floor(sr / 30), (x.length >> 1) - 2), W = x.length - tauMax - 1;
  let mean = 0; for (let i = 0; i < x.length; i++) mean += x[i]; mean /= x.length;
  d[0] = 1; let run = 0;
  for (let tau = 1; tau <= tauMax; tau++) { let s = 0; for (let i = 0; i < W; i++) { const v = x[i] - x[i + tau]; s += v * v; } run += s; d[tau] = run ? s * tau / run : 1; }
  let best = -1;
  for (let tau = tauMin; tau <= tauMax; tau++) if (d[tau] < 0.15) { while (tau + 1 <= tauMax && d[tau + 1] < d[tau]) tau++; best = tau; break; }
  if (best < 0) { let m = 1, mi = -1; for (let tau = tauMin; tau <= tauMax; tau++) if (d[tau] < m) { m = d[tau]; mi = tau; } if (m > 0.35) return 0; best = mi; }
  let t = best;
  if (best > 1 && best < tauMax) { const s0 = d[best - 1], s1 = d[best], s2 = d[best + 1], den = 2 * (2 * s1 - s2 - s0); if (den) t = best + (s2 - s0) / den; }
  return sr / t;
}

/* =========================== SEGUIR O CANTO ===========================*/
// Ouve pelo microfone: reconhece trechos cantados, acha a linha na letra e mantém
// a linha atual perto do meio da tela. Entre um reconhecimento e outro avança pelo
// andamento da música enquanto houver som; em silêncio, segura.
const STOP = new Set('a o e de da do das dos que em no na nos nas um uma pra pro por com se me te eu tu ele ela meu minha teu tua seu sua the and to of in is it you i'.split(' '));
const Follow = {
  on: false, lines: [], cur: -1, lastMatch: 0, lastSound: 0, floor: 3, lvl: 0, heardTxt: '', raf: 0, lastT: 0, predicted: 0,
  words(t) { return norm(t).replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(w => w.length > 1); },
  index() {
    const box = $('#vScroll'); if (!box) return;
    const prevEl = this.lines[this.cur] && this.lines[this.cur].el;
    this.lines = $$('#vContent .ly').map(el => ({ el, w: this.words(el.textContent), top: el.offsetTop, h: el.offsetHeight })).filter(l => l.w.length);
    if (prevEl) { const i = this.lines.findIndex(l => l.el === prevEl); if (i >= 0) this.cur = i; }
    if (this.cur >= this.lines.length) this.cur = this.lines.length - 1;
    this.mark();
  },
  toggle() { this.on ? this.stop() : this.start(); },
  start() {
    if (!HAS_NATIVE) { UI.toast('Seguir pela voz é só no app Android'); return; }
    Viewer.stopScroll();
    this.on = true; this.cur = -1; this.lastMatch = 0; this.lastSound = performance.now(); this.predicted = 0; this.floor = 3; this.pendingJump = null;
    Viewer.pos = $('#vScroll').scrollTop;
    this.index();
    // posição atual da tela vira o ponto de partida
    const box = $('#vScroll'); const mid = box.scrollTop + box.clientHeight * Store.S.followPos / 100;
    for (let i = 0; i < this.lines.length; i++) if (this.lines[i].top <= mid - 4) this.cur = i;
    $('#viewer').classList.add('following'); this.ui('Ouvindo… comece a cantar');
    Native.listenStart(Store.S.listenLang || 'pt-BR');
    this.lastT = performance.now(); cancelAnimationFrame(this.raf); this.raf = requestAnimationFrame(t => this.tick(t));
    $('#playBtn').textContent = '❚❚'; $('#playBtn').classList.add('on');
  },
  stop() {
    if (!this.on) return;
    this.on = false; cancelAnimationFrame(this.raf);
    if (HAS_NATIVE) Native.listenStop();
    $('#viewer').classList.remove('following'); this.mark(true);
    const b = $('#playBtn'); if (b) { b.textContent = '▶'; b.classList.remove('on'); }
    $('#micBtn') && $('#micBtn').classList.remove('on');
  },
  state(st) { if (st === 'on') $('#micBtn').classList.add('on'); },
  err(e) {
    const msg = { permissao: 'Permita o uso do microfone para seguir o canto', indisponivel: 'Reconhecimento de voz indisponível. Instale/atualize o app Google.', falhas: 'O reconhecimento de voz parou. Toque em 🎤 de novo.' }[e] || 'Erro no microfone';
    UI.toast(msg, 4000); this.stop();
  },
  ui(t) { /* não mostra mais o texto ouvido na tela */ },
  level(v) {
    if (!this.on) return;
    this.lvl = v;
    this.floor = Math.min(this.floor + 0.02, v < this.floor ? v * 0.3 + this.floor * 0.7 : this.floor); // piso de ruído lento
    const loud = v > this.floor + 2.2;
    if (loud) this.lastSound = performance.now();
    const m = $('#micBtn'); if (m) m.style.setProperty('--lv', Math.max(0, Math.min(1, (v - this.floor) / 8)).toFixed(2));
  },
  heard(text, fin) {
    if (!this.on || !this.lines.length) return;
    this.lastSound = performance.now();
    const alts = String(text).split(' | ');
    let best = null;
    for (const alt of alts) {
      const all = this.words(alt); if (!all.length) continue;
      const tail = all.slice(-7);
      // procura perto: até 4 linhas à frente (no começo da música, só nas primeiras linhas)
      const lo = Math.max(0, this.cur - 1), hi = Math.min(this.lines.length - 1, Math.max(this.cur, 0) + (this.cur < 0 ? 3 : 12));
      for (let i = lo; i <= hi; i++) {
        const lw = this.lines[i].w.concat(this.lines[i + 1] ? this.lines[i + 1].w.slice(0, 2) : []);
        const set = new Set(lw);
        let sc = 0, hits = 0;
        tail.forEach((w, k) => { if (set.has(w)) { hits++; sc += (STOP.has(w) ? 0.35 : 1) * (0.6 + 0.4 * (k + 1) / tail.length); } });
        // bônus por pares em sequência
        for (let k = 0; k < tail.length - 1; k++) { const p = lw.indexOf(tail[k]); if (p >= 0 && lw[p + 1] === tail[k + 1]) sc += 0.8; }
        const need = Math.min(2, Math.max(1.2, this.lines[i].w.length * 0.5));
        if (sc < need) continue;
        const dist = i - this.cur;
        sc -= dist < 0 ? 1.2 : Math.max(0, dist - 1) * 0.7;
        if (!best || sc > best.sc) best = { i, sc };
      }
    }
    if (!best) { this.ui('Ouvindo… ' + this.words(text.split(' | ')[0]).slice(-4).join(' ')); return; }
    // salto grande (mais de 3 linhas): só aceita se for confirmado por um segundo trecho ouvido
    const far = this.cur >= 0 ? best.i - this.cur > 3 : best.i > 3;
    if (far) {
      const now = performance.now(), p = this.pendingJump;
      if (!p || Math.abs(p.i - best.i) > 1 || now - p.t > 5000) { this.pendingJump = { i: best.i, t: now }; return; }
    }
    this.pendingJump = null;
    if (best.i !== this.cur) { this.cur = best.i; this.predicted = 0; this.mark(); }
    this.lastMatch = performance.now();
    this.ui('🎤 ' + this.words(text.split(' | ')[0]).slice(-4).join(' '));
  },
  mark(clear) {
    $$('#vContent .ly.now').forEach(e => e.classList.remove('now'));
    if (clear || !this.on) return;
    const l = this.lines[this.cur]; if (l) l.el.classList.add('now');
    // destaca também a linha de acordes logo acima
    if (l && l.el.previousElementSibling && l.el.previousElementSibling.classList.contains('cl')) l.el.previousElementSibling.classList.add('now');
  },
  tick(t) {
    if (!this.on) return;
    const dt = Math.min(0.1, (t - this.lastT) / 1000); this.lastT = t;
    const box = $('#vScroll'); const vh = box.clientHeight;
    const anchor = vh * Store.S.followPos / 100;
    const base = Viewer.eff();                       // velocidade do ritmo da música (BPM/duração), px/s
    const quiet = t - this.lastSound;                // tempo sem ouvir som
    // 1) sempre "brotando": anda devagar no ritmo; começa mais devagar até reconhecer a voz
    let v = this.lastMatch ? base : base * 0.6;
    if (quiet > 20000) v = 0;                        // música parou de verdade
    else if (quiet > 8000) v = base * 0.35;          // silêncio: quase parando
    // 2) correção pela voz: compara onde deveria estar com onde está
    if (!Viewer.touching && Math.abs(box.scrollTop - Viewer.pos) > 3) {
      // usuário rolou com o dedo: passa a acompanhar a partir dali
      Viewer.pos = box.scrollTop; const mid = box.scrollTop + anchor; let c = -1;
      for (let k = 0; k < this.lines.length; k++) if (this.lines[k].top <= mid) c = k;
      this.cur = c; this.lastMatch = 0; this.mark();
    }
    if (this.cur >= 0 && this.lastMatch) {
      const L = this.lines[this.cur], N = this.lines[Math.min(this.lines.length - 1, this.cur + 1)];
      const lineGap = Math.max(10, N.top - L.top);
      // onde a linha cantada deveria estar agora: ela + o que o ritmo andou desde o reconhecimento (até 2 linhas)
      const expected = L.top + Math.min(lineGap * 2, (t - this.lastMatch) / 1000 * base) + lineGap * 0.4 - anchor;
      const err = expected - Viewer.pos;             // >0: atrasado (acelera)  <0: adiantado (segura)
      if (err < -vh * 0.8) v = err * 1.5;            // voltou bastante (repetição): volta suave
      else v += Math.max(-base * 0.75, Math.min(base * 3, err * 0.9));
      if (quiet < 8000) v = Math.max(v, base * 0.2); // com som, nunca para totalmente
    }
    if (!Viewer.touching) {
      Viewer.pos = Math.max(0, Math.min(box.scrollHeight - vh, Viewer.pos + v * dt));
      box.scrollTop = Viewer.pos;
    }
    this.raf = requestAnimationFrame(tt => this.tick(tt));
  }
};

/* =========================== APP / NAV =========================== */
/* =========================== METRÔNOMO =========================== */
const Metro = {
  on: false, n: 0, next: 0, timer: 0,
  sync() { document.body.classList.toggle('nometro', Store.S.metroBtn === false); const b = $('#metroBtn'); if (b) b.classList.toggle('on', this.on); },
  bpm() { const s = Viewer.song; if (!s) return 90; return Math.max(30, Math.min(260, Math.round(Viewer.bpm() * (s.duration > 0 ? 1 : (s.speed || 1))))); },
  toggle() { if (this.on) { this.stop(); UI.toast('Metrônomo desligado'); } else { this.start(); if (this.on) UI.toast('🥁 Metrônomo ligado · ' + this.bpm() + ' bpm' + (Viewer.song && Viewer.song.bpm ? '' : ' (BPM padrão: informe em ⋮ › Andamento)'), 3000); } },
  start() {
    try { Viewer.ac = Viewer.ac || new (window.AudioContext || window.webkitAudioContext)(); if (Viewer.ac.resume) Viewer.ac.resume(); } catch (e) { UI.toast('Não consegui tocar o som do metrônomo'); return; }
    this.on = true; this.n = 0; this.next = Viewer.ac.currentTime + 0.12; clearTimeout(this.timer); this.loop(); this.sync();
  },
  loop() {
    if (!this.on) return;
    const ac = Viewer.ac; const per = 60 / this.bpm(); const bpb = +Store.S.metroBeats || 4;
    if (this.next < ac.currentTime - 0.5) this.next = ac.currentTime + 0.05;
    while (this.next < ac.currentTime + 0.15) {
      const acc = this.n % bpb === 0; this.beep(this.next, acc);
      const dl = Math.max(0, (this.next - ac.currentTime) * 1000); setTimeout(() => this.flash(acc), dl);
      this.n++; this.next += per;
    }
    this.timer = setTimeout(() => this.loop(), 40);
  },
  beep(t, acc) {
    try { const ac = Viewer.ac, o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = acc ? 1600 : 1000; g.gain.setValueAtTime(acc ? 0.4 : 0.28, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.05); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 0.06); } catch (e) { }
  },
  flash(acc) { if (!this.on) return; const d = $('#beatDot'); if (!d) return; d.classList.add('on'); d.classList.toggle('acc', acc); setTimeout(() => d.classList.remove('on'), 110); },
  stop() { this.on = false; clearTimeout(this.timer); this.sync(); }
};
/* =========================== PDF (repertório para imprimir) =========================== */
const Pdf = {
  W: 595, H: 842, MG: 42,
  enc(s) {
    const map = { '€': 128, '‚': 130, 'ƒ': 131, '„': 132, '…': 133, '†': 134, '‡': 135, 'ˆ': 136, '‰': 137, 'Š': 138, '‹': 139, 'Œ': 140, 'Ž': 142, '‘': 145, '’': 146, '“': 147, '”': 148, '•': 149, '–': 150, '—': 151, '˜': 152, '™': 153, 'š': 154, '›': 155, 'œ': 156, 'ž': 158, 'Ÿ': 159 };
    let o = '';
    for (const ch of String(s)) {
      let c = ch.codePointAt(0);
      if (ch === '♯') { o += '#'; continue; } if (ch === '♭') { o += 'b'; continue; }
      if (map[ch]) c = map[ch]; else if (c > 255) continue;
      if (c === 40 || c === 41 || c === 92) o += '\\' + ch;
      else if (c < 32) o += ' ';
      else if (c < 127) o += ch;
      else o += '\\' + c.toString(8).padStart(3, '0');
    }
    return o;
  },
  // devolve o PDF como texto ASCII (cada caractere = 1 byte)
  build(songs, name, withIndex) {
    const W = this.W, H = this.H, MG = this.MG, pages = []; let cur = null;
    const newPage = () => { cur = []; pages.push(cur); return cur; };
    const txt = (pg, f, sz, x, y, s) => pg.push(`BT /${f} ${sz} Tf ${x.toFixed(1)} ${y.toFixed(1)} Td (${this.enc(s)}) Tj ET`);
    const idxPer = 44, idxPages = withIndex ? Math.max(1, Math.ceil(songs.length / idxPer)) : 0;
    const startPage = [];
    for (let i = 0; i < idxPages; i++) newPage();
    songs.forEach((s, si) => {
      const semis = (s.transpose || 0) - (s.capo || 0);
      const lines = Songs.textFor(s, semis).replace(/\n$/, '').split('\n');
      const body = lines.slice(3);
      const maxLen = Math.max(20, ...body.map(l => l.length));
      let fs = Math.min(11, Math.max(6.5, (W - 2 * MG) / (maxLen * 0.6)));
      fs = Math.floor(fs * 10) / 10; const lh = fs * 1.22; const cols = Math.floor((W - 2 * MG) / (fs * 0.6));
      let pg = newPage(); startPage.push(pages.length); let y = H - MG - 16;
      txt(pg, 'F2', 17, MG, y, (withIndex ? (si + 1) + '. ' : '') + s.title); y -= 18;
      txt(pg, 'F1', 10.5, MG, y, (s.artist ? s.artist + '  ·  ' : '') + lines[1]); y -= 22;
      const out = [];
      body.forEach(l => {
        const t = M.classify(l).type; const bold = t === 'chords' || t === 'section' || /^\s*\[[^\]]+\]\s*$/.test(l);
        if (l.length <= cols) out.push([l, bold]); else for (let k = 0; k < l.length; k += cols) out.push([l.slice(k, k + cols), bold]);
      });
      out.forEach(([l, bold]) => {
        if (y < MG + 20) { pg = newPage(); y = H - MG - 10; txt(pg, 'F1', 8.5, MG, y, s.title + ' (continuação)'); y -= 16; }
        if (l.trim()) txt(pg, bold ? 'F4' : 'F3', fs, MG, y, l);
        y -= l.trim() ? lh : lh * 0.7;
      });
    });
    if (withIndex) {
      for (let p = 0; p < idxPages; p++) {
        const pg = pages[p]; let y = H - MG - 18;
        if (p === 0) { txt(pg, 'F2', 22, MG, y, 'Repertório: ' + name); y -= 20; txt(pg, 'F1', 10.5, MG, y, songs.length + ' músicas · ' + new Date().toLocaleDateString('pt-BR')); y -= 30; }
        songs.slice(p * idxPer, (p + 1) * idxPer).forEach((s, k) => {
          const i = p * idxPer + k;
          const key = M.keyName(s.key, s.transpose || 0, Store.S.notation);
          txt(pg, 'F1', 12, MG, y, `${i + 1}. ${s.title}${s.artist ? ' — ' + s.artist : ''}${key ? '  (' + key + ')' : ''}`);
          txt(pg, 'F1', 12, W - MG - 40, y, 'pág. ' + startPage[i]);
          y -= 16.5;
        });
      }
    }
    const total = pages.length;
    pages.forEach((pg, i) => txt(pg, 'F1', 8, MG, 22, `HeGu Cifras  ·  ${name}  ·  página ${i + 1} de ${total}`));
    // monta os objetos
    const objs = [];
    objs[1] = '<< /Type /Catalog /Pages 2 0 R >>';
    const fonts = ['Helvetica', 'Helvetica-Bold', 'Courier', 'Courier-Bold'];
    fonts.forEach((f, i) => objs[3 + i] = `<< /Type /Font /Subtype /Type1 /BaseFont /${f} /Encoding /WinAnsiEncoding >>`);
    const kids = [];
    pages.forEach((pg, i) => {
      const pid = 7 + i * 2, cid = pid + 1; kids.push(pid + ' 0 R');
      const stream = pg.join('\n');
      objs[pid] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R /F4 6 0 R >> >> /Contents ${cid} 0 R >>`;
      objs[cid] = `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`;
    });
    objs[2] = `<< /Type /Pages /Kids [${kids.join(' ')}] /Count ${pages.length} >>`;
    const infoId = objs.length; objs[infoId] = `<< /Title (${this.enc(name)}) /Producer (HeGu Cifras) >>`;
    let pdf = '%PDF-1.4\n'; const off = [];
    for (let i = 1; i < objs.length; i++) { off[i] = pdf.length; pdf += `${i} 0 obj\n${objs[i]}\nendobj\n`; }
    const xref = pdf.length;
    pdf += `xref\n0 ${objs.length}\n0000000000 65535 f \n` + off.slice(1).map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('');
    pdf += `trailer\n<< /Size ${objs.length} /Root 1 0 R /Info ${infoId} 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
    return pdf;
  },
  share(songs, name, withIndex) {
    if (!songs || !songs.length) { UI.toast('Não há músicas para exportar'); return; }
    const pdf = this.build(songs, name || 'Repertorio', !!withIndex);
    const base = String(name || 'Repertorio').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '') || 'Repertorio';
    const file = (withIndex ? 'Repertorio-' : 'Cifra-') + base + '.pdf';
    if (HAS_NATIVE && Native.shareFile) { Native.shareFile(file, pdf, name); UI.toast('PDF pronto: escolha onde salvar, imprimir ou enviar'); }
    else { const b = new Uint8Array(pdf.length); for (let i = 0; i < pdf.length; i++) b[i] = pdf.charCodeAt(i) & 255; const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([b], { type: 'application/pdf' })); a.download = file; a.click(); UI.toast('PDF baixado'); }
  }
};
window.Metro = Metro; window.Pdf = Pdf;
const App = {
  stack: ['home'], sheetOpen: false,
  show(id, replace) {
    const cur = this.stack[this.stack.length - 1];
    if (id !== 'home') Tuner.stop();
    if (cur === 'viewer' && id !== 'viewer' && id !== 'editor') Viewer.close();
    if (!replace && cur !== id) this.stack.push(id);
    $$('.view').forEach(v => v.classList.toggle('active', v.id === id));
    if (id === 'home') Home.render();
  },
  back() {
    if (this.sheetOpen) { UI.closeSheet(); return true; }
    if (Viewer.stage && this.stack[this.stack.length - 1] === 'viewer') { Viewer.setStage(false); return true; }
    if (this.stack.length <= 1) return false;
    const cur = this.stack.pop();
    if (cur === 'viewer') Viewer.close();
    const prev = this.stack[this.stack.length - 1];
    $$('.view').forEach(v => v.classList.toggle('active', v.id === prev));
    if (prev === 'home') Home.render();
    if (prev === 'listView') Lists.render();
    if (prev === 'viewer') { if (HAS_NATIVE) { Native.setViewerMode(true); if (Store.S.keepOn) Native.keepScreenOn(true); } Viewer.render(); }
    return true;
  },
  heard(t, fin) { Follow.heard(t, fin); },
  level(v) { Follow.level(v); },
  listenState(st) { Follow.state(st); },
  listenErr(e) { Follow.err(e); },
  key(cmd) { if (this.stack[this.stack.length - 1] === 'viewer' && !this.sheetOpen) Viewer.key(cmd); },
  onFetch(id, ok, body) { Online.onFetch(id, ok, body); },
  onImported(v) {
    let d = v; try { if (typeof d === 'string') d = JSON.parse(d); } catch (e) { d = null; }
    if (!d || !d.ok) { UI.toast((d && d.err) || 'Não encontrei a cifra nesta página. Abra a página da música.', 3500); return; }
    Online.saveImported(d);
  },
  tuner(f, lv) { Tuner.onPitch(f, lv); },
  tunerErr(e) { Tuner.err(e); },
  onPause() { Tuner.stop(); Follow.stop(); Metro.stop(); if (Viewer.playing) Viewer.stopScroll(); Store.save(true); },
  init() {
    Store.load(); UI.applyTheme(); UI.updateInstChip();
    $$('.tabs button').forEach(b => b.onclick = () => UI.setTab(b.dataset.tab));
    let qt; $('#q').oninput = () => { clearTimeout(qt); qt = setTimeout(() => Home.render(), 120); };
    $('#q').onkeydown = e => { if (e.key === 'Enter') { e.target.blur(); if (UI.tab === 'online') Online.search(); } };
    $('#oq').onkeydown = e => { if (e.key === 'Enter') { e.target.blur(); Online.search(); } };
    $('#sortSel').onchange = e => { Store.S.sort = e.target.value; Store.save(); Home.render(); };
    // viewer: toque = alterna modo palco; toque em acorde = diagrama
    const vs = $('#vScroll');
    let moved = false, sy = 0;
    vs.addEventListener('touchstart', e => { Viewer.touching = true; moved = false; sy = e.touches[0].clientY; }, { passive: true });
    vs.addEventListener('touchmove', e => { if (Math.abs(e.touches[0].clientY - sy) > 8) moved = true; }, { passive: true });
    vs.addEventListener('touchend', () => { Viewer.touching = false; Viewer.pos = vs.scrollTop; }, { passive: true });
    vs.addEventListener('click', e => {
      if (moved) return;
      const ch = e.target.closest('.ch'); if (ch) { Viewer.chordInfo(ch.dataset.c); return; }
      if (e.target.closest('button')) return;
      if (Viewer.stage) {
        const rc = vs.getBoundingClientRect ? vs.getBoundingClientRect() : { left: 0, width: 0 };
        const w = rc.width || vs.clientWidth || window.innerWidth; const x = e.clientX - (rc.left || 0);
        if (x < w * 0.3) { Viewer.key('up'); return; }
        if (x > w * 0.7) { Viewer.key('down'); return; }
      }
      Viewer.setStage(!Viewer.stage);
    });
    // pinça para zoom
    let pinch = null;
    vs.addEventListener('touchstart', e => { if (e.touches.length === 2) { const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); pinch = { d, z: Viewer.song.zoom || 1, r: 1 }; } }, { passive: true });
    vs.addEventListener('touchmove', e => { if (pinch && e.touches.length === 2) { const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); pinch.r = d / pinch.d; $('#vContent').style.transform = `scale(${pinch.r})`; $('#vContent').style.transformOrigin = 'top left'; moved = true; } }, { passive: true });
    vs.addEventListener('touchend', e => { if (pinch && e.touches.length < 2) { const z = pinch.z * pinch.r; const changed = Math.abs(pinch.r - 1) > 0.05; pinch = null; $('#vContent').style.transform = ''; if (changed) Viewer.zoom(0, z); } }, { passive: true });
    $('#vSpeed').parentElement.onclick = () => Viewer.tempoSheet();
    $('#vKey').parentElement.onclick = () => Viewer.keySheet();
    let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { Viewer._cw = 0; if (App.stack[App.stack.length - 1] === 'viewer') { const r = vs.scrollTop / Math.max(1, vs.scrollHeight); Viewer.render(); vs.scrollTop = r * vs.scrollHeight; Viewer.pos = vs.scrollTop; } }, 200); });
    document.addEventListener('keydown', e => {
      if (App.stack[App.stack.length - 1] !== 'viewer' || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
      if (e.key === 'ArrowDown' || e.key === 'PageDown') { e.preventDefault(); App.key('down'); }
      else if (e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); App.key('up'); }
      else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); App.key('play'); }
    });
    Home.render();
  }
};
window.App = App;
document.addEventListener('DOMContentLoaded', () => App.init());
