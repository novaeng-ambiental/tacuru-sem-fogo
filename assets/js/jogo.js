/* Jogo "Até onde o vento leva".
   Etapa 1: prevenir (3 ações para 6 situações de risco). Etapa 2: o tempo seca e o que sobrou vira fogo.
   Etapa 3: um morador consciente avisa o 193 e o Corpo de Bombeiros combate as chamas.
   Fim: o resultado do combate e o que se perdeu, nos itens do folder. */
(function () {
  'use strict';
  var grade = document.getElementById('grade'), painel = document.getElementById('painel');
  if (!grade || !painel) return;

  var MAPA = [
    'MMEELLLEEAAE',
    'MMELLLSEEAEE',
    'EELLCCSCEEEM',
    'HHHHCCSCHHHH',
    'ELLLCCSLLEMM',
    'LLEELLSLEEMM',
    'EEAALESEEMMM',
    'RRRRRRRRRRRR'
  ];
  var COLS = 12, LINS = MAPA.length;
  var TIPO = { C: 'cidade', L: 'lavoura', E: 'cerrado', M: 'mata', R: 'rio', A: 'aldeia', S: 'estrada', H: 'estrada' };
  var BASE = { cerrado: .55, lavoura: .5, mata: .36, aldeia: .4, cidade: .18, estrada: .06, rio: 0 };
  var DURA = { cerrado: 3, lavoura: 3, mata: 4, aldeia: 3, cidade: 3, estrada: 2, rio: 0 };
  var ROTULOS = { '9,0': 'Sassoró', '2,6': 'Jaguapiré', '4,2': 'Cidade' };
  var RITMO = 520;

  var ICONES = {
    bituca: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="11" width="13" height="4" rx="1" fill="currentColor"/><rect x="16" y="11" width="4" height="4" fill="#ccebff"/><path d="M19 9c0-2 2-2 2-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
    lixo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8h12l-1 12H7z" fill="currentColor"/><path d="M5 6h14M10 4h4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    mato: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20c1-5 2-8 3-10M9 20c0-6 1-10 3-14M14 20c0-5 1-8 3-11M19 20c0-4 0-6 1-8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    balao: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c4 0 6 3 6 6s-3 6-5 8h-2c-2-2-5-5-5-8s2-6 6-6z" fill="currentColor"/><rect x="10.5" y="18" width="3" height="3" fill="#ccebff"/></svg>',
    roca: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21h18" stroke="currentColor" stroke-width="2"/><path d="M12 4c1 3 5 5 5 9a5 5 0 0 1-10 0c0-2 1-3 2-5 1 2 2 2 2 2 0-2 0-4 1-6z" fill="currentColor"/></svg>',
    fogueira: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 20l14-4M5 16l14 4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M12 3c1 2 4 4 4 7a4 4 0 0 1-8 0c0-2 1-3 2-4 0 2 1 2 1 2 0-2 0-3 1-5z" fill="#ccebff"/></svg>',
    cidadao: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="6" r="3" fill="currentColor"/><path d="M5 21v-6a5 5 0 0 1 10 0v6z" fill="currentColor"/><rect x="16" y="6" width="5" height="9" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M17.5 13h2" stroke="currentColor" stroke-width="1.6"/></svg>',
    caminhao: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 7h11v9H2zM13 10h4l3 3v3h-7z" fill="currentColor"/><circle cx="6" cy="17.5" r="2" fill="#ccebff"/><circle cx="17" cy="17.5" r="2" fill="#ccebff"/><path d="M3 5h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    gota: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c-3 5-6 8-6 12a6 6 0 0 0 12 0c0-4-3-7-6-12z" fill="currentColor"/></svg>'
  };

  var RISCOS = [
    { id: 'bituca', x: 2, y: 3, nome: 'Bituca na beira da estrada', quadro: 'Alguém jogou uma bituca de cigarro acesa no capim seco da beira da estrada.', orient: 'Não descarte bitucas de cigarro em áreas de vegetação.', fonte: 'Folder e Post 2' },
    { id: 'lixo', x: 5, y: 2, nome: 'Lixo para queimar no quintal', quadro: 'Num quintal da cidade, um monte de lixo e folhas espera para ser queimado.', orient: 'Não queime lixo, folhas, galhos ou outros resíduos. Na zona urbana e no entorno, é proibido pela Lei Municipal nº 1.807/2025.', fonte: 'Post 2 e legenda' },
    { id: 'mato', x: 7, y: 2, nome: 'Terreno com mato seco', quadro: 'Um terreno baldio acumula mato seco e entulho, colado nas casas.', orient: 'Mantenha terrenos e quintais limpos, sem usar fogo, evitando o acúmulo de vegetação seca e de materiais inflamáveis.', fonte: 'Post 2 e legenda' },
    { id: 'balao', x: 10, y: 4, nome: 'Balão no céu', quadro: 'Um balão de ar quente foi solto na festa e está descendo sobre a mata.', orient: 'Não solte balões de ar quente: eles podem provocar incêndios.', fonte: 'Legenda do Post 1' },
    { id: 'roca', x: 2, y: 4, nome: 'Queimada na roça', quadro: 'Um produtor quer limpar a roça com fogo, sem autorização e com vento forte.', orient: 'Na zona rural, use o fogo só com autorização do órgão ambiental e com os cuidados necessários.', fonte: 'Folder e legenda do Post 2' },
    { id: 'fogueira', x: 8, y: 1, nome: 'Fogueira perto do cerrado', quadro: 'Uma fogueira foi acesa no meio do cerrado, perto da aldeia.', orient: 'Não use fogo perto de áreas de vegetação.', fonte: 'Folder, “Quando o risco aumenta?”' }
  ];
  var VENTOS = [
    { dx: 1, dy: 0, txt: 'leste', de: 'de oeste para leste' }, { dx: -1, dy: 0, txt: 'oeste', de: 'de leste para oeste' },
    { dx: 0, dy: -1, txt: 'norte', de: 'de sul para norte' }, { dx: 0, dy: 1, txt: 'sul', de: 'de norte para sul' },
    { dx: 1, dy: -1, txt: 'nordeste', de: 'de sudoeste para nordeste' }, { dx: -1, dy: -1, txt: 'noroeste', de: 'de sudeste para noroeste' },
    { dx: 1, dy: 1, txt: 'sudeste', de: 'de noroeste para sudeste' }, { dx: -1, dy: 1, txt: 'sudoeste', de: 'de nordeste para sudoeste' }
  ];

  var cels = [], est = null, timer = null;
  var hud = { etapa: document.getElementById('hud-etapa'), acoes: document.getElementById('hud-acoes'), vento: document.getElementById('vento-txt'), seta: document.getElementById('seta-vento'), pres: document.getElementById('hud-preservada') };
  var sorteia = function (a) { return a[Math.floor(Math.random() * a.length)]; };
  var el = function (tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  var txt = function (tag, cls, t) { var e = document.createElement(tag); if (cls) e.className = cls; e.textContent = t; return e; };

  function monta() {
    grade.style.setProperty('--cols', COLS);
    grade.innerHTML = ''; cels = [];
    for (var y = 0; y < LINS; y++) for (var x = 0; x < COLS; x++) {
      var ch = MAPA[y][x], t = TIPO[ch];
      var d = el('div', 'cel cel--' + t + (ch === 'H' ? ' h' : ''));
      var r = ROTULOS[x + ',' + y]; if (r) d.appendChild(txt('span', 'cel__rot', r));
      grade.appendChild(d);
      cels.push({ x: x, y: y, tipo: t, el: d, estado: 'ok', resta: 0 });
    }
  }
  var cel = function (x, y) { return (x < 0 || y < 0 || x >= COLS || y >= LINS) ? null : cels[y * COLS + x]; };

  function novoJogo() {
    clearInterval(timer);
    monta();
    var v = sorteia(VENTOS), forte = Math.random() < .55;
    est = {
      etapa: 'inicio', acoes: 3, vento: v, forca: forte ? 2 : 1, seca: Math.random() < .5 ? 1.2 : 1,
      riscos: RISCOS.map(function (r) { return { r: r, resolvido: false, aceso: false }; }),
      tick: 0, aviso: null, chegada: null, eficacia: .3 + Math.random() * .65, morador: null
    };
    est.cond = [
      ['Vegetação', est.seca > 1 ? 'muito seca' : 'seca'],
      ['Umidade do ar', est.seca > 1 ? 'muito baixa' : 'baixa'],
      ['Chuva', 'ausente há semanas'],
      ['Vento', (forte ? 'forte, ' : 'moderado, ') + v.de]
    ];
    hud.vento.textContent = v.txt;
    hud.seta.style.transform = 'rotate(' + (Math.atan2(v.dy, v.dx) * 180 / Math.PI) + 'deg)';
    hud.acoes.textContent = '3'; hud.etapa.textContent = 'Prevenir'; hud.pres.textContent = '100%';
    telaInicio();
  }

  function condicoesHTML() {
    var ul = el('ul', 'condicoes');
    est.cond.forEach(function (c) { var li = el('li'); li.appendChild(txt('span', '', c[0])); li.appendChild(txt('b', '', c[1])); ul.appendChild(li); });
    return ul;
  }

  function telaInicio() {
    painel.innerHTML = '';
    painel.appendChild(txt('h3', '', 'Chegou a estiagem'));
    painel.appendChild(el('p', '', 'Seis situações de risco estão espalhadas pela paisagem. Você tem <b>3 ações</b> para resolver as que considerar mais perigosas. Repare na direção do vento: ele decide para onde o fogo corre.'));
    painel.appendChild(el('p', '', 'O que sobrar pode virar fogo. Aí entram em cena um morador atento e o <b>Corpo de Bombeiros</b>.'));
    painel.appendChild(condicoesHTML());
    var ac = el('div', 'jogo__acoes'), b = txt('button', 'botao', 'Começar');
    b.type = 'button'; b.addEventListener('click', comecaPrevenir); ac.appendChild(b); painel.appendChild(ac);
  }

  function comecaPrevenir() {
    est.etapa = 'prevenir';
    est.riscos.forEach(function (o, k) {
      var c = cel(o.r.x, o.r.y);
      c.el.classList.add('cel--risco');
      c.el.setAttribute('role', 'button'); c.el.tabIndex = 0;
      c.el.setAttribute('aria-label', o.r.nome);
      c.el.insertAdjacentHTML('beforeend', ICONES[o.r.id]);
      var abre = function () { if (est.etapa === 'prevenir') seleciona(k); };
      c.el.addEventListener('click', abre);
      c.el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abre(); } });
      o.cel = c;
    });
    painel.innerHTML = '';
    painel.appendChild(txt('h3', '', 'Escolha uma situação'));
    painel.appendChild(el('p', '', 'Toque nos pontos que pulsam no mapa para ver cada situação.'));
    painel.appendChild(condicoesHTML());
  }

  function seleciona(k) {
    var o = est.riscos[k];
    painel.innerHTML = '';
    painel.appendChild(txt('p', 'etiqueta', o.resolvido ? 'Resolvida' : 'Situação de risco'));
    painel.appendChild(txt('h3', '', o.r.nome));
    painel.appendChild(txt('p', '', o.r.quadro));
    if (o.resolvido) {
      var or = el('p', 'orientacao'); or.textContent = o.r.orient; or.appendChild(txt('small', '', 'Fonte: ' + o.r.fonte)); painel.appendChild(or);
    } else if (est.acoes > 0) {
      var ac = el('div', 'jogo__acoes'), b = txt('button', 'botao', 'Resolver (1 ação)');
      b.type = 'button'; b.addEventListener('click', function () { resolve(k); });
      ac.appendChild(b); painel.appendChild(ac);
    } else {
      painel.appendChild(el('p', '', 'Esta situação ficou sem solução: suas ações acabaram.'));
    }
    if (est.acoes > 0) painel.appendChild(el('p', '', 'Ações restantes: <b>' + est.acoes + '</b>'));
    else botaoAvancar();
  }

  function botaoAvancar() {
    var ac = el('div', 'jogo__acoes'), b = txt('button', 'botao', 'Avançar o tempo');
    b.type = 'button'; b.addEventListener('click', estiagem); ac.appendChild(b); painel.appendChild(ac);
  }

  function resolve(k) {
    var o = est.riscos[k]; if (o.resolvido || est.acoes <= 0) return;
    o.resolvido = true; est.acoes--; hud.acoes.textContent = est.acoes;
    o.cel.el.classList.add('cel--resolvido'); o.cel.el.setAttribute('aria-label', o.r.nome + ', resolvida');
    painel.innerHTML = '';
    painel.appendChild(txt('p', 'etiqueta', 'Resolvida'));
    painel.appendChild(txt('h3', '', o.r.nome));
    var or = el('p', 'orientacao'); or.textContent = o.r.orient; or.appendChild(txt('small', '', 'Fonte: ' + o.r.fonte)); painel.appendChild(or);
    if (est.acoes > 0) {
      painel.appendChild(el('p', '', 'Ações restantes: <b>' + est.acoes + '</b>. Escolha outra situação no mapa.'));
    } else {
      painel.appendChild(el('p', '', 'Suas ações acabaram. As outras situações continuam lá.'));
      botaoAvancar();
    }
  }

  function limpaIcone(c) {
    var s = c.el.querySelector('svg'); if (s) s.remove();
    c.el.classList.remove('cel--risco', 'cel--resolvido'); c.el.removeAttribute('role'); c.el.removeAttribute('tabindex'); c.el.removeAttribute('aria-label');
  }

  function estiagem() {
    est.etapa = 'fogo'; hud.etapa.textContent = 'Fogo';
    var restantes = est.riscos.filter(function (o) { return !o.resolvido; });
    est.riscos.forEach(function (o) { limpaIcone(o.cel); if (o.resolvido) o.cel.el.classList.add('salva'); });
    restantes.forEach(function (o) { if (Math.random() < .5 * est.seca) o.aceso = true; });
    if (!restantes.some(function (o) { return o.aceso; })) sorteia(restantes).aceso = true;
    var acesos = restantes.filter(function (o) { return o.aceso; });
    acesos.forEach(function (o) { acende(o.cel); });

    est.aviso = 2 + Math.floor(Math.random() * 2);
    est.chegada = est.aviso + 2 + Math.floor(Math.random() * 3);

    painel.innerHTML = '';
    painel.appendChild(txt('p', 'etiqueta', 'Fumaça na paisagem'));
    painel.appendChild(txt('h3', '', acesos.length > 1 ? acesos.length + ' focos de incêndio começaram' : 'Um foco de incêndio começou'));
    painel.appendChild(el('p', '', acesos.map(function (o) { return '<b>' + o.r.nome + '</b>'; }).join(', ') + (acesos.length > 1 ? ' viraram' : ' virou') + ' fogo. Com o vento ' + est.vento.de + ', ele avança rápido.'));
    est.linha = el('ol', 'cronica'); painel.appendChild(est.linha);
    timer = setInterval(rodada, RITMO);
  }

  function narra(html, cls) { var li = el('li', cls || '', html); est.linha.appendChild(li); }

  function poeMorador() {
    var foco = cels.filter(function (c) { return c.estado === 'queimando'; })[0];
    var cands = cels.filter(function (c) { return c.estado === 'ok' && (c.tipo === 'cidade' || c.tipo === 'estrada' || c.tipo === 'aldeia'); });
    if (!cands.length) cands = cels.filter(function (c) { return c.estado === 'ok' && c.tipo !== 'rio'; });
    cands.sort(function (a, b) {
      var da = Math.abs(a.x - foco.x) + Math.abs(a.y - foco.y), db = Math.abs(b.x - foco.x) + Math.abs(b.y - foco.y);
      return (da < 2 ? 99 : da) - (db < 2 ? 99 : db);
    });
    est.morador = cands[0];
    est.morador.el.classList.add('cel--morador');
    est.morador.el.insertAdjacentHTML('beforeend', ICONES.cidadao);
  }

  function acende(c) { if (!c || c.estado !== 'ok' || !BASE[c.tipo]) return; c.estado = 'queimando'; c.resta = DURA[c.tipo]; c.el.classList.add('queimando'); }

  function rodada() {
    est.tick++;
    if (est.tick === est.aviso) {
      poeMorador();
      hud.etapa.textContent = 'Alerta';
      narra('<b>Um morador viu a fumaça</b> e ligou na hora para o Corpo de Bombeiros, no <b>193</b>. Quem avisa rápido faz toda a diferença.', 'cronica--morador');
    }
    if (est.tick === est.chegada) {
      hud.etapa.textContent = 'Bombeiros';
      if (est.morador) { var s = est.morador.el.querySelector('svg'); if (s) s.remove(); est.morador.el.classList.remove('cel--morador'); est.morador.el.classList.add('cel--caminhao'); est.morador.el.insertAdjacentHTML('beforeend', ICONES.caminhao); }
      narra('<b>O Corpo de Bombeiros chegou</b> e começou o combate às chamas.', 'cronica--bombeiros');
    }
    var ajuda = est.tick >= est.chegada;
    var novos = [];
    cels.forEach(function (c) {
      if (c.estado !== 'queimando') return;
      for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        var n = cel(c.x + dx, c.y + dy); if (!n || n.estado !== 'ok' || n === est.morador) continue;
        var len = Math.sqrt(dx * dx + dy * dy), vl = Math.sqrt(est.vento.dx * est.vento.dx + est.vento.dy * est.vento.dy);
        var dot = (dx * est.vento.dx + dy * est.vento.dy) / (len * vl);
        var f = Math.max(.12, 1 + dot * .55 * est.forca);
        var p = BASE[n.tipo] * f * est.seca * (len > 1 ? .55 : 1) * .45;
        if (ajuda) p *= (1 - est.eficacia) * .9;
        if (Math.random() < p) novos.push(n);
      }
    });
    cels.forEach(function (c) {
      if (c.estado !== 'queimando') return;
      c.resta--;
      if (ajuda && Math.random() < .15 + est.eficacia * .45) { c.resta = 0; c.apagada = true; }
      if (c.resta <= 0) { c.estado = 'queimada'; c.el.classList.remove('queimando'); c.el.classList.add('queimada'); var b = c.el.querySelector('.bombeiros'); if (b) b.remove(); }
      else if (!ajuda && Math.random() < .25 * est.seca) c.resta++;
    });
    novos.forEach(acende);
    if (ajuda) cels.forEach(function (c) { if (c.estado === 'queimando' && !c.el.querySelector('.bombeiros')) c.el.appendChild(el('span', 'bombeiros', ICONES.gota)); });
    atualizaPreservada();
    if (!cels.some(function (c) { return c.estado === 'queimando'; })) { clearInterval(timer); fim(); }
  }

  function atualizaPreservada() {
    var inflam = cels.filter(function (c) { return BASE[c.tipo] > 0; });
    var ok = inflam.filter(function (c) { return c.estado === 'ok'; }).length;
    var pct = Math.round(ok / inflam.length * 100); hud.pres.textContent = pct + '%';
    return pct;
  }

  function fim() {
    est.etapa = 'fim'; hud.etapa.textContent = 'Resultado';
    var pct = atualizaPreservada();
    var perdeu = function (tipos) { return cels.filter(function (c) { return tipos.indexOf(c.tipo) >= 0 && c.estado === 'queimada'; }).length; };
    var antesDosBombeiros = est.tick < est.chegada;
    var res;
    if (antesDosBombeiros) res = { etq: 'Fogo apagado cedo', tit: 'O fogo se apagou antes de se espalhar', txt: 'O foco perdeu força logo no começo. Mesmo assim, o aviso do morador colocou os bombeiros a caminho para conferir a área.' };
    else if (pct >= 86) res = { etq: 'Sucesso', tit: 'Os bombeiros controlaram o fogo', txt: 'O aviso rápido do morador e o trabalho do Corpo de Bombeiros salvaram quase toda a paisagem.' };
    else if (pct >= 70) res = { etq: 'Fogo contido', tit: 'Os bombeiros evitaram o pior', txt: 'O fogo levou uma parte da paisagem, mas o combate impediu que ele chegasse muito mais longe.' };
    else res = { etq: 'Fogo mais forte', tit: 'Desta vez, o fogo foi mais forte', txt: 'Com vegetação seca e vento, as chamas se espalharam mais rápido do que o combate. Sem o aviso do morador e sem os bombeiros, a perda teria sido ainda maior.' };

    painel.innerHTML = '';
    painel.appendChild(txt('p', 'etiqueta', res.etq));
    painel.appendChild(txt('h3', '', res.tit));
    painel.appendChild(el('p', '', '<b>' + pct + '% da paisagem preservada.</b> ' + res.txt));
    var m = el('div', 'medidor'); var s = el('span'); s.style.setProperty('--v', pct + '%'); m.appendChild(s); painel.appendChild(m);
    painel.appendChild(txt('p', '', 'O que se perdeu:'));
    var ul = el('ul', 'perdas-jogo');
    [['Biodiversidade e recursos hídricos', ['cerrado', 'mata']], ['Produção rural', ['lavoura']], ['Terras Indígenas e cultura Guarani e Kaiowá', ['aldeia']], ['Qualidade de vida na cidade', ['cidade']]].forEach(function (it) {
      var n = perdeu(it[1]), li = el('li', n ? '' : 'zero');
      li.appendChild(txt('span', '', it[0])); li.appendChild(txt('span', '', n ? n + ' área' + (n > 1 ? 's' : '') : 'preservada'));
      ul.appendChild(li);
    });
    painel.appendChild(ul);
    var hom = el('p', 'homenagem', '<b>Obrigado a quem avisa e a quem combate.</b> Viu fogo? Ligue 193 para o Corpo de Bombeiros.');
    painel.appendChild(hom);
    var or = el('p', 'orientacao'); or.textContent = 'Você escolhe onde o fogo começa. O vento pode decidir até onde ele vai.'; painel.appendChild(or);
    var ac = el('div', 'jogo__acoes'), b = txt('button', 'botao', 'Jogar de novo'), l = el('a', 'botao botao--linha', 'Canais de denúncia');
    b.type = 'button'; b.addEventListener('click', novoJogo); l.href = '#denuncia';
    ac.appendChild(b); ac.appendChild(l); painel.appendChild(ac);
  }

  var reiniciar = document.getElementById('jogo-reiniciar');
  if (reiniciar) reiniciar.addEventListener('click', novoJogo);

  novoJogo();
})();
