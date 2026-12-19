/* HeGu Craft — mochila de itens, mesa de trabalho (receitas) e fornalha. */
(function () {
  'use strict';
  const PA = window.PixelArt;

  // ---------- itens ----------
  const IT = {
    tronco: ['Tronco', 'b:log'], tabuas: ['Tábuas', 'b:planks'], graveto: ['Graveto', 'i:stick:#8a6236'],
    carvao: ['Carvão', 'i:dust:#2a2a2a'], carvao_vegetal: ['Carvão vegetal', 'i:dust:#4a3424'],
    pedregulho: ['Pedregulho', 'b:cobblestone'], pedra: ['Pedra', 'b:stone'],
    ferro_bruto: ['Ferro bruto', 'i:scrap:#c8a088'], ferro: ['Barra de ferro', 'i:ingot:#d8d8d8'],
    ouro_bruto: ['Ouro bruto', 'i:scrap:#e8c040'], ouro: ['Barra de ouro', 'i:ingot:#f5d53a'],
    cobre_bruto: ['Cobre bruto', 'i:scrap:#d88a60'], cobre: ['Barra de cobre', 'i:ingot:#e0763c'],
    diamante: ['Diamante', 'i:gem:#5decf5'], esmeralda: ['Esmeralda', 'i:gem:#17dd62'], redstone: ['Pó de redstone', 'i:dust:#e01a10'], lapis: ['Lápis-lazúli', 'i:gem:#2a4ec0'],
    areia: ['Areia', 'b:sand'], vidro: ['Vidro', 'b:glass'], cascalho: ['Cascalho', 'b:gravel'], pederneira: ['Pederneira', 'i:shard:#3a3a3a'],
    terra: ['Terra', 'b:dirt'], la: ['Lã', 'b:wool'], trigo: ['Trigo', 'i:stick:#d8b84a'], cana: ['Cana-de-açúcar', 'b:sugarcane'], papel: ['Papel', 'i:paper:#f2ead6'],
    obsidiana: ['Obsidiana', 'b:obsidian'], mesa: ['Mesa de trabalho', 'b:craftingtable'], fornalha: ['Fornalha', 'b:furnace'], bau: ['Baú', 'b:chest'],
    tocha: ['Tocha', 'i:torch:#8a6236:#ffd23a'], pao: ['Pão', 'i:bread:#c98a3a'], cama: ['Cama', 'i:bed:#d02a2a'],
    isqueiro: ['Isqueiro', 'i:flintsteel:#d8d8d8'], balde: ['Balde', 'i:bucket:#d8d8d8'], escudo: ['Escudo', 'i:shield:#a08050'],
    bloco_ferro: ['Bloco de ferro', 'b:ironblock'], bloco_diamante: ['Bloco de diamante', 'b:diamondblock'],
    gosma: ['Gosma', 'i:ball:#b070ff'], cristal: ['Cristal', 'i:shard:#5af0ff'], asa: ['Asa de morcego', 'i:leather:#5a4a6a'], nucleo: ['Núcleo de golem', 'i:orb:#b040ff'],
    pedra_end: ['Pedra do End', 'b:endstone'], netherrack: ['Netherrack', 'b:netherrack'], quartzo: ['Quartzo do Nether', 'i:shard:#efe9e2'], po_luminoso: ['Pó luminoso', 'i:dust:#ffd86a'],
    purpura: ['Púrpura', 'b:purpur'], areia_almas: ['Areia das almas', 'b:soulsand'], basalto: ['Basalto', 'b:basalt'], cristal_end: ['Cristal do End', 'i:gem:#ff70ff'],
    placa_pressao: ['Placa de pressão', 'b:pressplate'], placa_madeira: ['Placa de pressão de madeira', 'b:pressplate_wood'], alcapao: ['Alçapão', 'b:trapdoor'],
    escada_madeira: ['Escada de madeira', 'b:stairs_wood'], escada_pedra: ['Escada de pedra', 'b:stairs_stone'],
  };
  const MATS = [['madeira', 'tabuas', 1, '#b08a52', 'de madeira'], ['pedra', 'pedregulho', 2, '#9a9a9a', 'de pedra'], ['ferro', 'ferro', 3, '#e8e8e8', 'de ferro'], ['diamante', 'diamante', 4, '#5decf5', 'de diamante']];
  const TOOLS = [['picareta', 'Picareta', 'pickaxe', ['MMM', ' G ', ' G ']], ['machado', 'Machado', 'axe', ['MM', 'MG', ' G']], ['pa', 'Pá', 'shovel', ['M', 'G', 'G']], ['espada', 'Espada', 'sword', ['M', 'M', 'G']]];
  const TIER = {};
  MATS.forEach(m => TOOLS.forEach(t => { const id = t[0] + '_' + m[0]; IT[id] = [t[1] + ' ' + m[4], 'i:' + t[2] + ':' + m[3]]; if (t[0] === 'picareta') TIER[id] = m[2]; }));
  const TIER_NAME = ['mão', 'picareta de madeira', 'picareta de pedra', 'picareta de ferro', 'picareta de diamante'];

  // ---------- receitas (mesa de trabalho) ----------
  const RECIPES = [];
  function R(out, n, pat, key, cat) {
    const need = {}; pat.join('').split('').forEach(c => { if (c !== ' ') need[key[c]] = (need[key[c]] || 0) + 1; });
    RECIPES.push({ out, n, pat, key, need, cat: cat || 'Básico' });
  }
  R('tabuas', 4, ['T'], { T: 'tronco' });
  R('graveto', 4, ['T', 'T'], { T: 'tabuas' });
  R('mesa', 1, ['TT', 'TT'], { T: 'tabuas' });
  R('tocha', 4, ['C', 'G'], { C: 'carvao', G: 'graveto' });
  R('tocha', 4, ['C', 'G'], { C: 'carvao_vegetal', G: 'graveto' });
  R('fornalha', 1, ['PPP', 'P P', 'PPP'], { P: 'pedregulho' });
  R('bau', 1, ['TTT', 'T T', 'TTT'], { T: 'tabuas' });
  MATS.forEach(m => TOOLS.forEach(t => R(t[0] + '_' + m[0], 1, t[3], { M: m[1], G: 'graveto' }, 'Ferramentas e armas')));
  R('isqueiro', 1, ['F ', ' P'], { F: 'ferro', P: 'pederneira' }, 'Ferramentas e armas');
  R('balde', 1, ['F F', ' F '], { F: 'ferro' }, 'Ferramentas e armas');
  R('escudo', 1, ['TFT', 'TTT', ' T '], { T: 'tabuas', F: 'ferro' }, 'Ferramentas e armas');
  R('cama', 1, ['LLL', 'TTT'], { L: 'la', T: 'tabuas' });
  R('pao', 1, ['WWW'], { W: 'trigo' });
  R('escada_madeira', 4, ['T  ', 'TT ', 'TTT'], { T: 'tabuas' });
  R('placa_pressao', 1, ['PP'], { P: 'pedra' });
  R('placa_madeira', 1, ['TT'], { T: 'tabuas' });
  R('alcapao', 2, ['TTT', 'TTT'], { T: 'tabuas' });
  R('escada_pedra', 4, ['P  ', 'PP ', 'PPP'], { P: 'pedregulho' });
  R('papel', 3, ['CCC'], { C: 'cana' });
  R('bloco_ferro', 1, ['FFF', 'FFF', 'FFF'], { F: 'ferro' });
  R('bloco_diamante', 1, ['DDD', 'DDD', 'DDD'], { D: 'diamante' });

  // ---------- fornalha ----------
  const SMELT = { ferro_bruto: 'ferro', ouro_bruto: 'ouro', cobre_bruto: 'cobre', areia: 'vidro', pedregulho: 'pedra', tronco: 'carvao_vegetal' };
  const FUEL = [['carvao', 8], ['carvao_vegetal', 8], ['tronco', 1.5], ['tabuas', 1.5], ['graveto', 0.5]];

  // ---------- o que cada bloco solta ao quebrar: [item, nível da picareta, quantidade] ----------
  const DROP = {
    pressplate: ['placa_pressao'], pressplate_wood: ['placa_madeira'], trapdoor: ['alcapao'], trapdoor_open: ['alcapao'],
    stairs_wood: ['escada_madeira'], stairs_stone: ['escada_pedra', 1], blackstone: ['pedregulho', 1], bedrock: null,
    log: ['tronco'], birchlog: ['tronco'], planks: ['tabuas'], darkplanks: ['tabuas'], birchplanks: ['tabuas'],
    stone: ['pedregulho', 1], cobblestone: ['pedregulho', 1], deepslate: ['pedregulho', 1], stonebricks: ['pedregulho', 1],
    coalore: ['carvao', 1], ironore: ['ferro_bruto', 2], copperore: ['cobre_bruto', 2], lapisore: ['lapis', 2, 4],
    goldore: ['ouro_bruto', 3], diamondore: ['diamante', 3], emeraldore: ['esmeralda', 3], redstoneore: ['redstone', 3, 4],
    obsidian: ['obsidiana', 4], sand: ['areia'], redsand: ['areia'], gravel: ['cascalho'], dirt: ['terra'], grass: ['terra'], farmland: ['terra'],
    wool: ['la'], redwool: ['la'], bluewool: ['la'], yellowwool: ['la'], greenwool: ['la'], blackwool: ['la'],
    wheat: ['trigo'], sugarcane: ['cana'], craftingtable: ['mesa'], furnace: ['fornalha', 1], furnacelit: ['fornalha', 1], chest: ['bau'],
    torch: ['tocha'], coalblock: ['carvao', 1, 9], endstone: ['pedra_end', 1], netherrack: ['netherrack', 1], quartzore: ['quartzo', 1], glowstone: ['po_luminoso', 0, 3], purpur: ['purpura', 1], soulsand: ['areia_almas'], basalt: ['basalto', 1], beacon: ['cristal_end'], ironblock: ['bloco_ferro', 2], diamondblock: ['bloco_diamante', 3],
  };

  // ---------- estado ----------
  let bag = {}, fuelLeft = 0;
  try { const s = JSON.parse(localStorage.getItem('minigu_bag') || '{}');
    // dado corrompido não pode quebrar a mochila nem virar texto ("3" + 1 = "31")
    if (s && s.bag && typeof s.bag === 'object' && !Array.isArray(s.bag))
      for (const id in s.bag) { const n = Math.floor(+s.bag[id]); if (n > 0) bag[id] = n; }
    fuelLeft = Math.max(0, +((s && s.fuel) || 0)) || 0;
  } catch (e) { }
  const save = () => { try { localStorage.setItem('minigu_bag', JSON.stringify({ bag, fuel: fuelLeft })); } catch (e) { } };
  const has = (id, n) => (bag[id] || 0) >= (n || 1);
  const add = (id, n) => { bag[id] = (bag[id] || 0) + n; if (bag[id] <= 0) delete bag[id]; save(); listeners.forEach(f => f()); };
  const listeners = [];
  const name = id => IT[id] ? IT[id][0] : id;
  const icon = id => PA.iconURL(IT[id] ? IT[id][1] : 'i:orb:#999', 48);
  function bestTier() { let t = 0; for (const id in TIER) if (has(id)) t = Math.max(t, TIER[id]); return t; }
  function bestPickIcon() { let best = null, t = 0; for (const id in TIER) if (has(id) && TIER[id] > t) { t = TIER[id]; best = id; } return best ? IT[best][1] : null; }

  // quebrar bloco: devolve mensagem
  function onBreak(type, forceTier) {
    let d = DROP[type];
    if (type === 'gravel' && Math.random() < 0.35) d = ['pederneira'];
    if (type === 'leaves') { if (Math.random() < 0.3) { add('graveto', 1); return '+1 Graveto'; } return null; }
    if (type === 'glass') return 'O vidro quebrou e não caiu nada';
    if (!d) return null;
    const [item, tier = 0, n = 1] = d;
    if (Math.max(bestTier(), forceTier || 0) < tier) return `Precisa de ${TIER_NAME[tier]} para coletar ${name(item).toLowerCase()}!`;
    add(item, n);
    return `+${n} ${name(item)}`;
  }

  // ---------- UI ----------
  let ui, onEvent = () => { };
  function el(html) { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstChild; }
  function ensureUI() {
    if (ui) return;
    ui = el(`<div id="craftUI" class="cmodal"><div class="cbox"><div class="chead"><img id="cHeadIc"><b id="cTitle"></b><button class="gbtn" id="cClose">✕</button></div><div id="cBody" class="cbody"></div></div></div>`);
    document.getElementById('game').appendChild(ui);
    ui.querySelector('#cClose').onclick = close;
    ui.addEventListener('pointerdown', e => { if (e.target === ui) close(); });
  }
  function open(title, ic) { ensureUI(); ui.querySelector('#cTitle').textContent = title; ui.querySelector('#cHeadIc').src = PA.iconURL(ic, 48); ui.classList.add('open'); }
  function close() { if (ui) ui.classList.remove('open'); clearInterval(smeltTimer); smeltTimer = null; if (furnaceCb) furnaceCb(false); }
  const isOpen = () => !!ui && ui.classList.contains('open');

  function chip(id, need) { const ok = has(id, need); return `<span class="ing ${ok ? 'ok' : 'no'}"><img src="${icon(id)}">${bag[id] || 0}/${need}</span>`; }
  function grid(r) {
    const rows = r.pat.length, cols = Math.max(...r.pat.map(p => p.length));
    let h = '<div class="g3">';
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
      const ch = j < rows && i < cols ? (r.pat[j][i] || ' ') : ' ';
      h += `<i>${ch !== ' ' ? `<img src="${icon(r.key[ch])}">` : ''}</i>`;
    }
    return h + '</div>';
  }
  function openTable() {
    open('Mesa de trabalho', 'b:craftingtable');
    onEvent('table');
    renderTable();
  }
  function renderTable() {
    const can = r => Object.keys(r.need).every(id => has(id, r.need[id]));
    const cats = [...new Set(RECIPES.map(r => r.cat))];
    let h = `<p class="chint">Quebre blocos para coletar materiais. A receita aparece na grade 3x3, igual no jogo!</p>`;
    h += `<div class="ctabs"><button class="on" data-f="can">Posso criar</button><button data-f="all">Todas</button></div><div id="rList">`;
    cats.forEach(c => {
      const list = RECIPES.filter(r => r.cat === c);
      h += `<h4>${c}</h4>`;
      list.forEach((r, i) => {
        const idx = RECIPES.indexOf(r);
        h += `<div class="rec ${can(r) ? 'can' : 'cant'}">${grid(r)}<div class="arrow">➜</div><div class="rout"><img src="${icon(r.out)}"><b>${name(r.out)}${r.n > 1 ? ' ×' + r.n : ''}</b><div class="ings">${Object.keys(r.need).map(id => chip(id, r.need[id])).join('')}</div></div><button class="pbtn small ${can(r) ? 'green' : ''}" data-r="${idx}" ${can(r) ? '' : 'disabled'}>CRIAR</button></div>`;
      });
    });
    h += `</div><p class="cempty">Nada para criar ainda. Dica: coloque troncos do criativo e quebre com a mão para coletar madeira!</p>`;
    const body = ui.querySelector('#cBody'); body.innerHTML = h;
    const applyFilter = f => { body.querySelectorAll('.rec.cant').forEach(x => x.style.display = f === 'can' ? 'none' : ''); body.querySelectorAll('h4').forEach(hh => { let n = hh.nextElementSibling, any = false; while (n && n.classList.contains('rec')) { if (n.style.display !== 'none') any = true; n = n.nextElementSibling; } hh.style.display = any ? '' : 'none'; }); body.querySelector('.cempty').style.display = f === 'can' && !body.querySelector('.rec.can') ? '' : 'none'; };
    body.querySelectorAll('.ctabs button').forEach(b => b.onclick = () => { body.querySelectorAll('.ctabs button').forEach(x => x.classList.toggle('on', x === b)); tableFilter = b.dataset.f; applyFilter(b.dataset.f); });
    body.querySelectorAll('.ctabs button').forEach(x => x.classList.toggle('on', x.dataset.f === tableFilter));
    applyFilter(tableFilter);
    body.querySelectorAll('button[data-r]').forEach(b => b.onclick = () => {
      const r = RECIPES[+b.dataset.r];
      if (!Object.keys(r.need).every(id => has(id, r.need[id]))) return;
      Object.keys(r.need).forEach(id => add(id, -r.need[id]));
      add(r.out, r.n);
      if (window.Music) window.Music.sfx('step');
      onEvent('craft', r.out);
      const st = body.scrollTop; renderTable(); body.scrollTop = st;
      flash(`Criado: ${name(r.out)}${r.n > 1 ? ' ×' + r.n : ''}!`);
    });
  }
  let tableFilter = 'can';
  function flash(msg) { const f = el(`<div class="cflash">${msg}</div>`); ui.querySelector('.cbox').appendChild(f); setTimeout(() => f.remove(), 1400); }

  // ---------- fornalha ----------
  let smeltTimer = null, furnaceCb = null;
  function fuelInBag() { return FUEL.filter(f => has(f[0])); }
  function openFurnace(cb) {
    furnaceCb = cb;
    open('Fornalha', 'b:furnacelit');
    renderFurnace();
  }
  function renderFurnace(active, prog) {
    const items = Object.keys(SMELT).filter(id => has(id));
    const fuels = fuelInBag();
    let h = `<p class="chint">Coloque algo para cozinhar e use carvão ou madeira como combustível. Cada carvão cozinha 8 itens.</p>`;
    h += `<div class="fur"><div class="fslot"><small>Entrada</small><div id="fIn" class="fbox"></div></div><div class="farrow"><div class="fflame ${active ? 'on' : ''}">🔥</div><div class="fprog"><i style="width:${prog || 0}%"></i></div></div><div class="fslot"><small>Saída</small><div id="fOut" class="fbox"></div></div></div>`;
    h += `<div class="fuelline">Combustível: ${fuelLeft > 0 ? `<b>${(Math.round(fuelLeft * 10) / 10)} itens restantes</b>` : ''} ${fuels.map(f => `<span class="ing ok"><img src="${icon(f[0])}">${bag[f[0]]}</span>`).join('') || (fuelLeft > 0 ? '' : '<b class="bad">nenhum — quebre minério de carvão ou troncos</b>')}</div>`;
    h += `<h4>Escolha o que cozinhar</h4><div class="slist">`;
    if (!items.length) h += `<p class="cempty" style="display:block">Nada para cozinhar. Dá para cozinhar: ferro bruto → barra de ferro, areia → vidro, pedregulho → pedra, tronco → carvão vegetal.</p>`;
    items.forEach(id => { h += `<div class="srow"><img src="${icon(id)}"><span>${name(id)} <small>×${bag[id]}</small></span><b>➜</b><img src="${icon(SMELT[id])}"><span>${name(SMELT[id])}</span><button class="pbtn small" data-s="${id}" data-n="1">1</button><button class="pbtn small green" data-s="${id}" data-n="all">TODOS</button></div>`; });
    h += '</div>';
    const body = ui.querySelector('#cBody'); body.innerHTML = h;
    body.querySelectorAll('button[data-s]').forEach(b => b.onclick = () => startSmelt(b.dataset.s, b.dataset.n === 'all' ? bag[b.dataset.s] : 1));
  }
  function takeFuel() {
    // só consome se o combustível disponível alcança 1 item (1 graveto sozinho = 0,5: não some à toa)
    let total = fuelLeft;
    for (const [id, v] of FUEL) if (!(id === smelting)) total += (bag[id] || 0) * v;
    if (total < 1) return false;
    for (const [id, v] of FUEL) if (has(id) && !(id === smelting)) { add(id, -1); fuelLeft += v; return true; }
    return false;
  }
  let smelting = null;
  function startSmelt(id, n) {
    if (smeltTimer) return;
    smelting = id; let done = 0, p = 0;
    const step = () => {
      if (!has(id) || done >= n) { stop(); return; }
      if (fuelLeft < 1 && !takeFuel()) { stop('Acabou o combustível!'); return; }
      p += 10;
      renderFurnaceProgress(true, p, id);
      if (p >= 100) {
        p = 0; add(id, -1); add(SMELT[id], 1); fuelLeft -= 1; done++; save();
        if (window.Music) window.Music.sfx('click');
        onEvent('smelt', SMELT[id]);
      }
    };
    const stop = msg => { clearInterval(smeltTimer); smeltTimer = null; smelting = null; if (furnaceCb) furnaceCb(false); renderFurnace(false, 0); if (done) flash(`Pronto: ${done}× ${name(SMELT[id])}!`); else if (msg) flash(msg); };
    if (furnaceCb) furnaceCb(true);
    renderFurnaceProgress(true, 0, id);
    smeltTimer = setInterval(step, 120);
  }
  function renderFurnaceProgress(active, prog, id) {
    const fi = ui.querySelector('#fIn'), fo = ui.querySelector('#fOut');
    if (!fi) return;
    fi.innerHTML = has(id) ? `<img src="${icon(id)}"><em>${bag[id]}</em>` : '';
    fo.innerHTML = has(SMELT[id]) ? `<img src="${icon(SMELT[id])}"><em>${bag[SMELT[id]]}</em>` : '';
    ui.querySelector('.fprog i').style.width = prog + '%';
    ui.querySelector('.fflame').classList.toggle('on', active);
  }

  // ---------- mochila (meus itens) ----------
  function renderBag(container) {
    const ids = Object.keys(bag).filter(id => bag[id] > 0);
    container.innerHTML = (ids.length ? ids.map(id => `<div class="islot itm"><img src="${icon(id)}"><span>${name(id)}</span><em>${bag[id]}</em></div>`).join('') : '') +
      `<p class="cempty" style="display:block;grid-column:1/-1">${ids.length ? '' : 'Mochila vazia. '}Quebre blocos (segure o dedo) para coletar. Toque na <b>mesa de trabalho</b> para criar ferramentas e na <b>fornalha</b> para cozinhar.<br>Sua ferramenta de mineração: <b>${TIER_NAME[bestTier()]}</b>.</p>`;
  }

  window.Craft = {
    onBreak, openTable, openFurnace, close, isOpen, bestTier, bestPickIcon, renderBag,
    onChange: f => listeners.push(f), setEventHandler: f => { onEvent = f; },
    _bag: () => bag, _give: (id, n) => add(id, n), _reset: () => { bag = {}; fuelLeft = 0; save(); }, RECIPES, IT,
  };
})();
