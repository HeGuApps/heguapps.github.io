/* CraftDex — Modo Construção: sandbox 3D em mundo branco (three.js). */
(function () {
  'use strict';
  const THREE = window.THREE;
  const PA = window.PixelArt;
  let SIZE = 32; // área do chão (blocos)
  const MAXH = 72;

  const PALETTE = ['tool:isqueiro', 'tool:carvao', 'rail', 'poweredrail', 'brakerail', 'tool:carrinho', 'endframe', 'tool:balde_agua', 'tool:balde', 'tool:balde_lava', 'soulsand', 'magma', 'kelp', 'sign', 'ladder', 'redstonetorch', 'lever', 'pressplate', 'pressplate_wood', 'trapdoor', 'lampoff', 'noteblock', 'dispenser', 'coalblock', 'grass', 'dirt', 'stone', 'cobblestone', 'planks', 'stairs_wood', 'stairs_stone', 'log', 'glass', 'bricks', 'stonebricks', 'sand', 'sandstone',
    'wool', 'redwool', 'bluewool', 'yellowwool', 'greenwool', 'blackwool', 'leaves', 'obsidian', 'slime', 'honey', 'piston', 'stickypiston',
    'observer', 'tnt', 'glowstone', 'torch', 'water', 'lava', 'ice', 'snow', 'craftingtable', 'furnace', 'chest', 'bookshelf',
    'ironblock', 'goldblock', 'diamondblock', 'emeraldblock', 'redstoneblock', 'lapisblock', 'copperblock', 'netheriteblock', 'quartzblock',
    'amethyst', 'deepslate', 'netherrack', 'endstone', 'soulsand', 'hay', 'pumpkin', 'melon', 'terracotta', 'whiteconcrete', 'blackconcrete',
    'redconcrete', 'blueconcrete', 'orangeconcrete', 'darkplanks', 'birchplanks', 'birchlog', 'gravel', 'clay', 'tintedglass', 'beacon', 'shulker',
    'dispenser', 'farmland', 'wheat', 'sugarcane', 'sapling', 'flower', 'redstonedust', 'button', 'granite', 'diorite', 'andesite', 'blackstone', 'basalt', 'sealantern', 'prismarine', 'packedice', 'blueice', 'moss', 'mud', 'netherbricks', 'purpur', 'cactus', 'bamboo', 'redmushroom', 'brownmushroom', 'dandelion', 'cobweb', 'lilypad', 'sponge', 'bedrock', 'jackolantern', 'barrel', 'smoker', 'blastfurnace', 'composter', 'cauldron', 'noteblock', 'jukebox', 'target', 'dropper', 'daylight', 'enderchest', 'beehive', 'lodestone', 'anchor', 'smithing', 'cartography', 'loom', 'stonecutter', 'concretepowder', 'lantern', 'campfire', 'coalore', 'ironore', 'goldore', 'diamondore', 'emeraldore', 'redstoneore', 'lapisore', 'copperore', 'debris'];

  let bigGround, renderer, scene, camera, root, ghostRoot, groundMesh, raycaster, hoverBox;
  let el = {}, running = false, initd = false;
  let world = new Map(); // key -> {t, r, mesh}
  const ghosts = new Map(); // key -> {t, mesh}
  let undoStack = [];
  let hotbar = ['grass', 'obsidian', 'tnt', 'torch', 'redstonetorch', 'tool:isqueiro', 'tool:carvao', 'planks'];
  const TOOLS = {
    'tool:isqueiro': { name: 'Isqueiro', icon: 'i:flintsteel:#d8d8d8', tip: 'Isqueiro: toque na TNT ou dentro da moldura de obsidiana' },
    'tool:carvao': { name: 'Carvão', icon: 'i:dust:#2a2a2a', tip: 'Carvão: toque na fornalha para acender' },
    'tool:balde_agua': { name: 'Balde de água', icon: 'i:bucket:#d8d8d8:#3a6ed8', tip: 'Balde de água: toque para colocar água (no criativo ele não esvazia)' },
    'tool:balde': { name: 'Balde', icon: 'i:bucket:#d8d8d8', tip: 'Balde vazio: toque na água ou na lava para recolher' },
    'magic:laser': { name: 'Arma de raio laser', icon: 'i:laser:#5ad0ff:#ff2a2a', tip: 'Raio laser: toque no alvo para disparar! 🔫' },
    'magic:fogo': { name: 'Varinha de fogo', icon: 'i:wand:#ff7a1a:#ff7a1a', tip: 'Varinha de fogo: toque no alvo para lançar uma bola de fogo 🔥' },
    'magic:gelo': { name: 'Varinha de gelo', icon: 'i:wand:#9ae6ff:#bfefff', tip: 'Varinha de gelo: congela bichos, água e lava 🧊' },
    'magic:trovao': { name: 'Martelo do trovão', icon: 'i:hammer:#b8c8e8', tip: 'Martelo do trovão: toque para chamar um raio ⚡' },
    'magic:picareta': { name: 'Picareta mágica', icon: 'i:pickaxe:#ff4af0', tip: 'Picareta mágica: quebra 9 blocos (3x3) de uma vez ⛏️' },
    'magic:teleporte': { name: 'Cajado do teletransporte', icon: 'i:staff:#b070ff', tip: 'Cajado: toque num bloco para se teletransportar ✨' },
    'magic:botas': { name: 'Botas saltitantes', icon: 'i:boots:#3ac8a0:#ffd23a', tip: 'Botas: toque para ligar e pular 3x mais alto 🦘' },
    'magic:capa': { name: 'Capa voadora', icon: 'i:cape:#d02a2a:#ffd23a', tip: 'Capa: toque para ligar e voar segurando PULAR 🦸' },
    'magic:cura': { name: 'Poção de cura mágica', icon: 'i:potion:#ff5a8a', tip: 'Poção: toque para encher os corações ❤️' },
    'magic:amuleto': { name: 'Amuleto protetor', icon: 'i:amulet:#3ae0ff:#ffd23a', tip: 'Amuleto: toque para ganhar um escudo de 15 segundos 🛡️' },
    'tool:carrinho': { name: 'Carrinho (montanha-russa)', icon: 'i:minecart:#d02a2a', tip: 'Carrinho: toque num trilho para colocar 🎢' },
    'magic:espada': { name: 'Espada Infinita', icon: 'i:infsword:#d8f0ff:#ffd23a', tip: 'Espada Infinita: toque perto dos bichos — vence qualquer um! ⚔️✨' },
    'tool:balde_lava': { name: 'Balde de lava', icon: 'i:bucket:#d8d8d8:#f07a18', tip: 'Balde de lava: toque para colocar lava (cuidado!)' },
  };
  const isTool = t => !!TOOLS[t];
  const isMagic = t => (t || '').startsWith('magic:');
  const nameOf = t => TOOLS[t] ? TOOLS[t].name : (PA.BLOCKS[t] ? PA.BLOCKS[t].name : t);
  const iconOf = t => TOOLS[t] ? TOOLS[t].icon : 'b:' + t;
  let sel = 1; // 0 = picareta (quebrar)
  let cam = { theta: Math.PI / 4, phi: 1.05, dist: 22, target: new THREE.Vector3(0, 1, 0) };
  let guide = null; // {nome, total}

  // ---------- materiais ----------
  const texCache = {};
  function tex(key, which) {
    const ck = key + ':' + which;
    if (texCache[ck]) return texCache[ck];
    const c = PA.face(key, which);
    const t = new THREE.CanvasTexture(c);
    t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
    t.colorSpace = THREE.SRGBColorSpace;
    texCache[ck] = t; return t;
  }
  const matCache = {};
  function mats(key, ghost) {
    const ck = key + (ghost ? ':g' : '');
    if (matCache[ck]) return matCache[ck];
    const b = PA.BLOCKS[key] || {};
    const mk = (w) => {
      const o = { map: tex(key, w) };
      if (b.alpha || ghost) { o.transparent = true; o.alphaTest = b.shape === 'cross' || b.shape === 'flat' || b.shape === 'torch' || b.shape === 'rail' ? 0.4 : 0.02; }
      if (b.liquid && key === 'water') { o.opacity = 0.75; o.transparent = true; o.depthWrite = false; }
      if (ghost) { o.opacity = 0.38; o.depthWrite = false; }
      const m = b.glow ? new THREE.MeshBasicMaterial(o) : new THREE.MeshLambertMaterial(o);
      if (b.shape === 'cross' || b.shape === 'pane' || b.shape === 'flat' || b.shape === 'rail') m.side = THREE.DoubleSide;
      return m;
    };
    let arr;
    if (b.shape === 'cross' || b.shape === 'flat' || b.shape === 'pane' || b.shape === 'rail' || b.shape === 'stairs' || b.shape === 'plate' || b.shape === 'trapdoor' || b.shape === 'trapdoor_open') arr = mk('side');
    else if (b.all && !b.top && !b.side && !b.front && !b.bottom && !ghost) arr = mk('side');
    else arr = [mk('side'), mk('side'), mk('top'), mk('bottom'), mk('front'), mk('side')];
    matCache[ck] = arr; return arr;
  }

  const G = {};
  function geoms() {
    G.cube = new THREE.BoxGeometry(1, 1, 1);
    G.liquid = new THREE.BoxGeometry(1, 0.9, 1); G.liquid.translate(0, -0.05, 0);
    G.farm = new THREE.BoxGeometry(1, 15 / 16, 1); G.farm.translate(0, -1 / 32, 0);
    G.torch = new THREE.BoxGeometry(2 / 16, 10 / 16, 2 / 16); G.torch.translate(0, -3 / 16, 0);
    G.button = new THREE.BoxGeometry(6 / 16, 2 / 16, 4 / 16); G.button.translate(0, -7 / 16, 0);
    G.signBoard = new THREE.BoxGeometry(14 / 16, 8 / 16, 2 / 16); G.signBoard.translate(0, 0.12, 0);
    G.signPost = new THREE.BoxGeometry(2 / 16, 9 / 16, 2 / 16); G.signPost.translate(0, -0.27, 0);
    G.railPlane = new THREE.PlaneGeometry(1, 1); G.railPlane.rotateX(-Math.PI / 2);
    G.portalFloor = new THREE.BoxGeometry(1, 0.06, 1); G.portalFloor.translate(0, 0.25, 0);
    G.leverBase = new THREE.BoxGeometry(6 / 16, 3 / 16, 8 / 16); G.leverBase.translate(0, -6.5 / 16, 0);
    G.leverStick = new THREE.BoxGeometry(2 / 16, 9 / 16, 2 / 16); G.leverStick.translate(0, 4.5 / 16, 0);
    G.plate = new THREE.BoxGeometry(14 / 16, 1 / 16, 14 / 16); G.plate.translate(0, 1 / 32, 0);
    G.trapdoor = new THREE.BoxGeometry(1, 3 / 16, 1); G.trapdoor.translate(0, 0.5 - 3 / 32, 0);
    G.trapdoorOpen = new THREE.BoxGeometry(1, 1, 3 / 16); G.trapdoorOpen.translate(0, 0, -0.5 + 3 / 32);
    G.flat = new THREE.PlaneGeometry(1, 1); G.flat.rotateX(-Math.PI / 2); G.flat.translate(0, -0.47, 0);
    G.pane = new THREE.PlaneGeometry(1, 1);
    { // escada (degraus): duas caixas numa geometria só, com textura sem esticar
      const pos = [], nor = [], uv = [];
      [[1, 0.5, 1, 0, -0.25, 0], [1, 0.5, 0.5, 0, 0.25, -0.25]].forEach(([w, h, d, ox, oy, oz]) => {
        const g = new THREE.BoxGeometry(w, h, d).toNonIndexed(); g.translate(ox, oy, oz);
        const P2 = g.attributes.position, N2 = g.attributes.normal;
        for (let i = 0; i < P2.count; i++) {
          const x = P2.getX(i), y = P2.getY(i), z = P2.getZ(i), nx = N2.getX(i), ny = N2.getY(i);
          pos.push(x, y, z); nor.push(nx, ny, N2.getZ(i));
          if (Math.abs(nx) > 0.5) uv.push(z + 0.5, y + 0.5); else if (Math.abs(ny) > 0.5) uv.push(x + 0.5, z + 0.5); else uv.push(x + 0.5, y + 0.5);
        }
      });
      G.stairs = new THREE.BufferGeometry();
      G.stairs.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.stairs.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); G.stairs.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    }
    const p1 = new THREE.PlaneGeometry(1, 1); p1.rotateY(Math.PI / 4);
    const p2 = new THREE.PlaneGeometry(1, 1); p2.rotateY(-Math.PI / 4);
    G.cross = [p1, p2];
  }

  function makeMesh(t, rot, ghost) {
    const b = PA.BLOCKS[t] || {};
    const m = mats(t, ghost);
    let obj;
    if (b.shape === 'cross') { obj = new THREE.Group(); G.cross.forEach(g => obj.add(new THREE.Mesh(g, m))); }
    else if (b.shape === 'torch') {
      const tm = new THREE.MeshBasicMaterial({ color: 0x7a5530, transparent: !!ghost, opacity: ghost ? 0.4 : 1 });
      const fm = new THREE.MeshBasicMaterial({ color: b.flame || 0xffd23a, transparent: !!ghost, opacity: ghost ? 0.4 : 1 });
      obj = new THREE.Group();
      obj.add(new THREE.Mesh(G.torch, [tm, tm, fm, tm, tm, tm]));
    }
    else if (b.shape === 'flat') obj = new THREE.Mesh(G.flat, m);
    else if (b.shape === 'pane') obj = new THREE.Mesh(G.pane, m);
    else if (b.shape === 'rail') obj = railMesh(t, rot || 0, ghost);
    else if (b.shape === 'button') obj = new THREE.Mesh(G.button, m);
    else if (b.shape === 'portalfloor') obj = new THREE.Mesh(G.portalFloor, m);
    else if (b.shape === 'sign') {
      obj = new THREE.Group();
      obj.add(new THREE.Mesh(G.signBoard, m));
      obj.add(new THREE.Mesh(G.signPost, new THREE.MeshLambertMaterial({ color: 0x6b4a2a, transparent: !!ghost, opacity: ghost ? 0.4 : 1 })));
    }
    else if (b.shape === 'lever') {
      obj = new THREE.Group();
      obj.add(new THREE.Mesh(G.leverBase, m));
      const st = new THREE.Mesh(G.leverStick, new THREE.MeshBasicMaterial({ color: b.on ? 0xb03020 : 0x7a5530, transparent: !!ghost, opacity: ghost ? 0.4 : 1 }));
      st.position.set(0, -0.35, 0); st.rotation.x = b.on ? -0.6 : 0.6; obj.add(st);
    }
    else if (b.shape === 'farmland') obj = new THREE.Mesh(G.farm, m);
    else if (b.shape === 'stairs') obj = new THREE.Mesh(G.stairs, m);
    else if (b.shape === 'plate') { obj = new THREE.Group(); const pm = new THREE.Mesh(G.plate, m); pm.position.y = -0.5; obj.add(pm); obj.userData.plateMesh = pm; }
    else if (b.shape === 'trapdoor') obj = new THREE.Mesh(G.trapdoor, m);
    else if (b.shape === 'trapdoor_open') obj = new THREE.Mesh(G.trapdoorOpen, m);
    else if (b.liquid && rot > 0) { obj = new THREE.Group(); const lm = new THREE.Mesh(G.liquid, m); const sc = Math.max(0.22, 1 - rot * 0.11); lm.scale.y = sc; lm.position.y = -0.5 + 0.5 * sc; obj.add(lm); }
    else if (b.liquid) obj = new THREE.Mesh(G.liquid, m);
    else obj = new THREE.Mesh(G.cube, m);
    if (b.shape !== 'rail' && !b.liquid) obj.rotation.y = (rot || 0) * Math.PI / 2;
    if (ghost) obj.renderOrder = 2;
    return obj;
  }

  const K = (x, y, z) => x + ',' + y + ',' + z;
  function setBlock(x, y, z, t, rot, record) {
    const k = K(x, y, z);
    const prev = world.get(k);
    if (prev) { if (prev.mesh) root.remove(prev.mesh); if (prev.inst !== undefined && terrain) terrain.remove(prev.t, prev.inst, x, z); world.delete(k); }
    if (t) {
      const mesh = makeMesh(t, rot);
      mesh.position.set(x, y + 0.5, z);
      mesh.userData.k = k;
      mesh.traverse(o => { o.userData.k = k; });
      root.add(mesh);
      world.set(k, { t, r: rot || 0, mesh });
      // guia: confere se acertou o bloco fantasma
      const g = ghosts.get(k);
      if (g && g.t === t) { ghostRoot.remove(g.mesh); ghosts.delete(k); if (tut) tutGhostFilled(); else updateGuide(true); }
    }
    if (dim !== 'home' && !generating && dimDiffs[dim]) dimDiffs[dim].set(k, t ? t + ':' + (rot || 0) : '');
    if (isPlate(t)) plateKeys.add(k); else plateKeys.delete(k);
    if (!generating) scheduleFlow(x, y, z);
    if (netOut && !remoteApply && !generating && !flowing) { if (netBatch) netBatch.push([k, t || '', rot || 0]); else netSend({ t: 'set', d: dim, k, b: t || '', r: rot || 0 }); }
    if (record) buildCalm = 5;
    if (record) undoStack.push({ k, prev: prev ? { t: prev.t, r: prev.r } : null });
    if (undoStack.length > 300) undoStack.shift();
    if (!t && dim !== 'home') exposeAround(x, y, z);
    if (!quiet && ((t && isRail(t)) || (prev && isRail(prev.t)))) { quiet = true; if (t && isRail(t)) { const sh = railShape(x, y, z, t); if (sh !== (world.get(K(x, y, z)) || {}).r) setBlock(x, y, z, t, sh, false); } quiet = false; updateRailsAround(x, y, z); }
    if (!quiet) { if (prev && !t) checkPortalBreak(x, y, z); if (t === 'endframe') checkEndPortal(x, y, z); schedulePower(); }
  }
  let generating = false; const dimDiffs = { end: new Map(), nether: new Map() }, lootedBy = { end: new Set(), nether: new Set() };
  let quiet = false; // evita recursão quando o próprio sistema troca blocos
  function swapQuiet(x, y, z, t, rot) { quiet = true; setBlock(x, y, z, t, rot, false); quiet = false; }

  function clearWorld() { clearCarts();
    world.forEach(v => { if (v.mesh) root.remove(v.mesh); }); world.clear(); undoStack = []; flowQ.clear(); plateKeys.clear(); plateHold.clear(); pressed.clear(); lit.forEach(v => v.blink && scene.remove(v.blink)); lit.clear(); timers.length = 0; powered = new Set(); }
  function clearGhosts() { ghosts.forEach(v => ghostRoot.remove(v.mesh)); ghosts.clear(); guide = null; tut = null; if (arrow) arrow.visible = false; updateGuide(); }

  // ---------- cena ----------
  function init() {
    if (initd) return; initd = true;
    el.wrap = document.getElementById('game');
    el.canvasBox = document.getElementById('gameCanvas');
    el.hotbar = document.getElementById('hotbar');
    el.inv = document.getElementById('inventory');
    el.invGrid = document.getElementById('invGrid');
    el.guide = document.getElementById('guideBar');
    el.toast = document.getElementById('gameToast');

    renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    el.canvasBox.appendChild(renderer.domElement);
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf7f7f5);
    scene.fog = new THREE.Fog(0xf7f7f5, 45, 95);
    camera = new THREE.PerspectiveCamera(55, 1, 0.1, 300);
    scene.add(new THREE.HemisphereLight(0xffffff, 0xd8d8d8, 1.7));
    const sun = new THREE.DirectionalLight(0xffffff, 1.6); sun.position.set(12, 30, 18); scene.add(sun);
    root = new THREE.Group(); scene.add(root);
    ghostRoot = new THREE.Group(); scene.add(ghostRoot);
    geoms();

    // chão branco infinito com grade suave
    const big = bigGround = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshLambertMaterial({ color: 0xffffff }));
    big.rotation.x = -Math.PI / 2; big.position.y = -0.002; scene.add(big);
    const gc = document.createElement('canvas'); gc.width = gc.height = 64; const gx = gc.getContext('2d');
    gx.fillStyle = '#ffffff'; gx.fillRect(0, 0, 64, 64); gx.fillStyle = '#e4e4e0'; gx.fillRect(0, 0, 64, 2); gx.fillRect(0, 0, 2, 64);
    const gt = new THREE.CanvasTexture(gc); gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(SIZE, SIZE); gt.colorSpace = THREE.SRGBColorSpace;
    groundMesh = new THREE.Mesh(new THREE.PlaneGeometry(SIZE, SIZE), new THREE.MeshLambertMaterial({ map: gt }));
    groundMesh.rotation.x = -Math.PI / 2; groundMesh.position.set(-0.5, 0, -0.5);
    groundMesh.userData.ground = true;
    scene.add(groundMesh);

    hoverBox = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.02, 1.02, 1.02)), new THREE.LineBasicMaterial({ color: 0x222222, transparent: true, opacity: 0.6 }));
    hoverBox.visible = false; scene.add(hoverBox);
    raycaster = new THREE.Raycaster();

    bindInput();
    buildHotbar();
    buildInventory();
    document.getElementById('gUndo').onclick = undo;
    document.getElementById('gClear').onclick = () => window.GameMenu && window.GameMenu.open();
    window.__gameClear = () => { if (netOut && KP === 'sala_') { toast('Na sala, só quem criou pode apagar o mundo.'); return; } if (dim !== 'home') { if (confirmBox('Recomeçar este mundo do zero?')) { const d = dim; leaveDim(true); dimDiffs[d] = new Map(); lootedBy[d] = new Set(); enterDim(d); saveState(); } return; } if (confirmBox('Apagar tudo que você construiu?')) { clearWorld(); clearGhosts(); save(); if (netOut && window.Net) window.Net.resync(); } };
    document.getElementById('gCam').onclick = () => {
      if (playMode) { respawn(); return; }
      cam = { theta: Math.PI / 4, phi: 1.05, dist: 22, target: new THREE.Vector3(0, 1, 0) };
    };
    document.getElementById('gMode').onclick = () => setCamMode(camMode === 'third' ? 'first' : camMode === 'first' ? 'free' : 'third');
    buildPlayer();
    bindJoystick();
    document.getElementById('gInv').onclick = () => el.inv.classList.toggle('open');
    document.getElementById('invClose').onclick = () => el.inv.classList.remove('open');
    document.getElementById('gRot').onclick = () => { rotSel = (rotSel + 1) % 4; toast('Rotação: ' + ['frente', 'direita', 'trás', 'esquerda'][rotSel]); };
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', () => { if (document.hidden) saveState(); });
    window.addEventListener('pagehide', saveState);
    load();
  }
  let rotSel = 0, started = false;
  function confirmBox(msg) { return window.confirm(msg); }

  function resize() {
    if (!renderer) return;
    const w = el.canvasBox.clientWidth || window.innerWidth, h = el.canvasBox.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = w + 'px'; renderer.domElement.style.height = h + 'px';
    camera.aspect = w / h; camera.updateProjectionMatrix();
  }

  const camRay = new THREE.Raycaster();
  function updateCamera() {
    if (camMode === 'first' && player) {
      cam.phi = Math.max(0.15, Math.min(2.95, cam.phi));
      const eye = new THREE.Vector3(P.pos.x, P.pos.y + (riding ? 1.35 : 1.6), P.pos.z);
      const dir = new THREE.Vector3(Math.sin(cam.phi) * Math.cos(cam.theta), Math.cos(cam.phi), Math.sin(cam.phi) * Math.sin(cam.theta));
      camera.position.copy(eye); cam.target.copy(eye);
      camera.lookAt(eye.clone().sub(dir));
      if (fpHand) { const sw = swingT > 0 ? swingT / 0.3 : 0, bob = Math.sin(P.phase) * 0.03 * Math.min(1, Math.hypot(P.vel.x, P.vel.z) / 3); const hh = Math.tan(camera.fov * Math.PI / 360) * 0.6, hw = hh * camera.aspect; fpHand.rotation.set(-1.15 - sw * 0.9, 0.35, 0.1); fpHand.position.set(hw * 0.62, -hh * 0.72 + bob, -0.6 + sw * 0.08); }
      return;
    }
    cam.phi = Math.max(0.12, Math.min(playMode ? 1.45 : 1.52, cam.phi));
    cam.dist = playMode ? Math.max(2.5, Math.min(14, cam.dist)) : Math.max(4, Math.min(70, cam.dist));
    const t = cam.target;
    const dir = new THREE.Vector3(Math.sin(cam.phi) * Math.cos(cam.theta), Math.cos(cam.phi), Math.sin(cam.phi) * Math.sin(cam.theta));
    let d = cam.dist;
    if (playMode && world.size) {
      // não deixa a câmera atravessar paredes (busca rápida na grade de blocos)
      const hd = voxelRay(t, dir, d);
      if (hd < d) d = Math.max(0.6, hd - 0.25);
    }
    camera.position.copy(t).addScaledVector(dir, d);
    camera.lookAt(t);
  }

  function voxelRay(o, dir, maxD) {
    let x = Math.round(o.x), y = Math.floor(o.y), z = Math.round(o.z);
    const sx = Math.sign(dir.x), sy = Math.sign(dir.y), sz = Math.sign(dir.z);
    const bx = x + (sx > 0 ? 0.5 : -0.5), by = y + (sy > 0 ? 1 : 0), bz = z + (sz > 0 ? 0.5 : -0.5);
    let tx = dir.x ? (bx - o.x) / dir.x : 1e9, ty = dir.y ? (by - o.y) / dir.y : 1e9, tz = dir.z ? (bz - o.z) / dir.z : 1e9;
    const dx = dir.x ? Math.abs(1 / dir.x) : 1e9, dy = dir.y ? Math.abs(1 / dir.y) : 1e9, dz = dir.z ? Math.abs(1 / dir.z) : 1e9;
    let t = 0;
    for (let i = 0; i < 64 && t < maxD; i++) {
      if (tx < ty && tx < tz) { x += sx; t = tx; tx += dx; } else if (ty < tz) { y += sy; t = ty; ty += dy; } else { z += sz; t = tz; tz += dz; }
      if (t < maxD && y >= 0) { const c = world.get(K(x, y, z)); if (c && OPAQUE(c.t)) return t; }
    }
    return maxD;
  }
  let lastT = 0;
  function loop(now) {
    if (!running) return;
    now = now || performance.now();
    let acc = Math.min(0.25, lastT ? (now - lastT) / 1000 : 0.016); lastT = now;
    const fdt = acc;
    if (dim !== 'home') updateChunks(6);
    netTick(Math.min(0.1, fdt)); flowTick(Math.min(0.1, fdt)); plateTick(Math.min(0.1, fdt)); hintTick();
    while (acc > 1e-4) { const st = Math.min(acc, 1 / 60); updatePlayer(st); acc -= st; }
    runTimers(now); updateFx(now); tickMagic(fdt, now); tickCarts(fdt); updateHeld(); if (dim !== 'home') { let ma = fdt; while (ma > 1e-4) { const st = Math.min(ma, 1 / 30); updateMobs(st, now); ma -= st; } }
    updateCamera();
    if (now - saveT > 5000) { saveT = now; saveState(); }
    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  }

  // ================= PERSONAGEM JOGÁVEL (herói) =================
  let buildCalm = 0;
  let fpHand = null, lastSafe = null, safeT = 0;
  let playMode = true, player = null, joy = { x: 0, y: 0 }, jumpHeld = false, keys = {};
  const P = { pos: new THREE.Vector3(0, 0, 6), vel: new THREE.Vector3(), onGround: false, yaw: Math.PI, w: 0.3, h: 1.8, phase: 0 };

  function partMesh(faces, w, h, d) {
    const m = faces.map(c => { const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshLambertMaterial({ map: t }); });
    return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  }
  function limb(faces, w, h, d, x, y) {
    const g = new THREE.Group(); g.position.set(x, y, 0);
    const m = partMesh(faces, w, h, d); m.position.y = -h / 2; g.add(m); return g;
  }
  let skinId = 'minigu';
  function buildPlayer() {
    skinId = window.Skins ? window.Skins.current() : 'minigu';
    const M = window.Skins ? window.Skins.get(skinId).parts : window.Minigu.PARTS;
    const g = new THREE.Group();
    const body = new THREE.Group(); g.add(body); body.scale.setScalar(0.9);
    const legL = limb(M.legL(), 0.25, 0.75, 0.25, 0.125, 0.75), legR = limb(M.legR(), 0.25, 0.75, 0.25, -0.125, 0.75);
    const torso = partMesh(M.body(), 0.5, 0.75, 0.25); torso.position.y = 1.125;
    const armL = limb(M.armL(), 0.25, 0.75, 0.25, 0.375, 1.5), armR = limb(M.armR(), 0.25, 0.75, 0.25, -0.375, 1.5);
    const head = partMesh(M.head(), 0.5, 0.5, 0.5); head.position.y = 1.75;
    body.add(legL, legR, torso, armL, armR, head);
    // sombra
    const sh = new THREE.Mesh(new THREE.CircleGeometry(0.34, 20), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.18, depthWrite: false }));
    sh.rotation.x = -Math.PI / 2; sh.position.y = 0.01; scene.add(sh);
    scene.add(g);
    player = { g, legL, legR, armL, armR, head, shadow: sh };
    // mão em primeira pessoa
    fpHand = new THREE.Group(); const hm = partMesh(M.armR(), 0.16, 0.5, 0.16); hm.position.y = -0.12; fpHand.add(hm);
    hm.material.forEach(mm => { mm.depthTest = false; }); hm.renderOrder = 999; fpHand.visible = false;
    camera.add(fpHand); if (!camera.parent) scene.add(camera);
  }
  function setSkin(id) {
    if (!player) return;
    const pos = player.g.position.clone(), rot = player.g.rotation.y;
    scene.remove(player.g); scene.remove(player.shadow); camera.remove(fpHand);
    buildPlayer(); player.g.position.copy(pos); player.g.rotation.y = rot;
    player.g.visible = camMode !== 'first'; player.shadow.visible = camMode !== 'first'; fpHand.visible = camMode === 'first';
    heldFor = undefined; heldMesh = null; try { updateHeld(); } catch (e) { }
  }

  function solidType(t) {
    const b = PA.BLOCKS[t]; if (!b) return true;
    return !(b.liquid || b.shape === 'cross' || b.shape === 'torch' || b.shape === 'flat' || b.shape === 'button' || b.shape === 'pane' || b.shape === 'sign' || b.shape === 'lever' || b.shape === 'portalfloor' || b.shape === 'rail' || b.shape === 'plate' || b.shape === 'trapdoor_open');
  }
  function cellType(x, y, z) { const k = K(x, y, z), b = world.get(k); if (b) return b.t; if (terrain && dim !== 'home' && !dimDiffs[dim].has(k)) return genType(x, y, z); return null; }
  function solidCell(x, y, z) {
    if (y < 0) return floorSolid;
    const t = cellType(x, y, z); return t ? solidType(t) : false;
  }
  function collides(px, py, pz) {
    const w = P.w;
    const x0 = Math.floor(px - w + 0.5), x1 = Math.floor(px + w + 0.5 - 1e-6);
    const z0 = Math.floor(pz - w + 0.5), z1 = Math.floor(pz + w + 0.5 - 1e-6);
    const y0 = Math.floor(py), y1 = Math.floor(py + P.h - 1e-6);
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) {
      if (y < 0) { if (floorSolid) return true; continue; }
      const t = cellType(x, y, z); if (!t) continue;
      if (isStairs(t)) { if (stairHit(x, y, z, px - w, px + w, py, py + P.h, pz - w, pz + w)) return true; continue; }
      if (solidType(t)) return true;
    }
    return false;
  }
  const BDIR = [[0, -1], [-1, 0], [0, 1], [1, 0]];
  function isStairs(t) { const b = PA.BLOCKS[t]; return !!b && b.shape === 'stairs'; }
  function stairHit(x, y, z, ax0, ax1, ay0, ay1, az0, az1) {
    if (ax1 <= x - 0.5 || ax0 >= x + 0.5 || az1 <= z - 0.5 || az0 >= z + 0.5) return false;
    if (ay0 < y + 0.5 && ay1 > y) return true;
    if (!(ay0 < y + 1 && ay1 > y + 0.5)) return false;
    const r = (world.get(K(x, y, z)) || {}).r || 0, bd = BDIR[r];
    const bx0 = bd[0] > 0 ? x : x - 0.5, bx1 = bd[0] < 0 ? x : x + 0.5, bz0 = bd[1] > 0 ? z : z - 0.5, bz1 = bd[1] < 0 ? z : z + 0.5;
    return ax1 > bx0 && ax0 < bx1 && az1 > bz0 && az0 < bz1;
  }
  function tryMove(axis, d) {
    if (!d) return false;
    const steps = Math.ceil(Math.abs(d) / 0.1), sd = d / steps;
    for (let i = 0; i < steps; i++) {
      P.pos[axis] += sd;
      if (collides(P.pos.x, P.pos.y, P.pos.z)) {
        if (axis !== 'y' && P.onGround && !collides(P.pos.x, P.pos.y + 0.55, P.pos.z)) { P.pos.y += 0.55; continue; }
        P.pos[axis] -= sd;
        let st = sd / 2; for (let k = 0; k < 6; k++) { P.pos[axis] += st; if (collides(P.pos.x, P.pos.y, P.pos.z)) P.pos[axis] -= st; st /= 2; }
        return true;
      }
    }
    return false;
  }
  function overlapsPlayer(x, y, z) {
    return x + 0.5 > P.pos.x - P.w && x - 0.5 < P.pos.x + P.w && z + 0.5 > P.pos.z - P.w && z - 0.5 < P.pos.z + P.w && y + 1 > P.pos.y && y < P.pos.y + P.h;
  }
  function respawn(x, z, front) {
    if (dim !== 'home' && x === undefined && dimInfo && dimInfo.info) {
      const sp = dimInfo.info.spawn; ensureNear(sp[0], sp[2]); P.pos.set(sp[0], sp[1], sp[2]);
      while (collides(P.pos.x, P.pos.y, P.pos.z) && P.pos.y < MAXH) P.pos.y += 1;
      P.vel.set(0, 0, 0); P.yaw = Math.PI;
      if (playMode) { cam.theta = Math.PI / 2; cam.phi = 1.15; cam.dist = 7; cam.target.set(P.pos.x, P.pos.y + 1.5, P.pos.z); }
      if (camMode === 'first') cam.phi = 1.5;
      return;
    }
    let maxZ = 0; world.forEach((v, k) => { const p = k.split(','); if (Math.abs(+p[0]) < 6) maxZ = Math.max(maxZ, +p[2]); });
    P.pos.set(x !== undefined ? x : 0, 0, z !== undefined ? z : Math.min(SIZE / 2 - 2, maxZ + 4));
    while (collides(P.pos.x, P.pos.y, P.pos.z) && P.pos.y < MAXH) P.pos.y += 1;
    P.vel.set(0, 0, 0); P.yaw = Math.PI;
    if (playMode) { cam.theta = front ? -Math.PI / 2 : Math.PI / 2; cam.phi = front ? 1.3 : 1.15; cam.dist = 6.5; cam.target.set(P.pos.x, P.pos.y + 1.5, P.pos.z); }
    if (camMode === 'first') { cam.theta = Math.PI / 2; cam.phi = 1.5; }
  }
  let camMode = 'third';
  function setPlayMode(on) { setCamMode(on ? (camMode === 'first' ? 'first' : 'third') : 'free', true); }
  function setCamMode(m, quietToast) {
    const was = camMode; camMode = m; playMode = m !== 'free';
    const g = document.getElementById('game');
    g.classList.toggle('play', playMode); g.classList.toggle('fp', m === 'first');
    document.getElementById('gMode').textContent = m === 'third' ? '🧍' : m === 'first' ? '👀' : '🎥';
    camera.fov = m === 'first' ? 72 : 55; camera.updateProjectionMatrix();
    if (player) { player.g.visible = m !== 'first'; player.shadow.visible = m !== 'first'; }
    if (fpHand) fpHand.visible = m === 'first';
    if (m === 'first') { cam.theta = Math.atan2(-Math.cos(P.yaw), -Math.sin(P.yaw)); if (was !== 'first') cam.phi = Math.PI / 2; if (!quietToast) toast('👀 Primeira pessoa: arraste para olhar em volta'); }
    else if (m === 'third') { cam.dist = 6.5; cam.phi = 1.15; if (was === 'free') cam.theta = Math.atan2(-Math.cos(P.yaw), -Math.sin(P.yaw)); if (!quietToast) toast('🧍 Jogando com ' + HN() + '!'); }
    else { cam.dist = 22; cam.phi = 1.0; if (!quietToast) toast('🎥 Câmera livre'); }
  }

  function inWaterAt(x, y, z) { return cellType(Math.round(x), Math.floor(y), Math.round(z)) === 'water'; }
  function bubbleColumn(x, y, z) {
    let cx = Math.round(x), cz = Math.round(z), cy = Math.floor(y);
    while (cy >= 0 && cellType(cx, cy, cz) === 'water') cy--;
    const t = cellType(cx, cy, cz);
    return t === 'soulsand' ? 'up' : t === 'magma' ? 'down' : null;
  }

  function updatePlayer(dt) {
    if (!player) return;
    if (riding) {
      const c = riding;
      if (jumpHeld || keys[' ']) { jumpHeld = false; dismount(); return; }
      P.pos.set(c.pos.x, c.pos.y - 0.2, c.pos.z); P.vel.set(0, 0, 0); P.onGround = true;
      const d = c.dir.lengthSq() ? c.dir : new THREE.Vector3(0, 0, 1);
      P.yaw = Math.atan2(d.x, d.z);
      player.g.position.copy(P.pos); player.g.rotation.set(0, P.yaw, 0);
      player.legL.rotation.x = -1.4; player.legR.rotation.x = -1.4; player.armL.rotation.x = -0.3; player.armR.rotation.x = -0.3;
      if (Math.abs(c.v) > 9) { player.armL.rotation.x = -2.8; player.armR.rotation.x = -2.8; }
      player.shadow.position.set(P.pos.x, Math.floor(P.pos.y) + 0.01, P.pos.z);
      if (playMode) {
        cam.target.lerp(new THREE.Vector3(P.pos.x, P.pos.y + 1.4, P.pos.z), Math.min(1, dt * 10));
        if (Math.abs(c.v) > 0.5) { const want = Math.atan2(-d.z, -d.x); let dd = want - cam.theta; dd = Math.atan2(Math.sin(dd), Math.cos(dd)); cam.theta += dd * Math.min(1, dt * 3); }
      }
      return;
    }
    // entrada
    let ix = joy.x, iy = joy.y;
    if (keys.w || keys.arrowup) iy = -1; if (keys.s || keys.arrowdown) iy = 1;
    if (keys.a || keys.arrowleft) ix = -1; if (keys.d || keys.arrowright) ix = 1;
    const jump = jumpHeld || keys[' '];
    if (!playMode) { ix = 0; iy = 0; }
    const fwd = new THREE.Vector3(-Math.cos(cam.theta), 0, -Math.sin(cam.theta));
    const right = new THREE.Vector3(Math.sin(cam.theta), 0, -Math.cos(cam.theta));
    const move = fwd.multiplyScalar(-iy).add(right.multiplyScalar(ix));
    const mag = Math.min(1, move.length());
    if (mag > 0.01) move.normalize();

    const wet = inWaterAt(P.pos.x, P.pos.y + 0.4, P.pos.z);
    const under = cellType(Math.round(P.pos.x), Math.floor(P.pos.y - 0.05), Math.round(P.pos.z));
    let speed = 4.3; if (wet) speed = 2.2; if (P.onGround && under === 'honey') speed = 1.4; if (P.onGround && under === 'soulsand') speed = 2.4; if (P.onGround && under === 'ice') speed = 5.2;
    const k = Math.min(1, dt * (P.onGround ? (under === 'ice' ? 2 : 14) : 5));
    P.vel.x += (move.x * speed * mag - P.vel.x) * k;
    P.vel.z += (move.z * speed * mag - P.vel.z) * k;

    // gravidade / água / bolhas
    let onLadder = false;
    for (const yy of [0.3, 1.2]) for (const [ox, oz] of [[0, 0], [0.45, 0], [-0.45, 0], [0, 0.45], [0, -0.45]]) if (!onLadder && cellType(Math.round(P.pos.x + ox), Math.floor(P.pos.y + yy), Math.round(P.pos.z + oz)) === 'ladder') onLadder = true;
    if (onLadder && !wet) {
      P.vel.y = (mag > 0.1 || jump) ? 3 : Math.max(P.vel.y - 28 * dt, -1.5);
    } else if (wet) {
      P.vel.y -= 7 * dt; P.vel.y = Math.max(P.vel.y, -2.5);
      const bc = bubbleColumn(P.pos.x, P.pos.y + 0.4, P.pos.z);
      if (bc === 'up') P.vel.y = Math.min(P.vel.y + 50 * dt, 9.5);
      else if (bc === 'down') P.vel.y = Math.max(P.vel.y - 40 * dt, -6);
      else if (jump) P.vel.y = Math.min(P.vel.y + 30 * dt, 3.5);
    } else {
      if (fxState.capa) { P.vel.y = jump ? Math.min(P.vel.y + 30 * dt, 6) : Math.max(P.vel.y - 12 * dt, -2); }
      else { P.vel.y -= 28 * dt; P.vel.y = Math.max(P.vel.y, -40); }
      if (jump && P.onGround && !fxState.capa) P.vel.y = under === 'honey' ? 4.5 : fxState.botas ? 15 : 8.6;
    }

    // movimento com colisão
    const bx = tryMove('x', P.vel.x * dt), bz = tryMove('z', P.vel.z * dt);
    if ((bx || bz) && P.onGround && mag > 0.3 && !wet) {
      // pulo automático em degrau de 1 bloco
      if (!collides(P.pos.x + Math.sign(P.vel.x) * 0.15 * (bx ? 1 : 0), P.pos.y + 1.05, P.pos.z + Math.sign(P.vel.z) * 0.15 * (bz ? 1 : 0))) P.vel.y = 8.6;
    }
    if (bx) P.vel.x = 0; if (bz) P.vel.z = 0;
    const vy = P.vel.y;
    const by = tryMove('y', P.vel.y * dt);
    if (by) {
      if (vy < 0) {
        const below = cellType(Math.round(P.pos.x), Math.floor(P.pos.y - 0.05), Math.round(P.pos.z));
        if (below === 'slime' && vy < -3) { P.vel.y = -vy * 0.82; if (navigator.vibrate) navigator.vibrate(12); }
        else P.vel.y = 0;
      } else P.vel.y = 0;
    }
    P.onGround = collides(P.pos.x, P.pos.y - 0.04, P.pos.z) && P.vel.y <= 0.01;
    const lim = SIZE / 2 - 0.5 - P.w;
    P.pos.x = Math.max(-lim - 0.5, Math.min(lim - 0.5, P.pos.x)); P.pos.z = Math.max(-lim - 0.5, Math.min(lim - 0.5, P.pos.z));
    safeT -= dt; if (P.onGround && safeT <= 0) { safeT = 0.8; const bt = cellType(Math.round(P.pos.x), Math.floor(P.pos.y - 0.05), Math.round(P.pos.z)); if (bt && bt !== 'lava' && bt !== 'magma') lastSafe = P.pos.clone(); }
    if (cellType(Math.round(P.pos.x), Math.floor(P.pos.y + 0.2), Math.round(P.pos.z)) === 'lava') {
      toast('Ai, que quente! 🔥 Voltando...'); hp = Math.max(1, hp - 2); updateHUD();
      if (lastSafe && dim !== 'home') { P.pos.copy(lastSafe); P.vel.set(0, 0, 0); lastSafe = null; } else respawn();
    }
    if (P.pos.y < -8) { if (dim === 'end') toast('' + HN() + ' caiu no vazio! Voltando...'); respawn(); }

    // visual + animação
    const hs = Math.hypot(P.vel.x, P.vel.z);
    if (hs > 0.3) { const target = Math.atan2(P.vel.x, P.vel.z); let d = target - P.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); P.yaw += d * Math.min(1, dt * 12); }
    P.phase += dt * hs * 2.6;
    const sw = Math.sin(P.phase) * Math.min(1, hs / 3) * 0.75;
    player.legL.rotation.x = sw; player.legR.rotation.x = -sw;
    player.armL.rotation.x = -sw; player.armR.rotation.x = sw;
    if (!P.onGround && !wet) { player.armL.rotation.z = 0.5; player.armR.rotation.z = -0.5; } else { player.armL.rotation.z *= 0.8; player.armR.rotation.z *= 0.8; }
    if (swingT > 0) { swingT -= dt; player.armR.rotation.x = -2.2 * (swingT / 0.3); }
    player.g.position.copy(P.pos); player.g.rotation.y = P.yaw;
    // sombra no chão abaixo
    let gy = Math.floor(P.pos.y); while (gy > 0 && !solidCell(Math.round(P.pos.x), gy - 1, Math.round(P.pos.z))) gy--;
    player.shadow.position.set(P.pos.x, gy + 0.01, P.pos.z);
    portalCheck(dt); tutTick(dt);
    if (camMode === 'first') { P.yaw = Math.atan2(-Math.cos(cam.theta), -Math.sin(cam.theta)); player.g.rotation.y = P.yaw; }
    else if (playMode) {
      const t = new THREE.Vector3(P.pos.x, P.pos.y + 1.5, P.pos.z);
      cam.target.lerp(t, Math.min(1, dt * 10));
    }
  }

  function bindJoystick() {
    const base = document.getElementById('joy'), knob = document.getElementById('joyKnob'), jb = document.getElementById('gJump');
    let id = null, cx = 0, cy = 0;
    const R = 46;
    base.addEventListener('pointerdown', e => { e.preventDefault(); id = e.pointerId; base.setPointerCapture(id); const r = base.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; mv(e); });
    const mv = e => { if (e.pointerId !== id) return; let dx = e.clientX - cx, dy = e.clientY - cy; const d = Math.hypot(dx, dy); if (d > R) { dx *= R / d; dy *= R / d; } knob.style.transform = `translate(${dx}px,${dy}px)`; joy.x = dx / R; joy.y = dy / R; };
    base.addEventListener('pointermove', mv);
    const end = e => { if (e.pointerId !== id) return; id = null; joy.x = joy.y = 0; knob.style.transform = ''; };
    base.addEventListener('pointerup', end); base.addEventListener('pointercancel', end);
    jb.addEventListener('pointerdown', e => { e.preventDefault(); jumpHeld = true; jb.setPointerCapture(e.pointerId); });
    const je = () => { jumpHeld = false; };
    jb.addEventListener('pointerup', je); jb.addEventListener('pointercancel', je);
    window.addEventListener('keydown', e => { if (running) keys[e.key.toLowerCase()] = true; });
    window.addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
  }

  // ---------- entrada (toque + mouse) ----------
  function bindInput() {
    const c = renderer.domElement;
    c.style.touchAction = 'none';
    const pts = new Map();
    let start = null, moved = false, pinch = null, longT = null, longFired = false;
    c.addEventListener('pointerdown', e => {
      c.setPointerCapture(e.pointerId);
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY, button: e.button });
      if (pts.size === 1) {
        start = { x: e.clientX, y: e.clientY, t: Date.now(), button: e.button }; moved = false; longFired = false;
        clearTimeout(longT);
        longT = setTimeout(() => { if (!moved && pts.size === 1) { longFired = true; act(start.x, start.y, true); if (navigator.vibrate) navigator.vibrate(25); } }, 450);
      } else if (pts.size === 2) {
        clearTimeout(longT); moved = true;
        const [a, b] = [...pts.values()];
        pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2, dist: cam.dist };
      }
    });
    c.addEventListener('pointermove', e => {
      const p = pts.get(e.pointerId);
      if (!p) { hover(e.clientX, e.clientY); return; }
      const dx = e.clientX - p.x, dy = e.clientY - p.y;
      p.x = e.clientX; p.y = e.clientY;
      if (pts.size === 1) {
        if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 8) { moved = true; clearTimeout(longT); }
        if (!moved) return;
        if (start.button === 2 || e.shiftKey) pan(dx, dy);
        else { const k = camMode === 'first' ? 0.006 : 0.008; cam.theta += dx * k; cam.phi -= dy * k; }
      } else if (pts.size === 2 && pinch) {
        const [a, b] = [...pts.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        cam.dist = pinch.dist * pinch.d / Math.max(20, d);
        const cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2;
        pan(cx - pinch.cx, cy - pinch.cy); pinch.cx = cx; pinch.cy = cy;
      }
    });
    const up = e => {
      clearTimeout(longT);
      const had = pts.has(e.pointerId);
      pts.delete(e.pointerId);
      if (pts.size < 2) pinch = null;
      if (!had) return;
      if (pts.size === 0 && start && !moved && !longFired && Date.now() - start.t < 600) {
        act(e.clientX, e.clientY, start.button === 2);
      }
      if (pts.size === 0) start = null;
    };
    c.addEventListener('pointerup', up);
    c.addEventListener('pointercancel', e => { clearTimeout(longT); pts.delete(e.pointerId); pinch = null; start = null; });
    c.addEventListener('contextmenu', e => e.preventDefault());
    c.addEventListener('wheel', e => { e.preventDefault(); cam.dist *= e.deltaY > 0 ? 1.1 : 0.9; }, { passive: false });
  }

  function pan(dx, dy) {
    const k = cam.dist * 0.0022;
    const right = new THREE.Vector3(Math.sin(cam.theta), 0, -Math.cos(cam.theta));
    const fwd = new THREE.Vector3(-Math.cos(cam.theta), 0, -Math.sin(cam.theta));
    cam.target.addScaledVector(right, -dx * k).addScaledVector(fwd, dy * k);
    const lim = SIZE / 2 + 4;
    cam.target.x = Math.max(-lim, Math.min(lim, cam.target.x));
    cam.target.z = Math.max(-lim, Math.min(lim, cam.target.z));
  }

  function pick(cx, cy, brk) {
    const r = renderer.domElement.getBoundingClientRect();
    const v = new THREE.Vector2(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(v, camera);
    const hits = raycaster.intersectObjects([...(dim === 'home' ? [groundMesh] : []), ...root.children, ...ghostRoot.children], true).map(normHit);
    const breaking = brk === undefined ? sel === 0 : brk;
    if (!breaking) { const gh = hits.find(h => { const gk = h.object.userData.ghostK; const g = gk && ghosts.get(gk); return g && g.mesh.visible; }); if (gh) return gh; }
    for (const h of hits) {
      const gk = h.object.userData.ghostK;
      if (gk) { const g = ghosts.get(gk); if (breaking || !g || !g.mesh.visible) continue; }
      return h;
    }
    return null;
  }

  function hover(cx, cy) {
    if (!running) return;
    const h = pick(cx, cy);
    if (!h) { hoverBox.visible = false; return; }
    const target = targetCell(h, sel === 0);
    if (!target) { hoverBox.visible = false; return; }
    hoverBox.position.set(target[0], target[1] + 0.5, target[2]); hoverBox.visible = true;
  }

  function targetCell(h, breaking) {
    if (h.object.userData.ghostK) {
      if (breaking) return null;
      const g = h.object.userData.ghostK.split(',').map(Number);
      return world.has(h.object.userData.ghostK) ? null : g;
    }
    if (h.object.userData.ground) {
      if (breaking) return null;
      const x = Math.round(h.point.x), z = Math.round(h.point.z);
      return inBounds(x, 0, z) ? [x, 0, z] : null;
    }
    const k = h.object.userData.k; if (!k) return null;
    const [x, y, z] = k.split(',').map(Number);
    if (breaking) return [x, y, z];
    const b = world.get(k);
    const shape = b && PA.BLOCKS[b.t] && PA.BLOCKS[b.t].shape;
    if (shape === 'cross' || shape === 'torch' || shape === 'flat' || shape === 'button' || shape === 'rail') return null;
    const n = h.face ? h.face.normal.clone().transformDirection(h.object.matrixWorld) : new THREE.Vector3(0, 1, 0);
    const nx = x + Math.round(n.x), ny = y + Math.round(n.y), nz = z + Math.round(n.z);
    return inBounds(nx, ny, nz) ? [nx, ny, nz] : null;
  }
  function inBounds(x, y, z) { const h = SIZE / 2; return x >= -h && x < h && z >= -h && z < h && y >= 0 && y < MAXH; }

  function act(cx, cy, forceBreak) {
    const breaking = forceBreak || sel === 0;
    const pc = pickCart(cx, cy);
    if (pc) {
      if (forceBreak) { removeCart(pc); toast('Carrinho removido'); return; }
      if (riding === pc) { if (Math.abs(pc.v) < 0.5) launchCart(pc); return; }
      if (!riding) { mount(pc); return; }
    }
    if (!breaking && sel > 0 && (hotbar[sel - 1] || '').startsWith('magic:')) { useMagic(hotbar[sel - 1], cx, cy); return; }
    if (pvpOn() && avatars.size) { const r = renderer.domElement.getBoundingClientRect(); raycaster.setFromCamera(new THREE.Vector2(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1), camera); const av = pickAvatar(raycaster.ray); if (av && av.dist < 12) { attackAvatar(av.id, av.a); return; } }
    if (dim !== 'home') { const mm = pickMob(cx, cy); if (mm) { attackMob(mm); return; } }
    const h = pick(cx, cy, breaking);
    if (!h) return;
    const hk = h.object.userData.k, hb = hk && world.get(hk);
    const cur = hotbar[sel - 1];
    if (!breaking && hb && hb.t === 'button') { pressButton(hk); return; }
    if (!breaking && hb && hb.t === 'chest' && dim !== 'home') { openTreasure(hk); return; }
    if (!breaking && hb && (hb.t === 'lever' || hb.t === 'leveron')) { const [x, y, z] = hk.split(',').map(Number); swapQuiet(x, y, z, hb.t === 'lever' ? 'leveron' : 'lever', hb.r); sfx('click'); schedulePower(); toast(hb.t === 'lever' ? 'Alavanca LIGADA' : 'Alavanca desligada'); save(); return; }
    if (!breaking && hb && hb.t === 'craftingtable' && cur !== 'tool:isqueiro') { window.Craft.openTable(); return; }
    if (!breaking && hb && (hb.t === 'furnace' || hb.t === 'furnacelit') && cur !== 'tool:isqueiro') {
      const [fx, fy, fz] = hk.split(',').map(Number);
      window.Craft.openFurnace(on => { const b = world.get(hk); if (b && (b.t === 'furnace' || b.t === 'furnacelit')) swapQuiet(fx, fy, fz, on ? 'furnacelit' : 'furnace', b.r); if (on) smoke(fx, fy, fz); });
      return;
    }
    if (!breaking && isTool(cur)) { useTool(cur, h); return; }
    const t = targetCell(h, breaking);
    if (!t) return;
    const k = K(t[0], t[1], t[2]);
    if (breaking) {
      if (!world.has(k)) return;
      const bt = world.get(k).t;
      if (bt === 'bedrock' && dim !== 'home') { toast('A rocha-matriz é o fundo do mundo: ela não quebra!'); return; }
      setBlock(t[0], t[1], t[2], null, 0, true);
      puff(t[0], t[1], t[2]);
      const msg = window.Craft.onBreak(bt); if (msg) toast(msg);
      if (bt === 'wheat' && tut && tutStep() && tutStep().action === 'harvest') { tut.harvest = (tut.harvest || 0) + 1; renderTut(); if (tut.harvest >= 3) tutEvent('harvest'); }
    } else {
      { const ex = cellType(t[0], t[1], t[2]); if (ex && !(isLiq(ex) || REPL(ex))) return; }
      if (isRail(hotbar[sel - 1]) && !solidCell(t[0], t[1] - 1, t[2])) { toast('O trilho precisa de um bloco embaixo!'); return; }
      if (solidType(hotbar[sel - 1]) && overlapsPlayer(t[0], t[1], t[2])) { toast('' + HN() + ' está aí! Afaste-se um pouco'); return; }
      const gh = ghosts.get(k);
      if (gh && h.object.userData.ghostK && gh.t !== hotbar[sel - 1]) {
        selectBlock(gh.t);
        toast('Aqui vai: ' + PA.BLOCKS[gh.t].name + ' — toque de novo');
        return;
      }
      // gira o "rosto" do bloco para a câmera
      const fr = Math.round(((Math.PI / 2 - cam.theta) / (Math.PI / 2)) % 4 + 4) % 4;
      let rr = (fr + rotSel) % 4;
      if (isStairs(hotbar[sel - 1])) { const lx = -Math.cos(cam.theta), lz = -Math.sin(cam.theta); rr = ((Math.abs(lx) > Math.abs(lz) ? (lx > 0 ? 3 : 1) : (lz > 0 ? 2 : 0)) + rotSel) % 4; }
      setBlock(t[0], t[1], t[2], hotbar[sel - 1], rr, true);
    }
    save();
  }

  // botão: ativa pistões próximos; slime em cima do pistão lança o herói
  function pressButton(k) {
    const [bx, by, bz] = k.split(',').map(Number);
    sfx('click'); pressed.add(k); schedulePower(); after(1, () => { pressed.delete(k); schedulePower(); });
    let launched = false, found = false;
    for (let x = bx - 3; x <= bx + 3; x++) for (let y = by - 2; y <= by + 1; y++) for (let z = bz - 3; z <= bz + 3; z++) {
      const t = cellType(x, y, z);
      if (t !== 'piston' && t !== 'stickypiston') continue;
      found = true;
      if (cellType(x, y + 1, z) === 'slime') {
        const onIt = Math.round(P.pos.x) === x && Math.round(P.pos.z) === z && Math.abs(P.pos.y - (y + 2)) < 0.15;
        bump(x, y + 1, z);
        if (onIt) { P.vel.y = 21; P.onGround = false; launched = true; sfx('launch'); after(0.6, () => tutEvent('launch')); }
      }
    }
    if (navigator.vibrate) navigator.vibrate(launched ? [20, 30, 60] : 15);
    toast(launched ? 'DECOLAGEM! 🚀' : found ? 'Clique! Suba no slime e aperte de novo' : 'Clique!');
  }
  function bump(x, y, z) {
    const b = world.get(K(x, y, z)); if (!b) return;
    const m = b.mesh; let n = 0;
    const tick = () => { n++; m.position.y = y + 0.5 + Math.sin(n / 8 * Math.PI) * 0.6; if (n < 8) requestAnimationFrame(tick); else m.position.y = y + 0.5; };
    tick();
  }

  function puff(x, y, z) {
    const g = new THREE.Group();
    const m = new THREE.MeshBasicMaterial({ color: 0x777777 });
    for (let i = 0; i < 8; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.12), m); s.position.set(x + (Math.random() - 0.5) * 0.6, y + 0.5 + (Math.random() - 0.5) * 0.6, z + (Math.random() - 0.5) * 0.6); s.userData.v = new THREE.Vector3((Math.random() - 0.5) * 0.08, Math.random() * 0.08, (Math.random() - 0.5) * 0.08); g.add(s); }
    scene.add(g);
    let n = 0; const tick = () => { n++; g.children.forEach(s => { s.position.add(s.userData.v); s.userData.v.y -= 0.008; }); if (n < 22) requestAnimationFrame(tick); else scene.remove(g); };
    tick();
  }

  function undo() {
    const u = undoStack.pop(); if (!u) { toast('Nada para desfazer'); return; }
    const [x, y, z] = u.k.split(',').map(Number);
    setBlock(x, y, z, u.prev ? u.prev.t : null, u.prev ? u.prev.r : 0, false);
    save();
  }

  // ================= FERRAMENTAS, TNT, REDSTONE, PORTAL =================
  const timers = [];
  function after(sec, fn) { timers.push({ t: performance.now() + sec * 1000, fn }); }
  function runTimers(now) { for (let i = timers.length - 1; i >= 0; i--) if (timers[i].t <= now) { const f = timers[i].fn; timers.splice(i, 1); f(); } }
  function sfx(n) { if (window.Music && window.Music.sfx) window.Music.sfx(n); }
  const N6 = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];

  function useTool(tool, h) {
    const hk = h.object.userData.k, hb = hk && world.get(hk);
    const hit = hk ? hk.split(',').map(Number) : null;
    if (tool === 'tool:isqueiro') {
      if (hb && hb.t === 'tnt') { ignite(...hit, 3); return; }
      const t = targetCell(h, false);
      if (hb && hb.t === 'obsidian') {
        // tocou na própria moldura: procura o vão vizinho
        for (const d of N6) { const n = [hit[0] + d[0], hit[1] + d[1], hit[2] + d[2]]; if (!world.has(K(...n)) && n[1] >= 0 && tryLightPortal(...n)) return; }
      }
      if (t && !world.has(K(...t))) {
        if (tryLightPortal(...t)) return;
        // acende fogo no chão / em cima do bloco
        const below = solidCell(t[0], t[1] - 1, t[2]);
        if (below && !overlapsPlayer(...t)) {
          swapQuiet(t[0], t[1], t[2], 'fire', 0); sfx('fire');
          after(4, () => { const b = world.get(K(...t)); if (b && b.t === 'fire') swapQuiet(t[0], t[1], t[2], null); });
          N6.forEach(d => { const n = [t[0] + d[0], t[1] + d[1], t[2] + d[2]]; if (cellType(...n) === 'tnt') ignite(...n, 3); });
          toast(hb && hb.t === 'obsidian' ? 'Para o portal: moldura de obsidiana 4x5 (sem os cantos)' : 'Fogo! 🔥');
          return;
        }
      }
      toast(TOOLS[tool].tip); return;
    }
    if (tool === 'tool:balde_agua' || tool === 'tool:balde_lava') {
      const liq = tool === 'tool:balde_agua' ? 'water' : 'lava';
      const t = targetCell(h, false);
      const ex = t && cellType(...t);
      if (!t || (ex && !(isLiq(ex) && lvlAt(...t) > 0) && !REPL(ex))) { toast(TOOLS[tool].tip); return; }
      if (liq === 'water' && dim === 'nether') { puff(...t); sfx('fire'); toast('Tsss... a água evaporou no calor do Nether! 💨'); return; }
      setBlock(t[0], t[1], t[2], liq, 0, true); sfx('fire'); save();
      toast(liq === 'water' ? 'Água! Veja ela se espalhar 💧' : 'Lava! Ela escorre devagar... 🔥');
      return;
    }
    if (tool === 'tool:carrinho') {
      if (hb && isRail(hb.t)) { const c = spawnCart(...hit); if (c) { toast('Carrinho no trilho! Toque nele para subir 🎢'); sfx('click'); } return; }
      toast('Toque num TRILHO para colocar o carrinho'); return;
    }
    if (tool === 'tool:balde') {
      if (hb && (hb.t === 'water' || hb.t === 'lava') && (hb.r || 0) > 0) { toast('Pegue na FONTE: o bloco cheio de onde a água sai'); return; }
      if (hb && (hb.t === 'water' || hb.t === 'lava')) {
        setBlock(...hit, null, 0, true); sfx('click');
        const full = hb.t === 'water' ? 'tool:balde_agua' : 'tool:balde_lava';
        hotbar[sel - 1] = full; buildHotbar(); saveHotbar();
        toast(hb.t === 'water' ? 'Balde cheio de água! 💧' : 'Balde cheio de lava! 🔥'); save();
        return;
      }
      toast(TOOLS[tool].tip); return;
    }
    if (tool === 'tool:carvao') {
      if (hb && (hb.t === 'furnace' || hb.t === 'furnacelit')) {
        swapQuiet(...hit, 'furnacelit', hb.r); sfx('fire'); smoke(...hit);
        toast('Fornalha acesa! Cada carvão cozinha 8 itens 🔥');
        after(20, () => { const b = world.get(hk); if (b && b.t === 'furnacelit') swapQuiet(...hit, 'furnace', b.r); });
        save(); return;
      }
      toast('Dica: carvão + graveto = 4 tochas. Peguei uma tocha para você!');
      selectBlock('torch'); return;
    }
  }

  // ---- TNT ----
  const lit = new Map(); // key -> {blink}
  function ignite(x, y, z, fuse) {
    const k = K(x, y, z); if (lit.has(k) || cellType(x, y, z) !== 'tnt') return;
    const blink = new THREE.Mesh(new THREE.BoxGeometry(1.04, 1.04, 1.04), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 }));
    blink.position.set(x, y + 0.5, z); scene.add(blink);
    lit.set(k, { blink, t0: performance.now(), fuse });
    sfx('fuse'); if (fuse > 1) toast('TNT acesa! Corre, ' + HN() + '! 💣');
    after(fuse, () => { scene.remove(blink); lit.delete(k); if (cellType(x, y, z) === 'tnt') explode(x, y, z); });
  }
  const RESIST = new Set(['bedrock', 'obsidian', 'water', 'lava', 'debris', 'netheriteblock']);
  let recentBooms = [];
  function explode(cx, cy, cz, RR, magic) {
    netSend({ t: 'fx', k: 'boom', d: dim, x: cx, y: cy, z: cz });
    quiet = true; netBatch = [];
    if (!magic) setBlock(cx, cy, cz, null, 0, false);
    const nowB = performance.now(); recentBooms = recentBooms.filter(q => nowB - q[0] < 1500);
    const nearB = magic ? 0 : recentBooms.filter(q => Math.hypot(q[1] - cx, q[2] - cy, q[3] - cz) < 9).length;
    if (!magic) recentBooms.push([nowB, cx, cy, cz]);
    const R = RR || Math.min(10, 6.5 + nearB * 1.2), removed = [];
    for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) for (let y = Math.max(0, Math.floor(cy - R)); y <= Math.ceil(cy + R); y++) for (let z = Math.floor(cz - R); z <= Math.ceil(cz + R); z++) {
      const d = Math.hypot(x - cx, y - cy, z - cz); if (d > R - Math.random() * 0.6) continue;
      const t = cellType(x, y, z); if (!t || RESIST.has(t)) continue;
      if (t === 'tnt') { quiet = false; ignite(x, y, z, 0.5 + Math.random() * 0.8); quiet = true; continue; }
      setBlock(x, y, z, null, 0, false); removed.push([x, y, z]);
    }
    quiet = false;
    const nb = netBatch; netBatch = null;
    if (nb.length) netSend({ t: 'sets', d: dim, l: nb });
    const pf = Math.min(1, 45 / Math.max(1, removed.length));
    removed.forEach(p => { if (Math.random() < pf) puff(...p); });
    boomFx(cx, cy, cz, magic ? 1 : R / 3.2);
    if (mobs.length) mobsNear(new THREE.Vector3(cx, cy + 0.5, cz), R + 1).forEach(m => damageMob(m, magic ? 0 : 8, 8, new THREE.Vector3(cx, cy, cz)));
    // empurra o herói
    const dx = P.pos.x - cx, dy = P.pos.y + 0.9 - (cy + 0.5), dz = P.pos.z - cz, d = Math.hypot(dx, dy, dz);
    const PR = magic ? 6 : R + 3;
    if (d < PR && !magic) { const f = Math.min(14, (PR - d) * 1.6) / Math.max(0.5, d); P.vel.x += dx * f; P.vel.z += dz * f; P.vel.y += Math.min(11, 4 + (PR - d)); P.onGround = false; }
    schedulePower(); checkAllPortals(); save(); if (!magic) tutEvent('explode');
  }
  let shake = 0, lastBubble = 0, lastScan = 0, bubbleSrc = [];
  const bubbles = [], bubbleGeo = new THREE.BoxGeometry(0.1, 0.1, 0.1), bubbleMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 });
  const fx = [];
  function boomFx(x, y, z, big) {
    big = big || 1;
    sfx('boom'); shake = Math.min(1, 0.45 * big); if (navigator.vibrate) navigator.vibrate([60, 30, 90]);
    toast(big > 1.5 ? 'BUUUUM!!! 💥💥' : 'BUM! 💥');
    const g = new THREE.Group(); const cols = [0xffd23a, 0xff8a1a, 0x555555, 0x888888, 0xffffff];
    for (let i = 0; i < 40 * Math.min(2, big); i++) {
      const s = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.25, 0.25), new THREE.MeshBasicMaterial({ color: cols[i % cols.length], transparent: true }));
      s.position.set(x, y + 0.5, z);
      s.userData.v = new THREE.Vector3((Math.random() - 0.5), Math.random() * 0.9, (Math.random() - 0.5)).multiplyScalar(0.35 * Math.sqrt(big));
      g.add(s);
    }
    const flash = new THREE.PointLight(0xffaa55, 30, 14); flash.position.set(x, y + 1, z); g.add(flash);
    scene.add(g); fx.push({ g, t0: performance.now(), dur: 900 });
  }
  function smoke(x, y, z) {
    const g = new THREE.Group();
    for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.18), new THREE.MeshBasicMaterial({ color: 0x999999, transparent: true })); s.position.set(x + (Math.random() - 0.5) * 0.5, y + 1, z + (Math.random() - 0.5) * 0.5); s.userData.v = new THREE.Vector3(0, 0.02 + Math.random() * 0.02, 0); g.add(s); }
    scene.add(g); fx.push({ g, t0: performance.now(), dur: 1200, soft: true });
  }
  function updateFx(now) {
    for (let i = fx.length - 1; i >= 0; i--) {
      const f = fx[i], p = (now - f.t0) / f.dur;
      if (p >= 1) { scene.remove(f.g); if (f.light) scene.remove(f.light); fx.splice(i, 1); continue; }
      if (f.beam) { f.g.traverse(o => { if (o.material) o.material.opacity = 1 - p; }); if (f.light) f.light.intensity *= 0.85; continue; }
      f.g.children.forEach(s => { if (s.userData.v) { s.position.add(s.userData.v); if (!f.soft) s.userData.v.y -= 0.012; s.material.opacity = 1 - p; s.scale.setScalar(1 + p * (f.soft ? 2 : 0.5)); } else if (s.isLight) s.intensity = 30 * (1 - p) * (1 - p); });
    }
    lit.forEach(v => { const ph = Math.floor((now - v.t0) / 220) % 2; v.blink.material.opacity = ph ? 0.55 : 0; const sc = 1 + Math.max(0, (now - v.t0) / 1000 - v.fuse + 0.6) * 0.15; v.blink.scale.setScalar(sc); });
    // bolhas subindo (areia das almas) ou descendo (magma)
    if (now - lastBubble > 140) {
      lastBubble = now;
      if (now - lastScan > 1000) { lastScan = now; bubbleSrc = []; world.forEach((v, k) => { if (v.t === 'soulsand' || v.t === 'magma') { const [x, y, z] = k.split(',').map(Number); let top = y + 1; while (cellType(x, top, z) === 'water') top++; if (top > y + 1) bubbleSrc.push([x, y, z, top, v.t === 'soulsand' ? 1 : -1]); } }); }
      bubbleSrc.forEach(([x, y, z, top, dir]) => {
        if (bubbles.length > 90) return;
        const b = new THREE.Mesh(bubbleGeo, bubbleMat);
        b.position.set(x + (Math.random() - 0.5) * 0.6, dir > 0 ? y + 1.05 : top - 0.1, z + (Math.random() - 0.5) * 0.6);
        b.userData = { dir, y0: y + 1, top }; scene.add(b); bubbles.push(b);
      });
    }
    for (let i = bubbles.length - 1; i >= 0; i--) { const b = bubbles[i]; b.position.y += b.userData.dir * 0.09; b.position.x += Math.sin(now / 150 + i) * 0.004; if (b.position.y > b.userData.top - 0.05 || b.position.y < b.userData.y0) { scene.remove(b); bubbles.splice(i, 1); } }
    if (shake > 0) { shake = Math.max(0, shake - 0.016); camera.position.x += (Math.random() - 0.5) * shake; camera.position.y += (Math.random() - 0.5) * shake; }
    // fogo perto de TNT acende a TNT
  }

  // ---- REDSTONE (energia) ----
  let powered = new Set(), pressed = new Set(), powerPending = false;
  function schedulePower() { if (powerPending) return; powerPending = true; Promise.resolve().then(() => { powerPending = false; updatePower(); }); }
  function isSource(x, y, z) { const t = cellType(x, y, z); return t === 'redstonetorch' || t === 'redstoneblock' || t === 'leveron' || pressed.has(K(x, y, z)) || (plateKeys.size > 0 && pressed.has(K(x, y + 1, z)) && plateKeys.has(K(x, y + 1, z))); }
  function updatePower() {
    // fio de redstone conduz energia por até 15 blocos
    const dust = new Map(), q = [];
    world.forEach((v, k) => {
      if (v.t !== 'redstonedust') return;
      const [x, y, z] = k.split(',').map(Number);
      if (N6.some(d => isSource(x + d[0], y + d[1], z + d[2])) || isSource(x, y - 1, z)) { dust.set(k, 15); q.push([x, y, z, 15]); }
    });
    while (q.length) {
      const [x, y, z, p] = q.shift(); if (p <= 1) continue;
      for (const d of [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [1, 1, 0], [-1, 1, 0], [0, 1, 1], [0, 1, -1], [1, -1, 0], [-1, -1, 0], [0, -1, 1], [0, -1, -1]]) {
        const n = [x + d[0], y + d[1], z + d[2]], nk = K(...n);
        if (cellType(...n) === 'redstonedust' && !dust.has(nk)) { dust.set(nk, p - 1); q.push([...n, p - 1]); }
      }
    }
    const isPowered = (x, y, z) => N6.some(d => { const n = [x + d[0], y + d[1], z + d[2]]; return isSource(...n) || dust.has(K(...n)); });
    const now = new Set();
    world.forEach((v, k) => {
      if (!['tnt', 'lamp', 'lampoff', 'piston', 'stickypiston', 'trapdoor', 'trapdoor_open', 'dispenser', 'noteblock'].includes(v.t)) return;
      const [x, y, z] = k.split(',').map(Number);
      if (isPowered(x, y, z)) now.add(k);
    });
    const tq = [...now].filter(k => { const v = world.get(k); return v && (v.t === 'trapdoor' || v.t === 'trapdoor_open'); });
    while (tq.length) { const [x, y, z] = tq.pop().split(',').map(Number); for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nk = K(x + dx, y, z + dz), nv = world.get(nk); if (nv && (nv.t === 'trapdoor' || nv.t === 'trapdoor_open') && !now.has(nk)) { now.add(nk); tq.push(nk); } } }
    const changes = [];
    world.forEach((v, k) => {
      const [x, y, z] = k.split(',').map(Number), on = now.has(k), was = powered.has(k);
      if (v.t === 'lampoff' && on) changes.push([x, y, z, 'lamp', v.r]);
      if (v.t === 'lamp' && !on) changes.push([x, y, z, 'lampoff', v.r]);
      if (v.t === 'tnt' && on && !lit.has(k)) ignite(x, y, z, 3);
      if ((v.t === 'piston' || v.t === 'stickypiston') && on && !was) firePiston(x, y, z);
      if (v.t === 'trapdoor' && on) { changes.push([x, y, z, 'trapdoor_open', v.r]); trapHold.set(k, performance.now() + 2000); if (!was) { sfx('click'); tutEvent('trapdoor'); } }
      if (v.t === 'trapdoor_open') {
        if (on) trapHold.set(k, performance.now() + 2000);
        else if ((trapHold.get(k) || 0) > performance.now() || (Math.abs(P.pos.x - x) < 0.8 && Math.abs(P.pos.z - z) < 0.8 && P.pos.y + P.h > y && P.pos.y < y + 1)) { now.add(k); after(0.5, schedulePower); }
        else changes.push([x, y, z, 'trapdoor', v.r]);
      }
      if (v.t === 'dispenser' && on && !was) fireDispenser(x, y, z);
      if (v.t === 'noteblock' && on && !was) { sfx('alarm'); toast('🔔 ALARME! Alguém pisou na placa!'); }
    });
    changes.forEach(c => swapQuiet(...c));
    powered = now;
  }
  function firePiston(x, y, z) {
    if (cellType(x, y + 1, z) !== 'slime') return;
    bump(x, y + 1, z);
    const onIt = Math.round(P.pos.x) === x && Math.round(P.pos.z) === z && Math.abs(P.pos.y - (y + 2)) < 0.15;
    if (onIt) { P.vel.y = 21; P.onGround = false; toast('DECOLAGEM! 🚀'); after(0.6, () => tutEvent('launch')); sfx('launch'); if (navigator.vibrate) navigator.vibrate([20, 30, 60]); }
  }

  // ---- PORTAL DO NETHER ----
  function tryLightPortal(x, y, z) {
    for (const ax of ['z', 'x']) {
      const cells = framed(x, y, z, ax);
      if (!cells) continue;
      cells.forEach(c => swapQuiet(c[0], c[1], c[2], 'portal', ax === 'z' ? 0 : 1));
      sfx('portal'); toast('PORTAL ACESO! Entre nele, ' + HN() + ' ✨'); if (navigator.vibrate) navigator.vibrate([30, 50, 30]); tutEvent('portal_lit');
      save(); return true;
    }
    return false;
  }
  // preenche o vão dentro da moldura no plano (ax = eixo fixo)
  function framed(x, y, z, ax) {
    const seen = new Set([K(x, y, z)]), q = [[x, y, z]], out = [];
    let minA = 1e9, maxA = -1e9, minY = 1e9, maxY = -1e9;
    while (q.length) {
      const c = q.pop(); out.push(c);
      const a = ax === 'z' ? c[0] : c[2];
      minA = Math.min(minA, a); maxA = Math.max(maxA, a); minY = Math.min(minY, c[1]); maxY = Math.max(maxY, c[1]);
      if (out.length > 21 * 21 || maxA - minA > 20 || maxY - minY > 20) return null;
      const ns = ax === 'z' ? [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]] : [[0, 0, 1], [0, 0, -1], [0, 1, 0], [0, -1, 0]];
      for (const d of ns) {
        const n = [c[0] + d[0], c[1] + d[1], c[2] + d[2]], nk = K(...n);
        if (seen.has(nk)) continue;
        const t = cellType(...n);
        if (t === 'obsidian') continue;
        if (t && t !== 'fire') return null;
        if (n[1] < 0) return null;
        seen.add(nk); q.push(n);
      }
    }
    if (maxA - minA < 1 || maxY - minY < 2) return null; // mínimo 2x3 por dentro
    return out;
  }
  function checkPortalBreak(x, y, z) {
    N6.forEach(d => { const n = [x + d[0], y + d[1], z + d[2]]; if (cellType(...n) === 'portal') validatePortal(...n); });
  }
  function checkAllPortals() { const ps = []; world.forEach((v, k) => { if (v.t === 'portal') ps.push(k.split(',').map(Number)); }); ps.forEach(p => { if (cellType(...p) === 'portal') validatePortal(...p); }); }
  function validatePortal(x, y, z) {
    const b = world.get(K(x, y, z)); const ax = b.r % 2 ? 'x' : 'z';
    const seen = new Set([K(x, y, z)]), q = [[x, y, z]], region = []; let ok = true;
    const ns = ax === 'z' ? [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]] : [[0, 0, 1], [0, 0, -1], [0, 1, 0], [0, -1, 0]];
    while (q.length) {
      const c = q.pop(); region.push(c);
      for (const d of ns) { const n = [c[0] + d[0], c[1] + d[1], c[2] + d[2]], nk = K(...n), t = cellType(...n); if (seen.has(nk)) continue; if (t === 'portal') { seen.add(nk); q.push(n); } else if (t !== 'obsidian') ok = false; }
    }
    if (!ok) { region.forEach(c => swapQuiet(c[0], c[1], c[2], null)); sfx('click'); toast('O portal apagou'); }
  }

  // ambiente "Nether" ao atravessar o portal
  let nether = false, portalT = 0, portalArmed = true;
  function setNether(on) {
    nether = on;
    const sky = on ? 0x4a1410 : 0xf7f7f5;
    scene.background.setHex(sky); scene.fog.color.setHex(sky);
    groundMesh.material.color.setHex(on ? 0xa04030 : 0xffffff);
    bigGround.material.color.setHex(on ? 0x7a2a20 : 0xffffff);
    document.getElementById('game').classList.toggle('nether', on);
    toast(on ? 'Bem-vindo ao Nether! 🔥' : 'De volta ao mundo branco!');
  }
  function portalCheck(dt) {
    const cx = Math.round(P.pos.x), cz = Math.round(P.pos.z);
    const c1 = cellType(cx, Math.floor(P.pos.y + 0.5), cz), c2 = cellType(cx, Math.floor(P.pos.y + 0.05), cz);
    const kind = (c1 === 'portal' || c2 === 'portal') ? 'nether' : (c1 === 'endportal' || c2 === 'endportal') ? 'end' : null;
    const fxEl = document.getElementById('portalFx');
    if (kind && portalArmed) {
      portalT += dt;
      const need = kind === 'end' ? 1.3 : 2.2;
      if (fxEl) { fxEl.classList.toggle('end', kind === 'end'); fxEl.style.opacity = Math.min(0.9, portalT / need); }
      if (portalT > need) {
        portalT = 0; portalArmed = false;
        if (dim === 'home') { tutEvent(kind); enterDim(kind); } else leaveDim();
        if (fxEl) fxEl.style.opacity = 0;
      }
    } else {
      portalT = 0; if (fxEl) fxEl.style.opacity = 0;
      if (!kind) portalArmed = true;
    }
  }

  // ---------- UI: barra rápida + inventário ----------
  function slotHTML(i) {
    if (i === 0) { const pi = window.Craft && window.Craft.bestPickIcon(); return `<button class="slot${sel === 0 ? ' sel' : ''}" data-i="0" title="Quebrar">${pi ? `<img src="${PA.iconURL(pi, 48)}">` : '<b class="fist">✊</b>'}<span>Quebrar</span></button>`; }
    const t = hotbar[i - 1];
    return `<button class="slot${sel === i ? ' sel' : ''}" data-i="${i}"><img src="${PA.iconURL(iconOf(t), 48)}"></button>`;
  }
  function buildHotbar() {
    let h = '';
    for (let i = 0; i <= hotbar.length; i++) h += slotHTML(i);
    el.hotbar.innerHTML = h;
    el.hotbar.querySelectorAll('.slot').forEach(b => b.onclick = () => {
      sel = +b.dataset.i; buildHotbar();
      toast(sel === 0 ? (window.Craft.bestTier() ? 'Picareta: toque num bloco para quebrar' : 'Mão: toque num bloco para quebrar. Crie uma picareta na mesa!') : isTool(hotbar[sel - 1]) ? TOOLS[hotbar[sel - 1]].tip : nameOf(hotbar[sel - 1]));
    });
  }
  function buildInventory() {
    el.invGrid.innerHTML = PALETTE.filter(t => PA.BLOCKS[t] || isTool(t)).map(t => `<button class="islot${isTool(t) ? ' tool' : ''}" data-t="${t}"><img src="${PA.iconURL(iconOf(t), 48)}"><span>${nameOf(t)}</span></button>`).join('');
    el.invGrid.querySelectorAll('.islot').forEach(b => b.onclick = () => { selectBlock(b.dataset.t); el.inv.classList.remove('open'); });
    document.querySelectorAll('#invTabs button').forEach(b => b.onclick = () => {
      document.querySelectorAll('#invTabs button').forEach(x => x.classList.toggle('on', x === b));
      const tab = b.dataset.tab;
      el.invGrid.style.display = tab === 'blocos' ? '' : 'none';
      document.getElementById('invItems').style.display = tab === 'itens' ? '' : 'none';
      document.getElementById('invMagic').style.display = tab === 'magicos' ? '' : 'none';
      if (tab === 'itens') window.Craft.renderBag(document.getElementById('invItems'));
    });
    const mg = document.getElementById('invMagic');
    mg.innerHTML = MAGIC.map(t => `<button class="islot magic" data-t="${t}"><img src="${PA.iconURL(iconOf(t), 48)}"><span>${nameOf(t)}</span></button>`).join('') + '<p class="cempty" style="display:block;grid-column:1/-1">Itens mágicos são exclusivos do HeGu Craft! Toque em um para colocar na barra.</p>';
    mg.querySelectorAll('.islot').forEach(b => b.onclick = () => { selectBlock(b.dataset.t); el.inv.classList.remove('open'); });
    window.Craft.onChange(() => { buildHotbar(); const it = document.getElementById('invItems'); if (it && it.style.display !== 'none') window.Craft.renderBag(it); });
  }
  function selectBlock(t) {
    if (!PA.BLOCKS[t] && !isTool(t)) return;
    let i = hotbar.indexOf(t);
    if (i < 0) { const slot = sel > 0 ? sel - 1 : 0; hotbar[slot] = t; i = slot; }
    sel = i + 1; buildHotbar(); saveHotbar();
    toast(isTool(t) ? TOOLS[t].tip : nameOf(t) + ' selecionado');
  }

  let toastT;
  function toast(msg) { if (!el.toast) return; el.toast.textContent = msg; el.toast.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => el.toast.classList.remove('show'), 1600); }

  // ---------- guia de construção ----------
  function centerModel(model) {
    let minX = 1e9, maxX = -1e9, minZ = 1e9, maxZ = -1e9, minY = 1e9;
    model.forEach(b => { minX = Math.min(minX, b[0]); maxX = Math.max(maxX, b[0]); minZ = Math.min(minZ, b[2]); maxZ = Math.max(maxZ, b[2]); minY = Math.min(minY, b[1]); });
    const ox = -Math.floor((minX + maxX) / 2), oz = -Math.floor((minZ + maxZ) / 2), oy = -minY;
    return { list: model.map(b => [b[0] + ox, b[1] + oy, b[2] + oz, ...b.slice(3)]), h: 0 };
  }
  let hints = [];
  function hintTick() {
    if (!hints.length || !player) return;
    const now = performance.now();
    for (const h of hints) if (Math.hypot(P.pos.x - h.x, P.pos.z - h.z) < 2.6 && Math.abs(P.pos.y - h.y) < 3 && now - (h.t || 0) > 9000) { h.t = now; toast(h.txt); clearTimeout(toastT); toastT = setTimeout(() => el.toast.classList.remove('show'), 4500); break; }
  }
  function loadBuild(build, mode) {
    hints = [];
    if (dim !== 'home') leaveDim(true);
    if (mode === 'guide' && build.tutorial) { startTutorial(build); return; }
    clearGhosts();
    const { list } = centerModel(mode === 'guide' && build.guideModel ? build.guideModel() : build.model());
    if (mode === 'show') {
      clearWorld();
      list.forEach(b => setBlock(b[0], b[1], b[2], b[3], b[5] || 0, false));
      if (build.hints) { const all = build.model(); let mx = 1e9, Mx = -1e9, mz = 1e9, Mz = -1e9, my = 1e9; all.forEach(b => { mx = Math.min(mx, b[0]); Mx = Math.max(Mx, b[0]); mz = Math.min(mz, b[2]); Mz = Math.max(Mz, b[2]); my = Math.min(my, b[1]); }); const ox = -Math.floor((mx + Mx) / 2), oz = -Math.floor((mz + Mz) / 2), oy = -my; hints = build.hints().map(h => ({ x: h[0] + ox, y: h[1] + oy, z: h[2] + oz, txt: h[3] })); }
      const st = list.find(b => b[3] === 'brakerail'); if (st) spawnCart(st[0], st[1], st[2]);
      toast(build.nome + ' pronta! Gire para ver.');
    } else {
      clearWorld();
      list.forEach(b => {
        const k = K(b[0], b[1], b[2]);
        const mesh = makeMesh(b[3], 0, true);
        mesh.position.set(b[0], b[1] + 0.5, b[2]);
        mesh.userData.ghostK = k; mesh.traverse(o => { o.userData.ghostK = k; });
        ghostRoot.add(mesh); ghosts.set(k, { t: b[3], mesh });
      });
      guide = { nome: build.nome, total: list.length, ys: list.map(b => b[1]) };
      const types = [...new Set(list.map(b => b[3]))];
      hotbar = types.slice(0, 8); while (hotbar.length < 8) hotbar.push(['grass', 'planks', 'cobblestone', 'glass'][hotbar.length % 4]);
      sel = 1; buildHotbar();
      updateGuide();
      toast('Coloque os blocos nos lugares transparentes!');
    }
    let maxY = 0, maxZ = 0; list.forEach(b => { maxY = Math.max(maxY, b[1]); maxZ = Math.max(maxZ, b[2]); });
    if (mode === 'show') { setPlayMode(false); cam.theta = Math.PI / 4; cam.phi = 1.05; cam.target.set(0, Math.min(maxY / 2, 6), 0); cam.dist = Math.max(14, maxY * 2.4 + 10); respawn(0, Math.min(SIZE / 2 - 2, maxZ + 3)); }
    else { setPlayMode(true); respawn(0, Math.min(SIZE / 2 - 2, maxZ + 5)); cam.dist = Math.max(10, maxY * 1.6 + 8); cam.phi = 1.12; }
    save();
  }
  function updateGuide(hit) {
    if (!el.guide) return;
    if (tut) { renderTut(); return; }
    if (!guide) { el.guide.classList.remove('show'); const hp = document.querySelector('.ghelp'); if (hp) hp.style.display = ''; return; }
    const left = ghosts.size;
    el.guide.classList.add('show');
    let minY = 1e9; ghosts.forEach((g, k) => { const y = +k.split(',')[1]; if (y < minY) minY = y; });
    ghosts.forEach((g, k) => { g.mesh.visible = +k.split(',')[1] === minY; });
    if (left && guide.layer !== minY) { if (guide.layer !== undefined) toast('Camada concluída! Próxima ⬆'); guide.layer = minY; }
    document.querySelector('.ghelp').style.display = 'none';
    if (left === 0) {
      el.guide.innerHTML = `<b>🏆 Construção concluída!</b> <button id="gGuideOk" class="pbtn small">OK</button>`;
      if (hit && guide.nome.indexOf('Portal') >= 0) { selectBlock('tool:isqueiro'); setTimeout(() => toast('Agora toque DENTRO da moldura com o isqueiro! 🔥'), 1700); }
      document.getElementById('gGuideOk').onclick = () => { guide = null; updateGuide(); };
      if (hit && navigator.vibrate) navigator.vibrate([30, 40, 60]);
    } else {
      const pct = Math.round((1 - left / guide.total) * 100);
      const layers = [...new Set(guide.ys)].sort((a, b) => a - b);
      el.guide.innerHTML = `<b>${guide.nome}</b><div class="gbar"><i style="width:${pct}%"></i></div><small>camada ${layers.indexOf(minY) + 1}/${layers.length} • faltam ${left}</small> <button id="gGuideX" class="pbtn small">✕</button>`;
      document.getElementById('gGuideX').onclick = () => clearGhosts();
    }
  }

  // ================= TUTORIAL JOGÁVEL =================
  let tut = null, arrow = null;
  const hitMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
  const ghostEdges = new THREE.EdgesGeometry(new THREE.BoxGeometry(0.98, 0.98, 0.98)), ghostLine = new THREE.LineBasicMaterial({ color: 0xffb000, transparent: true, opacity: 0.85 });
  const tutStep = () => tut && tut.steps[tut.cur];
  function startTutorial(build) {
    if (dim !== 'home') leaveDim(true);
    clearGhosts(); clearWorld();
    window.Craft.close();
    const T = build.tutorial, steps = T.passos;
    const raw = T.model ? T.model() : build.model();
    let lastBuild = 0; steps.forEach((p, i) => { if (p.f) lastBuild = i; });
    const tagged = raw.map(b => { let s = steps.findIndex(p => p.f && p.f(b)); if (s < 0) s = lastBuild; return [b[0], b[1], b[2], b[3], s]; });
    const { list } = centerModel(tagged);
    list.forEach(b => {
      const k = K(b[0], b[1], b[2]);
      const mesh = makeMesh(b[3], 0, true);
      mesh.position.set(b[0], b[1] + 0.5, b[2]); mesh.visible = false;
      mesh.add(new THREE.Mesh(G.cube, hitMat)); mesh.add(new THREE.LineSegments(ghostEdges, ghostLine));
      mesh.userData.ghostK = k; mesh.traverse(o => { o.userData.ghostK = k; });
      ghostRoot.add(mesh); ghosts.set(k, { t: b[3], mesh, step: b[4] });
    });
    const cob = list.filter(b => b[3] === 'cobblestone');
    let maxY = 0, maxZ = 0; list.forEach(b => { maxY = Math.max(maxY, b[1]); maxZ = Math.max(maxZ, b[2]); });
    tut = { id: build.id, nome: build.nome, steps, cur: -1, total: list.length, topY: maxY, harvest: 0,
      box: cob.length ? { x0: Math.min(...cob.map(b => b[0])) + 0.6, x1: Math.max(...cob.map(b => b[0])) - 0.6, z0: Math.min(...cob.map(b => b[2])) + 0.6, z1: Math.max(...cob.map(b => b[2])) - 0.6 } : null };
    if (!arrow) {
      arrow = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.6, 4), new THREE.MeshBasicMaterial({ color: 0xffd23a }));
      arrow.rotation.x = Math.PI; scene.add(arrow);
    }
    setPlayMode(true); respawn(0, Math.min(SIZE / 2 - 2, maxZ + 5));
    cam.dist = Math.max(10, maxY * 1.6 + 8); cam.phi = 1.12;
    document.querySelector('.ghelp').style.display = 'none';
    gotoStep(0);
    save();
  }
  function stepGhosts(i) { const out = []; ghosts.forEach((g, k) => { if (g.step === i) out.push([k, g]); }); return out; }
  function gotoStep(i) {
    tut.cur = i; netSend({ t: 'tut', cur: i });
    const st = tut.steps[i];
    ghosts.forEach(g => { g.mesh.visible = g.step === i; });
    if (!st) { finishTutorial(); return; }
    if (!st.action) {
      const gs = stepGhosts(i);
      if (!gs.length) { gotoStep(i + 1); return; }
      const types = [...new Set(gs.map(x => x[1].t === 'water' ? 'tool:balde_agua' : x[1].t))];
      types.forEach(t => { if (!hotbar.includes(t)) { const free = hotbar.findIndex((h, j) => !types.includes(h) && j > 0 && h !== 'tool:isqueiro'); hotbar[free >= 0 ? free : 1] = t; } });
      sel = hotbar.indexOf(types[0]) + 1; buildHotbar();
    } else {
      if (st.tool) { if (!hotbar.includes(st.tool)) hotbar[5] = st.tool; sel = hotbar.indexOf(st.tool) + 1; buildHotbar(); }
      if (st.action === 'harvest') { sel = 0; buildHotbar(); }
      if (st.action === 'cart_place') { if (!hotbar.includes('tool:carrinho')) hotbar[7] = 'tool:carrinho'; sel = hotbar.indexOf('tool:carrinho') + 1; buildHotbar(); }
      if (st.action === 'craft:pao' && !hotbar.includes('craftingtable')) { hotbar[7] = 'craftingtable'; sel = 8; buildHotbar(); }
    }
    renderTut();
  }
  function tutGhostFilled() {
    if (!tut) return;
    const left = stepGhosts(tut.cur).length;
    if (left === 0) { sfx('step'); toast('✅ Muito bem!'); if (navigator.vibrate) navigator.vibrate(30); after(0.35, () => tut && gotoStep(tut.cur + 1)); }
    else renderTut();
  }
  function tutEvent(name, arg) {
    const st = tutStep(); if (!st || !st.action) return;
    if (st.action === name || st.action === name + ':' + arg) { sfx('step'); gotoStep(tut.cur + 1); }
  }
  window.Craft && window.Craft.setEventHandler((n, a) => tutEvent(n, a));
  function tutTick(dt) {
    if (!tut) return;
    const st = tutStep();
    if (st && st.action === 'inside' && tut.box) { const b = tut.box; if (P.pos.x > b.x0 && P.pos.x < b.x1 && P.pos.z > b.z0 && P.pos.z < b.z1) tutEvent('inside'); }
    if (st && st.action === 'top' && P.pos.y >= tut.topY - 0.1 && !inWaterAt(P.pos.x, P.pos.y + 0.4, P.pos.z)) tutEvent('top');
    // seta e sombras piscando
    if (arrow) {
      let target = null;
      if (st && !st.action) { let best = 1e9; stepGhosts(tut.cur).forEach(([k]) => { const [x, y, z] = k.split(',').map(Number); const d = y * 100 + Math.hypot(x - P.pos.x, z - P.pos.z); if (d < best) { best = d; target = [x, y, z]; } }); }
      arrow.visible = !!target;
      if (target) arrow.position.set(target[0], target[1] + 1.55 + Math.sin(performance.now() / 180) * 0.15, target[2]);
    }
    const op = 0.28 + 0.22 * Math.sin(performance.now() / 260);
    for (const k in matCache) if (k.endsWith(':g')) { const m = matCache[k]; (Array.isArray(m) ? m : [m]).forEach(x => { x.opacity = op; }); }
  }
  function completeStep() {
    const st = tutStep(); if (!st || st.action) return;
    const gs = stepGhosts(tut.cur).sort((a, b) => a[0].split(',')[1] - b[0].split(',')[1]);
    let blocked = false;
    gs.forEach(([k, g], i) => after(i * 0.03, () => {
      if (!ghosts.has(k)) return;
      const [x, y, z] = k.split(',').map(Number);
      if (solidType(g.t) && overlapsPlayer(x, y, z)) { if (!blocked) { blocked = true; respawn(P.pos.x, Math.min(SIZE / 2 - 2, P.pos.z + 3)); } }
      setBlock(x, y, z, g.t, 0, true);
    }));
    after(gs.length * 0.03 + 0.1, save);
  }
  function renderTut() {
    if (!tut) return;
    el.guide.classList.add('show', 'tut');
    const st = tutStep(), n = tut.steps.length;
    if (!st) {
      el.guide.innerHTML = `<div class="trow"><b>🏆 MUITO BEM!</b><button id="gTutOk" class="pbtn small green">OK</button></div><div class="ttxt">${tut.nome}: você conseguiu, ${HN()}! Continue construindo à vontade.</div>`;
      document.getElementById('gTutOk').onclick = () => { clearGhosts(); el.guide.classList.remove('tut'); };
      return;
    }
    const left = st.action ? 0 : stepGhosts(tut.cur).length;
    const tot = st.action ? 0 : tut.steps[tut.cur]._tot || (tut.steps[tut.cur]._tot = left);
    const extra = st.action === 'harvest' ? ` (${tut.harvest}/3)` : '';
    el.guide.innerHTML = `<div class="trow"><b>PASSO ${tut.cur + 1}/${n}</b><div class="dots">${tut.steps.map((x, i) => `<i class="${i < tut.cur ? 'ok' : i === tut.cur ? 'cur' : ''}"></i>`).join('')}</div>${st.action ? '' : '<button id="gTutDo" class="pbtn small">⚡ Completar</button>'}<button id="gTutX" class="pbtn small">✕</button></div>
      <div class="ttxt ${st.action ? 'act' : ''}">${st.txt}${extra}</div>${st.action ? '' : `<div class="gbar"><i style="width:${Math.round((1 - left / Math.max(1, tot)) * 100)}%"></i></div><small>${left === 1 ? 'falta 1 bloco' : 'faltam ' + left + ' blocos'} — siga a seta amarela</small>`}`;
    const x = document.getElementById('gTutX'); if (x) x.onclick = () => { clearGhosts(); el.guide.classList.remove('tut'); };
    const d = document.getElementById('gTutDo'); if (d) d.onclick = completeStep;
  }
  function finishTutorial() {
    if (arrow) arrow.visible = false;
    sfx('win'); confetti(); if (navigator.vibrate) navigator.vibrate([40, 40, 40, 40, 120]);
    renderTut();
  }
  function confetti() {
    const g = new THREE.Group(); const cols = [0xff3a3a, 0xffd23a, 0x3ac83a, 0x3a8aff, 0xff7aff, 0xffffff];
    for (let i = 0; i < 70; i++) {
      const s = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.04), new THREE.MeshBasicMaterial({ color: cols[i % cols.length], transparent: true }));
      s.position.set(P.pos.x + (Math.random() - 0.5) * 3, P.pos.y + 3 + Math.random() * 2, P.pos.z + (Math.random() - 0.5) * 3);
      s.userData.v = new THREE.Vector3((Math.random() - 0.5) * 0.05, Math.random() * 0.08, (Math.random() - 0.5) * 0.05); g.add(s);
    }
    scene.add(g); fx.push({ g, t0: performance.now(), dur: 2600, soft: false });
  }

  // ================= MUNDOS: END E NETHER =================
  let dim = 'home', floorSolid = true, home = null, terrain = null, dimInfo = null, stars = null;
  const DIMS = {
    end: { nome: 'End', sky: 0x140f22, fog: [28, 70], top: 'endstone', body: 'endstone', seed: 7, tower: 'obsidian', towerTop: 'beacon' },
    nether: { nome: 'Nether', sky: 0x3a0e0a, fog: [24, 66], top: 'netherrack', body: 'netherrack', seed: 13, tower: 'basalt', towerTop: 'glowstone' },
  };
  const OPAQUE = t => { const b = PA.BLOCKS[t]; return !!b && !b.alpha && !b.liquid && !b.shape; };
  const PROXY_M = new THREE.Matrix4();
  function normHit(h) {
    if (h && h.instanceId !== undefined && h.object.userData.keys) {
      h.object.getMatrixAt(h.instanceId, PROXY_M);
      return { point: h.point, face: h.face, distance: h.distance, object: { userData: { k: h.object.userData.keys[h.instanceId] }, matrixWorld: PROXY_M } };
    }
    return h;
  }
  function rand32(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  // blocos do terreno desenhados em lote (InstancedMesh) para o celular aguentar
  function Terrain(group) {
    const by = {}, byC = {}; const m4 = new THREE.Matrix4();
    const geoFor = tt => { const b = PA.BLOCKS[tt] || {}; return b.liquid ? G.liquid : b.shape === 'stairs' ? G.stairs : b.shape === 'pane' ? G.pane : G.cube; };
    function ensure(t, need, ck) {
      let im = by[t];
      const tt = t.split('@')[0];
      if (im && im.userData.cap >= need) return im;
      const cap = Math.max(32, Math.ceil(need * 1.6));
      const nim = new THREE.InstancedMesh(geoFor(tt), mats(tt), cap);
      nim.userData.cap = cap; nim.userData.keys = []; nim.count = 0; nim.frustumCulled = true;
      if (im) { for (let i = 0; i < im.count; i++) { im.getMatrixAt(i, m4); nim.setMatrixAt(i, m4); nim.userData.keys[i] = im.userData.keys[i]; } nim.count = im.count; group.remove(im); im.dispose(); }
      else (byC[ck] || (byC[ck] = [])).push(t);
      group.add(nim); by[t] = nim; return nim;
    }
    return {
      add(k, t0, x, y, z, r) {
        const ck = Math.floor(x / RG) + ',' + Math.floor(z / RG), t = t0 + '@' + ck;
        const cur = by[t]; const im = ensure(t, (cur ? cur.count : 0) + 1, ck);
        const i = im.count++; m4.makeRotationY((r || 0) * Math.PI / 2); m4.setPosition(x, y + 0.5, z); im.setMatrixAt(i, m4); im.userData.keys[i] = k;
        im.instanceMatrix.needsUpdate = true; im.boundingSphere = null; return i;
      },
      remove(t0, i, x, z) {
        const t = t0 + '@' + Math.floor(x / RG) + ',' + Math.floor(z / RG);
        const im = by[t]; if (!im || i >= im.count) return;
        const last = im.count - 1;
        if (i !== last) { im.getMatrixAt(last, m4); im.setMatrixAt(i, m4); const lk = im.userData.keys[last]; im.userData.keys[i] = lk; const e = world.get(lk); if (e) e.inst = i; }
        im.count--; im.userData.keys.length = im.count; im.instanceMatrix.needsUpdate = true; im.boundingSphere = null;
      },
      dropChunk(ck) { (byC[ck] || []).forEach(t => { const im = by[t]; if (im) { group.remove(im); im.dispose(); delete by[t]; } }); delete byC[ck]; },
      disposeAll() { Object.keys(by).forEach(t => { by[t].dispose(); group.remove(by[t]); delete by[t]; }); },
      count() { return Object.keys(by).length; },
    };
  }
  function exposeAround(x, y, z) {
    if (!terrain) return;
    N6.forEach(d => {
      const n = [x + d[0], y + d[1], z + d[2]], nk = K(...n);
      if (world.has(nk) || dimDiffs[dim].has(nk)) return;
      const t = genType(...n);
      if (t && !SPECIAL_GEN.has(t)) world.set(nk, { t, r: 0, mesh: null, inst: terrain.add(nk, t, ...n, 0) });
    });
  }


  // ================= MUNDOS GRANDES (End / Nether) gerados em pedaços de 16x16 =================
  const CH = 16, RG = 32, DEPTH = 18, LAVA_Y = 4, YM = MAXH;
  const TYPES = [''], TIX = { '': 0 };
  const ti = t => (TIX[t] !== undefined ? TIX[t] : (TIX[t] = TYPES.push(t) - 1));
  const SPECIAL_GEN = new Set(['chest', 'portal', 'endframe', 'endportal', 'torch', 'lantern']);
  const ALWAYS_VIS = t => { const b = PA.BLOCKS[t]; return !!b && (!!b.shape || !!b.liquid); };
  const hash3 = (x, y, z, s) => { let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1440662683) + Math.imul(s, 1274126177)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  const ckOf = (x, z) => Math.floor(x / CH) + ',' + Math.floor(z / CH);
  let chunks = new Map();

  function planDim(d) {
    const D = DIMS[d], R = rand32(D.seed * 7919 + 3), half = 104, SPZ = 34, END = d === 'end';
    const ph = [0, 1, 2, 3, 4].map(() => R() * 6.28);
    const bucket = (map, x0, z0, x1, z1, item) => {
      for (let cx = Math.floor((x0 - 1) / CH); cx <= Math.floor((x1 + 1) / CH); cx++) for (let cz = Math.floor((z0 - 1) / CH); cz <= Math.floor((z1 + 1) / CH); cz++) {
        const k = cx + ',' + cz; let a = map.get(k); if (!a) map.set(k, a = []); a.push(item);
      }
    };
    const island = (x, z, m) => END ? Math.hypot(x, z) < 92 - (m || 0) : Math.abs(x) < half - (m || 0) && Math.abs(z) < half - (m || 0);
    // vilas primeiro (uma bem na frente de onde o herói chega)
    const vSpots = [[0, SPZ - 36]];
    for (let tries = 0; tries < 300 && vSpots.length < 5; tries++) {
      const x = Math.round((R() - 0.5) * 170), z = Math.round((R() - 0.5) * 170);
      if (!island(x, z, 20) || Math.hypot(x, z - SPZ) < 40 || vSpots.some(v => Math.hypot(v[0] - x, v[1] - z) < 46)) continue;
      vSpots.push([x, z]);
    }
    // montanhas
    const mts = [], mtB = new Map();
    for (let gx = -7; gx <= 7; gx++) for (let gz = -7; gz <= 7; gz++) {
      const skip = R() < 0.3, mx = Math.round(gx * 14.5 + (R() - 0.5) * 8), mz = Math.round(gz * 14.5 + (R() - 0.5) * 8), mh = 7 + R() * 8, mr = 3.6 + R() * 2.2;
      if (skip || Math.hypot(mx, mz - SPZ) < 19 || vSpots.some(v => Math.hypot(v[0] - mx, v[1] - mz) < 25) || !island(mx, mz, 7)) continue;
      mts.push([mx, mz, mh, mr]);
    }
    mts.sort((a, b) => b[2] - a[2]);
    mts.forEach(m => { const e = m[3] * 3.5; bucket(mtB, m[0] - e, m[1] - e, m[0] + e, m[1] + e, m); });
    function baseH(x, z) {
      if (!island(x, z, -4)) return -1;
      if (END) { const r = Math.hypot(x, z); if (r > 92 + Math.sin(Math.atan2(z, x) * 7 + ph[0]) * 2.5) return -1; }
      let h = DEPTH + 3 + Math.sin(x * 0.33 + ph[1]) * 0.9 + Math.sin(z * 0.29 + ph[2]) * 0.9 + Math.sin((x - z) * 0.21 + ph[3]) * 0.7 + Math.sin((x + z) * 0.07 + ph[4]) * 1.2;
      const ml = mtB.get(ckOf(x, z));
      if (ml) for (const [mx, mz, mh, mr] of ml) { const dx = x - mx, dz = z - mz; if (Math.abs(dx) > mr * 3.5 || Math.abs(dz) > mr * 3.5) continue; h += mh * Math.exp(-(dx * dx + dz * dz) / (2 * mr * mr)); }
      const ds = Math.hypot(x, z - SPZ); if (ds < 11) h = h * (ds / 11) + (DEPTH + 3) * (1 - ds / 11);
      return h;
    }
    const villages = vSpots.map(([x, z]) => ({ x, z, b: Math.max(DEPTH + 2, Math.round(baseH(x, z))) }));
    // lagos de lava na superfície (Nether)
    const lakes = [], lakeB = new Map();
    if (!END) for (let tries = 0; tries < 120 && lakes.length < 12; tries++) {
      const x = Math.round((R() - 0.5) * 180), z = Math.round((R() - 0.5) * 180), r = 2.4 + R() * 2;
      if (Math.hypot(x, z - SPZ) < 14 || villages.some(v => Math.hypot(v.x - x, v.z - z) < 20) || baseH(x, z) > DEPTH + 5) continue;
      const L = { x, z, r }; lakes.push(L); bucket(lakeB, x - r, z - r, x + r, z + r, L);
    }
    const lakeAt = (x, z) => { const l = lakeB.get(ckOf(x, z)); return !!l && l.some(L => Math.hypot(x - L.x, z - L.z) <= L.r); };
    function heightAt(x, z) {
      let h = baseH(x, z); if (h < 0) return -1;
      for (const v of villages) { const dv = Math.max(Math.abs(x - v.x), Math.abs(z - v.z)); if (dv < 21) { const w = dv < 16 ? 1 : (21 - dv) / 5; h = h * (1 - w) + v.b * w; } }
      if (lakeAt(x, z)) return DEPTH;
      return Math.max(3, Math.min(YM - 26, Math.round(h)));
    }
    // ---- túneis, salões e cavernas (cavidades) ----
    const carveB = new Map();
    const addC = c => {
      const rr = c.k === 'room' ? c.r0 : c.r + (c.grotto ? 1.5 : 0), ry = c.k === 'room' ? 6 : rr / (c.sy || 1);
      bucket(carveB, c.x - rr, c.z - rr, c.x + rr, c.z + rr, c); c.y0b = c.k === 'room' ? c.y0 : c.y - ry - 1; c.y1b = c.k === 'room' ? c.y0 + 14 : c.y + ry + 1;
    };
    const chambers = [], struct = new Map();
    const setS = (x, y, z, t, r) => struct.set(K(x, y, z), [x, y, z, t || '', r || 0]);
    const nCaves = Math.min(24, mts.length);
    for (let i = 0; i < nCaves; i++) {
      const [mx, mz, mh, mr] = mts[i];
      const alongX = R() < 0.5, grotto = i % 3 === 2, wig = 1.2 + R() * 1.2, fr = 2 + R() * 1.5;
      for (let t = 0; t <= 1; t += 0.012) {
        const a = -mr * 2.3 + t * mr * 4.6, w = Math.sin(t * Math.PI * fr) * wig, py = DEPTH + 2.5 + (grotto ? Math.sin(t * Math.PI * 2) * 1.4 : Math.sin(t * Math.PI) * 0.8);
        addC({ k: 's', x: alongX ? mx + a : mx + w, y: py, z: alongX ? mz + w : mz + a, r: grotto ? 1.4 + Math.sin(t * 9) * 0.3 : 1.55, sy: 1.15, grotto });
      }
      addC({ k: 'room', x: mx, z: mz, y0: DEPTH + 1, r0: mh > 10 ? 3.4 : 2.8 });
      if (i % 2 === 0) {
        const wx = mx + 1, wz = mz + 1, h = heightAt(wx, wz);
        for (let y = DEPTH + 2; y < h + 1; y++) for (let a = 0; a <= 1; a++) setS(wx + a, y, wz, '');
        for (let y = DEPTH + 2; y < h; y++) setS(wx - 1, y, wz, 'ladder', 1);
      }
      chambers.push([mx, DEPTH + 1, mz, i < 12]);
    }
    // túneis profundos ("minhocas"); alguns começam na superfície e descem
    const nW = END ? 55 : 70;
    for (let i = 0; i < nW; i++) {
      let x, z, entrance;
      if (i < 3) { x = [16, -18, 4][i]; z = SPZ - 14 - i * 9; entrance = true; }
      else { x = (R() - 0.5) * 190; z = (R() - 0.5) * 190; entrance = R() < 0.35; }
      if (!island(x, z, 8)) continue;
      let y = entrance ? heightAt(Math.round(x), Math.round(z)) + 1 : 5 + R() * (DEPTH - 9);
      let yaw = R() * 6.28, pitch = entrance ? -0.5 : 0;
      const len = 50 + R() * 70, r0 = 1.5 + R() * 0.8;
      for (let s = 0; s < len; s++) {
        x += Math.cos(yaw) * Math.cos(pitch); z += Math.sin(yaw) * Math.cos(pitch); y += Math.sin(pitch);
        yaw += (R() - 0.5) * 0.5;
        if (entrance && y > DEPTH - 3) pitch = -0.5; else pitch = pitch * 0.85 + (R() - 0.5) * 0.25;
        if (y < 4.5) { y = 4.5; pitch = Math.abs(pitch); }
        if (!entrance && y > DEPTH - 3) { y = DEPTH - 3; pitch = -Math.abs(pitch); }
        if (!island(x, z, 6)) break;
        addC({ k: 's', x, y, z, r: r0 + Math.sin(s * 0.3) * 0.4, sy: 1.1 });
        if (s % 25 === 24 && R() < 0.35) addC({ k: 's', x, y, z, r: 3.5 + R() * 1.5, sy: 1.3 });
      }
    }
    // grandes cavernas no fundo com lagos de lava
    for (let i = 0; i < 18; i++) {
      const x = (R() - 0.5) * 180, z = (R() - 0.5) * 180, y = 6 + R() * 4, r = 5 + R() * 3;
      if (island(x, z, r + 4)) addC({ k: 's', x, y, z, r, sy: 1.5 });
    }
    // bolsões de lava escondidos na pedra
    for (let i = 0; i < 34; i++) {
      const x = (R() - 0.5) * 190, z = (R() - 0.5) * 190, y = 3 + R() * 10;
      if (island(x, z, 5)) addC({ k: 's', x, y, z, r: 1.3 + R(), sy: 1, fill: true });
    }
    // poço de mina com escada perto da chegada (para descer fácil)
    {
      const mx = -9, mz = SPZ - 6, h = heightAt(mx, mz);
      for (let y = 5; y <= h + 1; y++) for (let a = 0; a <= 1; a++) for (let b = 0; b <= 1; b++) setS(mx + a, y, mz + b, '');
      for (let y = 5; y < h; y++) { setS(mx - 1, y, mz, 'ladder', 1); if (y % 5 === 0) setS(mx - 1, y, mz + 1, 'glowstone'); }
      for (let a = -1; a <= 2; a++) for (let b = -1; b <= 2; b++) { if (a >= 0 && a <= 1 && b >= 0 && b <= 1) continue; setS(mx + a, h - 1, mz + b, 'cobblestone'); }
      setS(mx + 2, h, mz - 1, 'torch'); setS(mx - 1, h, mz + 2, 'torch');
      for (let a = -2; a <= 3; a++) for (let b = -2; b <= 3; b++) setS(mx + a, 4, mz + b, 'cobblestone');
      addC({ k: 's', x: mx + 0.5, y: 8, z: mz + 0.5, r: 5.5, sy: 1.4 });
    }
    // torres para escalar
    const nT = END ? 22 : 14; let tw = 0;
    for (let tries = 0; tries < 200 && tw < nT; tries++) {
      const tx = Math.round((R() - 0.5) * 180), tz = Math.round((R() - 0.5) * 180), th = 10 + Math.floor(R() * 9);
      if (!island(tx, tz, 6) || Math.hypot(tx, tz - SPZ) < 10 || villages.some(v => Math.hypot(v.x - tx, v.z - tz) < 24)) continue;
      const base = heightAt(tx, tz); if (base < 0 || base > DEPTH + 5) continue;
      for (let y = base - 1; y < base + th; y++) for (let a = 0; a <= 1; a++) for (let b = 0; b <= 1; b++) setS(tx + a, y, tz + b, D.tower);
      setS(tx, base + th, tz, D.towerTop);
      if (tw % 2 === 0) for (let y = base; y < base + th; y++) setS(tx - 1, y, tz, 'ladder', 1);
      tw++;
    }
    // ---- vilas com casas de aldeão ----
    const ROTV = [[0, -1], [-1, 0], [0, 1], [1, 0]];
    const tf = (rot, lx, lz) => rot === 0 ? [lx, lz] : rot === 1 ? [-lz, lx] : rot === 2 ? [-lx, -lz] : [lz, -lx];
    const stairRot = (rot, rl) => { const v = tf(rot, ...ROTV[rl]); return ROTV.findIndex(q => q[0] === v[0] && q[1] === v[1]); };
    function house(cx, cz, b, rot, n) {
      const wall = ['planks', 'birchplanks', 'darkplanks', 'planks'][n % 4], roof = n % 2 ? 'stairs_stone' : 'stairs_wood', ridge = n % 2 ? 'cobblestone' : 'darkplanks';
      const S = (lx, y, lz, t, r) => { const [dx, dz] = tf(rot, lx, lz); setS(cx + dx, y, cz + dz, t, r === undefined ? 0 : stairRot(rot, r)); };
      for (let lx = -3; lx <= 3; lx++) for (let lz = -3; lz <= 3; lz++) {
        for (let y = b - 4; y < b; y++) S(lx, y, lz, 'cobblestone');
        for (let y = b; y <= b + 8; y++) S(lx, y, lz, '');
        const edge = Math.abs(lx) === 3 || Math.abs(lz) === 3, corner = Math.abs(lx) === 3 && Math.abs(lz) === 3;
        if (!edge) continue;
        for (let y = b; y <= b + 2; y++) {
          if (lz === -3 && lx === 0 && y <= b + 1) continue; // porta
          const win = y === b + 1 && !corner && ((Math.abs(lz) === 3 && Math.abs(lx) === 2) || (Math.abs(lx) === 3 && lz === 0));
          S(lx, y, lz, corner ? 'log' : win ? 'glass' : wall);
        }
      }
      // telhado de duas águas com escadas
      for (let k = 0; k <= 4; k++) {
        for (let lx = -4; lx <= 4; lx++) {
          if (k < 4) { S(lx, b + 3 + k, -4 + k, roof, 2); S(lx, b + 3 + k, 4 - k, roof, 0); }
          else S(lx, b + 3 + k, 0, ridge);
        }
        if (k < 4) for (let lz = -3 + k; lz <= 3 - k; lz++) { S(-3, b + 3 + k, lz, wall); S(3, b + 3 + k, lz, wall); }
      }
      S(2, b, 2, 'chest'); S(-2, b, 2, n % 2 ? 'furnace' : 'craftingtable'); S(2, b, -1, 'redwool'); S(2, b, 0, 'redwool'); S(-2, b, -2, 'torch');
      if (n % 3 === 0) S(-2, b, 1, 'bookshelf');
      for (let lz = -9; lz <= -4; lz++) S(0, b - 1, lz, 'gravel'); // caminho até o poço
    }
    villages.forEach((v, vi) => {
      const { x, z, b } = v;
      for (let a = -15; a <= 15; a++) for (let c = -15; c <= 15; c++) for (let y = b; y <= b + 3; y++) if (!struct.has(K(x + a, y, z + c))) setS(x + a, y, z + c, '');
      [[0, -11, 2], [11, 0, 3], [0, 11, 0], [-11, 0, 1]].forEach(([dx, dz, rot], hi) => house(x + dx, z + dz, b, rot, vi + hi));
      // poço no meio
      for (let a = -2; a <= 1; a++) for (let c = -2; c <= 1; c++) {
        const inner = a >= -1 && a <= 0 && c >= -1 && c <= 0;
        setS(x + a, b - 2, z + c, 'cobblestone');
        setS(x + a, b - 1, z + c, inner ? 'water' : 'cobblestone');
        if (!inner) setS(x + a, b, z + c, 'cobblestone');
        setS(x + a, b + 3, z + c, 'planks');
      }
      [[-2, -2], [1, -2], [-2, 1], [1, 1]].forEach(([a, c]) => { setS(x + a, b + 1, z + c, 'log'); setS(x + a, b + 2, z + c, 'log'); });
      // postes de luz, feno e abóboras
      [[-6, -6], [6, -6], [-6, 6], [6, 6]].forEach(([a, c], i) => { setS(x + a, b, z + c, 'log'); setS(x + a, b + 1, z + c, 'log'); setS(x + a, b + 2, z + c, 'lantern'); });
      [[-7, -3, 'hay'], [-7, -2, 'hay'], [-6, -3, 'hay'], [7, 3, 'pumpkin'], [7, 4, 'melon'], [6, 4, 'pumpkin'], [3, 7, 'hay']].forEach(([a, c, t]) => setS(x + a, b, z + c, t));
    });
    // plataforma e portal de volta
    const pz = SPZ + 6, pb = Math.max(heightAt(0, pz), DEPTH);
    for (let x = -3; x <= 3; x++) for (let z = pz - 3; z <= pz + 3; z++) { for (let y = pb; y < pb + 6; y++) setS(x, y, z, ''); for (let y = pb - 3; y < pb; y++) setS(x, y, z, D.body); }
    if (END) {
      for (let i = -1; i <= 1; i++) { setS(-2, pb, pz + i, 'endframe'); setS(2, pb, pz + i, 'endframe'); setS(i, pb, pz - 2, 'endframe'); setS(i, pb, pz + 2, 'endframe'); for (let j = -1; j <= 1; j++) setS(i, pb, pz + j, 'endportal'); }
    } else {
      [[0, 0], [1, 0], [0, 4], [1, 4]].forEach(([a, y]) => setS(a, pb + y, pz, 'obsidian'));
      for (let y = 1; y <= 3; y++) { setS(-1, pb + y, pz, 'obsidian'); setS(2, pb + y, pz, 'obsidian'); setS(0, pb + y, pz, 'portal'); setS(1, pb + y, pz, 'portal'); }
    }
    chambers.forEach(c => { if (c[3]) setS(c[0] - 2, c[1], c[2], 'chest'); });
    const structB = new Map(); struct.forEach(e => bucket(structB, e[0], e[2], e[0], e[2], e));
    const spawnY = heightAt(0, SPZ);
    return { d, D, END, heightAt, lakeAt, carveB, structB, chambers, villages, pz, pb, spawn: [0, spawnY, SPZ], chamber: chambers[0] || [0, DEPTH + 1, 0], chamber2: chambers[1] || chambers[0] };
  }

  function cellGenType(pl, x, y, z, h, lake) {
    const D = pl.D, q = hash3(x, y, z, D.seed);
    if (y === 0) return 'bedrock';
    if (lake && y === h - 1) return 'lava';
    if (y === h - 1) {
      if (!pl.END && h > DEPTH + 9 && q < 0.35) return 'glowstone';
      if (!pl.END && h <= DEPTH + 4 && q < 0.12) return 'soulsand';
      return D.top;
    }
    if (pl.END) {
      if (q < 0.05) return 'obsidian'; if (q < 0.08) return 'purpur';
      if (y < 12 && q < 0.11) return 'amethyst'; if (y < 9 && q < 0.125) return 'diamondore'; if (y < DEPTH && q < 0.135) return 'emeraldore';
      return y < 7 ? 'deepslate' : D.body;
    }
    if (q < 0.06) return 'quartzore';
    if (y < DEPTH - 3 && q < 0.085) return 'goldore';
    if (y < 9 && q < 0.1) return 'diamondore';
    if (y < 12 && q < 0.108) return 'debris';
    if (y <= LAVA_Y + 2 && q < 0.2) return 'magma';
    return y < 7 ? 'blackstone' : D.body;
  }

  function genChunk(cx, cz) {
    const ck = cx + ',' + cz; if (chunks.has(ck)) return;
    const pl = dimInfo.info, RW = CH + 2, x0 = cx * CH, z0 = cz * CH;
    const arr = new Uint8Array(RW * RW * YM);
    const I = (lx, y, lz) => (y * RW + lz) * RW + lx;
    const hs = new Int16Array(RW * RW);
    let maxY = 0;
    for (let lx = 0; lx < RW; lx++) for (let lz = 0; lz < RW; lz++) {
      const x = x0 - 1 + lx, z = z0 - 1 + lz, h = pl.heightAt(x, z); hs[lz * RW + lx] = h;
      if (h <= 0) continue; const lake = pl.lakeAt(x, z); maxY = Math.max(maxY, h);
      for (let y = 0; y < h; y++) arr[I(lx, y, lz)] = ti(cellGenType(pl, x, y, z, h, lake));
    }
    const BED = ti('bedrock'), LAVA = ti('lava');
    const cl = pl.carveB.get(ck) || [];
    const inR = (x, z) => x >= x0 - 1 && x <= x0 + CH && z >= z0 - 1 && z <= z0 + CH;
    // cavidades
    for (const c of cl) {
      if (c.k === 'room') {
        for (let y = c.y0; y <= c.y0 + 4; y++) { const rr = c.r0 - Math.max(0, y - c.y0 - 2) * 0.7; for (let x = Math.floor(c.x - rr); x <= Math.ceil(c.x + rr); x++) for (let z = Math.floor(c.z - rr); z <= Math.ceil(c.z + rr); z++) { if (!inR(x, z) || Math.hypot(x - c.x, z - c.z) > rr) continue; const i = I(x - x0 + 1, y, z - z0 + 1); if (arr[i] && arr[i] !== BED) arr[i] = 0; } }
        continue;
      }
      if (c.fill) continue;
      const ry = c.r / (c.sy || 1);
      for (let x = Math.floor(c.x - c.r); x <= Math.ceil(c.x + c.r); x++) for (let z = Math.floor(c.z - c.r); z <= Math.ceil(c.z + c.r); z++) {
        if (!inR(x, z)) continue;
        for (let y = Math.max(1, Math.floor(c.y - ry)); y <= Math.min(YM - 1, Math.ceil(c.y + ry)); y++) {
          if (Math.hypot(x - c.x, (y - c.y) * (c.sy || 1), z - c.z) > c.r) continue;
          const i = I(x - x0 + 1, y, z - z0 + 1); if (arr[i] && arr[i] !== BED) arr[i] = y <= LAVA_Y ? LAVA : 0;
        }
      }
    }
    // bolsões de lava, cristais nas grutas e luzes nos salões
    for (const c of cl) {
      if (c.fill) {
        for (let x = Math.floor(c.x - c.r); x <= Math.ceil(c.x + c.r); x++) for (let z = Math.floor(c.z - c.r); z <= Math.ceil(c.z + c.r); z++) for (let y = Math.max(1, Math.floor(c.y - c.r)); y <= Math.ceil(c.y + c.r); y++) {
          if (!inR(x, z) || Math.hypot(x - c.x, y - c.y, z - c.z) > c.r) continue; const i = I(x - x0 + 1, y, z - z0 + 1); if (arr[i] && arr[i] !== BED) arr[i] = LAVA;
        }
      } else if (c.grotto) {
        const R2 = c.r + 1.3;
        for (let x = Math.floor(c.x - R2); x <= Math.ceil(c.x + R2); x++) for (let z = Math.floor(c.z - R2); z <= Math.ceil(c.z + R2); z++) for (let y = Math.max(1, Math.floor(c.y - R2)); y <= Math.ceil(c.y + R2); y++) {
          if (!inR(x, z)) continue; const dd = Math.hypot(x - c.x, y - c.y, z - c.z); if (dd <= c.r || dd > R2) continue;
          const i = I(x - x0 + 1, y, z - z0 + 1); if (!arr[i] || arr[i] === BED || arr[i] === LAVA) continue;
          const q = hash3(x, y, z, 99);
          if (pl.END) { if (q < 0.22) arr[i] = ti('amethyst'); else if (q < 0.28) arr[i] = ti('diamondore'); }
          else { if (q < 0.16) arr[i] = ti('quartzore'); else if (q < 0.26) arr[i] = ti('glowstone'); else if (q < 0.31) arr[i] = ti('goldore'); }
        }
      } else if (c.k === 'room') {
        for (let i2 = -1; i2 <= 1; i2++) { const x = Math.round(c.x) + i2 * 2, z = Math.round(c.z); if (!inR(x, z)) continue; let y = c.y0 + 1; while (y < c.y0 + 14 && !arr[I(x - x0 + 1, y, z - z0 + 1)]) y++; if (y < c.y0 + 14) arr[I(x - x0 + 1, y, z - z0 + 1)] = ti('glowstone'); }
      }
    }
    // construções (vilas, torres, poços, portal)
    const rots = new Map(), specials = [];
    for (const e of (pl.structB.get(ck) || [])) {
      const [x, y, z, t, r] = e; if (!inR(x, z) || y < 0 || y >= YM) continue;
      const i = I(x - x0 + 1, y, z - z0 + 1); arr[i] = t ? ti(t) : 0; if (t) maxY = Math.max(maxY, y + 1);
      if (r) rots.set(i, r);
      if (SPECIAL_GEN.has(t) && x >= x0 && x < x0 + CH && z >= z0 && z < z0 + CH) specials.push(e);
    }
    // guarda o terreno gerado (sem as mudanças do herói)
    const own = new Uint8Array(CH * CH * YM);
    for (let y = 0; y < YM; y++) for (let lz = 0; lz < CH; lz++) own.set(arr.subarray(I(1, y, lz + 1), I(1, y, lz + 1) + CH), (y * CH + lz) * CH);
    chunks.set(ck, { x0, z0, arr: own, guards: [] });
    // mudanças salvas do herói
    const diffs = dimDiffs[dim], mine = new Set(), placeD = [];
    diffs.forEach((v, k) => {
      const p = k.split(','), x = +p[0], y = +p[1], z = +p[2]; if (!inR(x, z) || y < 0 || y >= YM) return;
      const i = I(x - x0 + 1, y, z - z0 + 1); const [t, r] = v ? v.split(':') : ['', 0];
      arr[i] = t && PA.BLOCKS[t] ? ti(t) : 0; if (t) maxY = Math.max(maxY, y + 1);
      if (x >= x0 && x < x0 + CH && z >= z0 && z < z0 + CH) { mine.add(i); if (t && PA.BLOCKS[t]) placeD.push([x, y, z, t, +r || 0]); }
    });
    // só os blocos que encostam no ar viram desenho
    const opq = new Uint8Array(TYPES.length + 64);
    TYPES.forEach((t, j) => { opq[j] = t && OPAQUE(t) ? 1 : 0; });
    const op = i => opq[arr[i]] === 1;
    const top = Math.min(YM, maxY + 1);
    for (let y = 0; y < top; y++) for (let lz = 1; lz <= CH; lz++) for (let lx = 1; lx <= CH; lx++) {
      const i = I(lx, y, lz), v = arr[i]; if (!v || mine.has(i)) continue;
      const t = TYPES[v]; if (SPECIAL_GEN.has(t)) continue;
      const vis = ALWAYS_VIS(t) || !op(i - 1) || !op(i + 1) || !op(i - RW) || !op(i + RW) || (y > 0 && !op(i - RW * RW)) || y === YM - 1 || !op(i + RW * RW);
      if (!vis) continue;
      const x = x0 + lx - 1, z = z0 + lz - 1, k = K(x, y, z), r = rots.get(i) || 0;
      world.set(k, { t, r, mesh: null, inst: terrain.add(k, t, x, y, z, r) });
    }
    generating = true; quiet = true;
    specials.forEach(e => { if (!mine.has(I(e[0] - x0 + 1, e[1], e[2] - z0 + 1))) setBlock(e[0], e[1], e[2], e[3], e[4], false); });
    placeD.forEach(e => setBlock(e[0], e[1], e[2], e[3], e[4], false));
    quiet = false; generating = false;
    if (placeD.length) schedulePower();
    // guardas das cavernas e aldeões
    const inC = (x, z) => Math.floor(x / CH) === cx && Math.floor(z / CH) === cz;
    pl.chambers.forEach(c => { if (c[3] && inC(c[0], c[2])) { spawnMob('golem', [c[0] + 0.5, c[1], c[2]]); const m = mobs[mobs.length - 1]; if (m) { m.guard = true; m.ck = ck; } } });
    pl.villages.forEach(v => { if (!inC(v.x, v.z)) return; [[3, -3], [-3, 4], [5, 5], [-5, -4]].forEach(([a, b]) => { spawnMob('aldeao', [v.x + a + 0.5, v.b, v.z + b + 0.5]); const m = mobs[mobs.length - 1]; if (m && m.type === 'aldeao') { m.guard = true; m.ck = ck; m.home = new THREE.Vector3(v.x, v.b, v.z); } }); });
  }
  function dropRegion(rk) {
    const [rx, rz] = rk.split(',').map(Number);
    for (let a = 0; a < RG / CH; a++) for (let b = 0; b < RG / CH; b++) dropChunk((rx * RG / CH + a) + ',' + (rz * RG / CH + b));
    terrain.dropChunk(rk);
  }
  function dropChunk(ck) {
    const c = chunks.get(ck); if (!c) return;
    for (let x = c.x0; x < c.x0 + CH; x++) for (let z = c.z0; z < c.z0 + CH; z++) for (let y = 0; y < YM; y++) {
      const k = K(x, y, z), e = world.get(k); if (!e) continue;
      if (e.mesh) root.remove(e.mesh); world.delete(k);
    }
    chunks.delete(ck);
    for (let i = mobs.length - 1; i >= 0; i--) if (mobs[i].ck === ck) { mobGroup.remove(mobs[i].g); mobs.splice(i, 1); }
  }
  function genType(x, y, z) {
    const c = chunks.get(ckOf(x, z)); if (!c || y < 0 || y >= YM) return null;
    const v = c.arr[(y * CH + (z - c.z0)) * CH + (x - c.x0)]; return v ? TYPES[v] : null;
  }
  const LOAD_R = 64, DROP_R = 112;
  function ensureNear(px, pz) { if (dim === 'home') return; const cx = Math.floor(px / CH), cz = Math.floor(pz / CH); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) inMap(cx + a, cz + b) && genChunk(cx + a, cz + b); }
  const inMap = (cx, cz) => cx * CH < 108 && (cx + 1) * CH > -108 && cz * CH < 108 && (cz + 1) * CH > -108;
  let chunkScan = 0;
  function updateChunks(budget) {
    if (dim === 'home' || !dimInfo || !dimInfo.info) return;
    ensureNear(P.pos.x, P.pos.z);
    const t0 = performance.now(), pcx = P.pos.x / CH - 0.5, pcz = P.pos.z / CH - 0.5, rr = LOAD_R / CH;
    const need = [];
    for (let cx = Math.floor(pcx - rr); cx <= Math.ceil(pcx + rr); cx++) for (let cz = Math.floor(pcz - rr); cz <= Math.ceil(pcz + rr); cz++) {
      if (!inMap(cx, cz) || chunks.has(cx + ',' + cz)) continue;
      const d = Math.hypot(cx - pcx, cz - pcz); if (d <= rr) need.push([d, cx, cz]);
    }
    need.sort((a, b) => a[0] - b[0]);
    for (const [, cx, cz] of need) { genChunk(cx, cz); if (performance.now() - t0 > budget) break; }
    if (++chunkScan % 30 === 0) { const far = new Set(); chunks.forEach(c => { const rx = Math.floor(c.x0 / RG), rz = Math.floor(c.z0 / RG); if (Math.hypot(rx * RG + RG / 2 - P.pos.x, rz * RG + RG / 2 - P.pos.z) > DROP_R) far.add(rx + ',' + rz); }); far.forEach(dropRegion); }
  }

  function addStars() {
    const g = new THREE.BufferGeometry(), n = 500, p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const u = Math.random() * 6.28, v = Math.acos(Math.random() * 2 - 1), r = 140; p[i * 3] = r * Math.sin(v) * Math.cos(u); p[i * 3 + 1] = Math.abs(r * Math.cos(v)) - 20; p[i * 3 + 2] = r * Math.sin(v) * Math.sin(u); }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    stars = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xe8d8ff, size: 1.4, fog: false }));
    scene.add(stars);
  }

  function enterDim(d) {
    if (dim !== 'home') leaveDim(true);
    clearGhosts(); if (window.Craft.isOpen()) window.Craft.close();
    lit.forEach(v => v.blink && scene.remove(v.blink)); lit.clear(); timers.length = 0; powered = new Set();
    clearCarts(); home = { world, root, undo: undoStack, pos: P.pos.clone() };
    root.visible = false;
    world = new Map(); root = new THREE.Group(); scene.add(root); terrain = Terrain(root); undoStack = [];
    dim = d; dimInfo = DIMS[d];
    SIZE = 208; floorSolid = d !== 'end'; camera.far = dimInfo.fog[1] + 15; camera.updateProjectionMatrix();
    groundMesh.visible = false; bigGround.visible = d !== 'end'; bigGround.material.color.setHex(0x5a1a12);
    scene.background.setHex(dimInfo.sky); scene.fog.color.setHex(dimInfo.sky); scene.fog.near = dimInfo.fog[0]; scene.fog.far = dimInfo.fog[1];
    if (d === 'end') addStars();
    clearMobs(); chunks = new Map();
    dimInfo.info = planDim(d);
    looted = lootedBy[d];
    hp = MAXHP; kills = 0;
    document.getElementById('game').classList.add('adventure');
    document.getElementById('game').classList.toggle('dim-end', d === 'end');
    document.getElementById('game').classList.toggle('dim-nether', d === 'nether');
    setPlayMode(true); respawn(); updateChunks(90);
    portalArmed = false;
    spawnMobs();
    updateHUD();
    toast(d === 'end' ? 'Bem-vindo ao END! 🌌 Cuidado com os bichos!' : 'Bem-vindo ao NETHER! 🔥 Cuidado com os bichos!');
    sfx('portal'); buildHotbar();
  }
  function leaveDim(silent) {
    if (dim === 'home') return;
    clearMobs(); clearCarts(); if (stars) { scene.remove(stars); stars = null; }
    lit.forEach(v => v.blink && scene.remove(v.blink)); lit.clear(); timers.length = 0; powered = new Set();
    if (terrain) terrain.disposeAll(); chunks = new Map();
    scene.remove(root);
    world = home.world;
    setTimeout(flushPendingHome, 0); root = home.root; root.visible = true; undoStack = home.undo || [];
    dim = 'home'; terrain = null; SIZE = 32; floorSolid = true; camera.far = 300; camera.updateProjectionMatrix();
    groundMesh.visible = true; bigGround.visible = true; bigGround.material.color.setHex(0xffffff); groundMesh.material.color.setHex(0xffffff);
    scene.background.setHex(0xf7f7f5); scene.fog.color.setHex(0xf7f7f5); scene.fog.near = 45; scene.fog.far = 95;
    document.getElementById('game').classList.remove('adventure', 'dim-end', 'dim-nether');
    P.pos.copy(home.pos); P.vel.set(0, 0, 0); portalArmed = false; hp = MAXHP; updateHUD();
    if (!silent) { toast('De volta ao mundo branco! 🏠'); sfx('portal'); }
  }

  // ---- tesouro da caverna ----
  let looted = new Set();
  function openTreasure(k) {
    if (looted.has(k)) { toast('Este baú já está vazio.'); return; }
    looted.add(k);
    const tbl = looted.size % 3;
    const loot = tbl === 2 ? [['esmeralda', 4], ['diamante', 2], ['ouro', 3], ['redstone', 6]] : tbl === 1 ? [['diamante', 4], ['ferro', 6], ['lapis', 5], ['obsidiana', 2]] : dim === 'end' ? [['diamante', 3], ['ouro', 4], ['ferro', 5], ['obsidiana', 4]] : [['ouro', 6], ['diamante', 2], ['carvao', 8], ['obsidiana', 3]];
    loot.forEach(([id, n]) => window.Craft._give(id, n));
    sfx('win'); confetti(); if (navigator.vibrate) navigator.vibrate([40, 40, 80]);
    toast('TESOURO! 💎 ' + loot.map(([id, n]) => n + ' ' + (window.Craft.IT[id] ? window.Craft.IT[id][0] : id)).join(', '));
  }

  // ================= BICHOS =================
  const mobs = []; let mobGroup = null, kills = 0, hp = 20, invT = 0, calmT = 0, regenT = 0, spawnT = 0, swingT = 0, swordTip = false;
  const MAXHP = 20;
  const MOBS = {
    geleco: { nome: { end: 'Geleco', nether: 'Geleco de lava' }, w: 0.9, h: 0.9, hp: 6, dmg: 2, speed: 2.6, hop: true, drop: 'gosma', color: { end: 0xa070ff, nether: 0xff7a20 }, accent: { end: 0x4a1a8a, nether: 0x8a2a00 } },
    aranha: { nome: { end: 'Aranha de cristal', nether: 'Aranha de brasa' }, w: 1.1, h: 0.6, hp: 8, dmg: 2, speed: 3.4, drop: 'cristal', color: { end: 0x2a2440, nether: 0x3a1a10 }, accent: { end: 0x5af0ff, nether: 0xffa020 } },
    morcego: { nome: { end: 'Morcego sombrio', nether: 'Morcego de fogo' }, w: 0.6, h: 0.5, hp: 4, dmg: 1, speed: 3.2, fly: true, drop: 'asa', color: { end: 0x3a2a4a, nether: 0x8a1a10 }, accent: { end: 0xd070ff, nether: 0xffd23a } },
    aldeao: { nome: { end: 'Aldeão do End', nether: 'Aldeão do Nether' }, w: 0.6, h: 1.9, hp: 999, dmg: 0, speed: 1.3, friendly: true, drop: 'esmeralda', color: { end: 0x5a4a8a, nether: 0x7a4a2a }, accent: { end: 0x3ad070, nether: 0x3ad070 } },
    golem: { nome: { end: 'Golem de obsidiana', nether: 'Golem de basalto' }, w: 1.2, h: 2.1, hp: 24, dmg: 3, speed: 1.6, cool: 1.5, drop: 'nucleo', color: { end: 0x241a34, nether: 0x55555c }, accent: { end: 0xb040ff, nether: 0xff5a1a } },
  };
  function box(w, h, d, mat, x, y, z) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x || 0, y || 0, z || 0); return m; }
  function buildMob(type) {
    const def = MOBS[type], col = def.color[dim], acc = def.accent[dim];
    const g = new THREE.Group(), parts = {}, mats = [];
    const L = (c, extra) => { const m = new THREE.MeshLambertMaterial(Object.assign({ color: c }, extra || {})); mats.push(m); return m; };
    const glow = new THREE.MeshBasicMaterial({ color: acc });
    const black = new THREE.MeshBasicMaterial({ color: 0x111111 });
    if (type === 'aldeao') {
      const robe = L(col), skin = L(0xc8946a), dark = L(0x4a3020);
      g.add(box(0.6, 1.15, 0.42, robe, 0, 0.58, 0), box(0.62, 0.08, 0.44, dark, 0, 0.9, 0));
      g.add(box(0.5, 0.56, 0.5, skin, 0, 1.45, 0), box(0.12, 0.24, 0.12, L(0xa8714c), 0, 1.36, 0.3));
      g.add(box(0.1, 0.07, 0.02, glow, -0.12, 1.52, 0.26), box(0.1, 0.07, 0.02, glow, 0.12, 1.52, 0.26), box(0.38, 0.05, 0.02, black, 0, 1.6, 0.26));
      g.add(box(0.64, 0.22, 0.28, robe, 0, 1.0, 0.27), box(0.66, 0.08, 0.3, dark, 0, 0.92, 0.27));
    } else if (type === 'geleco') {
      g.add(box(0.9, 0.9, 0.9, L(col, { transparent: true, opacity: 0.72 }), 0, 0.45, 0));
      g.add(box(0.45, 0.45, 0.45, L(acc), 0, 0.4, 0));
      g.add(box(0.14, 0.18, 0.04, black, -0.2, 0.6, 0.46), box(0.14, 0.18, 0.04, black, 0.2, 0.6, 0.46), box(0.3, 0.06, 0.04, black, 0, 0.3, 0.46));
    } else if (type === 'aranha') {
      const bodyM = L(col);
      g.add(box(0.75, 0.38, 0.85, bodyM, 0, 0.45, -0.1), box(0.45, 0.32, 0.38, bodyM, 0, 0.45, 0.48));
      for (let i = 0; i < 4; i++) g.add(box(0.07, 0.07, 0.07, glow, (i % 2 ? 0.1 : -0.1) + (i > 1 ? (i % 2 ? 0.08 : -0.08) : 0), 0.52 + (i > 1 ? 0.08 : 0), 0.68));
      [[-0.2, 0.68, -0.2], [0.15, 0.7, 0], [0, 0.66, -0.4]].forEach(p => { const s = box(0.12, 0.28, 0.12, glow, ...p); s.rotation.z = 0.3; g.add(s); });
      parts.legs = [];
      for (let i = 0; i < 8; i++) {
        const side = i < 4 ? -1 : 1, row = i % 4;
        const piv = new THREE.Group(); piv.position.set(side * 0.35, 0.45, 0.25 - row * 0.2);
        const leg = box(0.7, 0.07, 0.07, bodyM, side * 0.35, 0, 0); piv.add(leg); piv.rotation.z = side * -0.5; g.add(piv); parts.legs.push(piv);
      }
    } else if (type === 'morcego') {
      const bodyM = L(col);
      g.add(box(0.3, 0.32, 0.32, bodyM, 0, 0.25, 0), box(0.26, 0.24, 0.24, bodyM, 0, 0.5, 0.05));
      g.add(box(0.06, 0.06, 0.02, glow, -0.07, 0.53, 0.18), box(0.06, 0.06, 0.02, glow, 0.07, 0.53, 0.18), box(0.06, 0.12, 0.06, bodyM, -0.09, 0.66, 0.04), box(0.06, 0.12, 0.06, bodyM, 0.09, 0.66, 0.04));
      parts.wings = [];
      [-1, 1].forEach(s => { const piv = new THREE.Group(); piv.position.set(s * 0.15, 0.32, 0); piv.add(box(0.55, 0.04, 0.34, L(acc), s * 0.28, 0, 0)); g.add(piv); parts.wings.push(piv); });
    } else {
      const bodyM = L(col);
      parts.legs = [];
      [-0.25, 0.25].forEach(x => { const piv = new THREE.Group(); piv.position.set(x, 0.8, 0); piv.add(box(0.36, 0.8, 0.36, bodyM, 0, -0.4, 0)); g.add(piv); parts.legs.push(piv); });
      g.add(box(1.0, 0.9, 0.6, bodyM, 0, 1.25, 0), box(0.5, 0.5, 0.5, bodyM, 0, 1.95, 0.05));
      g.add(box(0.12, 0.06, 0.02, glow, -0.12, 2.0, 0.31), box(0.12, 0.06, 0.02, glow, 0.12, 2.0, 0.31), box(0.35, 0.35, 0.02, glow, 0, 1.3, 0.31));
      parts.arms = [];
      [-0.66, 0.66].forEach(x => { const piv = new THREE.Group(); piv.position.set(x, 1.65, 0); piv.add(box(0.3, 1.05, 0.32, bodyM, 0, -0.5, 0)); g.add(piv); parts.arms.push(piv); });
    }
    return { g, parts, mats };
  }
  function collidesE(m, px, py, pz) {
    const w = m.w / 2;
    const x0 = Math.floor(px - w + 0.5), x1 = Math.floor(px + w + 0.5 - 1e-6), z0 = Math.floor(pz - w + 0.5), z1 = Math.floor(pz + w + 0.5 - 1e-6);
    const y0 = Math.floor(py), y1 = Math.floor(py + m.h - 1e-6);
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) if (solidCell(x, y, z)) return true;
    return false;
  }
  function moveE(m, axis, d) {
    if (!d) return false;
    const steps = Math.ceil(Math.abs(d) / 0.12), sd = d / steps;
    for (let i = 0; i < steps; i++) { m.pos[axis] += sd; if (collidesE(m, m.pos.x, m.pos.y, m.pos.z)) { m.pos[axis] -= sd; return true; } }
    return false;
  }
  function surfaceAt(x, z) { let y = MAXH - 1; while (y > -1 && !solidCell(x, y, z)) y--; return y + 1; }
  function spawnMob(type, at) {
    if (!mobGroup) { mobGroup = new THREE.Group(); scene.add(mobGroup); }
    const def = MOBS[type];
    let pos = at;
    if (!pos && dim !== 'home' && P.pos.y < DEPTH - 2) for (let tries = 0; tries < 40 && !pos; tries++) {
      const ang = Math.random() * 6.28, rr = 7 + Math.random() * 10, x = Math.round(P.pos.x + Math.cos(ang) * rr), z = Math.round(P.pos.z + Math.sin(ang) * rr);
      for (let y = Math.floor(P.pos.y) + 5; y > Math.floor(P.pos.y) - 6 && y > 1; y--) if (solidCell(x, y - 1, z) && !cellType(x, y, z) && !cellType(x, y + 1, z)) { pos = [x, y + (def.fly ? 1 : 0), z]; break; }
    }
    if (!pos) {
      for (let tries = 0; tries < 40; tries++) {
        const ang = Math.random() * 6.28, rr = 11 + Math.random() * 22;
        const x = Math.round(P.pos.x + Math.cos(ang) * rr), z = Math.round(P.pos.z + Math.sin(ang) * rr);
        if (Math.abs(x) > SIZE / 2 - 2 || Math.abs(z) > SIZE / 2 - 2) continue;
        const y = surfaceAt(x, z); if (y <= 0 && dim === 'end') continue;
        const t = cellType(x, y - 1, z); if (t === 'lava' || !t) continue;
        pos = [x, y + (def.fly ? 2.5 : 0), z]; break;
      }
    }
    if (!pos) return;
    const { g, parts, mats } = buildMob(type);
    const m = { type, def, g, parts, mats, w: def.w, h: def.h, hp: def.hp, pos: new THREE.Vector3(...pos), vel: new THREE.Vector3(), onGround: false, atkT: 1, hopT: Math.random(), wt: 0, wa: 0, idle: false, yaw: Math.random() * 6, seed: Math.random() * 10, homeY: pos[1], flash: 0, phase: 0, aggro: type === 'golem' || Math.random() < 0.35 };
    g.traverse(o => { o.userData.mob = m; });
    mobGroup.add(g); mobs.push(m);
    g.position.copy(m.pos);
  }
  function spawnMobs() {
    ['geleco', 'geleco', 'geleco', 'geleco', 'aranha', 'aranha', 'aranha', 'morcego', 'morcego', 'morcego'].forEach(t => spawnMob(t));
    spawnT = 8;
  }
  function clearMobs() { mobs.forEach(m => mobGroup && mobGroup.remove(m.g)); mobs.length = 0; }
  function killMob(m, drop) {
    const i = mobs.indexOf(m); if (i < 0) return;
    if (m.def.friendly) { m.hp = m.def.hp; return; }
    mobs.splice(i, 1); mobGroup.remove(m.g);
    poof(m.pos.x, m.pos.y + m.h / 2, m.pos.z, m.def.color[dim]);
    if (drop) {
      window.Craft._give(m.def.drop, 1); kills++; updateHUD();
      sfx('step'); toast(`Você venceu: ${m.def.nome[dim]}! +1 ${window.Craft.IT[m.def.drop][0]}`);
    }
  }
  function poof(x, y, z, color) {
    const g = new THREE.Group();
    for (let i = 0; i < 18; i++) {
      const s = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.16), new THREE.MeshBasicMaterial({ color: i % 3 ? color : 0xffffff, transparent: true }));
      s.position.set(x, y, z); s.userData.v = new THREE.Vector3(Math.random() - 0.5, Math.random() * 0.8, Math.random() - 0.5).multiplyScalar(0.18); g.add(s);
    }
    scene.add(g); fx.push({ g, t0: performance.now(), dur: 700 });
  }
  function swordDamage() {
    const bag = window.Craft._bag();
    if (bag.espada_diamante) return 7; if (bag.espada_ferro) return 6; if (bag.espada_pedra) return 5; if (bag.espada_madeira) return 4;
    if (!swordTip) { swordTip = true; setTimeout(() => toast('Dica: crie uma ESPADA na mesa de trabalho para bater mais forte! ⚔️'), 1200); }
    return 3;
  }
  function pickMob(cx, cy) {
    if (!mobs.length) return null;
    const r = renderer.domElement.getBoundingClientRect();
    const v = new THREE.Vector2(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(v, camera);
    const h = raycaster.intersectObjects(mobGroup.children, true)[0];
    return h ? h.object.userData.mob : null;
  }
  const TALK = ['Hmmm! 🙂', 'Olá, ' + HN() + '! Bem-vindo à nossa vila!', 'Hmm hmm! Cuidado com a lava lá embaixo!', 'Hmm! Lá no fundo das cavernas tem diamantes!', 'Hmm... você viu o poço de mina perto do portal?'];
  function talkTo(m) {
    m.yaw = Math.atan2(P.pos.x - m.pos.x, P.pos.z - m.pos.z); m.vel.set(0, m.vel.y, 0);
    if (!m.gift) {
      m.gift = true; const g = [['esmeralda', 2], ['pao', 2], ['diamante', 1], ['ferro', 3]][Math.floor(Math.random() * 4)];
      window.Craft._give(g[0], g[1]); toast('Aldeão: Hmm! Um presente: +' + g[1] + ' ' + window.Craft.IT[g[0]][0] + ' 🎁'); sfx('win');
    } else { toast('Aldeão: ' + TALK[Math.floor(Math.random() * TALK.length)]); sfx('click'); }
  }
  function attackMob(m) {
    if (m.def.friendly) { talkTo(m); return; }
    const d = Math.hypot(m.pos.x - P.pos.x, m.pos.z - P.pos.z, (m.pos.y + m.h / 2) - (P.pos.y + 0.9));
    swingT = 0.3;
    if (d > 5) { toast('Chegue mais perto para atacar!'); return; }
    m.hp -= swordDamage(); m.flash = 0.2;
    const dx = (m.pos.x - P.pos.x) / Math.max(0.1, d), dz = (m.pos.z - P.pos.z) / Math.max(0.1, d);
    const kb = m.type === 'golem' ? 3 : 7;
    m.vel.x += dx * kb; m.vel.z += dz * kb; if (!m.def.fly) m.vel.y = Math.max(m.vel.y, 4.5);
    sfx('hit'); if (navigator.vibrate) navigator.vibrate(15);
    m.angry = 8; m.giveUp = 0;
    if (m.hp <= 0) killMob(m, true);
  }
  function hurtPlayer(dmg, m, fromPlayer) {
    if (invT > 0 || hp <= 0) return;
    if (!fromPlayer) lastHitBy = null;
    if (fxState.escudo > performance.now()) { sparks(new THREE.Vector3(P.pos.x, P.pos.y + 1, P.pos.z), 0x6af0ff, 8); invT = 0.5; return; }
    hp = Math.max(0, hp - dmg); invT = 0.8; calmT = 0;
    const dx = P.pos.x - m.pos.x, dz = P.pos.z - m.pos.z, d = Math.max(0.1, Math.hypot(dx, dz));
    P.vel.x += dx / d * 7; P.vel.z += dz / d * 7; P.vel.y = Math.max(P.vel.y, 5); P.onGround = false;
    const f = document.getElementById('hurtFx'); if (f) { f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }
    sfx('hurt'); if (navigator.vibrate) navigator.vibrate(60);
    if (hp <= 0) {
      if (fromPlayer && lastHitBy) { toast(`${lastHitBy.name} te venceu! 😵 Voltando...`); netSend({ t: 'ko', to: lastHitBy.id }); }
      else toast('' + HN() + ' desmaiou! 😵 Voltando para o começo...');
      after(1.2, () => { hp = MAXHP; respawn(); updateHUD(); netSend({ t: 'hp', hp }); });
    }
    updateHUD();
  }
  function updateMobs(dt, now) {
    if (dim === 'home') return;
    buildCalm = Math.max(0, buildCalm - dt);
    invT = Math.max(0, invT - dt);
    calmT += dt; regenT += dt;
    if (calmT > 4 && regenT > 2 && hp < MAXHP && hp > 0) { hp++; regenT = 0; updateHUD(); }
    spawnT -= dt; if (spawnT <= 0) { spawnT = 9; if (mobs.filter(m => !m.guard).length < 8) spawnMob(['geleco', 'aranha', 'morcego'][Math.floor(Math.random() * 3)]); }
    for (let i = mobs.length - 1; i >= 0; i--) {
      const m = mobs[i], def = m.def;
      const dx = P.pos.x - m.pos.x, dz = P.pos.z - m.pos.z, dist = Math.hypot(dx, dz) || 0.01;
      if (dist > 42) { if (!m.guard && dist > 55) { mobGroup.remove(m.g); mobs.splice(i, 1); } else m.g.visible = false; continue; }
      m.g.visible = true;
      const dy = (P.pos.y + 0.9) - (m.pos.y + m.h / 2);
      m.angry = Math.max(0, (m.angry || 0) - dt); m.giveUp = Math.max(0, (m.giveUp || 0) - dt);
      let chase = !def.friendly && hp > 0 && Math.abs(dy) < 5 && dist < 14 && (m.angry > 0 || (m.aggro && dist < 7 && buildCalm <= 0 && m.giveUp <= 0));
      if (chase && !(m.angry > 0)) { m.chaseT = (m.chaseT || 0) + dt; if (m.chaseT > 6) { m.giveUp = 12; m.chaseT = 0; chase = false; } } else if (!chase) m.chaseT = 0;
      let tx = 0, tz = 0;
      if (chase) { tx = dx / dist; tz = dz / dist; if (dist < def.w / 2 + 0.5) { tx = 0; tz = 0; } }
      else { m.wt -= dt; if (m.wt <= 0) { m.wa = Math.random() * 6.28; m.wt = 2 + Math.random() * 3; m.idle = Math.random() < 0.4; } if (!m.idle) { tx = Math.cos(m.wa); tz = Math.sin(m.wa); } }
      if (def.friendly) {
        if (m.home) { const hx = m.home.x - m.pos.x, hz = m.home.z - m.pos.z, hd = Math.hypot(hx, hz); if (hd > 8) { tx = hx / hd; tz = hz / hd; } }
        if (dist < 3.5) { tx = 0; tz = 0; }
      }
      const sp = def.speed * (chase ? 0.75 : def.friendly ? 0.8 : 0.4);
      const k = Math.min(1, dt * 6);
      if (collidesE(m, m.pos.x, m.pos.y, m.pos.z)) { m.pos.y += 0.5; continue; }
      if (def.fly) {
        const ty = chase ? P.pos.y + 1.4 + Math.sin(now / 300 + m.seed) * 0.6 : m.homeY + Math.sin(now / 700 + m.seed);
        m.vel.x += (tx * sp - m.vel.x) * k; m.vel.z += (tz * sp - m.vel.z) * k; m.vel.y += ((ty - m.pos.y) * 2 - m.vel.y) * Math.min(1, dt * 3);
      } else if (def.hop) {
        if (m.onGround) {
          m.vel.x *= 0.8; m.vel.z *= 0.8; m.hopT -= dt;
          if (m.hopT <= 0 && (chase || !m.idle)) { m.vel.y = 6.5; m.vel.x = tx * sp; m.vel.z = tz * sp; m.hopT = 0.5 + Math.random() * 0.7; }
        }
        m.vel.y -= 24 * dt;
      } else {
        m.vel.x += (tx * sp - m.vel.x) * k; m.vel.z += (tz * sp - m.vel.z) * k; m.vel.y -= 24 * dt;
      }
      m.vel.y = Math.max(m.vel.y, -30);
      const bx = moveE(m, 'x', m.vel.x * dt), bz = moveE(m, 'z', m.vel.z * dt);
      if ((bx || bz) && m.onGround && !def.fly && (tx || tz)) m.vel.y = 7.5;
      if (bx) m.vel.x = 0; if (bz) m.vel.z = 0;
      if (moveE(m, 'y', m.vel.y * dt)) m.vel.y = 0;
      m.onGround = !def.fly && collidesE(m, m.pos.x, m.pos.y - 0.04, m.pos.z);
      const lim = SIZE / 2; m.pos.x = Math.max(-lim, Math.min(lim - 1, m.pos.x)); m.pos.z = Math.max(-lim, Math.min(lim - 1, m.pos.z));
      if (m.pos.y < -6 || cellType(Math.round(m.pos.x), Math.floor(m.pos.y + 0.2), Math.round(m.pos.z)) === 'lava') { killMob(m, false); continue; }
      // virar e animar
      const hs = Math.hypot(m.vel.x, m.vel.z);
      const want = chase || (def.friendly && dist < 3.5) ? Math.atan2(dx, dz) : (hs > 0.3 ? Math.atan2(m.vel.x, m.vel.z) : m.yaw);
      let dd = want - m.yaw; dd = Math.atan2(Math.sin(dd), Math.cos(dd)); m.yaw += dd * Math.min(1, dt * 8);
      m.phase += dt * (6 + hs * 3);
      if (m.parts.legs) m.parts.legs.forEach((l, j) => { if (m.type === 'aranha') l.rotation.x = Math.sin(m.phase + j) * 0.35 * Math.min(1, hs); else l.rotation.x = Math.sin(m.phase * 0.7 + j * Math.PI) * 0.5 * Math.min(1, hs); });
      if (m.parts.wings) m.parts.wings.forEach((w, j) => { w.rotation.z = (j ? -1 : 1) * Math.sin(now / 60 + m.seed) * 0.7; });
      if (m.parts.arms) m.parts.arms.forEach((a, j) => { a.rotation.x = Math.sin(m.phase * 0.7 + j * Math.PI) * 0.4 - (m.atkT > 0.6 ? 1.2 : 0); });
      let sq = 1; if (def.hop) sq = m.onGround ? 1 : 1.12;
      m.g.position.copy(m.pos); m.g.rotation.y = m.yaw; m.g.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
      if (m.flash > 0) { m.flash -= dt; m.mats.forEach(x => x.emissive && x.emissive.setHex(m.flash > 0 ? 0xff2020 : 0x000000)); }
      // ataque
      m.atkT -= dt;
      const reach = def.w / 2 + P.w + 0.3;
      if (chase && dist < reach && Math.abs(dy) < def.h / 2 + 1.0 && m.atkT <= 0 && hp > 0) { m.atkT = (def.cool || 1.0) * 1.4; hurtPlayer(def.dmg, m); }
    }
  }
  // corações
  let heartImgs = null;
  function hearts() {
    if (heartImgs) return heartImgs;
    const mk = (fill) => { const c = document.createElement('canvas'); c.width = c.height = 9; const x = c.getContext('2d'); const P9 = ['.oo...oo.', 'oxxo.oxxo', 'oxxxoxxxo', 'oxxxxxxxo', '.oxxxxxo.', '..oxxxo..', '...oxo...', '....o....', '.........'];
      P9.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '.') return; x.fillStyle = ch === 'o' ? '#1a0a0a' : (fill === 'full' || (fill === 'half' && i < 5)) ? (j < 2 ? '#ff8a8a' : '#e01a1a') : '#4a3a3a'; x.fillRect(i, j, 1, 1); })); return c.toDataURL(); };
    return (heartImgs = { full: mk('full'), half: mk('half'), empty: mk('empty') });
  }
  function updateHUD() {
    const el2 = document.getElementById('hud'); if (!el2) return;
    if (dim === 'home' && !pvpOn()) { el2.innerHTML = ''; return; }
    const H2 = hearts(); let h = '<div class="hearts">';
    for (let i = 0; i < 10; i++) { const v = hp - i * 2; h += `<img src="${v >= 2 ? H2.full : v === 1 ? H2.half : H2.empty}">`; }
    h += dim === 'home' ? `</div><div class="kills">⚔️ Batalha • ⭐ ${wins} ${wins === 1 ? 'vitória' : 'vitórias'}</div>` : `</div><div class="kills">⚔️ ${kills} ${kills === 1 ? 'bicho vencido' : 'bichos vencidos'}${pvpOn() ? ' • ⭐ ' + wins : ''} • ${DIMS[dim].nome}</div>`;
    el2.innerHTML = h;
  }

  // ---- portal do End: anel de 12 molduras acende sozinho ----
  function checkEndPortal(x, y, z) {
    for (let cx = x - 2; cx <= x + 2; cx++) for (let cz = z - 2; cz <= z + 2; cz++) {
      let ok = true;
      for (let i = -1; i <= 1 && ok; i++) {
        if (cellType(cx - 2, y, cz + i) !== 'endframe' || cellType(cx + 2, y, cz + i) !== 'endframe' || cellType(cx + i, y, cz - 2) !== 'endframe' || cellType(cx + i, y, cz + 2) !== 'endframe') ok = false;
      }
      if (!ok) continue;
      for (let i = -1; i <= 1 && ok; i++) for (let j = -1; j <= 1; j++) { const t = cellType(cx + i, y, cz + j); if (t && t !== 'endportal') ok = false; }
      if (!ok) continue;
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) swapQuiet(cx + i, y, cz + j, 'endportal', 0);
      sfx('portal'); toast('PORTAL DO END ATIVADO! 🌌 Pule dentro dele!'); if (navigator.vibrate) navigator.vibrate([30, 60, 30]);
      tutEvent('end_lit'); save();
      return true;
    }
    return false;
  }

  // ================= ITENS MÁGICOS =================
  const MAGIC = ['magic:espada', 'magic:laser', 'magic:fogo', 'magic:gelo', 'magic:trovao', 'magic:picareta', 'magic:teleporte', 'magic:botas', 'magic:capa', 'magic:cura', 'magic:amuleto'];
  const fxState = { botas: false, capa: false, escudo: 0, cd: {} };
  const projectiles = [];
  let shieldMesh = null;
  function screenRay(cx, cy) {
    const r = renderer.domElement.getBoundingClientRect();
    const v = new THREE.Vector2(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(v, camera);
    const origin = raycaster.ray.origin.clone(), dir = raycaster.ray.direction.clone();
    let mob = null, md = 1e9;
    if (mobGroup && mobs.length) { const mh = raycaster.intersectObjects(mobGroup.children, true)[0]; if (mh) { mob = mh.object.userData.mob; md = mh.distance; } }
    raycaster.setFromCamera(v, camera);
    const bh = raycaster.intersectObjects([...(dim === 'home' ? [groundMesh] : []), ...root.children], true).map(normHit)[0] || null;
    const bd = bh ? bh.distance : 1e9;
    if (pvpOn() && avatars.size) { raycaster.setFromCamera(v, camera); const av = pickAvatar(raycaster.ray); if (av && av.dist <= bd && av.dist <= md) return { avatar: av, point: av.point.clone(), dir }; }
    if (mob && md <= bd) return { mob, point: mob.pos.clone().add(new THREE.Vector3(0, mob.h / 2, 0)), dir };
    if (bh) return { block: bh, point: bh.point.clone(), dir };
    return { point: origin.addScaledVector(dir, 30), dir };
  }
  function handPos() { return new THREE.Vector3(P.pos.x + Math.sin(P.yaw + 0.6) * 0.35, P.pos.y + 1.25, P.pos.z + Math.cos(P.yaw + 0.6) * 0.35); }
  function faceTo(pt) { P.yaw = Math.atan2(pt.x - P.pos.x, pt.z - P.pos.z); swingT = 0.3; }
  function cooldown(id, s) { const now = performance.now(); if ((fxState.cd[id] || 0) > now) { toast('Recarregando... ⏳'); return false; } fxState.cd[id] = now + s * 1000; return true; }
  function damageMob(m, dmg, kb, from) {
    if (m) { m.angry = 8; m.giveUp = 0; }
    if (!m || mobs.indexOf(m) < 0 || m.def.friendly) return;
    m.hp -= dmg; m.flash = 0.25;
    const dx = m.pos.x - from.x, dz = m.pos.z - from.z, d = Math.max(0.1, Math.hypot(dx, dz));
    m.vel.x += dx / d * kb; m.vel.z += dz / d * kb; if (!m.def.fly) m.vel.y = Math.max(m.vel.y, kb * 0.6);
    if (m.hp <= 0) killMob(m, true);
  }
  function mobsNear(p, r) { return mobs.filter(m => Math.hypot(m.pos.x - p.x, m.pos.y + m.h / 2 - p.y, m.pos.z - p.z) < r + m.w / 2); }
  function beam(a, b, color, w, life) {
    const len = a.distanceTo(b), mid = a.clone().add(b).multiplyScalar(0.5);
    const g = new THREE.Group();
    const outer = new THREE.Mesh(new THREE.BoxGeometry(w, w, len), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85 }));
    const inner = new THREE.Mesh(new THREE.BoxGeometry(w * 0.4, w * 0.4, len), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true }));
    g.add(outer, inner); g.position.copy(mid); g.lookAt(b);
    const light = new THREE.PointLight(color, 8, 6); light.position.copy(b); scene.add(light);
    scene.add(g); fx.push({ g, t0: performance.now(), dur: life || 220, beam: true, light });
  }
  function sparks(p, color, n) {
    const g = new THREE.Group();
    for (let i = 0; i < (n || 12); i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), new THREE.MeshBasicMaterial({ color, transparent: true })); s.position.copy(p); s.userData.v = new THREE.Vector3(Math.random() - 0.5, Math.random() * 0.8, Math.random() - 0.5).multiplyScalar(0.15); g.add(s); }
    scene.add(g); fx.push({ g, t0: performance.now(), dur: 500 });
  }
  const BREAKABLE = t => t && t !== 'water' && t !== 'lava' && t !== 'chest' && t !== 'portal' && t !== 'endportal' && t !== 'endframe' && t !== 'bedrock';

  function useMagic(tool, cx, cy) {
    const id = tool.split(':')[1];
    // itens que não precisam de mira
    if (id === 'espada') { swordSlash(cx, cy); return; }
    if (id === 'botas') { fxState.botas = !fxState.botas; toast(fxState.botas ? 'Botas saltitantes LIGADAS! Pule bem alto 🦘' : 'Botas desligadas'); sfx('step'); updateEffects(); return; }
    if (id === 'capa') { fxState.capa = !fxState.capa; toast(fxState.capa ? 'Capa voadora LIGADA! Segure PULAR para subir 🦸' : 'Capa desligada'); sfx('launch'); updateEffects(); return; }
    if (id === 'cura') { if (!cooldown('cura', 6)) return; hp = MAXHP; updateHUD(); sfx('heal'); sparks(new THREE.Vector3(P.pos.x, P.pos.y + 1, P.pos.z), 0xff5a8a, 24); toast('Poção de cura: corações cheios! ❤️'); return; }
    if (id === 'amuleto') { if (!cooldown('amuleto', 25)) return; fxState.escudo = performance.now() + 15000; sfx('portal'); toast('Amuleto protetor: 15 segundos de escudo! 🛡️'); updateEffects(); return; }
    const aim = screenRay(cx, cy);
    faceTo(aim.point);
    const from = handPos();
    if (id === 'laser') {
      if (!cooldown('laser', 0.35)) return;
      const to = aim.point.clone(); if (from.distanceTo(to) > 30) to.copy(from).add(to.sub(from).normalize().multiplyScalar(30));
      beam(from, to, 0xff2a2a, 0.12); sfx('laser');
      if (aim.avatar) { pvpHit(aim.avatar.id, aim.avatar.a, 3); }
      else if (aim.mob) { damageMob(aim.mob, 8, 5, P.pos); sparks(to, 0xff5a3a, 10); }
      else if (aim.block) {
        const k = aim.block.object.userData.k, b = k && world.get(k);
        if (b && BREAKABLE(b.t)) { const [x, y, z] = k.split(',').map(Number); setBlock(x, y, z, null, 0, true); sparks(new THREE.Vector3(x, y + 0.5, z), 0xff8a3a, 10); save(); }
        else sparks(to, 0xff5a3a, 6);
      }
      return;
    }
    if (id === 'fogo' || id === 'gelo') {
      if (!cooldown(id, 0.6)) return;
      const dir = aim.point.clone().sub(from).normalize();
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.32), new THREE.MeshBasicMaterial({ color: id === 'fogo' ? 0xff7a1a : 0x9ae6ff }));
      mesh.position.copy(from); scene.add(mesh);
      projectiles.push({ kind: id, pos: from.clone(), vel: dir.multiplyScalar(18), mesh, life: 2.2 });
      sfx(id === 'fogo' ? 'fire' : 'freeze');
      return;
    }
    if (id === 'trovao') {
      if (!cooldown('trovao', 1.5)) return;
      const p = aim.point.clone();
      lightning(p);
      mobsNear(p, 3.2).forEach(m => damageMob(m, 10, 6, p));
      if (pvpOn()) avatarList().forEach(([id, a]) => { if (a.g.position.distanceTo(p) < 3.2) pvpHit(id, a, 4, p); });
      if (aim.block) { const t = targetCell(aim.block, false); if (t && !world.has(K(...t)) && solidCell(t[0], t[1] - 1, t[2]) && !overlapsPlayer(...t)) { swapQuiet(t[0], t[1], t[2], 'fire', 0); after(3, () => { const b = world.get(K(...t)); if (b && b.t === 'fire') swapQuiet(t[0], t[1], t[2], null); }); } }
      return;
    }
    if (id === 'teleporte') {
      if (!aim.block) { toast('Toque num bloco para ir até lá!'); return; }
      const t = targetCell(aim.block, false); if (!t) return;
      let [x, y, z] = t;
      while (collides(x, y, z) && y < MAXH) y++;
      sparks(new THREE.Vector3(P.pos.x, P.pos.y + 1, P.pos.z), 0xb070ff, 20);
      P.pos.set(x, y, z); P.vel.set(0, 0, 0);
      sparks(new THREE.Vector3(x, y + 1, z), 0xb070ff, 20); sfx('teleport');
      return;
    }
    if (id === 'picareta') {
      if (aim.mob) { damageMob(aim.mob, 5, 5, P.pos); sfx('hit'); return; }
      if (!aim.block) return;
      const k = aim.block.object.userData.k; if (!k) return;
      const [x, y, z] = k.split(',').map(Number);
      const n = aim.block.face ? aim.block.face.normal.clone() : new THREE.Vector3(0, 1, 0);
      const ax = Math.abs(n.x) > 0.5 ? 'x' : Math.abs(n.y) > 0.5 ? 'y' : 'z';
      let count = 0, msgs = {};
      for (let a = -1; a <= 1; a++) for (let b2 = -1; b2 <= 1; b2++) {
        const c = ax === 'x' ? [x, y + a, z + b2] : ax === 'y' ? [x + a, y, z + b2] : [x + a, y + b2, z];
        const bb = world.get(K(...c)); if (!bb || !BREAKABLE(bb.t)) continue;
        setBlock(c[0], c[1], c[2], null, 0, true); puff(...c); count++;
        const m = window.Craft.onBreak(bb.t, 4); if (m && m[0] === '+') { const nm = m.replace(/^\+\d+ /, ''); msgs[nm] = (msgs[nm] || 0) + 1; }
      }
      if (count) { sfx('hit'); toast('Picareta mágica: ' + count + ' blocos! ' + Object.keys(msgs).map(n => '+' + msgs[n] + ' ' + n).join(', ')); save(); }
      return;
    }
  }
  function lightning(p) {
    const g = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ color: 0xe8f4ff, transparent: true });
    let x = p.x, z = p.z, y = p.y + 22;
    while (y > p.y) { const ny = Math.max(p.y, y - 2.2), nx = x + (Math.random() - 0.5) * 1.4, nz = z + (Math.random() - 0.5) * 1.4; const a = new THREE.Vector3(x, y, z), b = new THREE.Vector3(nx, ny, nz); const seg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, a.distanceTo(b)), mat); seg.position.copy(a.clone().add(b).multiplyScalar(0.5)); seg.lookAt(b); g.add(seg); x = nx; y = ny; z = nz; }
    const light = new THREE.PointLight(0xbfe0ff, 40, 20); light.position.set(p.x, p.y + 2, p.z); scene.add(light);
    scene.add(g); fx.push({ g, t0: performance.now(), dur: 350, beam: true, light });
    shake = 0.3; sfx('thunder'); if (navigator.vibrate) navigator.vibrate([50, 30, 50]);
    sparks(p, 0xffffff, 16);
  }
  function updateProjectiles(dt) {
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const pr = projectiles[i];
      pr.life -= dt;
      const step = pr.vel.clone().multiplyScalar(dt);
      pr.pos.add(step); pr.mesh.position.copy(pr.pos); pr.mesh.rotation.x += dt * 8; pr.mesh.rotation.y += dt * 6;
      if (pr.kind === 'fogo' && Math.random() < 0.5) sparks(pr.pos.clone(), 0xffa020, 1);
      const cx = Math.round(pr.pos.x), cy = Math.floor(pr.pos.y), cz = Math.round(pr.pos.z);
      const hitMob = mobs.find(m => Math.hypot(m.pos.x - pr.pos.x, m.pos.z - pr.pos.z) < m.w / 2 + 0.3 && pr.pos.y > m.pos.y - 0.2 && pr.pos.y < m.pos.y + m.h + 0.2);
      if (pr.trap) {
        if (player && hp > 0 && Math.abs(P.pos.x - pr.pos.x) < 0.5 && Math.abs(P.pos.z - pr.pos.z) < 0.5 && pr.pos.y > P.pos.y - 0.1 && pr.pos.y < P.pos.y + 1.9) { hitByTrap(pr); scene.remove(pr.mesh); projectiles.splice(i, 1); continue; }
        const hm = mobs.find(m => Math.hypot(m.pos.x - pr.pos.x, m.pos.z - pr.pos.z) < m.w / 2 + 0.3 && pr.pos.y > m.pos.y - 0.2 && pr.pos.y < m.pos.y + m.h + 0.2);
        const cl = world.get(K(cx, cy, cz)), hb = (cl && solidType(cl.t)) || (floorSolid && cy < 0);
        if (hm) damageMob(hm, 2, 4, pr.pos);
        if (hm || hb || pr.life <= 0) { sparks(pr.pos.clone(), 0xffffff, 6); scene.remove(pr.mesh); projectiles.splice(i, 1); }
        continue;
      }
      const hitAv = pvpOn() ? avatarList().find(([id, a]) => Math.hypot(a.g.position.x - pr.pos.x, a.g.position.z - pr.pos.z) < 0.6 && pr.pos.y > a.g.position.y - 0.2 && pr.pos.y < a.g.position.y + 2) : null;
      if (hitAv) { pvpHit(hitAv[0], hitAv[1], pr.kind === 'fogo' ? 3 : 1, pr.pos); scene.remove(pr.mesh); projectiles.splice(i, 1); if (pr.kind === 'gelo') toast(hitAv[1].name + ' levou uma bola de gelo! 🧊'); continue; }
      const cell = world.get(K(cx, cy, cz));
      const hitBlock = (cell && (solidType(cell.t) || cell.t === 'water' || cell.t === 'lava')) || (floorSolid && cy < 0);
      if (!hitMob && !hitBlock && pr.life > 0) continue;
      scene.remove(pr.mesh); projectiles.splice(i, 1);
      const back = pr.pos.clone().sub(pr.vel.clone().normalize().multiplyScalar(0.5));
      if (pr.kind === 'fogo') {
        const R = 2.2;
        mobsNear(pr.pos, R + 0.5).forEach(m => damageMob(m, 7, 7, pr.pos));
        if (hitBlock || hitMob) explode(Math.round(back.x), Math.max(0, Math.floor(back.y)), Math.round(back.z), R, true);
      } else {
        if (hitMob) { hitMob.frozen = 4; damageMob(hitMob, 2, 1, pr.pos); toast(hitMob.def.nome[dim] + ' congelou! 🧊'); }
        // congela água e lava por perto
        let changed = 0;
        for (let x = cx - 2; x <= cx + 2; x++) for (let y = cy - 2; y <= cy + 2; y++) for (let z = cz - 2; z <= cz + 2; z++) {
          if (Math.hypot(x - cx, y - cy, z - cz) > 2.4) continue;
          const t = cellType(x, y, z);
          if (t === 'water') { setBlock(x, y, z, 'ice', 0, true); changed++; } else if (t === 'lava') { setBlock(x, y, z, 'obsidian', 0, true); changed++; }
        }
        if (changed) { toast(changed + ' blocos congelados! 🧊'); save(); }
        sparks(back, 0xbfefff, 14);
      }
    }
  }
  function updateEffects() {
    const e = document.getElementById('effects'); if (!e) return;
    const now = performance.now(), list = [];
    if (fxState.botas) list.push('🦘 Botas');
    if (fxState.capa) list.push('🦸 Capa');
    if (fxState.escudo > now) list.push('🛡️ ' + Math.ceil((fxState.escudo - now) / 1000) + 's');
    e.innerHTML = list.map(x => `<span>${x}</span>`).join('');
    if (shieldMesh) shieldMesh.visible = fxState.escudo > now;
  }
  function tickMagic(dt, now) {
    if (projectiles.length) { let a = dt; while (a > 1e-4 && projectiles.length) { const st = Math.min(a, 1 / 60); updateProjectiles(st); a -= st; } }
    if (fxState.escudo > now) {
      if (!shieldMesh) { shieldMesh = new THREE.Mesh(new THREE.SphereGeometry(1.25, 16, 12), new THREE.MeshBasicMaterial({ color: 0x6af0ff, transparent: true, opacity: 0.22, depthWrite: false })); scene.add(shieldMesh); }
      shieldMesh.visible = true; shieldMesh.position.set(P.pos.x, P.pos.y + 0.95, P.pos.z); shieldMesh.rotation.y += dt;
      if (Math.floor(now / 1000) !== Math.floor((now - dt * 1000) / 1000)) updateEffects();
    } else if (shieldMesh && shieldMesh.visible) { shieldMesh.visible = false; updateEffects(); toast('O escudo acabou'); }
    mobs.forEach(m => { if (m.frozen > 0) { m.frozen -= dt; m.vel.x = 0; m.vel.z = 0; if (!m.def.fly) m.vel.y = Math.min(m.vel.y, 0); m.mats.forEach(x => x.emissive && x.emissive.setHex(m.frozen > 0 ? 0x2a6aa0 : 0)); } });
  }
  // ================= MONTANHA-RUSSA: TRILHOS + CARRINHO =================
  const RAILS = new Set(['rail', 'poweredrail', 'brakerail']);
  const isRail = t => RAILS.has(t);
  const DIRS = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] };
  const OPP = { n: 's', s: 'n', e: 'w', w: 'e' };
  // códigos: 0 ns, 1 ew, 2 sobe n, 3 sobe s, 4 sobe e, 5 sobe w, 6 curva ne, 7 nw, 8 se, 9 sw
  const SHAPES = [['n', 's', null], ['w', 'e', null], ['n', 's', 'n'], ['n', 's', 's'], ['w', 'e', 'e'], ['w', 'e', 'w'], ['n', 'e', null], ['n', 'w', null], ['s', 'e', null], ['s', 'w', null]];
  function railConns(x, y, z) {
    const out = [];
    for (const d of ['n', 's', 'e', 'w']) {
      const [dx, dz] = DIRS[d];
      if (isRail(cellType(x + dx, y, z + dz))) out.push([d, 0]);
      else if (isRail(cellType(x + dx, y + 1, z + dz))) out.push([d, 1]);
      else if (isRail(cellType(x + dx, y - 1, z + dz))) out.push([d, -1]);
    }
    return out;
  }
  function railShape(x, y, z, t) {
    const c = railConns(x, y, z), has = d => c.find(q => q[0] === d);
    const straight = (a, b) => { const A = has(a), Bq = has(b); if (A && A[1] === 1) return a; if (Bq && Bq[1] === 1) return b; return null; };
    const code = (axis, up) => axis === 'ns' ? (up === 'n' ? 2 : up === 's' ? 3 : 0) : (up === 'e' ? 4 : up === 'w' ? 5 : 1);
    if (has('n') && has('s')) return code('ns', straight('n', 's'));
    if (has('e') && has('w')) return code('ew', straight('e', 'w'));
    const ns = c.find(q => q[0] === 'n' || q[0] === 's'), ew = c.find(q => q[0] === 'e' || q[0] === 'w');
    if (ns && ew && t === 'rail' && ns[1] !== 1 && ew[1] !== 1) return { ne: 6, nw: 7, se: 8, sw: 9 }[ns[0] + ew[0]];
    if (ns) return code('ns', ns[1] === 1 ? ns[0] : null);
    if (ew) return code('ew', ew[1] === 1 ? ew[0] : null);
    return 0;
  }
  function updateRailsAround(x, y, z) {
    for (let dy = -1; dy <= 1; dy++) for (const d of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const cx = x + d[0], cy = y + dy, cz = z + d[1], b = world.get(K(cx, cy, cz));
      if (!b || !isRail(b.t)) continue;
      const sh = railShape(cx, cy, cz, b.t);
      if (sh !== b.r) swapQuiet(cx, cy, cz, b.t, sh);
    }
  }
  function railMesh(t, code, ghost) {
    const g = new THREE.Group();
    const corner = code >= 6;
    const m = mats(corner ? 'rail_c' : t, ghost);
    const mesh = new THREE.Mesh(G.railPlane, m);
    if (code >= 2 && code <= 5) {
      const inner = new THREE.Group(); mesh.scale.set(1, Math.SQRT2, 1); inner.add(mesh); inner.rotation.x = Math.PI / 4; inner.position.y = 0.06; g.add(inner);
      g.rotation.y = { 2: 0, 3: Math.PI, 4: -Math.PI / 2, 5: Math.PI / 2 }[code];
    } else {
      mesh.position.y = -0.44; g.add(mesh);
      g.rotation.y = corner ? { 6: 0, 7: Math.PI / 2, 8: -Math.PI / 2, 9: Math.PI }[code] : (code === 1 ? Math.PI / 2 : 0);
    }
    return g;
  }
  // caminho do carrinho dentro de um bloco de trilho
  function edgePoint(x, y, z, d, high) { const [dx, dz] = DIRS[d]; return new THREE.Vector3(x + dx * 0.5, y + 0.1 + (high ? 1 : 0), z + dz * 0.5); }
  function railPath(x, y, z, from, to) {
    const b = world.get(K(x, y, z)); if (!b) return null;
    const S = SHAPES[b.r] || SHAPES[0];
    if (!((S[0] === from && S[1] === to) || (S[1] === from && S[0] === to))) return null;
    const up = S[2];
    const p1 = edgePoint(x, y, z, from, up === from), p2 = edgePoint(x, y, z, to, up === to);
    if (b.r < 6) return [p1, p2];
    const [ax, az] = DIRS[from], [bx, bz] = DIRS[to];
    const cx = x + 0.5 * ax + 0.5 * bx, cz = z + 0.5 * az + 0.5 * bz;
    let a1 = Math.atan2(p1.z - cz, p1.x - cx), a2 = Math.atan2(p2.z - cz, p2.x - cx);
    let da = a2 - a1; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
    const pts = []; for (let i = 0; i <= 6; i++) { const a = a1 + da * i / 6; pts.push(new THREE.Vector3(cx + Math.cos(a) * 0.5, y + 0.1, cz + Math.sin(a) * 0.5)); }
    return pts;
  }
  function pathLen(pts) { let L = 0; for (let i = 1; i < pts.length; i++) L += pts[i].distanceTo(pts[i - 1]); return L; }
  function pathAt(pts, s) {
    let acc = 0;
    for (let i = 1; i < pts.length; i++) { const l = pts[i].distanceTo(pts[i - 1]); if (s <= acc + l || i === pts.length - 1) { const t = l ? Math.min(1, Math.max(0, (s - acc) / l)) : 0; return { p: pts[i - 1].clone().lerp(pts[i], t), d: pts[i].clone().sub(pts[i - 1]).normalize() }; } acc += l; }
    return { p: pts[0].clone(), d: new THREE.Vector3(0, 0, 1) };
  }
  // próximo bloco de trilho saindo pela direção d
  function nextRail(x, y, z, d, high) {
    const [dx, dz] = DIRS[d];
    const cands = high ? [y + 1, y] : [y, y - 1];
    for (const ny of cands) {
      const b = world.get(K(x + dx, ny, z + dz)); if (!b || !isRail(b.t)) continue;
      const S = SHAPES[b.r] || SHAPES[0], back = OPP[d];
      if (S[0] !== back && S[1] !== back) continue;
      const enterHigh = S[2] === back;
      if (enterHigh && ny !== y - 1 + (high ? 1 : 0) && !(ny === y - 1)) { if (!(high && ny === y)) {} }
      return { x: x + dx, y: ny, z: z + dz, enter: back, other: S[0] === back ? S[1] : S[0] };
    }
    return null;
  }
  const carts = []; let cartGroup = null, riding = null;
  function cartMesh() {
    const g = new THREE.Group();
    const red = new THREE.MeshLambertMaterial({ color: 0xd02a2a }), yel = new THREE.MeshLambertMaterial({ color: 0xffd23a }), dark = new THREE.MeshLambertMaterial({ color: 0x2a2a2a });
    const box = (w, h, d, m, x, y, z) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); q.position.set(x, y, z); return q; };
    g.add(box(0.8, 0.12, 0.9, red, 0, 0.18, 0), box(0.08, 0.4, 0.9, red, -0.38, 0.38, 0), box(0.08, 0.4, 0.9, red, 0.38, 0.38, 0), box(0.8, 0.5, 0.08, yel, 0, 0.42, 0.42), box(0.8, 0.3, 0.08, red, 0, 0.32, -0.42));
    [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]].forEach(([a, b]) => g.add(box(0.1, 0.16, 0.16, dark, a > 0 ? 0.44 : -0.44, 0.1, b)));
    return g;
  }
  function spawnCart(x, y, z) {
    const b = world.get(K(x, y, z)); if (!b || !isRail(b.t)) return null;
    const S = SHAPES[b.r] || SHAPES[0];
    const path = railPath(x, y, z, S[0], S[1]); if (!path) return null;
    if (!cartGroup) { cartGroup = new THREE.Group(); scene.add(cartGroup); }
    const c = { cell: [x, y, z], from: S[0], to: S[1], path, len: pathLen(path), s: pathLen(path) / 2, v: 0, dirSign: -1, mesh: cartMesh(), grace: 0, dist: 0, pos: new THREE.Vector3(), dir: new THREE.Vector3(0, 0, -1) };
    c.mesh.traverse(o => { o.userData.cart = c; });
    cartGroup.add(c.mesh); carts.push(c); placeCart(c);
    tutEvent('cart_place');
    return c;
  }
  function removeCart(c) { const i = carts.indexOf(c); if (i < 0) return; if (riding === c) dismount(); carts.splice(i, 1); cartGroup.remove(c.mesh); puff(c.pos.x, c.pos.y, c.pos.z); }
  function placeCart(c) {
    const r = pathAt(c.path, c.s); c.pos.copy(r.p); c.dir.copy(r.d).multiplyScalar(c.v < 0 ? -1 : 1);
    c.mesh.position.copy(r.p);
    c.mesh.rotation.set(0, 0, 0);
    c.mesh.rotation.y = Math.atan2(r.d.x, r.d.z);
    c.mesh.rotateX(-Math.asin(Math.max(-1, Math.min(1, r.d.y))));
  }
  function updateCart(c, dt) {
    const b = world.get(K(...c.cell));
    if (!b || !isRail(b.t)) { removeCart(c); return; }
    const r = pathAt(c.path, c.s);
    c.v -= 22 * r.d.y * dt;                      // gravidade na rampa
    c.v *= Math.max(0, 1 - 0.06 * dt);           // atrito
    c.grace = Math.max(0, c.grace - dt);
    if (b.t === 'poweredrail') {
      if (Math.abs(c.v) < 0.4) c.v = 5 * c.dirSign;
      c.v = Math.sign(c.v) * Math.min(14, Math.abs(c.v) + 26 * dt);
    } else if (b.t === 'brakerail' && c.grace <= 0) {
      c.v -= Math.sign(c.v) * Math.min(Math.abs(c.v), 30 * dt); c.v *= Math.exp(-3 * dt);
      if (Math.abs(c.v) < 0.7 && c.v !== 0) {
        c.dirSign = Math.sign(c.v); c.v = 0;
        if (riding === c && c.dist > 25) { toast('Que volta! 🎢 Toque no carrinho para ir de novo'); sfx('win'); tutEvent('coaster_lap'); }
        c.dist = 0;
      }
    }
    c.v = Math.max(-16, Math.min(16, c.v));
    c.s += c.v * dt; c.dist += Math.abs(c.v * dt);
    let guard = 0;
    while ((c.s > c.len || c.s < 0) && guard++ < 4) {
      const forward = c.s > c.len;
      const S = SHAPES[world.get(K(...c.cell)).r] || SHAPES[0];
      const exitD = forward ? c.to : c.from, high = S[2] === exitD;
      const nx = nextRail(c.cell[0], c.cell[1], c.cell[2], exitD, high);
      if (!nx) { c.s = forward ? c.len : 0; c.dirSign = -Math.sign(c.v) || c.dirSign; c.v = 0; if (riding === c) sfx('click'); break; }
      const over = forward ? c.s - c.len : -c.s;
      if (forward) { c.cell = [nx.x, nx.y, nx.z]; c.from = nx.enter; c.to = nx.other; c.path = railPath(nx.x, nx.y, nx.z, c.from, c.to); c.len = pathLen(c.path); c.s = over; }
      else { c.cell = [nx.x, nx.y, nx.z]; c.from = nx.other; c.to = nx.enter; c.path = railPath(nx.x, nx.y, nx.z, c.from, c.to); c.len = pathLen(c.path); c.s = c.len - over; }
      if (!c.path) { removeCart(c); return; }
      if (riding === c && Math.abs(c.v) > 11 && r.d.y < -0.3 && Math.random() < 0.02) toast('UHUUUU! 🎢');
    }
    placeCart(c);
  }
  function mount(c) {
    riding = c; P.vel.set(0, 0, 0);
    if (Math.abs(c.v) < 0.5) toast('Toque no carrinho de novo para PARTIR! 🎢 (PULAR para descer)');
    tutEvent('ride'); sfx('click');
  }
  function dismount() {
    const c = riding; riding = null; if (!c) return;
    const side = new THREE.Vector3(c.dir.z, 0, -c.dir.x).normalize();
    P.pos.set(c.pos.x + side.x * 1.1, Math.floor(c.pos.y), c.pos.z + side.z * 1.1);
    while (collides(P.pos.x, P.pos.y, P.pos.z) && P.pos.y < MAXH) P.pos.y += 1;
    P.vel.set(0, 3, 0); toast('Desceu do carrinho');
  }
  function launchCart(c) { c.grace = 0.8; c.v = 7 * (c.dirSign || -1); sfx('launch'); }
  function pickCart(cx, cy) {
    if (!carts.length) return null;
    const r = renderer.domElement.getBoundingClientRect();
    const v = new THREE.Vector2(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(v, camera);
    const h = raycaster.intersectObjects(cartGroup.children, true)[0];
    return h ? h.object.userData.cart : null;
  }
  function tickCarts(dt) {
    if (!carts.length) return;
    let a = dt; while (a > 1e-4) { const st = Math.min(a, 1 / 90); carts.slice().forEach(c => updateCart(c, st)); a -= st; }
  }
  function clearCarts() { carts.slice().forEach(c => { if (riding === c) riding = null; cartGroup.remove(c.mesh); }); carts.length = 0; }

  // ================= ESPADA INFINITA =================
  let heldMesh = null, heldFor = null;
  function updateHeld() {
    if (!player) return;
    const cur = sel > 0 ? hotbar[sel - 1] : null;
    if (heldFor === cur) return;
    heldFor = cur;
    if (heldMesh) { player.armR.remove(heldMesh); heldMesh = null; }
    if (cur === 'magic:espada') {
      const g = new THREE.Group();
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.16, 1.05), new THREE.MeshBasicMaterial({ color: 0xeaf6ff }));
      blade.position.z = 0.62; g.add(blade);
      const edge = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.2, 1.08), new THREE.MeshBasicMaterial({ color: 0x9ae6ff })); edge.position.z = 0.62; g.add(edge);
      const guard = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.36, 0.08), new THREE.MeshBasicMaterial({ color: 0xffd23a })); guard.position.z = 0.08; g.add(guard);
      const hilt = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.22), new THREE.MeshLambertMaterial({ color: 0x5a3a8a })); hilt.position.z = -0.06; g.add(hilt);
      g.position.set(0, -0.66, 0.08); g.rotation.x = -1.1; g.scale.setScalar(1.3);
      player.armR.add(g); heldMesh = g;
    }
  }
  function swordSlash(cx, cy) {
    const aim = screenRay(cx, cy);
    faceTo(aim.point); swingT = 0.35;
    const fwd = new THREE.Vector3(Math.sin(P.yaw), 0, Math.cos(P.yaw));
    const hit = mobs.filter(m => { const d = new THREE.Vector3(m.pos.x - P.pos.x, 0, m.pos.z - P.pos.z); const dist = d.length(); if (m === aim.mob && dist < 9) return true; if (dist > 6.5 || Math.abs(m.pos.y + m.h / 2 - (P.pos.y + 0.9)) > 4) return false; return dist < 1.5 || d.normalize().dot(fwd) > 0.35; });
    // rastro brilhante em arco
    const g = new THREE.Group();
    for (let i = 0; i < 9; i++) { const a = P.yaw - 1.1 + i * 0.275; const seg = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.08), new THREE.MeshBasicMaterial({ color: [0xffffff, 0x9ae6ff, 0xffd23a, 0xff8af0][i % 4], transparent: true })); seg.position.set(P.pos.x + Math.sin(a) * 2.2, P.pos.y + 1.1, P.pos.z + Math.cos(a) * 2.2); seg.rotation.y = a + Math.PI / 2; g.add(seg); }
    scene.add(g); fx.push({ g, t0: performance.now(), dur: 300, beam: true });
    sfx('laser');
    let avHit = 0;
    if (pvpOn()) avatarList().forEach(([id, a]) => { const d = new THREE.Vector3(a.g.position.x - P.pos.x, 0, a.g.position.z - P.pos.z), dist = d.length(); if (dist < 6.5 && Math.abs(a.g.position.y - P.pos.y) < 4 && (dist < 1.5 || d.normalize().dot(fwd) > 0.35)) { pvpHit(id, a, 4); avHit++; } });
    if (!hit.length) { if (!avHit) toast('Espada Infinita: chegue perto dos bichos! ⚔️'); return; }
    hit.forEach(m => { sparks(new THREE.Vector3(m.pos.x, m.pos.y + m.h / 2, m.pos.z), 0xfff2a0, 18); m.hp = 0; killMob(m, true); });
    shake = 0.2; if (hit.length > 1) toast('GOLPE INFINITO! ' + hit.length + ' bichos de uma vez! ⚔️✨');
  }
  // ---------- água e lava que se espalham ----------
  const flowQ = new Map(), MAXL = { water: 7, lava: 4 }, H4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  let flowT = 0, flowTurn = 0, flowing = false, contactT = 0;
  const isLiq = t => t === 'water' || t === 'lava';
  const REPL = t => { if (!t) return true; const b = PA.BLOCKS[t]; return !!b && b.shape === 'cross'; };
  const lvlAt = (x, y, z) => { const e = world.get(K(x, y, z)); return e ? (e.r || 0) : 0; };
  function scheduleFlow(x, y, z) {
    flowQ.set(K(x, y, z), [x, y, z]);
    for (const d of N6) flowQ.set(K(x + d[0], y + d[1], z + d[2]), [x + d[0], y + d[1], z + d[2]]);
  }
  function fset(x, y, z, t, r) { flowing = true; try { setBlock(x, y, z, t, r || 0, false); } finally { flowing = false; } }
  function contact(obs, x, y, z) {
    sfx('fire'); puff(x, y, z);
    if (performance.now() - contactT > 4000) { contactT = performance.now(); toast(obs ? 'Água + lava parada = OBSIDIANA! 🟪' : 'Água + lava = pedregulho! 🪨'); }
  }
  function flowCell(x, y, z) {
    const t = cellType(x, y, z); if (!isLiq(t)) return;
    const L = lvlAt(x, y, z), other = t === 'water' ? 'lava' : 'water';
    for (const d of N6) {
      const n = [x + d[0], y + d[1], z + d[2]];
      if (cellType(...n) !== other) continue;
      if (t === 'lava') { fset(x, y, z, L === 0 ? 'obsidian' : 'cobblestone'); contact(L === 0, x, y, z); return; }
      const nl = lvlAt(...n); fset(...n, nl === 0 ? 'obsidian' : 'cobblestone'); contact(nl === 0, ...n);
    }
    if (L > 0) {
      let best = 99;
      if (cellType(x, y + 1, z) === t) best = 1;
      else for (const [dx, dz] of H4) if (cellType(x + dx, y, z + dz) === t) best = Math.min(best, lvlAt(x + dx, y, z + dz) + 1);
      if (best > MAXL[t]) { fset(x, y, z, null); return; }
      if (best !== L) { fset(x, y, z, t, best); return; }
    }
    if (y > 0) {
      const below = cellType(x, y - 1, z);
      if (REPL(below) && inBounds(x, y - 1, z)) { fset(x, y - 1, z, t, 1); return; }
      if (below === t) { if (lvlAt(x, y - 1, z) > 1) fset(x, y - 1, z, t, 1); return; }
    }
    const nl = L + 1; if (nl > MAXL[t]) return;
    for (const [dx, dz] of H4) {
      const n = [x + dx, y, z + dz], nt = cellType(...n);
      if (REPL(nt) && inBounds(...n)) fset(...n, t, nl);
      else if (nt === t && lvlAt(...n) > nl) fset(...n, t, nl);
    }
  }
  function flowTick(dt) {
    if (!flowQ.size) return;
    flowT -= dt; if (flowT > 0) return; flowT = 0.22; flowTurn++;
    const items = [...flowQ.values()]; flowQ.clear();
    let n = 0;
    for (const c of items) {
      if (n > 160) { flowQ.set(K(...c), c); continue; }
      const t = cellType(...c);
      if (t === 'lava' && flowTurn % 3) { flowQ.set(K(...c), c); continue; }
      if (isLiq(t)) { flowCell(...c); n++; }
    }
  }

  // ---------- placas de pressão, alçapões e armadilhas ----------
  const plateKeys = new Set(), plateHold = new Map(), trapHold = new Map();
  const isPlate = t => t === 'pressplate' || t === 'pressplate_wood';
  function plateTick(dt) {
    if (!plateKeys.size && !plateHold.size) return;
    const occ = new Set();
    const chk = (x, y, z) => { const k = K(Math.round(x), Math.floor(y + 0.05), Math.round(z)); if (plateKeys.has(k)) occ.add(k); };
    if (player && hp > 0) chk(P.pos.x, P.pos.y, P.pos.z);
    mobs.forEach(m => { if (!m.def.fly) chk(m.pos.x, m.pos.y, m.pos.z); });
    avatars.forEach(a => { if (a.d === dim) chk(a.g.position.x, a.g.position.y, a.g.position.z); });
    occ.forEach(k => {
      if (!plateHold.has(k)) {
        pressed.add(k); sfx('click'); schedulePower();
        const e = world.get(k); if (e && e.mesh && e.mesh.userData.plateMesh) e.mesh.userData.plateMesh.scale.y = 0.4;
        if (player && K(Math.round(P.pos.x), Math.floor(P.pos.y + 0.05), Math.round(P.pos.z)) === k) tutEvent('plate');
      }
      plateHold.set(k, 1.2);
    });
    plateHold.forEach((tm, k) => {
      if (occ.has(k)) return;
      tm -= dt;
      if (tm <= 0 || !plateKeys.has(k)) { plateHold.delete(k); pressed.delete(k); schedulePower(); const e = world.get(k); if (e && e.mesh && e.mesh.userData.plateMesh) e.mesh.userData.plateMesh.scale.y = 1; }
      else plateHold.set(k, tm);
    });
  }
  function fireDispenser(x, y, z) {
    const from = new THREE.Vector3(x, y + 0.5, z);
    const targets = [];
    if (player && hp > 0) targets.push(P.pos.clone().add(new THREE.Vector3(0, 1.1, 0)));
    mobs.forEach(m => { if (!m.def.friendly) targets.push(m.pos.clone().add(new THREE.Vector3(0, m.h / 2, 0))); });
    avatars.forEach(a => { if (a.d === dim) targets.push(a.g.position.clone().add(new THREE.Vector3(0, 1.1, 0))); });
    let tgt = null, bd = 16;
    targets.forEach(p => { const d = p.distanceTo(from); if (d < bd) { bd = d; tgt = p; } });
    if (!tgt) { toast('O ejetor não viu ninguém'); return; }
    for (let i = 0; i < 3; i++) after(i * 0.35, () => {
      const aim = (i === 0 ? tgt : tgt.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.6, 0, (Math.random() - 0.5) * 0.6)));
      const dir = aim.clone().sub(from).normalize();
      const st = from.clone().add(dir.clone().multiplyScalar(0.7));
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.26, 0.26), new THREE.MeshBasicMaterial({ color: 0xffffff }));
      mesh.position.copy(st); scene.add(mesh);
      projectiles.push({ kind: 'neve', trap: true, pos: st, vel: dir.multiplyScalar(14), mesh, life: 1.6 });
      sfx('click');
    });
  }
  function hitByTrap(pr) {
    const d = pr.vel.clone().setY(0).normalize();
    P.vel.x += d.x * 7; P.vel.z += d.z * 7; P.vel.y = Math.max(P.vel.y, 4.5); P.onGround = false;
    sfx('freeze'); sparks(pr.pos.clone(), 0xffffff, 10);
    if (dim !== 'home') hurtPlayer(1, { pos: pr.pos.clone().sub(pr.vel) });
    toast('❄️ Bola de neve! Você caiu na armadilha do ejetor!'); tutEvent('snowball');
  }
  // ---------- jogar junto (rede local) ----------
  let netBatch = null;
  let netOut = null, remoteApply = false, KP = '', netT = 0;
  const pendingHome = new Map(); // mudanças da casa recebidas enquanto estou no End/Nether
  const avatars = new Map();
  function netSend(m) { if (netOut && !remoteApply) try { netOut(m); } catch (e) { } }
  function homeMap() {
    const w = dim === 'home' ? world : home && home.world, m = new Map();
    if (w) w.forEach((v, k) => m.set(k, v.t + ',' + v.r));
    pendingHome.forEach((v, k) => { if (v) { const [t, r] = v.split(':'); m.set(k, t + ',' + (+r || 0)); } else m.delete(k); });
    return m;
  }
  function homeBlocks() { const a = []; homeMap().forEach((v, k) => a.push(k + ',' + v)); return a.join(';'); }
  function applyRemoteSet(m) {
    if (!m || typeof m.k !== 'string') return;
    const p = m.k.split(',').map(Number); if (p.length !== 3 || p.some(isNaN)) return;
    const b = m.b && PA.BLOCKS[m.b] ? m.b : null, r = +m.r || 0;
    if (m.b && !b) return;
    if (m.d === dim) { remoteApply = true; try { setBlock(p[0], p[1], p[2], b, r, false); } finally { remoteApply = false; } }
    else if (m.d === 'home') pendingHome.set(m.k, b ? b + ':' + r : '');
    else if (dimDiffs[m.d]) dimDiffs[m.d].set(m.k, b ? b + ':' + r : '');
  }
  function flushPendingHome() {
    if (dim !== 'home' || !pendingHome.size) return;
    remoteApply = true;
    try { pendingHome.forEach((v, k) => { const [x, y, z] = k.split(',').map(Number); if (v) { const [t, r] = v.split(':'); setBlock(x, y, z, t, +r || 0, false); } else setBlock(x, y, z, null, 0, false); }); }
    finally { remoteApply = false; }
    pendingHome.clear();
  }
  function snapshot() {
    const diffs = {}; for (const d in dimDiffs) diffs[d] = [...dimDiffs[d]];
    const hp0 = dim === 'home' ? P.pos : home.pos;
    return { pvp, home: homeBlocks(), diffs, tut: tut && tut.id ? { id: tut.id, cur: tut.cur } : null, at: [+hp0.x.toFixed(2), +hp0.y.toFixed(2), +hp0.z.toFixed(2)] };
  }
  function applySnapshot(s) {
    if (dim !== 'home') leaveDim(true);
    clearGhosts(); clearWorld(); pendingHome.clear();
    for (const d in dimDiffs) { dimDiffs[d] = new Map((s.diffs && s.diffs[d]) || []); lootedBy[d] = new Set(); }
    remoteApply = true;
    try {
      if (s.tut) { const b = (window.BUILDS || []).find(x => x.id === s.tut.id); if (b && b.tutorial) startTutorial(b); }
      quiet = true;
      (s.home || '').split(';').forEach(q => { const a = q.split(','); if (a.length >= 4 && PA.BLOCKS[a[3]]) setBlock(+a[0], +a[1], +a[2], a[3], +a[4] || 0, false); });
      quiet = false;
      if (s.tut && tut && s.tut.cur > tut.cur) gotoStep(s.tut.cur);
    } finally { quiet = false; remoteApply = false; }
    schedulePower(); undoStack = [];
    if (s.at) { P.pos.set(s.at[0] + 1.5, s.at[1], s.at[2] + 1); let n = 0; while (collides(P.pos.x, P.pos.y, P.pos.z) && n++ < 60) P.pos.y += 1; P.vel.set(0, 0, 0); cam.target.set(P.pos.x, P.pos.y + 1.5, P.pos.z); }
    else respawn();
    saveState();
  }
  function makeAvatar(name, color, sk) {
    const M = window.Skins ? window.Skins.get(sk).parts : window.Minigu.PARTS, g = new THREE.Group(), body = new THREE.Group(); g.add(body); body.scale.setScalar(0.9);
    const legL = limb(M.legL(), 0.25, 0.75, 0.25, 0.125, 0.75), legR = limb(M.legR(), 0.25, 0.75, 0.25, -0.125, 0.75);
    const torso = partMesh(M.body(), 0.5, 0.75, 0.25); torso.position.y = 1.125;
    const armL = limb(M.armL(), 0.25, 0.75, 0.25, 0.375, 1.5), armR = limb(M.armR(), 0.25, 0.75, 0.25, -0.375, 1.5);
    const head = partMesh(M.head(), 0.5, 0.5, 0.5); head.position.y = 1.75;
    body.add(legL, legR, torso, armL, armR, head);
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 96;
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
    const tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, depthTest: false, transparent: true })); tag.scale.set(1.6, 0.6, 1); tag.position.y = 2.4; tag.renderOrder = 998; g.add(tag);
    scene.add(g);
    const av = { tagCv: cv, tagTx: tx, hp: undefined, flash: 0 };
    setTimeout(() => drawTag(av.self), 0);
    return av.self = Object.assign(av, { g, legL, legR, armL, armR, name, color, sk, tgt: new THREE.Vector3(), yaw: 0, phase: 0, last: performance.now(), d: 'home' });
  }
  function netPos(id, m) {
    if (!scene || typeof m.x !== 'number') return;
    let a = avatars.get(id);
    if (!a || a.name !== m.name || a.color !== m.c || a.sk !== (m.sk || 'minigu')) { if (a) scene.remove(a.g); a = makeAvatar(m.name || 'Amigo', m.c || 0xe53935, m.sk || 'minigu'); a.g.position.set(m.x, m.y, m.z); avatars.set(id, a); }
    a.tgt.set(m.x, m.y, m.z); a.yaw = m.yaw || 0; a.d = m.d; a.last = performance.now();
    if (typeof m.hp === 'number' && m.hp !== a.hp) { a.hp = m.hp; drawTag(a); }
  }
  function netGone(id) { const a = avatars.get(id); if (a) { scene.remove(a.g); avatars.delete(id); } }
  function updateAvatars(dt) {
    const now = performance.now();
    avatars.forEach((a, id) => {
      if (now - a.last > 8000) { netGone(id); return; }
      a.g.visible = a.d === dim;
      const d = a.g.position.distanceTo(a.tgt);
      if (d > 8) a.g.position.copy(a.tgt); else a.g.position.lerp(a.tgt, Math.min(1, dt * 10));
      let dy = a.yaw - a.g.rotation.y; while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI; a.g.rotation.y += dy * Math.min(1, dt * 10);
      const sp = Math.min(1, d * 4); a.phase += dt * 9 * sp; const sw = Math.sin(a.phase) * 0.7 * sp;
      a.legL.rotation.x = sw; a.legR.rotation.x = -sw; a.armL.rotation.x = -sw; a.armR.rotation.x = sw;
    });
  }
  // ---------- batalha entre amigos ----------
  let pvp = false, wins = 0, lastHitBy = null;
  const pvpOn = () => pvp && !!netOut;
  function avatarList() { const o = []; avatars.forEach((a, id) => { if (a.g.visible && a.d === dim) o.push([id, a]); }); return o; }
  function pickAvatar(ray) {
    let best = null, bd = 1e9;
    avatarList().forEach(([id, a]) => {
      const box = new THREE.Box3(new THREE.Vector3(a.g.position.x - 0.45, a.g.position.y, a.g.position.z - 0.45), new THREE.Vector3(a.g.position.x + 0.45, a.g.position.y + 1.95, a.g.position.z + 0.45));
      const p = ray.intersectBox(box, new THREE.Vector3()); if (p) { const d = p.distanceTo(ray.origin); if (d < bd) { bd = d; best = { id, a, point: p, dist: d }; } }
    });
    return best;
  }
  function pvpHit(id, a, dmg, from) {
    if (!pvpOn()) return false;
    from = from || P.pos;
    netSend({ t: 'hit', to: id, dmg, fx: +from.x.toFixed(2), fz: +from.z.toFixed(2) });
    a.flash = 0.25; sparks(new THREE.Vector3(a.g.position.x, a.g.position.y + 1.1, a.g.position.z), 0xffe060, 12);
    sfx('hit'); if (navigator.vibrate) navigator.vibrate(15);
    return true;
  }
  function attackAvatar(id, a) {
    swingT = 0.3; faceTo(a.g.position.clone().add(new THREE.Vector3(0, 1, 0)));
    const d = a.g.position.distanceTo(P.pos);
    if (d > 5.5) { toast('Chegue mais perto para acertar!'); return; }
    pvpHit(id, a, 2);
  }
  function netHit(m) {
    if (!pvpOn() || hp <= 0 || typeof m.dmg !== 'number') return;
    if (invT > 0) return;
    lastHitBy = { id: m.from, name: m.name || 'Amigo' };
    const before = hp;
    hurtPlayer(Math.max(1, Math.min(8, m.dmg)), { pos: { x: m.fx, z: m.fz } }, true);
    if (hp !== before) netSend({ t: 'hp', hp: Math.max(0, hp) });
  }
  function netKo(m) { wins++; updateHUD(); sfx('win'); toast(`⭐ Você venceu ${m.name || 'o amigo'}! (${wins} ${wins === 1 ? 'vitória' : 'vitórias'})`); }
  function netHp(id, m) { const a = avatars.get(id); if (a && a.hp !== m.hp) { a.hp = m.hp; drawTag(a); } }
  function drawTag(a) {
    const cv = a.tagCv, x = cv.getContext('2d'); x.clearRect(0, 0, 256, 96);
    x.fillStyle = 'rgba(0,0,0,.55)'; x.fillRect(0, 8, 256, 48); x.font = 'bold 34px monospace'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillStyle = '#' + a.color.toString(16).padStart(6, '0'); x.fillText('■', 22, 33); x.fillStyle = '#fff'; x.fillText(String(a.name).slice(0, 12), 138, 33);
    if (pvp && typeof a.hp === 'number') { x.fillStyle = 'rgba(0,0,0,.6)'; x.fillRect(28, 62, 200, 22); x.fillStyle = a.hp > 6 ? '#3ad070' : a.hp > 3 ? '#ffc23a' : '#ff4a4a'; x.fillRect(31, 65, Math.max(0, 194 * a.hp / MAXHP), 16); }
    a.tagTx.needsUpdate = true;
  }
  function setPvp(on, quietMsg) {
    pvp = !!on; avatars.forEach(a => drawTag(a)); const ge = document.getElementById('game'); if (ge) ge.classList.toggle('battle', pvpOn()); updateHUD();
    if (!quietMsg) toast(pvp ? '⚔️ Batalha LIGADA: dá para acertar os amigos!' : '🕊️ Batalha desligada: ninguém se machuca');
  }
  function netTick(dt) {
    if (pvpOn() && dim === 'home') {
      invT = Math.max(0, invT - dt); calmT += dt; regenT += dt;
      if (calmT > 4 && regenT > 2 && hp < MAXHP && hp > 0) { hp++; regenT = 0; updateHUD(); netSend({ t: 'hp', hp }); }
    }
    avatars.forEach(a => { if (a.flash > 0) { a.flash -= dt; a.g.children[0].position.y = a.flash > 0 ? 0.12 : 0; } });
    updateAvatars(dt);
    if (!netOut || !player) return;
    netT -= dt; if (netT > 0) return; netT = 0.11;
    netSend({ t: 'pos', sk: skinId, hp, d: dim, x: +P.pos.x.toFixed(2), y: +P.pos.y.toFixed(2), z: +P.pos.z.toFixed(2), yaw: +P.yaw.toFixed(2) });
  }
  // ---------- salvar ----------
  let saveTimer = null;
  function save(immediate) {
    if (noSave) return;
    // mundo grande: serializar tudo a cada bloco trava o jogo (cresce ao quadrado).
    // Agrupa as gravações; saveState (fechar/ocultar/a cada 5s) grava na hora.
    if (!immediate) { if (!saveTimer) saveTimer = setTimeout(() => { saveTimer = null; save(true); }, 800); return; }
    if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
    const w = dim === 'home' ? world : home && home.world; if (!w) return;
    try {
      localStorage.setItem(KP + 'craftdex_world', homeBlocks());
    } catch (e) { }
  }
  let noSave = false;
  function saveState() {
    if (!player || !started || noSave) return;
    try {
      const hp0 = dim === 'home' ? P.pos : home.pos;
      const st = { v: 2, dim, pos: [P.pos.x, P.pos.y, P.pos.z].map(n => +n.toFixed(2)), home: [hp0.x, hp0.y, hp0.z].map(n => +n.toFixed(2)), yaw: +P.yaw.toFixed(3), cam: [cam.theta, cam.phi, cam.dist].map(n => +n.toFixed(3)), camMode, hp, kills, diffs: {}, looted: {} };
      for (const d in dimDiffs) { st.diffs[d] = [...dimDiffs[d]]; st.looted[d] = [...lootedBy[d]]; }
      localStorage.setItem(KP + 'minigu_state', JSON.stringify(st));
      save(true);
    } catch (e) { }
  }
  function resumeState() {
    let st = null; try { st = JSON.parse(localStorage.getItem(KP + 'minigu_state') || 'null'); } catch (e) { }
    if (!st || (st.v !== 1 && st.v !== 2)) return false;
    try {
      if (st.v === 1) { st.diffs = {}; st.looted = {}; if (st.dim !== 'home') st.pos = null; }
      for (const d in dimDiffs) { dimDiffs[d] = new Map((st.diffs && st.diffs[d]) || []); lootedBy[d] = new Set((st.looted && st.looted[d]) || []); }
      const fix = () => { let n = 0; while (collides(P.pos.x, P.pos.y, P.pos.z) && n++ < 60) P.pos.y += 1; P.vel.set(0, 0, 0); };
      if (st.dim === 'end' || st.dim === 'nether') { P.pos.set(...st.home); enterDim(st.dim); home.pos.set(...st.home); hp = st.hp || MAXHP; kills = st.kills || 0; updateHUD(); }
      if (st.pos) { P.pos.set(...st.pos); ensureNear(P.pos.x, P.pos.z); updateChunks(60); } else if (st.dim === 'home') P.pos.set(...st.home); fix(); P.yaw = st.yaw || 0;
      setCamMode(st.camMode === 'first' || st.camMode === 'free' ? st.camMode : 'third', true);
      if (st.cam) { cam.theta = st.cam[0]; cam.phi = st.cam[1]; cam.dist = st.cam[2]; }
      cam.target.set(P.pos.x, P.pos.y + 1.5, P.pos.z);
      setTimeout(() => toast('Continuando de onde você parou! 💾'), 400);
      return true;
    } catch (e) { return false; }
  }
  let saveT = 0;
  function saveHotbar() { try { localStorage.setItem('craftdex_hotbar', JSON.stringify(hotbar)); } catch (e) { } }
  function load() {
    try {
      const hb = JSON.parse(localStorage.getItem('craftdex_hotbar') || 'null');
      if (Array.isArray(hb) && hb.length === 8 && hb.every(t => PA.BLOCKS[t] || isTool(t))) { hotbar = hb; if (!hb.includes('tool:isqueiro')) hotbar[5] = 'tool:isqueiro'; buildHotbar(); }
      const s = localStorage.getItem(KP + 'craftdex_world');
      if (s) s.split(';').forEach(p => { const a = p.split(','); if (a.length >= 4 && PA.BLOCKS[a[3]]) setBlock(+a[0], +a[1], +a[2], a[3], +a[4] || 0, false); });
    } catch (e) { }
  }

  window.Game = {
    open(opts) {
      init();
      const was = running; running = true;
      if (!was) requestAnimationFrame(() => { resize(); loop(); });
      setTimeout(resize, 60);
      if (!started) { started = true; setPlayMode(true); if (!(opts && opts.build) && resumeState()) { } else respawn(undefined, undefined, true); }
      lastT = 0;
      if (opts && opts.build) loadBuild(opts.build, opts.mode);
      if (opts && opts.block) selectBlock(opts.block);
    },
    close() { saveState(); running = false; if (hoverBox) hoverBox.visible = false; },
    saveNow() { saveState(); return true; },
    slot() { return KP; }, setSkin(id) { if (player) setSkin(id); }, skin: () => skinId, freezeSave() { noSave = true; }, _ghostList() { const o = []; ghosts.forEach((g, k) => { if (g.mesh.visible) o.push([k, g.t]); }); return o; },
    netSetOut(fn) { netOut = fn; if (!fn) avatars.forEach((a, id) => netGone(id)); },
    netSetSlot(p) { KP = p || ''; },
    _tap(x, y) { act(x, y, false); }, _give(t) { hotbar[0] = t; sel = 1; },
    _ignite(x, y, z) { ignite(x, y, z, 0.3); },
    netSets(m) { if (Array.isArray(m.l)) m.l.forEach(e => applyRemoteSet({ d: m.d, k: e[0], b: e[1], r: e[2] })); },
    netHit, netKo, netHp, netSetPvp: (on, q) => setPvp(on, q), pvp: () => pvp, _wins: () => wins, _hpGet: () => hp, _avHp: () => { const o = {}; avatars.forEach((a, id) => o[id] = a.hp); return o; },
    netSet: applyRemoteSet, netSnapshot: snapshot, netPos, netGone,
    netApplySnapshot(s) { init(); if (!started) { started = true; setPlayMode(true); } applySnapshot(s); },
    netTut(m) { if (tut && typeof m.cur === 'number' && m.cur > tut.cur) { remoteApply = true; try { gotoStep(m.cur); } finally { remoteApply = false; } } },
    netFx(m) { if (m.d === dim && m.k === 'boom') { sfx('boom'); shake = Math.max(shake, 0.25); } },
    netToast(msg) { if (initd) toast(msg); },
    _avatars() { const o = []; avatars.forEach((a, id) => o.push({ id, name: a.name, d: a.d, vis: a.g.visible, x: +a.g.position.x.toFixed(1), z: +a.g.position.z.toFixed(1) })); return o; }, _camMode: m => { if (m) setCamMode(m); return camMode; }, _diffs: () => ({ end: dimDiffs.end.size, nether: dimDiffs.nether.size }),
    isOpen() { return running; },
    closeInventory() { if (window.Craft.isOpen()) { window.Craft.close(); return true; } if (el.inv && el.inv.classList.contains('open')) { el.inv.classList.remove('open'); return true; } return false; },
    PALETTE,
    _ghostScreen() { const r = renderer.domElement.getBoundingClientRect(); const out = []; ghosts.forEach((g, k) => { if (!g.mesh.visible) return; const v = g.mesh.position.clone().project(camera); out.push([k, r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]); }); return out; },
    _count() { return { world: world.size, ghosts: ghosts.size }; },
    _player() { return { x: +P.pos.x.toFixed(2), y: +P.pos.y.toFixed(2), z: +P.pos.z.toFixed(2), vy: +P.vel.y.toFixed(2), ground: P.onGround }; },
    _act(t, k) { const [x, y, z] = k.split(',').map(Number); if (t === 'light') return tryLightPortal(x, y, z); if (t === 'ignite') return ignite(x, y, z, 0.3); }, _types() { const c = {}; world.forEach(v => c[v.t] = (c[v.t] || 0) + 1); return c; }, _set(x, y, z, t) { setBlock(x, y, z, t, 0, true); }, _nether: () => dim === 'nether', _dim: () => dim, _carts: () => carts.map(c => ({ cell: c.cell.join(','), v: +c.v.toFixed(2), riding: riding === c, dist: +c.dist.toFixed(1), y: +c.pos.y.toFixed(2) })), _spawnCart: k => !!spawnCart(...k.split(',').map(Number)), _mount: () => carts[0] && mount(carts[0]), _launch: () => carts[0] && launchCart(carts[0]), _railShapes: () => { const o = {}; world.forEach((v, k) => { if (isRail(v.t)) o[k] = v.r; }); return o; }, _project: (x, y, z) => { const v = new THREE.Vector3(x, y, z).project(camera); const r = renderer.domElement.getBoundingClientRect(); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]; }, _magic: (t, cx, cy) => { selectBlock(t); useMagic(t, cx, cy); }, _fx: () => ({ botas: fxState.botas, capa: fxState.capa, escudo: fxState.escudo > performance.now(), proj: projectiles.length }), _treasure: () => { let k = null; world.forEach((v, kk) => { if (v.t === 'chest') k = kk; }); if (k) openTreasure(k); return k; }, _rinfo: () => ({ calls: renderer.info.render.calls, tris: renderer.info.render.triangles }), _mobs: () => mobs.map(m => ({ t: m.type, hp: m.hp, x: +m.pos.x.toFixed(1), y: +m.pos.y.toFixed(1), z: +m.pos.z.toFixed(1) })), _hp: () => hp, _enter: d => enterDim(d), _leave: () => leaveDim(), _attackNearest: () => { let b = null, bd = 1e9; mobs.forEach(m => { const d = Math.hypot(m.pos.x - P.pos.x, m.pos.z - P.pos.z); if (d < bd) { bd = d; b = m; } }); if (b) attackMob(b); return b && b.hp; }, _info: () => dimInfo && dimInfo.info && { spawn: dimInfo.info.spawn, chamber: dimInfo.info.chamber, pz: dimInfo.info.pz, pb: dimInfo.info.pb }, _worldSize: () => world.size,
    _tut: () => tut && { cur: tut.cur, n: tut.steps.length, action: tutStep() && tutStep().action, left: tutStep() && !tutStep().action ? stepGhosts(tut.cur).length : 0 }, _complete: () => completeStep(),
    _tp(x, y, z) { ensureNear(x, z); P.pos.set(x, y, z); P.vel.set(0, 0, 0); }, _chunks: () => ({ n: chunks.size, inst: terrain ? terrain.count() : 0 }), _gen: (x, y, z) => cellType(x, y, z), _villages: () => dimInfo && dimInfo.info && dimInfo.info.villages, _load: ms => updateChunks(ms || 1000), _hpSet: v => { hp = v; }, _look(th, ph, d) { cam.theta = th; cam.phi = ph; if (d) cam.dist = d; }, _setR(x, y, z, t, r) { setBlock(x, y, z, t, r, true); }, _talkNearest() { let b = null, bd = 1e9; mobs.forEach(m => { if (m.type !== 'aldeao') return; const d = Math.hypot(m.pos.x - P.pos.x, m.pos.z - P.pos.z); if (d < bd) { bd = d; b = m; } }); if (b) attackMob(b); return b && document.querySelector('.gtoast') && document.querySelector('.gtoast').textContent; }, _press(k) { pressButton(k); }, _blocks(t) { const o = []; world.forEach((v, k) => { if (v.t === t) o.push(k); }); return o; },
    _joy(x, y) { joy.x = x; joy.y = y; }, _jump(v) { jumpHeld = v; },
  };
})();
