/* HeGu Craft — app principal: busca, cards, construções e navegação. */
(function () {
  'use strict';
  const PA = window.PixelArt, ITEMS = window.ITEMS, BUILDS = window.BUILDS;
  const $ = s => document.querySelector(s);
  const byId = {}; ITEMS.forEach(i => byId[i.id] = i);

  // ---------------- navegação ----------------
  const stack = ['home'];
  function show(id) {
    document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === id));
    if (id === 'game') window.Game.open(pendingGame); else window.Game.close();
    if (window.Net) { if (id === 'multi') window.Net.openScreen(); else window.Net.closeScreen(); }
    pendingGame = null;
  }
  let pendingGame = null;
  function go(id) { if (stack[stack.length - 1] !== id) stack.push(id); show(id); }
  function back() {
    if (stack[stack.length - 1] === 'game') {
      const dlg = document.querySelector('#mpDialog.open'); if (dlg) return true;
      const gm = document.querySelector('#gMenuBox.open, #skinBox.open'); if (gm) { gm.classList.remove('open'); return true; }
      if (window.Game.closeInventory()) return true;
    }
    if (stack.length > 1) { stack.pop(); show(stack[stack.length - 1]); return true; }
    if ($('#q').value) { $('#q').value = ''; runSearch(''); return true; }
    return false;
  }
  window.appBack = back;
  document.querySelectorAll('[data-back]').forEach(b => b.onclick = () => back());
  // botão voltar do navegador (útil fora do Android)
  window.addEventListener('keydown', e => { if (e.key === 'Escape') back(); });

  // ---------------- texto / busca ----------------
  const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]+/g, ' ');
  const STOP = new Set('a o e de da do das dos um uma uns umas que para pra pro com sem em no na nos nas os as eu me meu minha quero queria qual quais como onde se ser e um uns tem ter faz fazer serve usado usar usa coisa coisas algo item elemento bloco blocos minecraft jogo achar encontrar procurar procuro preciso do isso esse essa este esta por mais muito bem tipo'.split(' '));
  const KEEP_WHEN_ALONE = new Set(['bloco', 'blocos']);
  function stem(w) { if (w.length > 4 && /oes$/.test(w)) return w.slice(0, -3) + 'ao'; if (w.length > 4 && /aes$/.test(w)) return w.slice(0, -3) + 'ao'; if (w.length > 4 && /ns$/.test(w)) return w.slice(0, -2) + 'm'; if (w.length > 4 && /res$|zes$|les$/.test(w)) return w.slice(0, -2); if (w.length > 3 && /s$/.test(w)) w = w.slice(0, -1); if (w.length > 3 && /[ao]$/.test(w)) w = w.slice(0, -1); return w; }
  function tokens(s, keepAll) { return norm(s).split(/\s+/).filter(w => w && (keepAll || !STOP.has(w))).map(stem); }

  // sinônimos / intenção -> palavras do índice
  const SYN = { pular: 'pula quicar', pulo: 'pula quicar', quica: 'quicar pula', voar: 'voar planar voo elitros foguete', voando: 'voar', asa: 'asas elitros', luz: 'luz iluminar', iluminar: 'luz', escuro: 'luz', cavar: 'cavar minerar escavar', minerar: 'minerar picareta', quebrar: 'minerar cavar', matar: 'arma lutar', lutar: 'arma combate', atacar: 'arma', longe: 'distancia', distancia: 'distancia', proteger: 'protecao defesa armadura', protecao: 'protecao defesa', explodir: 'explosivo explosao', explode: 'explosivo explosao', explosao: 'explosivo', pula: 'pula quicar', voa: 'voar planar', ilumina: 'luz', brilha: 'luz brilhante', bomba: 'explosivo tnt', guardar: 'armazenar guardar', armazenar: 'guardar armazenar', comer: 'comida fome', fome: 'comida fome', comida: 'comida', cortar: 'cortar machado', arvore: 'madeira arvore', madeira: 'madeira', agua: 'agua', fogo: 'fogo', portal: 'portal', dormir: 'dormir cama', noite: 'noite dormir', teleporte: 'teletransporte', teletransportar: 'teletransporte', encantar: 'encantar', pocao: 'pocao', cavalo: 'montar cavalo', montar: 'montar', trem: 'trilho carrinho', energia: 'redstone energia', eletrico: 'redstone', maquina: 'maquina redstone automatico', automatico: 'automatico', plantar: 'plantar fazenda', fazenda: 'fazenda plantar', dinheiro: 'comercio esmeralda', vender: 'comercio', trocar: 'comercio troca', verde: 'verde', azul: 'azul', vermelho: 'vermelho', amarelo: 'amarelo', roxo: 'roxo', preto: 'preto', branco: 'branco', laranja: 'laranja', cinza: 'cinza', marrom: 'marrom', dourado: 'dourado ouro', transparente: 'transparente', vidro: 'vidro', cai: 'gravidade cai', gravidade: 'gravidade', grudento: 'grudento aderente gosma', gruda: 'grudento aderente', pegajoso: 'grudento gosma', empurrar: 'empurrar pistao', puxar: 'puxar aderente', sensor: 'sensor detectar', detectar: 'detectar sensor', ferramenta: 'ferramenta', arma: 'arma', armadura: 'armadura protecao', craftar: 'craft criar', criar: 'craft criar', fabricar: 'craft', forno: 'fornalha cozinhar', cozinhar: 'cozinhar fornalha', derreter: 'derreter fornalha', pescar: 'pescar peixe', peixe: 'pescar', mapa: 'mapa', direcao: 'direcao norte', norte: 'direcao', raro: 'raro', valioso: 'valioso raro', forte: 'forte resistente', resistente: 'resistente', duro: 'resistente duro', mob: 'mob', animal: 'animal', cachorro: 'lobo domar', lobo: 'lobo domar', gato: 'gato', ovelha: 'ovelha la', vaca: 'vaca couro', aranha: 'aranha linha', creeper: 'creeper', zumbi: 'zumbi', esqueleto: 'esqueleto', enderman: 'enderman', nether: 'nether', end: 'end', dragao: 'dragao end', viver: 'vida', vida: 'vida cura', curar: 'cura', morte: 'morte', morrer: 'morte vida', sobreviver: 'vida', foguete: 'foguete voar fogos', fogos: 'fogos foguete', casa: 'casa construcao', porta: 'porta', janela: 'janela vidro', chao: 'chao', parede: 'construcao', telhado: 'construcao', bau: 'bau guardar', mochila: 'portatil', subir: 'subir', escada: 'subir', descer: 'descer', mina: 'mina mineracao', caverna: 'caverna', diamante: 'diamante', ferro: 'ferro', ouro: 'ouro', pedra: 'pedra', terra: 'terra' };

  // índice
  const IDX = ITEMS.map(it => {
    const f = {
      n: tokens(it.n, true), en: tokens(it.en, true), k: tokens(it.k), c: tokens(it.cat),
      d: tokens(it.d), a: tokens(it.at.map(a => a.join(' ')).join(' ')), x: tokens(it.ob.join(' ') + ' ' + it.di.join(' ')),
    };
    const sets = {}; for (const key in f) sets[key] = new Set(f[key]);
    return { it, f, sets, nn: norm(it.n), nen: norm(it.en) };
  });
  const W = { n: 12, en: 7, k: 6, c: 3, d: 2.2, a: 1.2, x: 0.6 };

  function lev(a, b) { if (Math.abs(a.length - b.length) > 1) return 9; const m = []; for (let i = 0; i <= a.length; i++) { m[i] = [i]; } for (let j = 1; j <= b.length; j++) m[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return m[a.length][b.length]; }

  function search(q) {
    const raw = norm(q).trim();
    if (!raw) return [];
    let qt = tokens(q);
    if (!qt.length) qt = tokens(q, true).filter(w => KEEP_WHEN_ALONE.has(w) || w.length > 2);
    // expande sinônimos (peso menor)
    const exp = [];
    qt.forEach(t => { const s = SYN[t]; if (s) s.split(' ').map(stem).forEach(w => { if (!qt.includes(w)) exp.push(w); }); });
    const results = IDX.map(e => {
      let score = 0, matched = 0;
      const scoreTok = (t, mult) => {
        let best = 0;
        for (const key in W) {
          const set = e.sets[key];
          if (set.has(t)) { best = Math.max(best, W[key]); continue; }
          if (t.length >= 3) {
            for (const w of set) {
              if (t.length >= 4 && w.startsWith(t) && w.length - t.length <= 3) { best = Math.max(best, W[key] * 0.7); continue; }
              if (w.length >= 5 && t.startsWith(w) && t.length - w.length <= 2) { best = Math.max(best, W[key] * 0.4); continue; }
              if (t.length >= 5 && w.length >= 5 && t.slice(0, 5) === w.slice(0, 5)) { best = Math.max(best, W[key] * 0.5); continue; }
              if (t.length >= 6 && (key === 'n' || key === 'k' || key === 'en') && lev(t, w) <= 1) { best = Math.max(best, W[key] * 0.55); }
            }
          }
        }
        if (best > 0) matched += mult;
        return best * mult;
      };
      qt.forEach(t => score += scoreTok(t, 1));
      exp.forEach(t => score += scoreTok(t, 0.45));
      if (e.nn === raw || e.nen === raw) score += 60;
      else if (raw.length >= 3 && e.nn.startsWith(raw)) score += 25;
      else if ((' ' + raw + ' ').includes(' ' + e.nn + ' ')) score += (e.nn.includes(' ') || qt.length <= 2) ? 25 : 6;
      // cobertura: favorece itens que batem com mais palavras da descrição
      if (qt.length > 1) score *= 0.15 + 0.85 * Math.min(1, matched / qt.length);
      if (/\bbloco\b/.test(raw) && e.it.ic.startsWith('b:')) score += 3;
      return { it: e.it, score };
    }).filter(r => r.score > 0.9).sort((a, b) => b.score - a.score);
    if (!results.length) return [];
    const top = results[0].score;
    return results.filter(r => r.score >= top * 0.22).slice(0, 12);
  }

  // ---------------- home ----------------
  const CATS = ['Todos', ...new Set(ITEMS.map(i => i.cat))];
  let curCat = 'Todos';
  function tileHTML(it, best) {
    return `<button class="tile${best ? ' best' : ''}" data-id="${it.id}"><div class="ic"><img src="${PA.iconURL(it.ic, 64)}" alt=""></div><b>${it.n}</b></button>`;
  }
  function renderList(list, title, highlightFirst) {
    $('#resTitle').textContent = title;
    $('#results').innerHTML = list.map((it, i) => tileHTML(it, highlightFirst && i === 0)).join('');
    $('#noRes').classList.toggle('hidden', list.length > 0);
    $('#results').querySelectorAll('.tile').forEach((t, i) => { t.style.animationDelay = Math.min(i * 18, 300) + 'ms'; t.onclick = () => openItem(t.dataset.id); });
  }
  function renderCats() {
    $('#cats').innerHTML = CATS.map(c => `<button class="${c === curCat ? 'on' : ''}" data-c="${c}">${c}</button>`).join('');
    $('#cats').querySelectorAll('button').forEach(b => b.onclick = () => { curCat = b.dataset.c; $('#q').value = ''; renderCats(); browse(); });
  }
  function browse() {
    const list = curCat === 'Todos' ? ITEMS : ITEMS.filter(i => i.cat === curCat);
    renderList(list, curCat === 'Todos' ? `Todos os ${ITEMS.length} elementos` : `${curCat} (${list.length})`);
  }
  function runSearch(q) {
    if (!norm(q).trim()) { browse(); return; }
    const r = search(q);
    curCat = 'Todos'; renderCats();
    renderList(r.map(x => x.it), r.length ? `Resultados para "${q.trim()}"` : `Nada para "${q.trim()}"`, true);
  }
  let deb;
  $('#q').addEventListener('input', e => { clearTimeout(deb); deb = setTimeout(() => runSearch(e.target.value), 220); });
  $('#searchForm').addEventListener('submit', e => { e.preventDefault(); $('#q').blur(); runSearch($('#q').value); });
  const EX = ['bloco verde que pula', 'arma de longe', 'fazer portal', 'algo para voar', 'iluminar caverna', 'ferramenta para cavar', 'comida que cura', 'detectar com redstone', 'guardar itens'];
  $('#examples').innerHTML = EX.map(e => `<button>${e}</button>`).join('');
  $('#examples').querySelectorAll('button').forEach(b => b.onclick = () => { $('#q').value = b.textContent; runSearch(b.textContent); });

  // ícones da home
  (function () {
    const c = $('#logoBlock'), x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(window.Minigu.sprite(1), 0, 0);
    $('#searchIcon').src = PA.iconURL('i:lupa:#9a9a9a', 32);
    $('#icBuilds').src = PA.iconURL('b:bricks', 48);
    $('#icGame').src = window.Minigu.face(3).toDataURL();
  })();

  // ---------------- detalhe ----------------
  const GAME_KEY = { tocha: 'torch', tocha_redstone: 'redstonetorch', isqueiro: 'tool:isqueiro', carvao: 'tool:carvao', lampada: 'lampoff', alavanca: 'lever', fornalha: 'furnace', redstone: 'redstonedust', balde_agua: 'tool:balde_agua', balde: 'tool:balde', balde_lava: 'tool:balde_lava', agua: 'tool:balde_agua', lava: 'tool:balde_lava', placa: 'sign', escada_mao: 'ladder', papoula: 'flower', muda: 'sapling', bloco_neve: 'snow', feno: 'hay', concreto: 'whiteconcrete', escadas: 'stairs_wood', escada_pedra: 'stairs_stone', laje: 'stone', placa_pressao: 'pressplate', placa_pressao_madeira: 'pressplate_wood', alcapao: 'trapdoor', moldura_end: 'endframe', portal_end: 'endframe', laser: 'magic:laser', varinha_fogo: 'magic:fogo', varinha_gelo: 'magic:gelo', trovao: 'magic:trovao', picareta_magica: 'magic:picareta', cajado_teleporte: 'magic:teleporte', botas_saltitantes: 'magic:botas', capa_voadora: 'magic:capa', pocao_cura: 'magic:cura', amuleto: 'magic:amuleto', espada_infinita: 'magic:espada', trilho: 'rail', trilho_energizado: 'poweredrail', trilho_parada: 'brakerail', carrinho: 'tool:carrinho' };
  const gameKey = it => GAME_KEY[it.id] || (it.ic.startsWith('b:') ? it.ic.slice(2) : null);
  const placeable = it => { const k = gameKey(it); return !!k && (window.Game.PALETTE.includes(k) || k.startsWith('magic:')); };
  const NAME_IDX = ITEMS.map(i => ({ id: i.id, re: new RegExp('\\b' + norm(i.n).replace(/ /g, '\\s') + 's?\\b') }));
  function related(it) {
    const txt = norm([it.d, ...it.ob, ...it.di, ...it.at.map(a => a[1])].join(' '));
    const out = [];
    NAME_IDX.forEach(n => { if (n.id !== it.id && n.re.test(txt)) out.push(n.id); });
    if (out.length < 3) ITEMS.filter(i => i.cat === it.cat && i.id !== it.id && !out.includes(i.id)).slice(0, 4 - out.length).forEach(i => out.push(i.id));
    return out.slice(0, 8);
  }
  function openItem(id) {
    const it = byId[id]; if (!it) return;
    $('#dCat').textContent = it.cat.toUpperCase();
    $('#dImg').src = PA.iconURL(it.ic, 168);
    $('#dName').textContent = it.n;
    $('#dEn').textContent = 'em inglês: ' + it.en;
    $('#dDesc').textContent = it.d;
    $('#dAttrs').innerHTML = it.at.map(a => `<tr><td>${a[0]}</td><td>${a[1]}</td></tr>`).join('');
    $('#dObt').innerHTML = it.ob.map(o => `<li>${o}</li>`).join('');
    $('#dTips').innerHTML = it.di.map(o => `<li>${o}</li>`).join('');
    const rel = related(it);
    $('#dRel').innerHTML = rel.map(r => `<button data-id="${r}"><img src="${PA.iconURL(byId[r].ic, 32)}">${byId[r].n}</button>`).join('');
    $('#dRel').querySelectorAll('button').forEach(b => b.onclick = () => { stack.pop(); openItem(b.dataset.id); });
    $('#dRelWrap').classList.toggle('hidden', !rel.length);
    const can = placeable(it);
    $('#dTry').classList.toggle('hidden', !can);
    $('#dTry').onclick = () => { pendingGame = { block: gameKey(it) }; go('game'); };
    go('detail');
    $('#detail .dscroll').scrollTop = 0;
  }

  // ---------------- construções ----------------
  function isoPreview(canvas, model) {
    const s = 26;
    let pts = model.map(b => ({ b, sx: (b[0] - b[2]) * s / 2, sy: (b[0] + b[2]) * s / 4 - b[1] * s / 2 }));
    const minX = Math.min(...pts.map(p => p.sx)), maxX = Math.max(...pts.map(p => p.sx)) + s;
    const minY = Math.min(...pts.map(p => p.sy)), maxY = Math.max(...pts.map(p => p.sy)) + s;
    const w = Math.ceil(maxX - minX) + 8, h = Math.ceil(maxY - minY) + 8;
    canvas.width = w; canvas.height = h;
    const x = canvas.getContext('2d'); x.imageSmoothingEnabled = false;
    pts.sort((p, q) => (p.b[0] + p.b[2]) - (q.b[0] + q.b[2]) || p.b[1] - q.b[1]);
    pts.forEach(p => {
      const bl = PA.BLOCKS[p.b[3]] || {};
      const img = PA.icon('b:' + p.b[3], s);
      const dx = p.sx - minX + 4, dy = p.sy - minY + 4;
      if (bl.shape === 'flat' || bl.shape === 'rail') { x.save(); x.globalAlpha = .9; x.drawImage(img, dx + s * .2, dy + s * .55, s * .6, s * .3); x.restore(); }
      else if (bl.shape === 'button') x.drawImage(img, dx + s * .35, dy + s * .55, s * .3, s * .3);
      else if (bl.shape === 'torch' || bl.shape === 'cross') x.drawImage(img, dx, dy, s, s);
      else { if (bl.liquid) x.globalAlpha = .75; x.drawImage(img, dx, dy); x.globalAlpha = 1; }
    });
    const box = canvas.parentElement.getBoundingClientRect();
    const k = Math.min((box.width - 16) / w, (box.height - 16) / h, 2.2);
    canvas.style.width = Math.floor(w * k) + 'px'; canvas.style.height = Math.floor(h * k) + 'px';
  }

  function renderBuilds() {
    $('#buildList').innerHTML = BUILDS.map((b, i) => `<button class="bcard" data-i="${i}"><div class="num">${i + 1}</div><img src="${PA.iconURL(b.icon, 64)}"><div><b>${b.nome}</b><span>${b.sub}</span><em>${b.nivel} • ${b.tempo}</em></div></button>`).join('');
    $('#buildList').querySelectorAll('.bcard').forEach(c => c.onclick = () => openBuild(+c.dataset.i));
  }
  function openBuild(i) {
    const b = BUILDS[i];
    $('#bdCrumb').textContent = 'CONSTRUÇÃO ' + (i + 1) + '/' + BUILDS.length;
    $('#bdName').textContent = b.nome;
    $('#bdMeta').innerHTML = `<span>Dificuldade: ${b.nivel}</span><span>⏱ ${b.tempo}</span>`;
    $('#bdIntro').textContent = b.intro;
    $('#bdMat').innerHTML = b.materiais.map(m => {
      const it = m[0] && byId[m[0]];
      return `<li class="${it ? 'link' : ''}" data-id="${it ? it.id : ''}">${it ? `<img src="${PA.iconURL(it.ic, 32)}">` : '<span style="width:30px;text-align:center">•</span>'}${m[1]}</li>`;
    }).join('');
    $('#bdMat').querySelectorAll('li.link').forEach(li => li.onclick = () => openItem(li.dataset.id));
    $('#bdSteps').innerHTML = b.passos.map(p => `<li>${p}</li>`).join('');
    $('#bdTips').innerHTML = b.dicas.map(p => `<li>${p}</li>`).join('');
    $('#bdShow').onclick = () => { pendingGame = { build: b, mode: 'show' }; go('game'); };
    $('#bdGuide').onclick = () => { pendingGame = { build: b, mode: 'guide' }; go('game'); };
    go('buildDetail');
    $('#buildDetail .dscroll').scrollTop = 0;
    requestAnimationFrame(() => isoPreview($('#bdCanvas'), b.model()));
  }

  // música
  const syncMusic = on => ['#musicHome', '#gMusic'].forEach(s => { const b = $(s); if (b) { b.textContent = on ? '🔊' : '🔇'; b.classList.toggle('off', !on); } });
  $('#musicHome').onclick = () => window.Music.toggle();
  $('#gMusic').onclick = () => window.Music.toggle();
  window.Music.onChange(syncMusic); syncMusic(window.Music.isOn());
  window.Music.tryAutoStart();

  $('#btnBuilds').onclick = () => go('builds');
  $('#btnGame').onclick = () => go('game');
  $('#btnMulti').onclick = () => go('multi');
  function play(opts) { pendingGame = opts || null; if (stack[stack.length - 1] === 'game') { stack.pop(); } go('game'); }

  renderCats(); browse(); renderBuilds();
  window.CraftDex = { search, openItem, openBuild, go, play };
  try { if (sessionStorage.getItem('mc_autogame')) { sessionStorage.removeItem('mc_autogame'); setTimeout(() => go('game'), 50); } } catch (e) { }
})();
