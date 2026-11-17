/* Triângulo do fogo, quiz de verdadeiro ou falso e checklist do quintal. */
(function () {
  'use strict';
  var el = function (tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

  /* Triângulo do fogo */
  var MSG = {
    combustivel: 'Sem combustível, o fogo não tem o que queimar. Por isso a campanha pede terrenos e quintais limpos, sem mato seco acumulado e sem usar fogo para limpar.',
    comburente: 'Sem oxigênio, o fogo se apaga. Ao ar livre, porém, o oxigênio está sempre presente. Por isso a prevenção cuida do combustível e do calor.',
    calor: 'Sem calor, o fogo não começa. É o que acontece quando ninguém joga bituca na vegetação, não solta balão e apaga bem a fogueira e a churrasqueira.'
  };
  var botoes = document.querySelectorAll('.triangulo__botoes button');
  var msg = document.getElementById('tri-msg');
  var chama = document.getElementById('tri-chama'), apagado = document.getElementById('tri-apagado');
  var atualizaTri = function (ultimo) {
    var fora = [];
    Array.prototype.forEach.call(botoes, function (b) {
      var lado = b.getAttribute('data-lado'), on = b.getAttribute('aria-pressed') === 'true';
      var linha = document.querySelector('.tri-lado[data-lado="' + lado + '"]');
      if (linha) linha.classList.toggle('fora', !on);
      if (!on) fora.push(lado);
    });
    chama.style.opacity = fora.length ? 0 : 1;
    apagado.style.opacity = fora.length ? 1 : 0;
    if (!fora.length) msg.textContent = 'Com os três lados juntos, o fogo queima.';
    else msg.textContent = MSG[ultimo && fora.indexOf(ultimo) >= 0 ? ultimo : fora[0]];
  };
  Array.prototype.forEach.call(botoes, function (b) {
    b.addEventListener('click', function () {
      b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
      atualizaTri(b.getAttribute('data-lado'));
    });
  });
  Array.prototype.forEach.call(document.querySelectorAll('.tri-lado'), function (l) {
    l.style.cursor = 'pointer';
    l.addEventListener('click', function () { var b = document.querySelector('.triangulo__botoes button[data-lado="' + l.getAttribute('data-lado') + '"]'); if (b) b.click(); });
  });

  /* Quiz */
  var CICMBIO = 'ICMBio et al. (2025), Cartilha sobre Incêndios Florestais e MIF';
  var PERGUNTAS = [
    { p: 'Para o fogo existir, são necessários combustível, comburente (oxigênio) e calor.', r: true, e: 'São os três lados do triângulo do fogo. Sem um deles, o fogo não se mantém.', f: 'Defesa Civil do Paraná, Formação de Brigadistas Escolares, Módulo 5' },
    { p: 'Todo fogo na vegetação é um incêndio florestal.', r: false, e: 'Incêndio é o fogo não controlado e não planejado. A queima controlada e a queima prescrita são planejadas, monitoradas e autorizadas.', f: 'Lei nº 14.944/2024, art. 2º' },
    { p: 'Vento forte e ar seco ajudam o fogo a se espalhar.', r: true, e: 'A propagação depende da vegetação, da temperatura, do vento e da umidade. Quanto mais quente, seco e ventoso, mais difícil o controle.', f: CICMBIO },
    { p: 'Em Tacuru, queimar um pouco de lixo no quintal é permitido.', r: false, e: 'Na zona urbana e no entorno, é proibido queimar mato, lixo, folhas, galhos, madeira e outros resíduos.', f: 'Lei Municipal nº 1.807/2025' },
    { p: 'Muitas plantas do Cerrado têm casca grossa e rebrotam depois do fogo.', r: true, e: 'Os campos e as savanas convivem com o fogo: as plantas têm casca grossa, frutos que isolam o calor e reservas embaixo da terra.', f: CICMBIO },
    { p: 'As florestas convivem naturalmente com o fogo, assim como os campos.', r: false, e: 'As florestas são sensíveis ao fogo, porque não convivem com ele naturalmente.', f: CICMBIO },
    { p: 'Ao ver um incêndio, o melhor é ir até o local para ajudar a apagar.', r: false, e: 'O certo é acionar o Corpo de Bombeiros (193) ou o órgão responsável e não ir ao local do incêndio.', f: CICMBIO + ', pergunta 12' },
    { p: 'Um animal silvestre ferido pelo fogo deve ser levado para casa e cuidado.', r: false, e: 'Pessoas sem autorização ou preparo não devem pegar animais feridos. O certo é avisar as autoridades.', f: CICMBIO + ', pergunta 13' },
    { p: 'A fumaça das queimadas é mais perigosa para crianças pequenas, idosos e gestantes.', r: true, e: 'Crianças menores de 5 anos, pessoas acima de 60 anos, gestantes e quem tem doenças do coração ou respiratórias são os mais vulneráveis.', f: 'Ministério da Saúde, 2026' },
    { p: 'Soltar balões de ar quente pode provocar incêndios.', r: true, e: 'O balão pode cair aceso sobre a vegetação. Por isso a campanha pede: não solte balões de ar quente.', f: 'Campanha Tacuru Sem Fogo, legenda do Post 1' }
  ];
  var lista = document.getElementById('quiz-lista'), fim = document.getElementById('quiz-fim'), placar = document.getElementById('quiz-placar');
  var acertos = 0, respondidas = 0;
  var montaQuiz = function () {
    if (!lista) return;
    lista.innerHTML = ''; acertos = 0; respondidas = 0; fim.hidden = true;
    PERGUNTAS.forEach(function (q, i) {
      var li = el('li'), per = el('p', 'quiz__per'); per.textContent = q.p; li.appendChild(per);
      var ops = el('div', 'quiz__ops'); ops.setAttribute('role', 'group'); ops.setAttribute('aria-label', 'Resposta da pergunta ' + (i + 1));
      [['Verdadeiro', true], ['Falso', false]].forEach(function (o) {
        var b = el('button'); b.type = 'button'; b.textContent = o[0];
        b.addEventListener('click', function () {
          var certo = o[1] === q.r;
          Array.prototype.forEach.call(ops.children, function (x) { x.disabled = true; });
          b.classList.add(certo ? 'certo' : 'errado');
          if (!certo) Array.prototype.forEach.call(ops.children, function (x) { if (x !== b) x.classList.add('certo'); });
          var exp = el('p', 'quiz__exp', '<b>' + (certo ? 'Acertou.' : 'Não é bem assim.') + '</b> ');
          exp.appendChild(document.createTextNode(q.e));
          var f = el('small'); f.textContent = 'Fonte: ' + q.f; exp.appendChild(f);
          li.appendChild(exp);
          respondidas++; if (certo) acertos++;
          if (respondidas === PERGUNTAS.length) {
            placar.textContent = 'Você acertou ' + acertos + ' de ' + PERGUNTAS.length + '. ' + (acertos >= 8 ? 'Mandou bem: você já pode explicar isso para a sua família.' : acertos >= 5 ? 'Bom caminho. Releia as explicações e tente de novo.' : 'Vale rever a seção Entender o fogo e tentar de novo.');
            fim.hidden = false;
          }
        });
        ops.appendChild(b);
      });
      li.appendChild(ops); lista.appendChild(li);
    });
  };
  montaQuiz();
  var refazer = document.getElementById('quiz-refazer');
  if (refazer) refazer.addEventListener('click', function () { montaQuiz(); document.getElementById('quiz').scrollIntoView({ behavior: 'smooth', block: 'start' }); });

  /* Checklist do quintal */
  var ITENS = [
    { t: 'O terreno e o quintal estão sem mato seco e sem entulho acumulado.', f: 'Post 2 da campanha' },
    { t: 'Ninguém em casa queima lixo, folhas ou galhos.', f: 'Lei Municipal nº 1.807/2025' },
    { t: 'A churrasqueira e a fogueira são apagadas por completo depois do uso.', f: 'ICMBio et al. (2025)' },
    { t: 'Ninguém em casa joga bituca de cigarro na vegetação.', f: 'Folder da campanha' },
    { t: 'Ninguém em casa solta balões de ar quente.', f: 'Legenda do Post 1' },
    { t: 'Todos sabem que o número do Corpo de Bombeiros é 193.', f: 'Folder da campanha' },
    { t: 'Se houver roça, o fogo só é usado com autorização do órgão ambiental.', f: 'Folder da campanha; IMASUL' }
  ];
  var CHAVE = 'tacuru-checklist';
  var guardado = {};
  try { guardado = JSON.parse(localStorage.getItem(CHAVE) || '{}') || {}; } catch (err) { guardado = {}; }
  var ul = document.getElementById('check-lista'), res = document.getElementById('check-res');
  var calcula = function () {
    var marc = ul.querySelectorAll('input:checked').length, n = ITENS.length, pct = Math.round(marc / n * 100);
    var t = marc === n ? 'Quintal seguro' : marc >= 5 ? 'Quase lá' : marc >= 3 ? 'Dá para melhorar' : 'Atenção em casa';
    var d = marc === n ? 'Sua casa faz a parte dela. Conte para os vizinhos.' : 'Cada item que falta é uma chance a menos de o fogo começar. Converse com a família sobre os itens sem marca.';
    res.innerHTML = '';
    res.appendChild(el('b', '', t));
    res.appendChild(el('span', '', marc + ' de ' + n + ' cuidados. ' + d));
    var bar = el('div', 'check__barra'), s = el('span'); s.style.setProperty('--v', pct + '%'); bar.appendChild(s); res.appendChild(bar);
    var dados = {}; Array.prototype.forEach.call(ul.querySelectorAll('input'), function (i, k) { dados[k] = i.checked; });
    try { localStorage.setItem(CHAVE, JSON.stringify(dados)); } catch (err) { /* sem armazenamento */ }
  };
  if (ul) {
    ITENS.forEach(function (it, k) {
      var li = el('li'), lab = el('label'), inp = el('input'); inp.type = 'checkbox'; inp.id = 'check-' + k; lab.htmlFor = inp.id;
      inp.checked = !!guardado[k];
      var sp = el('span'); sp.textContent = it.t; var sm = el('small'); sm.textContent = it.f; sp.appendChild(sm);
      lab.appendChild(inp); lab.appendChild(sp); li.appendChild(lab); ul.appendChild(li);
      inp.addEventListener('change', calcula);
    });
    calcula();
    document.getElementById('check-limpar').addEventListener('click', function () { Array.prototype.forEach.call(ul.querySelectorAll('input'), function (i) { i.checked = false; }); calcula(); });
  }
})();
