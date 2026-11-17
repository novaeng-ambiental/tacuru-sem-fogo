(function () {
  'use strict';
  var reduz = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Menu */
  var btn = document.getElementById('menu-btn');
  var menu = document.getElementById('menu');
  if (btn && menu) {
    btn.addEventListener('click', function () {
      var aberto = menu.classList.toggle('aberto');
      btn.setAttribute('aria-expanded', aberto ? 'true' : 'false');
    });
    menu.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') { menu.classList.remove('aberto'); btn.setAttribute('aria-expanded', 'false'); }
    });
  }

  /* Seção atual no menu */
  var links = menu ? Array.prototype.slice.call(menu.querySelectorAll('a')) : [];
  if ('IntersectionObserver' in window && links.length) {
    var mapa = {};
    links.forEach(function (a) { mapa[a.getAttribute('href').slice(1)] = a; });
    var obs = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (en.isIntersecting && mapa[en.target.id]) {
          links.forEach(function (a) { a.removeAttribute('aria-current'); });
          mapa[en.target.id].setAttribute('aria-current', 'true');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(mapa).forEach(function (id) { var s = document.getElementById(id); if (s) obs.observe(s); });
  }

  /* Mapa e satélite */
  var abas = document.querySelectorAll('.mapa__abas [role="tab"]');
  var legendas = {
    'painel-mapa': 'Mapa: NOVAeng, com dados da Funai (Terras Indígenas, 2026) e do IBGE (Malha Municipal).',
    'painel-sat': 'Imagem: contém dados modificados do Copernicus Sentinel (2026), cena de 22/01/2026, processados pela NOVAeng. Limites: Funai (2026) e IBGE.'
  };
  Array.prototype.forEach.call(abas, function (aba) {
    aba.addEventListener('click', function () {
      Array.prototype.forEach.call(abas, function (o) {
        var sel = o === aba;
        o.setAttribute('aria-selected', sel ? 'true' : 'false');
        document.getElementById(o.getAttribute('aria-controls')).hidden = !sel;
      });
      document.getElementById('mapa-leg').textContent = legendas[aba.getAttribute('aria-controls')];
    });
  });

  /* Fagulhas no topo */
  var cv = document.getElementById('fagulhas');
  if (cv && cv.getContext) {
    var ctx = cv.getContext('2d'), parts = [], W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    var ajusta = function () { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    var nova = function (inicio) {
      return { x: Math.random() * W, y: inicio ? Math.random() * H : H + 10, r: .6 + Math.random() * 1.8, v: .3 + Math.random() * .9, d: (Math.random() - .5) * .5, f: Math.random() * Math.PI * 2, a: .4 + Math.random() * .6 };
    };
    ajusta();
    var n = Math.round(Math.min(70, W / 16));
    for (var i = 0; i < n; i++) parts.push(nova(true));
    var desenha = function () {
      ctx.clearRect(0, 0, W, H);
      parts.forEach(function (p) {
        var g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
        g.addColorStop(0, 'rgba(255,214,120,' + p.a + ')');
        g.addColorStop(.4, 'rgba(255,122,31,' + (p.a * .6) + ')');
        g.addColorStop(1, 'rgba(255,122,31,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 4, 0, Math.PI * 2); ctx.fill();
      });
    };
    var passo = function () {
      parts.forEach(function (p, k) {
        p.y -= p.v; p.f += .03; p.x += p.d + Math.sin(p.f) * .35; p.a -= .0012;
        if (p.y < -10 || p.a <= 0) parts[k] = nova(false);
      });
      desenha();
      if (visivel) requestAnimationFrame(passo); else rodando = false;
    };
    var visivel = true, rodando = false;
    window.addEventListener('resize', ajusta);
    if (reduz) { desenha(); }
    else {
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (e) { visivel = e[0].isIntersecting; if (visivel && !rodando) { rodando = true; requestAnimationFrame(passo); } }).observe(cv);
      } else { rodando = true; requestAnimationFrame(passo); }
    }
  }

  /* Lupa */
  var lupa = document.getElementById('lupa');
  var grupos = {};
  Array.prototype.forEach.call(document.querySelectorAll('[data-lupa]'), function (b) {
    var g = b.getAttribute('data-lupa'), img = b.querySelector('img');
    var cap = b.closest('figure') && b.closest('figure').querySelector('figcaption');
    (grupos[g] = grupos[g] || [])[+b.getAttribute('data-i')] = { src: img.getAttribute('src'), alt: img.getAttribute('alt'), leg: cap ? cap.textContent.trim() : img.getAttribute('alt') };
  });
  var gAtual = null, iAtual = 0;
  var mostra = function () {
    var it = grupos[gAtual][iAtual];
    document.getElementById('lupa-img').src = it.src;
    document.getElementById('lupa-img').alt = it.alt;
    document.getElementById('lupa-leg').textContent = it.leg + (grupos[gAtual].length > 1 ? '  ·  ' + (iAtual + 1) + ' de ' + grupos[gAtual].length : '');
    var multi = grupos[gAtual].length > 1;
    document.getElementById('lupa-ant').hidden = !multi;
    document.getElementById('lupa-prox').hidden = !multi;
  };
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-lupa]');
    if (!b || !lupa || !lupa.showModal) return;
    gAtual = b.getAttribute('data-lupa'); iAtual = +b.getAttribute('data-i');
    mostra(); lupa.showModal();
  });
  if (lupa) {
    var anda = function (d) { var n = grupos[gAtual].length; iAtual = (iAtual + d + n) % n; mostra(); };
    document.getElementById('lupa-ant').addEventListener('click', function () { anda(-1); });
    document.getElementById('lupa-prox').addEventListener('click', function () { anda(1); });
    document.getElementById('lupa-fechar').addEventListener('click', function () { lupa.close(); });
    lupa.addEventListener('click', function (e) { if (e.target === lupa) lupa.close(); });
    lupa.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') anda(-1); if (e.key === 'ArrowRight') anda(1); });
  }

  /* Copiar número */
  Array.prototype.forEach.call(document.querySelectorAll('.copiar'), function (b) {
    b.addEventListener('click', function () {
      var num = b.getAttribute('data-num');
      var ok = function () { b.textContent = 'Copiado'; b.classList.add('ok'); setTimeout(function () { b.textContent = 'Copiar'; b.classList.remove('ok'); }, 1800); };
      var falha = function () {
        var el = b.parentNode.querySelector('.contato__num'); var r = document.createRange(); r.selectNodeContents(el);
        var s = window.getSelection(); s.removeAllRanges(); s.addRange(r); b.textContent = 'Selecionado';
        setTimeout(function () { b.textContent = 'Copiar'; }, 1800);
      };
      try { navigator.clipboard.writeText(num).then(ok, falha); } catch (err) { falha(); }
    });
  });

  /* Spot */
  var audio = document.getElementById('audio'), onda = document.getElementById('onda'), play = document.getElementById('play');
  if (audio && onda) {
    var picos = [0.68,0.74,0.72,0.65,0.49,0.48,0.6,0.66,0.65,0.55,0.47,0.16,0.65,0.74,0.7,0.64,0.76,0.8,0.7,0.62,0.7,0.72,0.78,0.56,0.61,0.79,0.83,0.67,0.68,0.57,0.64,0.73,0.58,0.71,0.64,0.77,0.64,0.82,0.54,0.53,0.73,0.6,0.69,0.58,0.51,0.69,0.73,0.62,0.76,0.58,0.65,0.67,0.73,0.57,0.66,0.48,0.46,0.29,0.8,0.7,0.68,0.5,0.55,0.67,0.41,0.78,0.89,0.66,1.0,0.43,0.8,0.82,0.55,0.72,0.79,0.73,0.78,0.66,0.5,0.42,0.82,0.74,0.25,0.54,0.63,0.69,0.27,0.52,0.56,0.8,0.89,0.63,0.8,0.39,0.93,0.78,0.72,0.57,0.57,0.87,0.72,0.56,0.72,0.5,0.61,0.49,0.86,0.73,0.53,0.58,0.55,0.63,0.9,0.51,0.76,0.69,0.75,0.54,0.74,0.37];
    var octx = onda.getContext('2d'), DUR = 47.7;
    var trechos = Array.prototype.slice.call(document.querySelectorAll('#transcricao span'));
    var pesos = trechos.map(function (s) { return s.textContent.length; });
    var total = pesos.reduce(function (a, b) { return a + b; }, 0);
    var fmt = function (t) { t = Math.max(0, Math.floor(t)); return Math.floor(t / 60) + ':' + ('0' + t % 60).slice(-2); };
    var desenhaOnda = function () {
      var d = Math.min(window.devicePixelRatio || 1, 2), w = onda.clientWidth, h = onda.clientHeight;
      if (!w) return;
      onda.width = w * d; onda.height = h * d; octx.setTransform(d, 0, 0, d, 0, 0); octx.clearRect(0, 0, w, h);
      var dur = audio.duration || DUR, prog = (audio.currentTime || 0) / dur, n = picos.length, bw = w / n;
      var grad = octx.createLinearGradient(0, 0, w, 0); grad.addColorStop(0, '#363776'); grad.addColorStop(1, '#3298d8');
      for (var k = 0; k < n; k++) {
        var bh = Math.max(3, picos[k] * (h - 8)), x = k * bw;
        octx.fillStyle = (k / n) < prog ? grad : 'rgba(50,152,216,.22)';
        octx.fillRect(x + bw * .2, (h - bh) / 2, Math.max(1, bw * .6), bh);
      }
    };
    var marcaTexto = function () {
      var dur = audio.duration || DUR, alvo = (audio.currentTime / dur) * total, acc = 0;
      trechos.forEach(function (s, k) {
        s.classList.remove('lida', 'agora');
        if (audio.currentTime === 0 && audio.paused) { acc += pesos[k]; return; }
        if (alvo >= acc + pesos[k]) s.classList.add('lida'); else if (alvo >= acc) s.classList.add('agora');
        acc += pesos[k];
      });
    };
    var atualiza = function () {
      document.getElementById('t-atual').textContent = fmt(audio.currentTime);
      onda.setAttribute('aria-valuenow', Math.round(audio.currentTime));
      desenhaOnda(); marcaTexto();
    };
    audio.addEventListener('loadedmetadata', function () { document.getElementById('t-total').textContent = fmt(audio.duration); onda.setAttribute('aria-valuemax', Math.round(audio.duration)); desenhaOnda(); });
    audio.addEventListener('timeupdate', atualiza);
    audio.addEventListener('play', function () { document.getElementById('ico-play').hidden = true; document.getElementById('ico-pausa').hidden = false; play.setAttribute('aria-label', 'Pausar o spot'); });
    audio.addEventListener('pause', function () { document.getElementById('ico-play').hidden = false; document.getElementById('ico-pausa').hidden = true; play.setAttribute('aria-label', 'Tocar o spot'); });
    audio.addEventListener('ended', function () { audio.currentTime = 0; atualiza(); });
    play.addEventListener('click', function () { if (audio.paused) { var p = audio.play(); if (p && p.catch) p.catch(function () {}); } else audio.pause(); });
    var busca = function (fr) { var dur = audio.duration || DUR; audio.currentTime = Math.max(0, Math.min(dur - .1, fr * dur)); atualiza(); };
    onda.addEventListener('click', function (e) { var r = onda.getBoundingClientRect(); busca((e.clientX - r.left) / r.width); });
    onda.addEventListener('keydown', function (e) {
      var dur = audio.duration || DUR;
      if (e.key === 'ArrowRight') { busca((audio.currentTime + 3) / dur); e.preventDefault(); }
      if (e.key === 'ArrowLeft') { busca((audio.currentTime - 3) / dur); e.preventDefault(); }
      if (e.key === ' ' || e.key === 'Enter') { play.click(); e.preventDefault(); }
    });
    window.addEventListener('resize', desenhaOnda);
    desenhaOnda();
  }

  /* Outros projetos */
  var projetos = [
    { tipo: 'Campanha', nome: 'Tacuru Sem Fogo', txt: 'Prevenção a queimadas e proteção da APA da Bacia do Iguatemi e das TIs Sassoró e Jaguapiré.', estado: 'Você está aqui', atual: true },
    { tipo: 'Campanha', nome: 'Água é Vida', txt: 'Conservação dos recursos hídricos, das áreas úmidas e da Bacia do Rio Iguatemi, com arte institucional e spot de rádio.', estado: 'Projeto elaborado' },
    { tipo: 'Ação pontual', nome: 'Rio Vivo: Conversando sobre os Rios de Tacuru', txt: 'Em alusão ao Dia do Rio, 24 de novembro, com uma turma do 7º ano e o painel coletivo “Retrato do Rio”.', estado: 'Projeto elaborado' },
    { tipo: 'Ação pontual', nome: 'Conexões da Biodiversidade: Quem Vive Onde?', txt: 'A fauna, a biodiversidade e a conservação dos ambientes naturais, com a comunidade escolar.', estado: 'Projeto elaborado' },
    { tipo: 'Ação pontual', nome: 'Agosto Cinza', txt: 'Peça educativa nas redes da Prefeitura sobre prevenção e combate a incêndios e a Lei Municipal nº 1.807/2025.', estado: 'Realizada em 2026' },
    { tipo: 'Ação pontual', nome: 'Oficina de Graffiti: Arte, Cultura e Cuidado com o Meio Ambiente', txt: 'Estudantes de escolas urbanas e indígenas pintaram o muro da Escola Municipal Prof.ª Cecília Mutsumi Honda Perecin, com o Itaipu Parquetec e a Itaipu Binacional.', estado: 'Realizada em 2026' },
    { tipo: 'Ação pontual', nome: 'Dia Mundial da Água', txt: 'Palestras no CEI Sorriso da Criança e na Escola Municipal Professora Cecília, com o Coletivo Educador e a Sanesul.', estado: 'Realizada em 2026' }
  ];
  var ul = document.getElementById('projetos');
  if (ul) {
    projetos.forEach(function (p) {
      var li = document.createElement('li');
      li.className = 'projeto' + (p.atual ? ' projeto--atual' : '');
      li.innerHTML = '<p class="projeto__tipo"></p><h3></h3><p></p><span class="projeto__estado"></span>';
      li.children[0].textContent = p.tipo; li.children[1].textContent = p.nome; li.children[2].textContent = p.txt;
      li.children[3].textContent = p.url ? 'Ver o site' : p.estado;
      if (p.url) { var a = document.createElement('a'); a.href = p.url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Visitar o site ›'; li.appendChild(a); }
      ul.appendChild(li);
    });
  }
})();
