/* CraftDex — 5 construções com passo a passo e modelo em blocos (x, y, z, tipo). */
(function () {
  function box(out, x0, y0, z0, x1, y1, z1, t) { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) out.push([x, y, z, t]); }

  function casa() {
    const m = [];
    box(m, 0, 0, 0, 6, 0, 6, 'cobblestone');
    for (let y = 1; y <= 3; y++) for (let x = 0; x <= 6; x++) for (let z = 0; z <= 6; z++) {
      const edge = x === 0 || x === 6 || z === 0 || z === 6; if (!edge) continue;
      const corner = (x === 0 || x === 6) && (z === 0 || z === 6);
      if (x === 3 && z === 0 && y <= 2) continue; // porta
      const win = y === 2 && ((z === 0 && (x === 1 || x === 5)) || (x === 0 && z === 3) || (x === 6 && z === 3) || (z === 6 && x === 3));
      m.push([x, y, z, corner ? 'log' : (win ? 'glass' : 'planks')]);
    }
    box(m, -1, 4, -1, 7, 4, 7, 'darkplanks');
    box(m, 0, 5, 0, 6, 5, 6, 'darkplanks');
    box(m, 1, 6, 1, 5, 6, 5, 'darkplanks');
    box(m, 2, 7, 2, 4, 7, 4, 'darkplanks');
    m.push([1, 1, 1, 'torch'], [5, 1, 1, 'torch'], [5, 1, 5, 'chest'], [4, 1, 5, 'craftingtable'], [3, 1, 5, 'furnace'], [1, 1, 4, 'redwool'], [1, 1, 5, 'redwool'], [2, 2, -1, 'torch'], [4, 2, -1, 'torch']);
    return m;
  }

  function portal(lit) {
    const m = [];
    m.push([1, 0, 0, 'obsidian'], [2, 0, 0, 'obsidian'], [1, 4, 0, 'obsidian'], [2, 4, 0, 'obsidian']);
    for (let y = 1; y <= 3; y++) { m.push([0, y, 0, 'obsidian'], [3, y, 0, 'obsidian']); }
    if (lit) for (let y = 1; y <= 3; y++) { m.push([1, y, 0, 'portal'], [2, y, 0, 'portal']); }
    return m;
  }


  function armadilhas() {
    const m = [];
    // 1) alarme
    m.push([4, 0, 1, 'pressplate_wood'], [4, 0, 2, 'redstonedust'], [4, 0, 3, 'redstonedust'], [4, 0, 4, 'lampoff'], [3, 0, 3, 'lampoff'], [5, 0, 3, 'noteblock']);
    // 2) alçapão sobre um buraco (passarela de pedra)
    for (let z = 0; z <= 2; z++) {
      m.push([8, 0, z, 'stairs_stone', 0, 3], [9, 0, z, 'stonebricks'], [9, 1, z, 'stairs_stone', 0, 3]);
      for (let x = 10; x <= 16; x++) {
        if (x === 13 || x === 14) { m.push([x, 1, z, 'trapdoor']); continue; }
        if (x === 15 && z === 1) { m.push([x, 0, z, 'ladder', 0, 1], [x, 1, z, 'ladder', 0, 1]); continue; }
        m.push([x, 0, z, 'stonebricks'], [x, 1, z, 'stonebricks']);
      }
      m.push([12, 2, z, 'pressplate']);
      m.push([17, 1, z, 'stairs_stone', 0, 1], [17, 0, z, 'stonebricks'], [18, 0, z, 'stairs_stone', 0, 1]);
    }
    // 3) ejetor de bolas de neve
    m.push([21, 0, 1, 'pressplate'], [21, 0, 2, 'redstonedust'], [21, 0, 3, 'redstonedust'], [21, 0, 4, 'dispenser'], [20, 0, 4, 'cobblestone'], [22, 0, 4, 'cobblestone'], [21, 1, 4, 'cobblestone']);
    // 4) TNT longe da placa
    m.push([26, 0, 1, 'pressplate']);
    for (let z = 2; z <= 8; z++) m.push([26, 0, z, 'redstonedust']);
    for (let x = 27; x <= 33; x++) m.push([x, 0, 8, 'redstonedust']);
    m.push([34, 0, 8, 'tnt'], [35, 0, 8, 'tnt'], [34, 1, 8, 'tnt'], [36, 0, 9, 'hay'], [36, 1, 9, 'pumpkin'], [36, 0, 7, 'hay'], [36, 1, 7, 'jackolantern']);
    // tochas marcando o caminho
    [0, 6, 19, 24, 29].forEach(x => m.push([x, 0, 3, 'torch']));
    return m;
  }

  function foguete() {
    const m = [];
    for (let x = 0; x <= 4; x++) for (let z = 0; z <= 4; z++) {
      if (x === 2 && z === 2) m.push([x, 0, z, 'piston']);
      else if (x === 3 && z === 2) m.push([x, 0, z, 'redstonedust']);
      else m.push([x, 0, z, 'grass']);
    }
    m.push([2, 1, 2, 'slime'], [4, 1, 2, 'button']);
    return m;
  }

  function elevador() {
    const m = [];
    const H = 8;
    m.push([1, 0, 1, 'soulsand']);
    for (let y = 1; y <= H; y++) m.push([1, y, 1, 'water']);
    for (let y = 0; y <= H; y++) for (let x = 0; x <= 2; x++) for (let z = 0; z <= 2; z++) {
      if (x === 1 && z === 1) continue;
      if (x === 1 && z === 0 && (y === 1 || y === 2)) continue; // entrada (placa segura a água)
      m.push([x, y, z, y === 0 ? 'stonebricks' : 'glass']);
    }
    box(m, -1, H + 1, -1, 3, H + 1, 3, 'stonebricks');
    // abre o topo do tubo e um espaço para sair
    for (let i = m.length - 1; i >= 0; i--) { const b = m[i]; if (b[1] === H + 1 && b[0] === 1 && (b[2] === 1)) m.splice(i, 1); }
    m.push([-1, H + 2, -1, 'torch'], [3, H + 2, 3, 'torch'], [1, 1, 0, 'sign'], [1, 2, 0, 'sign']);
    return m;
  }

  function fazenda() {
    const m = [];
    box(m, -1, 0, -1, 9, 0, 9, 'log');
    for (let x = 0; x <= 8; x++) for (let z = 0; z <= 8; z++) {
      if (x === 4 && z === 4) { m.push([x, 0, z, 'water']); continue; }
      m.push([x, 0, z, 'farmland']); m.push([x, 1, z, 'wheat']);
    }
    for (let i = m.length - 1; i >= 0; i--) { const b = m[i]; if (b[3] === 'log' && b[0] >= 0 && b[0] <= 8 && b[2] >= 0 && b[2] <= 8) m.splice(i, 1); }
    m.push([-1, 1, -1, 'torch'], [9, 1, -1, 'torch'], [-1, 1, 9, 'torch'], [9, 1, 9, 'torch']);
    return m;
  }

  function portalEnd(lit) {
    const m = [];
    for (let i = -1; i <= 1; i++) { m.push([-2, 0, i, 'endframe'], [2, 0, i, 'endframe'], [i, 0, -2, 'endframe'], [i, 0, 2, 'endframe']); if (lit) for (let j = -1; j <= 1; j++) m.push([i, 0, j, 'endportal']); }
    return m;
  }

  function montanhaRussa() {
    const m = [], rails = [];
    // volta: leste em z=0 (sobe até 3), sul em x=9 (desce), oeste em z=5, norte em x=0 (estação)
    const H = [0, 0, 0, 0, 1, 2, 3, 3, 3, 3];
    for (let x = 0; x <= 9; x++) rails.push([x, H[x], 0, (x === 1 || x === 2) ? 'poweredrail' : 'rail']);
    [[1, 3], [2, 2], [3, 1], [4, 0], [5, 0]].forEach(([z, y]) => rails.push([9, y, z, 'rail']));
    for (let x = 8; x >= 0; x--) rails.push([x, 0, 5, (x === 6 || x === 3) ? 'poweredrail' : 'rail']);
    for (let z = 4; z >= 1; z--) rails.push([0, 0, z, (z === 2 || z === 3) ? 'brakerail' : 'rail']);
    rails.forEach(([x, y, z]) => { for (let yy = 0; yy < y; yy++) m.push([x, yy, z, 'planks']); });
    m.push(...rails);
    // plataforma da estação e bandeirinhas
    [[-1, 0, 2], [-1, 0, 3]].forEach(p => m.push([p[0], p[1], p[2], 'yellowwool']));
    m.push([-1, 1, 1, 'torch'], [-1, 1, 4, 'torch']);
    return m;
  }

  window.BUILDS = [
    { id: 'foguete', nome: 'Foguete de slime', sub: 'Lançador que te joga para o alto', icon: 'b:slime', nivel: 'Médio', tempo: '10 min',
      intro: 'Um pistão empurra o bloco de slime com você em cima e te arremessa para o céu. Na volta, o próprio slime amortece a queda.',
      materiais: [['pistao', '1 Pistão'], ['bloco_slime', '1 Bloco de slime (9 bolas de slime)'], ['redstone', '1 Pó de redstone'], [null, '1 Botão de pedra']],
      passos: [
        'Escolha um lugar aberto, sem teto e sem árvores em cima — você vai subir bastante!',
        'Cave um buraco de 1 bloco no chão. Olhando de cima para baixo, coloque o pistão dentro dele: a "cara" de madeira do pistão deve ficar virada para cima.',
        'Coloque o bloco de slime em cima do pistão (ele fica 1 bloco acima do chão).',
        'Do lado do pistão, cave uma vala de 1 bloco e coloque o pó de redstone no fundo, encostado no pistão.',
        'No bloco de chão logo depois da vala, coloque um botão de pedra em cima dele.',
        'Suba no slime, aperte o botão e... decolagem! O pistão empurra o slime e te lança para o alto.',
      ],
      dicas: ['O botão tem que estar ao alcance de quem está em cima do slime (2 blocos de distância é perfeito).', 'Não aperte Shift na aterrissagem: agachado, o slime não amortece a queda.', 'Pistão aderente também funciona, mas o pistão normal é mais barato.', 'Quer controlar o voo? Leve élitros e foguetes de fogos para planar depois do lançamento.'],
      model: foguete,
      tutorial: {
        model: () => [[0, 0, 0, 'piston'], [0, 1, 0, 'slime'], [1, 0, 0, 'redstonedust'], [2, 0, 0, 'stone'], [2, 1, 0, 'button'], [-1, 0, 0, 'cobblestone']],
        passos: [
          { txt: 'Coloque o PISTÃO no chão. A cara de madeira fica virada para cima.', f: b => b[3] === 'piston' },
          { txt: 'Agora coloque o BLOCO DE SLIME em cima do pistão.', f: b => b[3] === 'slime' },
          { txt: 'Coloque o PÓ DE REDSTONE no chão, encostado no pistão. É o "fio".', f: b => b[3] === 'redstonedust' },
          { txt: 'Coloque um bloco de PEDRA depois do fio.', f: b => b[3] === 'stone' },
          { txt: 'Ponha o BOTÃO em cima da pedra.', f: b => b[3] === 'button' },
          { txt: 'Do outro lado, coloque um PEDREGULHO como degrau para subir no slime.', f: b => b[3] === 'cobblestone' },
          { txt: 'Suba no slime (pule no degrau) e TOQUE NO BOTÃO! 🚀', action: 'launch' },
        ] } },
    { id: 'casa', nome: 'Casa inicial 7x7', sub: 'Abrigo seguro para a primeira noite', icon: 'b:planks', nivel: 'Fácil', tempo: '15 min',
      intro: 'Uma casinha clássica de madeira com fundação de pedra, janelas, telhado em pirâmide e tudo o que você precisa para sobreviver.',
      materiais: [['pedregulho', '49 Pedregulhos (piso)'], ['tronco', '12 Troncos (colunas)'], ['tabuas', '53 Tábuas (paredes) + 164 tábuas escuras (telhado)'], ['vidro', '5 Vidros'], ['tocha', '4 Tochas'], ['bau', 'Baú, mesa de trabalho, fornalha e cama']],
      passos: [
        'Escolha um terreno plano e marque um quadrado de 7x7 blocos.',
        'Faça o piso inteiro com pedregulho (49 blocos). Mobs não nascem em pisos iluminados.',
        'Nos 4 cantos, levante colunas de 3 troncos de altura.',
        'Preencha as paredes com tábuas, 3 blocos de altura. Deixe um vão de 1x2 no meio da frente para a porta.',
        'Troque alguns blocos da altura do meio por vidro para fazer as janelas.',
        'Telhado: uma camada 9x9 de tábuas escuras (sobrando 1 bloco para fora), depois 7x7, 5x5 e 3x3 em cima, formando uma pirâmide.',
        'Dentro: tochas nos cantos, cama, baú, mesa de trabalho e fornalha. Coloque a porta e tochas do lado de fora.',
      ],
      dicas: ['Ilumine bem ao redor da casa para monstros não nascerem perto.', 'Use escadas de madeira no telhado para um acabamento mais bonito.', 'Faça um muro ou cerca em volta para proteger animais.', 'Porta de ferro com botão impede zumbis de quebrar a porta no modo difícil.'],
      model: casa,
      tutorial: { passos: [
        { txt: 'Faça o PISO de pedregulho (7x7). Use ⚡ Completar se quiser ir mais rápido!', f: b => b[3] === 'cobblestone' },
        { txt: 'Coloque os TRONCOS nos 4 cantos: colunas de 3 blocos.', f: b => b[3] === 'log' },
        { txt: 'Levante as PAREDES de tábuas. Deixe o vão da porta!', f: b => b[3] === 'planks' },
        { txt: 'Coloque os VIDROS das janelas.', f: b => b[3] === 'glass' },
        { txt: 'Primeira camada do TELHADO (ela passa 1 bloco para fora).', f: b => b[3] === 'darkplanks' && b[1] === 4 },
        { txt: 'Termine o TELHADO em pirâmide.', f: b => b[3] === 'darkplanks' },
        { txt: 'Coloque os MÓVEIS: tochas, baú, mesa de trabalho, fornalha e a cama.', f: b => true },
        { txt: 'Entre na casa pela porta, ' + HN() + '! 🏠', action: 'inside' },
        { txt: 'Toque na MESA DE TRABALHO para abrir as receitas. 🛠️', action: 'table' },
      ] } },
    { id: 'portal', nome: 'Portal do Nether', sub: 'A passagem para o Nether', icon: 'b:obsidian', nivel: 'Fácil', tempo: '5 min (com obsidiana)',
      intro: 'A moldura de obsidiana 4x5, acesa com um isqueiro, abre a passagem para o Nether — onde estão blazes, fortalezas e a netherita.',
      materiais: [['obsidiana', '10 Obsidianas (14 com os cantos)'], ['isqueiro', '1 Isqueiro (ferro + pederneira)']],
      passos: [
        'Consiga 10 obsidianas com picareta de diamante — ou faça cada uma jogando água em lava parada no próprio lugar do portal.',
        'Coloque 2 obsidianas no chão, lado a lado (base).',
        'Nos dois lados da base (sem os cantos), levante colunas de 3 obsidianas.',
        'Feche em cima com mais 2 obsidianas. Os 4 cantos são opcionais.',
        'Acenda o interior com o isqueiro: aparece a cortina roxa.',
        'Entre e fique parado alguns segundos para ser levado ao Nether.',
      ],
      dicas: ['Truque sem picareta de diamante: use um molde de blocos de terra e balde de água sobre lava para formar a obsidiana no lugar.', 'Leve blocos, comida e uma peça de armadura de ouro (por causa dos piglins). Bússolas não funcionam lá: anote as coordenadas!', 'Cada bloco andado no Nether vale 8 no mundo normal: ótimo para viagens rápidas.', 'Ghasts podem apagar o portal com bola de fogo: leve um isqueiro extra.'],
      model: () => portal(true), guideModel: () => portal(false),
      tutorial: { model: () => portal(false), passos: [
        { txt: 'Coloque 2 OBSIDIANAS no chão: é a base do portal.', f: b => b[1] === 0 },
        { txt: 'Levante a coluna da ESQUERDA: 3 obsidianas.', f: b => b[0] === 0 },
        { txt: 'Agora a coluna da DIREITA: mais 3 obsidianas.', f: b => b[0] === 3 },
        { txt: 'Feche em cima com 2 obsidianas.', f: b => true },
        { txt: 'Pegue o ISQUEIRO e toque DENTRO da moldura! 🔥', action: 'portal_lit', tool: 'tool:isqueiro' },
        { txt: 'Entre no portal e espere a tela ficar roxa... ✨', action: 'nether' },
      ] } },
    { id: 'elevador', nome: 'Elevador de bolhas', sub: 'Sobe rápido usando areia das almas', icon: 'b:soulsand', nivel: 'Médio', tempo: '15 min',
      intro: 'Uma coluna de água em cima de areia das almas cria bolhas que te empurram para cima rapidinho. Ótimo para bases altas ou minas profundas.',
      materiais: [['areia_almas', '1 Areia das almas (do Nether)'], ['vidro', '~60 Vidros (ou qualquer bloco)'], ['balde_agua', '1 Balde de água'], ['alga', 'Algas — uma por bloco de altura'], ['placa', '2 Placas (para a entrada)'], ['magma', 'Opcional: bloco de magma para fazer um elevador de descida']],
      passos: [
        'Construa um tubo oco de 1x1 com vidro na altura que quiser.',
        'Deixe uma abertura de 1x2 embaixo para entrar e coloque uma placa em cada um dos dois blocos da abertura — a placa segura a água e deixa você passar.',
        'Lá em cima, coloque um balde de água: ela vai escorrer até o fundo.',
        'Para transformar toda a coluna em fontes, coloque algas desde o fundo até o topo e depois quebre todas.',
        'Troque o bloco do fundo da coluna por areia das almas: as bolhas começam a subir!',
        'No topo, faça uma plataforma ao redor da saída para você pular para fora.',
      ],
      dicas: ['Bloco de magma no fundo faz o contrário: uma coluna que puxa para baixo.', 'Dentro das bolhas você não fica sem ar.', 'Funciona para levar itens e mobs para cima também.', 'Areia das almas é encontrada no Vale das Almas, no Nether.'],
      model: elevador,
      tutorial: { passos: [
        { txt: 'Faça a BASE de tijolos de pedra (deixe o meio livre).', f: b => b[3] === 'stonebricks' && b[1] === 0 },
        { txt: 'No meio, coloque a AREIA DAS ALMAS: é ela que faz as bolhas.', f: b => b[3] === 'soulsand' },
        { txt: 'Construa o TUBO DE VIDRO em volta. Deixe a entrada aberta!', f: b => b[3] === 'glass' },
        { txt: 'Coloque 2 PLACAS na entrada: elas seguram a água e deixam você passar.', f: b => b[3] === 'sign' },
        { txt: 'Pegue o BALDE DE ÁGUA e encha o tubo, de baixo para cima. 💧', f: b => b[3] === 'water' },
        { txt: 'Faça a PLATAFORMA lá no alto e as tochas.', f: b => true },
        { txt: 'Entre pela abertura de baixo e suba até o topo! 🫧', action: 'top' },
      ] } },
    { id: 'fazenda', nome: 'Fazenda de trigo 9x9', sub: 'Comida garantida para sempre', icon: 'b:hay', nivel: 'Fácil', tempo: '10 min',
      intro: 'Um único bloco de água no centro mantém úmidos 80 blocos de terra arada ao redor (até 4 blocos de distância). Simples e muito eficiente.',
      materiais: [['enxada', '1 Enxada'], ['balde_agua', '1 Balde de água'], [null, '80 Sementes de trigo (quebrando grama alta)'], ['tronco', '40 Troncos para a borda'], ['tocha', '4 Tochas']],
      passos: [
        'Marque um quadrado de 9x9 blocos de terra/grama num lugar plano.',
        'Cave o bloco do centro e coloque água nele.',
        'Use a enxada em todos os outros 80 blocos para fazer terra arada.',
        'Plante sementes de trigo em toda a terra arada.',
        'Faça uma borda de troncos ao redor e tochas nos cantos (as plantas crescem à noite com luz, e mobs não nascem).',
        'Quando o trigo ficar dourado, colha e replante as sementes. 3 trigos = 1 pão!',
      ],
      dicas: ['Coloque uma vitória-régia ou laje sobre a água para não cair nela.', 'Não pule em cima da plantação: a terra volta a ser terra comum.', 'Farinha de osso faz o trigo crescer na hora.', 'Use trigo para criar vacas e ovelhas, e venda para aldeões fazendeiros.'],
      model: fazenda,
      tutorial: { passos: [
        { txt: 'Coloque a ÁGUA no centro: ela molha a terra até 4 blocos de distância.', f: b => b[3] === 'water' },
        { txt: 'Faça a TERRA ARADA em volta da água. Use ⚡ Completar para ir rápido!', f: b => b[3] === 'farmland' },
        { txt: 'Plante o TRIGO em toda a terra arada.', f: b => b[3] === 'wheat' },
        { txt: 'Faça a BORDA de troncos e as tochas nos cantos.', f: b => true },
        { txt: 'Hora da colheita! Segure o dedo em 3 trigos para colher. 🌾', action: 'harvest' },
        { txt: 'Abra a MESA DE TRABALHO (coloque uma do criativo) e faça um PÃO com 3 trigos! 🍞', action: 'craft:pao' },
      ] } },
    { id: 'portal_end', nome: 'Portal do End', sub: 'A passagem para o mundo do End', icon: 'b:endframe', nivel: 'Médio', tempo: '10 min',
      intro: 'Doze molduras com olho do Ender formam um anel 5x5. Quando o anel fecha, o portal acende sozinho e leva você para O End — um mundo de ilhas, montanhas e bichos!',
      materiais: [['moldura_end', '12 Molduras do portal do End'], ['olho_ender', '12 Olhos do Ender (um em cada moldura)']],
      passos: [
        'No jogo de verdade, o portal do End fica escondido nas fortalezas: jogue olhos do Ender e siga a direção para achar.',
        'As molduras formam um quadrado 5x5 sem os 4 cantos: 3 de cada lado.',
        'Coloque um OLHO DO ENDER em cada uma das 12 molduras.',
        'Quando o último olho entra, o portal acende (o meio fica preto com estrelas).',
        'Pule dentro do portal: você vai para O End!',
        'Para voltar, use o portal de volta que fica perto de onde você aparece.',
      ],
      dicas: ['No jogo de verdade, leve blocos, comida, arco e muitas flechas antes de entrar no End.', 'Cuidado com as bordas: no End, cair no vazio é perigoso!', 'No HeGu Craft, as molduras do criativo já vêm com o olho.', 'Lá no End você encontra montanhas, uma caverna com tesouro e torres para escalar.'],
      model: () => portalEnd(true),
      tutorial: { model: () => portalEnd(false), passos: [
        { txt: 'Coloque as 3 MOLDURAS do lado de trás (cada uma já tem o olho do Ender).', f: b => b[2] === -2 },
        { txt: 'Agora as 3 molduras da ESQUERDA.', f: b => b[0] === -2 },
        { txt: 'As 3 molduras da DIREITA.', f: b => b[0] === 2 },
        { txt: 'Feche o anel com as 3 molduras da frente!', f: b => true },
        { txt: 'O portal está aceso! Pule DENTRO dele e espere... 🌌', action: 'end' },
      ] } },
    { id: 'montanha_russa', nome: 'Montanha-russa', sub: 'Trilhos, subida, descida e muita velocidade!', icon: 'b:poweredrail', nivel: 'Médio', tempo: '15 min',
      intro: 'Uma volta completa: o carrinho sai da estação, ganha impulso nos trilhos energizados, sobe 3 blocos, faz a curva lá no alto, desce a rampa e volta parando na estação.',
      materiais: [['tabuas', 'Tábuas para os pilares'], ['trilho', '~22 Trilhos'], ['trilho_energizado', '4 Trilhos energizados'], ['trilho_parada', '2 Trilhos de parada (estação)'], ['carrinho', '1 Carrinho']],
      passos: [
        'Planeje uma volta fechada no chão: um retângulo funciona muito bem.',
        'Construa PILARES onde a montanha-russa vai subir: cada degrau sobe 1 bloco.',
        'Coloque os TRILHOS em cima dos pilares e no chão. Eles fazem curvas e rampas sozinhos!',
        'Coloque TRILHOS ENERGIZADOS antes da subida: eles dão o impulso.',
        'Na estação, use 2 TRILHOS DE PARADA para o carrinho frear e parar.',
        'Coloque o CARRINHO na estação, suba e toque nele para partir!',
      ],
      dicas: ['Para subir 3 blocos, o carrinho precisa de 2 trilhos energizados antes da rampa.', 'Curvas só funcionam com trilho normal.', 'No Minecraft de verdade, o trilho energizado precisa de redstone (tocha de redstone ao lado). Desligado, ele vira freio.', 'Aperte PULAR para descer do carrinho.'],
      model: montanhaRussa,
      tutorial: { passos: [
        { txt: 'Construa os PILARES de madeira onde a montanha-russa vai subir.', f: b => b[3] === 'planks' },
        { txt: 'Coloque os TRILHOS normais. Veja como eles fazem rampas e curvas sozinhos!', f: b => b[3] === 'rail' },
        { txt: 'Agora os TRILHOS ENERGIZADOS (dourados): eles dão o impulso. ⚡', f: b => b[3] === 'poweredrail' },
        { txt: 'Na estação, coloque os 2 TRILHOS DE PARADA (listrados).', f: b => b[3] === 'brakerail' },
        { txt: 'Termine a estação com a plataforma e as tochas.', f: b => true },
        { txt: 'Pegue o CARRINHO e toque num trilho de parada da estação.', action: 'cart_place' },
        { txt: 'Toque no carrinho para SUBIR nele! 🎢', action: 'ride' },
        { txt: 'Toque de novo no carrinho para PARTIR e dê uma volta completa! 🎢', action: 'coaster_lap' },
      ] } },
    { id: 'armadilhas', nome: 'Armadilhas com placa de pressão', sub: 'Alarme, alçapão, ejetor e TNT', icon: 'b:pressplate', nivel: 'Fácil', tempo: '10 min',
      intro: 'A placa de pressão liga sozinha quando alguém pisa nela, igual um botão de chão. Ligada num fio de redstone, ela dispara armadilhas: alarme, alçapão que abre o chão, ejetor que atira e TNT! No "Ver pronta" tem um campo com 4 armadilhas para testar.',
      materiais: [['placa_pressao', '1 Placa de pressão (de pedra ou madeira)'], ['redstone', 'Pó de redstone (o fio)'], ['tnt', 'TNT, alçapão, ejetor ou lâmpada (o que a armadilha faz)']],
      passos: [
        'Escolha onde o bicho (ou o amigo) vai passar e coloque a PLACA DE PRESSÃO no chão.',
        'Saindo da placa, coloque o PÓ DE REDSTONE no chão, encostado nela. Ele é o fio que leva o sinal.',
        'No fim do fio coloque o que vai acontecer: uma LÂMPADA ou BLOCO MUSICAL (alarme), um EJETOR (atira bolas de neve) ou TNT (explode).',
        'Alçapão: coloque os alçapões no chão do caminho e a placa logo antes deles. Quem pisa na placa faz o chão abrir!',
        'Pise na placa e veja a armadilha funcionar. Para TNT, deixe o fio bem comprido e corra!',
      ],
      dicas: ['A placa também liga o bloco que está embaixo dela, então um alçapão encostado nesse bloco abre direto, sem fio.', 'Alçapões grudados abrem todos juntos.', 'Bichos também pisam nas placas: faça armadilhas para eles no End e no Nether!', 'O fio de redstone leva o sinal por até 15 blocos.'],
      model: armadilhas,
      hints: () => [
        [2, 0, 1, '1) ALARME: pise na placa de madeira e veja a lâmpada acender e o alarme tocar! 🔔'],
        [10, 2, 1, '2) ALÇAPÃO: as placas abrem o chão! Você cai no buraco e sai pela escada do outro lado.'],
        [19, 0, 1, '3) EJETOR: pise na placa e ele atira bolas de neve em você! ❄️'],
        [24, 0, 1, '4) TNT: pise na placa e CORRA! O fio leva o sinal até a TNT 💥'],
      ],
      tutorial: {
        model: () => { const m = [[0, 0, 0, 'pressplate']]; for (let z = 1; z <= 6; z++) m.push([0, 0, z, 'redstonedust']); m.push([0, 0, 7, 'tnt']); return m; },
        passos: [
          { txt: 'Coloque a PLACA DE PRESSÃO no chão. Ela é o gatilho da armadilha!', f: b => b[3] === 'pressplate' },
          { txt: 'Agora o FIO: coloque o PÓ DE REDSTONE saindo da placa.', f: b => b[3] === 'redstonedust' },
          { txt: 'No fim do fio, coloque a TNT.', f: b => b[3] === 'tnt' },
          { txt: 'Teste a armadilha: PISE NA PLACA e corra para longe! 💥', action: 'explode' },
        ] } },
  ];
})();
