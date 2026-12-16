/* HeGu Craft — jogar junto na mesma rede (sala) + salvar/abrir mundos no celular. */
(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  const A = window.AndroidNet || null, AF = window.AndroidFiles || null;
  const params = new URLSearchParams(location.search);
  const COLORS = [0xe53935, 0x1e88e5, 0x43a047, 0xfdd835, 0x8e24aa, 0xff7043, 0x00acc1];
  const PORT = 47800;
  const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };

  const Net = {
    role: null, ws: null, id: Math.random().toString(36).slice(2, 9), n: 0, name: '', color: COLORS[0],
    peers: new Map(), hostName: '', ip: '', leaving: false, joinTimer: 0, scanTimer: 0,
  };
  Net.name = store('mp_name') || '' + HN() + '';
  Net.color = COLORS[(+(store('mp_color') || Math.floor(Math.random() * COLORS.length))) % COLORS.length];

  function send(m) { if (Net.ws && Net.ws.readyState === 1) { m.from = Net.id; m.n = Net.n; m.name = Net.name; m.c = Net.color; Net.ws.send(JSON.stringify(m)); } }
  function toast(t) { if (window.Game) window.Game.netToast(t); }
  function relayUrl(ip) { return params.get('relay') || ('ws://' + ip + ':' + PORT); }

  function badge() {
    const b = $('#netBadge'); if (!b) return;
    if (!Net.role) { b.classList.remove('on'); return; }
    const n = Net.peers.size + 1;
    clearTimeout(Net.badgeT);
    if (Date.now() > (Net.fullUntil || 0)) { b.innerHTML = `👥 ${n}${Net.pvp ? ' ⚔️' : ''}`; b.classList.add('on', 'mini'); return; }
    b.classList.remove('mini');
    Net.badgeT = setTimeout(badge, Net.fullUntil - Date.now() + 50);
    b.innerHTML = Net.role === 'host'
      ? `👥 Sua sala • ${n} jogando${Net.pvp ? ' • ⚔️' : ''}${Net.ip ? `<small>número da sala: ${Net.ip}</small>` : ''}`
      : `👥 Sala de ${Net.hostName || '...'} • ${n} jogando${Net.pvp ? ' • ⚔️' : ''}`;
    b.classList.add('on');
  }

  function onMsg(m) {
    if (!m || typeof m !== 'object') return;
    if (m.t === '_you') { Net.n = m.n; return; }
    if (m.t === '_gone') { Net.peers.forEach((p, id) => { if (p.n === m.n) { Net.peers.delete(id); window.Game.netGone(id); toast(`${p.name} saiu da sala`); } }); if (Net.role === 'guest' && m.n === Net.hostN) lost(); badge(); return; }
    if (m.to && m.to !== Net.id && m.to !== '*') return;
    if (m.from === Net.id) return;
    const known = Net.peers.get(m.from);
    if (m.from && !known && m.t !== 'bye') Net.peers.set(m.from, { name: m.name || 'Amigo', n: m.n, c: m.c });
    else if (known) { known.name = m.name || known.name; known.n = m.n || known.n; }
    switch (m.t) {
      case 'hello':
        if (Net.role === 'host') {
          window.Game.saveNow();
          send(Object.assign({ t: 'snap', to: m.from, host: Net.name }, window.Game.netSnapshot()));
          toast(`${m.name || 'Amigo'} entrou na sala! 🎉`);
        }
        break;
      case 'snap':
        if (Net.role === 'guest') {
          const first = !Net.hostName;
          Net.hostName = m.host || m.name; Net.hostId = m.from; Net.hostN = m.n;
          clearTimeout(Net.joinTimer); setStatus('');
          window.Game.netSetSlot('sala_');
          if (first) { window.CraftDex.play(null); }
          window.Game.netApplySnapshot(m);
          window.Game.netSetOut(send);
          Net.pvp = !!m.pvp; window.Game.netSetPvp(Net.pvp, true);
          setTimeout(() => toast(first ? `Você entrou na sala de ${Net.hostName}! 🎉` : 'O mundo da sala foi atualizado'), 300);
        }
        break;
      case 'set': window.Game.netSet(m); break;
      case 'sets': window.Game.netSets(m); break;
      case 'hit': window.Game.netHit(m); break;
      case 'ko': window.Game.netKo(m); break;
      case 'hp': window.Game.netHp(m.from, m); break;
      case 'cfg': if (typeof m.pvp === 'boolean') { Net.pvp = m.pvp; window.Game.netSetPvp(m.pvp); } break;
      case 'pos': window.Game.netPos(m.from, m); break;
      case 'tut': window.Game.netTut(m); break;
      case 'fx': window.Game.netFx(m); break;
      case 'bye': Net.peers.delete(m.from); window.Game.netGone(m.from); toast(`${m.name || 'Amigo'} saiu da sala`); if (Net.role === 'guest' && m.from === Net.hostId) lost(); break;
    }
    badge();
  }

  function connect(url, onOpen) {
    let ws;
    try { ws = new WebSocket(url); } catch (e) { fail('Não consegui conectar.'); return; }
    Net.ws = ws;
    ws.onopen = onOpen;
    ws.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (er) { return; } onMsg(m); };
    ws.onclose = () => { if (Net.ws !== ws) return; Net.ws = null; if (!Net.leaving && Net.role === 'guest') lost(); else if (!Net.leaving && Net.role === 'host') toast('A sala parou de funcionar'); };
    ws.onerror = () => { if (Net.role === 'guest' && !Net.hostName) fail('Não achei a sala. Confira se os dois estão no mesmo Wi-Fi.'); };
  }

  function setStatus(t) { const s = $('#mpStatus'); if (s) { s.textContent = t; s.classList.toggle('hidden', !t); } }
  function fail(msg) { clearTimeout(Net.joinTimer); reset(); setStatus(msg); }
  function reset() { if (Net.ws) { const w = Net.ws; Net.ws = null; try { w.close(); } catch (e) { } } Net.role = null; Net.peers.clear(); Net.hostName = ''; Net.leaving = false; if (window.Game) window.Game.netSetOut(null); badge(); }

  function lost() {
    if (Net.role !== 'guest' || Net.leaving) return;
    Net.leaving = true;
    if (window.Game) window.Game.netSetOut(null);
    leaveDialog('A sala fechou 😢', 'Quer guardar este mundo no seu celular para continuar depois?');
  }

  // ---------- criar sala ----------
  Net.host = function (tutId) {
    if (Net.role) Net.leave(true);
    const builds = window.BUILDS || [];
    const b = builds.find(x => x.id === tutId);
    const info = Net.name + '|' + (b ? b.nome : 'Mundo livre');
    let url = params.get('relay');
    if (A) {
      const port = A.startHost(info);
      if (port < 0) { setStatus('Não consegui abrir a sala. Feche e abra o app de novo.'); return; }
      url = 'ws://127.0.0.1:' + port; Net.ip = A.localIp() || '';
    }
    if (!url) { setStatus('Jogar junto em sala é só no app Android.'); return; }
    Net.role = 'host'; Net.leaving = false; Net.hostName = Net.name; Net.fullUntil = Date.now() + 15000;
    window.Game.netSetSlot('');
    window.CraftDex.play(b ? { build: b, mode: 'guide' } : null);
    Net.pvp = $('#mpPvp') ? $('#mpPvp').checked : true; store('mp_pvp', Net.pvp ? '1' : '0');
    connect(url, () => { window.Game.netSetOut(send); window.Game.netSetPvp(Net.pvp, true); send({ t: 'hi' }); badge(); toast(Net.ip ? `Sala aberta! Número: ${Net.ip}` : 'Sala aberta!'); });
    badge();
  };
  Net.resync = function () { if (Net.role === 'host') send(Object.assign({ t: 'snap', to: '*', host: Net.name }, window.Game.netSnapshot())); };

  // ---------- entrar ----------
  Net.join = function (ip) {
    ip = String(ip || '').trim();
    if (!ip && !params.get('relay')) { setStatus('Escolha uma sala ou digite o número.'); return; }
    if (Net.role) Net.leave(true);
    Net.role = 'guest'; Net.leaving = false; Net.hostName = ''; Net.fullUntil = Date.now() + 15000;
    setStatus('Entrando na sala...');
    window.Game.saveNow && window.Game.saveNow();
    connect(relayUrl(ip), () => send({ t: 'hello' }));
    clearTimeout(Net.joinTimer);
    Net.joinTimer = setTimeout(() => { if (Net.role === 'guest' && !Net.hostName) fail('A sala não respondeu. Tente de novo.'); }, 9000);
  };

  // ---------- sair ----------
  Net.leave = function (silent) {
    const wasGuest = Net.role === 'guest' && Net.hostName;
    Net.leaving = true;
    send({ t: 'bye' });
    const ws = Net.ws; Net.ws = null; if (ws) setTimeout(() => { try { ws.close(); } catch (e) { } }, 150);
    if (Net.role === 'host' && A) A.stopHost();
    Net.role = null; Net.peers.clear(); Net.hostName = '';
    if (window.Game) { window.Game.netSetOut(null); window.Game.netSetPvp(false, true); }
    badge();
    if (wasGuest && !silent) backToMyWorld();
  };
  Net.askLeave = function () {
    if (Net.role === 'host') { if (confirm('Fechar a sala? Os amigos vão sair.')) { Net.leave(); toast('Sala fechada'); } return; }
    if (Net.role === 'guest') { Net.leaving = true; leaveDialog('Sair da sala', 'Quer guardar este mundo no seu celular antes de sair?'); }
  };
  function backToMyWorld() {
    try { sessionStorage.setItem('mc_autogame', '1'); } catch (e) { }
    if (window.Game) window.Game.freezeSave();
    location.reload();
  }
  function leaveDialog(title, text) {
    const d = $('#mpDialog'); if (!d) { Net.leave(true); backToMyWorld(); return; }
    $('#mpDlgTitle').textContent = title; $('#mpDlgText').textContent = text;
    d.classList.add('open');
    $('#mpDlgSave').onclick = () => { Files.save(ok => { if (ok) { d.classList.remove('open'); Net.leave(true); setTimeout(backToMyWorld, 600); } }); };
    $('#mpDlgLeave').onclick = () => { d.classList.remove('open'); Net.leave(true); backToMyWorld(); };
  }

  // ---------- procurar salas ----------
  function renderRooms() {
    const box = $('#mpRooms'); if (!box) return;
    let rooms = [];
    if (A) { try { rooms = JSON.parse(A.rooms() || '[]'); } catch (e) { } }
    if (params.get('relay')) rooms = [{ ip: 'teste', info: 'Sala de teste|Mundo livre' }];
    if (!rooms.length) { box.innerHTML = '<p class="mphint">🔎 Procurando salas no Wi-Fi...</p>'; return; }
    box.innerHTML = rooms.map(r => { const [who, what] = String(r.info).split('|'); return `<button class="mproom" data-ip="${r.ip}"><b>👥 Sala de ${esc(who || '?')}</b><small>${esc(what || '')}</small></button>`; }).join('');
    box.querySelectorAll('.mproom').forEach(b => b.onclick = () => { saveName(); Net.join(b.dataset.ip === 'teste' ? '' : b.dataset.ip); });
  }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function saveName() { const v = ($('#mpName').value || '').trim().slice(0, 12); if (v) { Net.name = v; store('mp_name', v); } }
  Net.openScreen = function () {
    setStatus('');
    $('#mpName').value = Net.name;
    renderSkins($('#mpSkins'));
    const builds = window.BUILDS || [];
    const tuts = [{ id: '', nome: 'Mundo livre', icon: 'b:grass' }].concat(builds.filter(b => b.tutorial));
    $('#mpTuts').innerHTML = tuts.map((b, i) => `<button class="mptut ${i === 0 ? 'on' : ''}" data-id="${b.id}"><img src="${window.PixelArt.iconURL(b.icon, 32)}"><span>${esc(b.nome)}</span></button>`).join('');
    $('#mpTuts').querySelectorAll('.mptut').forEach(b => b.onclick = () => { $('#mpTuts').querySelectorAll('.mptut').forEach(x => x.classList.toggle('on', x === b)); });
    if ($('#mpPvp')) $('#mpPvp').checked = store('mp_pvp') !== '0';
    $('#mpHostInfo').textContent = Net.role === 'host' ? 'Sua sala já está aberta.' : '';
    if (A) A.startScan();
    clearInterval(Net.scanTimer); renderRooms(); Net.scanTimer = setInterval(renderRooms, 1000);
  };
  Net.closeScreen = function () { clearInterval(Net.scanTimer); if (A) A.stopScan(); };
  function bindScreen() {
    $('#mpHost').onclick = () => { saveName(); const on = $('#mpTuts .mptut.on'); Net.host(on ? on.dataset.id : ''); };
    $('#mpJoinIp').onclick = () => { saveName(); Net.join($('#mpIp').value); };
    $('#mpSave').onclick = () => Files.save();
    $('#mpOpen').onclick = () => Files.open();
    $('#mpName').onchange = saveName;
  }

  // ---------- escolher personagem ----------
  function renderSkins(box, onPick) {
    if (!box || !window.Skins) return;
    const cur = window.Skins.current();
    box.innerHTML = window.Skins.list.map(s => `<button class="skincard ${s.id === cur ? 'on' : ''}" data-id="${s.id}"><span class="spr"></span><b>${esc(s.name)}</b><small>${esc(s.desc)}</small></button>`).join('');
    box.querySelectorAll('.skincard').forEach(b => {
      const c = window.Skins.sprite(b.dataset.id, 1), d = document.createElement('canvas'); d.width = c.width; d.height = c.height; d.getContext('2d').drawImage(c, 0, 0);
      b.querySelector('.spr').replaceWith(d);
      b.onclick = () => {
        const prev = window.Skins.get(window.Skins.current()).name;
        window.Skins.set(b.dataset.id);
        const nm = window.Skins.get(b.dataset.id).name;
        if (Net.name === prev || Net.name === '' + HN() + '') { Net.name = nm; store('mp_name', nm); const i = $('#mpName'); if (i) i.value = nm; }
        box.querySelectorAll('.skincard').forEach(x => x.classList.toggle('on', x === b));
        if (onPick) onPick(nm);
      };
    });
  }
  Net.renderSkins = renderSkins;

  // ---------- salvar / abrir mundo num arquivo ----------
  const Files = {
    cb: null,
    pack() {
      if (window.Game) window.Game.saveNow();
      const kp = window.Game ? window.Game.slot() : '';
      return JSON.stringify({ app: 'HeGu Craft', v: 3, savedAt: new Date().toISOString(), by: Net.name, room: Net.role === 'guest' ? Net.hostName : '',
        world: store(kp + 'craftdex_world') || '', state: store(kp + 'minigu_state') || '', hotbar: store('craftdex_hotbar') || '', bag: store('minigu_bag') || '' });
    },
    fileName() {
      const d = new Date(), p = n => String(n).padStart(2, '0');
      return `HeGu Craft ${Net.role === 'guest' && Net.hostName ? 'sala de ' + Net.hostName.replace(/[^\w ]/g, '') + ' ' : ''}${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}h${p(d.getMinutes())}.json`;
    },
    save(cb) {
      Files.cb = cb || null;
      const data = Files.pack(), name = Files.fileName();
      if (AF) { AF.save(name, data); return; }
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' })); a.download = name; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => Files._saved(true, name), 100);
    },
    _saved(ok, name) {
      const msg = ok ? `💾 Mundo salvo: ${name}` : 'Não foi salvo.';
      toast(msg); setStatus(ok ? msg : ''); const cb = Files.cb; Files.cb = null; if (cb) cb(ok);
    },
    open() {
      if (AF) { AF.open(); return; }
      const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json';
      inp.onchange = () => { const f = inp.files[0]; if (!f) return; f.text().then(t => Files.load(t)); };
      inp.click();
    },
    _opened(ok) { if (!ok) return; Files.load(AF ? AF.take() : ''); },
    load(text) {
      let d = null; try { d = JSON.parse(text); } catch (e) { }
      if (!d || d.app !== 'HeGu Craft' || typeof d.world !== 'string') { alert('Esse arquivo não é um mundo do HeGu Craft.'); return false; }
      if (!Files.skipConfirm && !confirm('Abrir este mundo? Ele vai trocar o mundo que está no jogo agora.\n(Se quiser guardar o atual, salve antes.)')) return false;
      if (Net.role) Net.leave(true);
      if (window.Game) window.Game.freezeSave();
      store('craftdex_world', d.world); store('minigu_state', d.state || '');
      if (d.hotbar) store('craftdex_hotbar', d.hotbar);
      if (d.bag) store('minigu_bag', d.bag);
      backToMyWorld();
      return true;
    },
  };
  window.Files = Files;

  // ---------- menu do jogo (☰) ----------
  const GameMenu = {
    open() {
      const m = $('#gMenuBox'); if (!m) return;
      const info = $('#gmInfo');
      if (info) { info.classList.toggle('hidden', !Net.role); info.innerHTML = Net.role === 'host' ? `👥 Sua sala • ${Net.peers.size + 1} jogando${Net.ip ? `<br>Número da sala: <b>${Net.ip}</b>` : ''}` : Net.role ? `👥 Sala de ${esc(Net.hostName)} • ${Net.peers.size + 1} jogando` : ''; }
      $('#gmRoom').textContent = Net.role ? (Net.role === 'host' ? '🚪 Fechar a sala' : '🚪 Sair da sala') : '👥 Jogar junto';
      $('#gmClear').classList.toggle('hidden', Net.role === 'guest');
      $('#gmPvp').classList.toggle('hidden', Net.role !== 'host');
      $('#gmPvp').textContent = Net.pvp ? '🕊️ Desligar batalha' : '⚔️ Ligar batalha';
      m.classList.add('open');
    },
    close() { const m = $('#gMenuBox'); if (m) m.classList.remove('open'); },
  };
  window.GameMenu = GameMenu;
  function bindMenu() {
    $('#gmClose').onclick = GameMenu.close;
    $('#gmSave').onclick = () => { GameMenu.close(); Files.save(); };
    $('#gmOpen').onclick = () => { GameMenu.close(); Files.open(); };
    $('#gmRoom').onclick = () => { GameMenu.close(); if (Net.role) Net.askLeave(); else window.CraftDex.go('multi'); };
    $('#gmSkin').onclick = () => { GameMenu.close(); renderSkins($('#gSkins'), nm => { $('#skinBox').classList.remove('open'); toast('Agora você é o ' + nm + '!'); }); $('#skinBox').classList.add('open'); };
    $('#skinClose').onclick = () => $('#skinBox').classList.remove('open');
    $('#gmPvp').onclick = () => { GameMenu.close(); Net.pvp = !Net.pvp; store('mp_pvp', Net.pvp ? '1' : '0'); window.Game.netSetPvp(Net.pvp); send({ t: 'cfg', pvp: Net.pvp }); badge(); };
    $('#gmClear').onclick = () => { GameMenu.close(); window.__gameClear && window.__gameClear(); };
  }

  window.addEventListener('DOMContentLoaded', () => { });
  document.addEventListener('readystatechange', () => { });
  window.Net = Net;
  setTimeout(() => { try { bindScreen(); bindMenu(); } catch (e) { } }, 0);
  window.addEventListener('pagehide', () => { if (Net.role) send({ t: 'bye' }); });
})();
