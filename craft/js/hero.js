/* HeGu Craft — o herói de quem joga: nome e aparência escolhidos no primeiro uso. */
(function () {
  'use strict';
  const K = 'hegu_hero';
  let h = null;
  try { h = JSON.parse(localStorage.getItem(K) || 'null'); } catch (e) { }
  const SKINS = [['#f0c3a2', '#dca484'], ['#dca07c', '#c0825f'], ['#b07752', '#93603f'], ['#7a4b32', '#603826']];
  const HAIRS = [['#2a1b14', '#46302a'], ['#6b4423', '#85582f'], ['#d9b25a', '#c49a3e'], ['#141414', '#2e2e2e'], ['#b5452b', '#cf5a3c']];
  const SHIRTS = [['#d61f26', '#1f4f8a'], ['#1e88e5', '#fdd835'], ['#43a047', '#f4f4f2'], ['#8e24aa', '#ff7043']];
  const pick = (a, i) => a[Math.max(0, Math.min(a.length - 1, i | 0))];
  function apply(C, o) {
    o = o || {};
    const sk = pick(SKINS, o.skin), hr = pick(HAIRS, o.hair), sh = pick(SHIRTS, o.shirt);
    C.S = sk[0]; C.s = sk[1]; C.H = hr[0]; C.h = hr[1]; C.R = sh[0]; C.K = sh[1];
  }
  // nome limpo: sem < > & " ' ` (evita quebrar textos montados em HTML)
  const clean = s => String(s || '').replace(/[<>&"'`]/g, '').replace(/\s+/g, ' ').trim().slice(0, 12);
  window.HN = () => clean(h && h.name) || 'Herói';
  window.Hero = { get: () => h, apply, SKINS, HAIRS, SHIRTS, open: openSetup };

  function css() {
    if (document.getElementById('heroCss')) return;
    const st = document.createElement('style'); st.id = 'heroCss';
    st.textContent = `
#heroSetup{position:fixed;inset:0;z-index:9999;background:rgba(10,8,6,.92);display:flex;align-items:center;justify-content:center;padding:14px}
#heroSetup .hbox{background:#c6c6c6;color:#222;border:4px solid #000;box-shadow:inset -4px -4px 0 #555,inset 4px 4px 0 #fff;max-width:420px;width:100%;max-height:96vh;overflow:auto;padding:14px 16px}
#heroSetup h2{font-family:'Px',monospace;font-size:15px;margin:2px 0 10px;line-height:1.5}
#heroSetup .hrow{display:flex;gap:14px;align-items:flex-start}
#heroSetup .hprev{background:#2a1f15;border:3px solid #000;padding:6px;flex:none}
#heroSetup label{display:block;margin:8px 0 4px}
#heroSetup input{font:inherit;font-size:22px;width:100%;padding:6px 8px;border:3px solid #000;background:#fff;color:#111}
#heroSetup .sw{display:flex;flex-wrap:wrap;gap:6px}
#heroSetup .sw button{width:34px;height:34px;border:3px solid #000;padding:0}
#heroSetup .sw button.on{outline:3px solid #ffd23a;outline-offset:1px}
#heroSetup .tg button{font:inherit;font-size:20px;padding:4px 10px;border:3px solid #000;background:#8b8b8b;color:#fff}
#heroSetup .tg button.on{background:#3a6ed8}
#heroSetup .go{margin-top:14px;width:100%;font-family:'Px',monospace;font-size:14px;padding:12px;border:3px solid #000;background:#5d9e3a;color:#fff;box-shadow:inset -3px -3px 0 #2f5a1a,inset 3px 3px 0 #8fce64}
#heroSetup .hint{font-size:18px;color:#444;margin:6px 0 0}`;
    document.head.appendChild(st);
  }
  function openSetup(first) {
    css();
    const o = Object.assign({ name: '', skin: 0, hair: 0, shirt: 0, long: false }, h || {});
    const box = document.createElement('div'); box.id = 'heroSetup';
    const sw = (key, arr) => `<div class="sw" data-k="${key}">${arr.map((c, i) => `<button type="button" data-i="${i}" style="background:${c[0]}" aria-label="opção ${i + 1}"></button>`).join('')}</div>`;
    box.innerHTML = `<div class="hbox"><h2>${first ? 'Quem vai jogar?' : 'Meu herói'}</h2>
      <div class="hrow"><div class="hprev"><canvas id="hPrev" width="96" height="192"></canvas></div>
      <div style="flex:1">
        <label for="hName">Nome da criança</label><input id="hName" maxlength="12" autocomplete="off" placeholder="Ex.: Ana, Léo">
        <label>Pele</label>${sw('skin', SKINS)}
      </div></div>
      <label>Cabelo</label>${sw('hair', HAIRS)}
      <div class="tg" style="margin-top:6px"><button type="button" data-long="0">Curto</button> <button type="button" data-long="1">Comprido</button></div>
      <label>Camisa</label>${sw('shirt', SHIRTS.map(c => [c[0]]))}
      <p class="hint">O nome aparece nas mensagens do jogo. Dá para trocar depois no botão 🧍 da tela inicial.</p>
      <button type="button" class="go" id="hGo">${first ? 'COMEÇAR' : 'SALVAR'}</button></div>`;
    document.body.appendChild(box);
    const nm = box.querySelector('#hName'); nm.value = o.name || '';
    const draw = () => {
      box.querySelectorAll('.sw').forEach(g => g.querySelectorAll('button').forEach(b => b.classList.toggle('on', +b.dataset.i === o[g.dataset.k])));
      box.querySelectorAll('[data-long]').forEach(b => b.classList.toggle('on', (b.dataset.long === '1') === !!o.long));
      const cv = box.querySelector('#hPrev'), x = cv.getContext('2d'); x.clearRect(0, 0, cv.width, cv.height);
      if (window.Minigu && window.Minigu.preview) { x.imageSmoothingEnabled = false; x.drawImage(window.Minigu.preview(o, 3), 0, 0); }
    };
    box.querySelectorAll('.sw').forEach(g => g.onclick = e => { const b = e.target.closest('button'); if (b) { o[g.dataset.k] = +b.dataset.i; draw(); } });
    box.querySelectorAll('[data-long]').forEach(b => b.onclick = () => { o.long = b.dataset.long === '1'; draw(); });
    box.querySelector('#hGo').onclick = () => {
      const v = clean(nm.value);
      if (!v) { nm.focus(); nm.placeholder = 'Escreva um nome'; return; }
      o.name = v;
      try {
        localStorage.setItem(K, JSON.stringify(o));
        const old = localStorage.getItem('mp_name');
        if (!old || old === (h && h.name) || old === 'Herói') localStorage.setItem('mp_name', v);
      } catch (e) { }
      location.reload();
    };
    draw();
  }
  function boot() {
    const hero = document.querySelector('header.hero');
    if (hero && !document.getElementById('heroBtn')) {
      const b = document.createElement('button'); b.id = 'heroBtn'; b.className = 'mbtn'; b.textContent = '🧍';
      b.setAttribute('aria-label', 'Meu herói'); b.style.right = '64px'; b.onclick = () => openSetup(false);
      hero.appendChild(b);
    }
    if (!h || !h.name) openSetup(true);
    // botão Voltar do Android: fecha a tela do herói antes de sair da tela atual
    const ob = window.appBack;
    if (ob && !ob._hero) {
      const nb = function () { const m = document.getElementById('heroSetup'); if (m && h && h.name) { m.remove(); return true; } return ob.apply(this, arguments); };
      nb._hero = true; window.appBack = nb;
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else setTimeout(boot, 0);
})();
