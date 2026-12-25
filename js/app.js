(function () {
  'use strict';
  const { NIVEIS, SITUACOES, STATUS, LIMITE_STATUS } = self.DESCULPAS;
  const G = self.GERADOR;
  const $ = (id) => document.getElementById(id);
  const menosMovimento = matchMedia('(prefers-reduced-motion: reduce)');
  const EXPRESSOES = { online: 'normal', ausente: 'dormindo', ocupado: 'bravo', invisivel: 'invisivel' };
  const DESCRICOES = ['rosto normal', 'metade do rosto virou madeira', 'rosto todo de madeira', 'rosto virou uma árvore, com óculos escuros e um passarinho'];
  const INVESTIGACOES = [
    'Interrogando o roteador...', 'Procurando um culpado...', 'Culpando a operadora...', 'Consultando o cabo de rede...',
    'Apagando o histórico...', 'Combinando a versão com o gato...', 'Desconfiando do Wi-Fi...', 'Ensaiando no espelho...',
    'Perguntando para a capivara...', 'Revisando no VAR...', 'Medindo a aura...', 'Reiniciando a culpa...',
    'Atualizando: 99%...', 'Lixando a cara de pau...', 'Ligando para o suporte...', 'Escondendo as provas...',
    'Chamando uma testemunha...', 'Treinando a cara de choro...', 'Procurando o comprovante...', 'Abrindo outro Outlook...',
  ];

  const estado = { modo: 'desculpa', situacao: SITUACOES[0].id, nivel: 0, discord: STATUS[0].id, atual: null };
  let rodada = 0; // cada sorteio novo cancela a animação do anterior

  // --- O rosto ---
  const pincel = $('cara').getContext('2d', { willReadFrequently: true });
  const rosto = { boca: 0, piscando: false };
  function pintarRosto() {
    const emStatus = estado.modo === 'status';
    self.CARA.desenhar(pincel, {
      nivel: emStatus ? 0 : estado.nivel,
      expressao: emStatus ? EXPRESSOES[estado.discord] : 'normal',
      ...rosto,
    });
    $('cara').setAttribute('aria-label', emStatus
      ? `Personagem no modo ${STATUS.find((s) => s.id === estado.discord).nome}`
      : `Personagem com fone de ouvido: ${DESCRICOES[estado.nivel]}`);
  }
  // Um pulinho de um pixel quando o rosto muda, para dar para sentir a troca.
  function pular() {
    if (menosMovimento.matches || !$('cara').animate) return;
    $('cara').animate([{ transform: 'translateY(calc(var(--p) * 2))' }, { transform: 'translateY(calc(var(--p) * -1))' }, { transform: 'none' }], { duration: 220, easing: 'steps(3, end)' });
  }
  function piscar() {
    setTimeout(() => {
      if (!menosMovimento.matches && !document.hidden) {
        rosto.piscando = true;
        pintarRosto();
        setTimeout(() => { rosto.piscando = false; pintarRosto(); }, 130);
      }
      piscar();
    }, 2800 + Math.random() * 3200);
  }

  // --- Montagem das opções ---
  function criarOpcoes(caixa, nome, itens, marcado) {
    for (const item of itens) {
      const rotulo = document.createElement('label');
      const campo = document.createElement('input');
      campo.type = 'radio';
      campo.name = nome;
      campo.value = item.id;
      campo.checked = item.id === marcado;
      rotulo.append(campo, item.nome);
      caixa.append(rotulo);
    }
  }
  criarOpcoes($('situacoes'), 'situacao', SITUACOES, estado.situacao);
  criarOpcoes($('estados'), 'discord', STATUS, estado.discord);
  for (const { nome } of NIVEIS) {
    const marca = document.createElement('span');
    marca.textContent = nome;
    $('niveis').append(marca);
  }

  // A madeira da mesa é desenhada uma vez e vira o fundo dela.
  const tabua = document.createElement('canvas');
  tabua.width = self.CARA.TABUA.largura;
  tabua.height = self.CARA.TABUA.altura;
  self.CARA.desenharTabua(tabua.getContext('2d'));
  $('mesa').style.backgroundImage = `url(${tabua.toDataURL()})`;

  // --- Resultado ---
  const espera = (ms) => new Promise((ok) => setTimeout(ok, ms));
  const barras = [...$('sinal').children];
  const acender = (quantas) => barras.forEach((b, i) => b.classList.toggle('cheia', i < quantas));
  const barrasDaChance = (chance) => (chance === 0 ? 0 : Math.max(1, Math.round(chance / 20)));

  // O texto inteiro já ocupa o lugar dele; só a parte falada aparece. Assim nenhuma palavra muda de linha no meio.
  const falado = document.createElement('span');
  const porFalar = document.createElement('span');
  porFalar.className = 'por-falar';
  $('texto').append(falado, porFalar);
  function falarAte(texto, i) {
    falado.textContent = texto.slice(0, i);
    porFalar.textContent = texto.slice(i);
  }

  async function mostrar(novo, { investigar = true } = {}) {
    const minha = ++rodada;
    const animado = !menosMovimento.matches;
    const ehDesculpa = novo.tipo === 'desculpa';
    estado.atual = novo;
    rosto.boca = 0;
    pintarRosto();

    $('codigo').textContent = ehDesculpa ? novo.codigo : STATUS.find((s) => s.id === novo.estado).nome;
    $('contagem').textContent = ehDesculpa ? '' : `${novo.texto.length} de ${LIMITE_STATUS} caracteres`;
    $('leitor').textContent = ehDesculpa
      ? `${novo.codigo}. ${novo.texto} Se duvidarem, diga: ${novo.resposta} Chance de colar: ${novo.chance}%.`
      : novo.texto;

    $('texto').classList.toggle('longo', novo.texto.length > 70);
    $('resultado').classList.toggle('pensando', animado);

    const revelar = () => {
      $('resultado').classList.remove('pensando');
      if (!ehDesculpa) return;
      acender(barrasDaChance(novo.chance));
    };
    const fala = document.createElement('q');
    fala.textContent = novo.resposta || '';
    $('resposta').replaceChildren('Se duvidarem, diga: ', fala);
    $('chance').textContent = ehDesculpa ? `${novo.chance}% de chance de colar` : '';

    if (!animado) {
      falarAte(novo.texto, novo.texto.length);
      return revelar();
    }

    falarAte(novo.texto, 0);
    acender(0);
    if (ehDesculpa && investigar) {
      $('codigo').textContent = INVESTIGACOES[Math.floor(Math.random() * INVESTIGACOES.length)];
      for (let i = 1; i <= 10; i++) {
        await espera(50);
        if (minha !== rodada) return;
        acender(i % 6); // procurando sinal
      }
      acender(0);
      $('codigo').textContent = novo.codigo;
    }

    // Fala a desculpa: três letras por vez, mexendo a boca.
    for (let i = 0; i < novo.texto.length; i += 3) {
      falarAte(novo.texto, i + 3);
      rosto.boca = [1, 2, 1, 0][(i / 3) % 4];
      pintarRosto();
      await espera(24);
      if (minha !== rodada) return;
    }
    rosto.boca = 0;
    pintarRosto();
    revelar();
  }

  function gerar(opcoes) {
    $('aviso').hidden = true;
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    mostrar(estado.modo === 'desculpa' ? G.sortearDesculpa(estado.situacao, estado.nivel) : G.sortearStatus(estado.discord), opcoes);
  }

  // Em tela baixa o resultado pode ter ficado para cima: volta para ele quando sair da tela.
  function voltarParaResultado() {
    if ($('resultado').getBoundingClientRect().top < 0) {
      $('resultado').scrollIntoView({ behavior: menosMovimento.matches ? 'auto' : 'smooth', block: 'start' });
    }
  }

  function atualizarControles() {
    const ehDesculpa = estado.modo === 'desculpa';
    document.body.dataset.modo = estado.modo;
    for (const b of document.querySelectorAll('.abas button')) b.setAttribute('aria-pressed', String(b.dataset.modo === estado.modo));
    $('nivel').value = estado.nivel + 1;
    $('nivel').setAttribute('aria-valuetext', NIVEIS[estado.nivel].nome);
    [...$('niveis').children].forEach((marca, i) => marca.classList.toggle('atual', i === estado.nivel));
    for (const campo of document.querySelectorAll('[name=situacao]')) campo.checked = campo.value === estado.situacao;
    $('gerar').textContent = ehDesculpa ? 'Outra desculpa' : 'Outro status';
    $('copiar-texto').textContent = ehDesculpa ? 'Copiar texto' : 'Copiar status';

    const { niveis, estados } = self.CARA.FUNDOS;
    const fundo = ehDesculpa ? niveis[estado.nivel] : estados[estado.discord];
    document.documentElement.style.setProperty('--fundo', fundo);
    document.querySelector('meta[name=theme-color]').content = fundo;
  }

  // --- Eventos ---
  document.querySelector('.abas').addEventListener('click', (e) => {
    const modo = e.target.dataset.modo;
    if (!modo || modo === estado.modo) return;
    estado.modo = modo;
    atualizarControles();
    pular();
    gerar({ investigar: false });
  });
  function mudarNivel(nivel) {
    if (nivel === estado.nivel) return;
    estado.nivel = nivel;
    atualizarControles();
    pular();
    gerar({ investigar: false });
  }
  $('nivel').addEventListener('input', (e) => mudarNivel(Number(e.target.value) - 1));
  $('niveis').addEventListener('click', (e) => {
    const i = [...$('niveis').children].indexOf(e.target);
    if (i >= 0) mudarNivel(i);
  });
  $('situacoes').addEventListener('change', (e) => {
    estado.situacao = e.target.value;
    gerar();
  });
  $('estados').addEventListener('change', (e) => {
    estado.discord = e.target.value;
    atualizarControles();
    pular();
    gerar({ investigar: false });
  });
  $('gerar').addEventListener('click', () => {
    gerar();
    voltarParaResultado();
  });

  // --- Copiar ---
  const prazos = new WeakMap();
  function avisarNoBotao(botao, recado) {
    if (!prazos.has(botao)) {
      botao.dataset.nome = botao.textContent;
      botao.style.minWidth = `${botao.offsetWidth}px`;
    } else clearTimeout(prazos.get(botao));
    botao.textContent = recado;
    botao.classList.toggle('deu', !recado.startsWith('Não'));
    $('leitor').textContent = recado;
    prazos.set(botao, setTimeout(() => {
      botao.textContent = botao.id === 'copiar-texto' ? (estado.modo === 'desculpa' ? 'Copiar texto' : 'Copiar status') : botao.dataset.nome;
      botao.style.minWidth = '';
      botao.classList.remove('deu');
      prazos.delete(botao);
    }, 1800));
  }

  async function copiar(texto) {
    try {
      await navigator.clipboard.writeText(texto);
      return true;
    } catch {
      // Navegador antigo, ou página aberta direto do disco sem permissão
      const campo = document.createElement('textarea');
      campo.value = texto;
      campo.className = 'so-leitor';
      document.body.append(campo);
      campo.select();
      const deu = document.execCommand('copy');
      campo.remove();
      return deu;
    }
  }

  $('copiar-texto').addEventListener('click', async (e) => {
    const botao = e.currentTarget;
    const { tipo, codigo, texto } = estado.atual;
    const deu = await copiar(tipo === 'desculpa' ? `\`${codigo}\` ${texto}` : texto);
    avisarNoBotao(botao, deu ? 'Copiado' : 'Não deu certo');
  });

  $('copiar-link').addEventListener('click', async (e) => {
    const botao = e.currentTarget;
    const deu = await copiar(`${location.href.split('#')[0]}#${estado.atual.protocolo}`);
    avisarNoBotao(botao, deu ? 'Copiado' : 'Não deu certo');
  });

  $('copiar-imagem').addEventListener('click', async (e) => {
    const botao = e.currentTarget;
    const desculpa = estado.atual;
    const png = self.IMAGEM.montar(desculpa, NIVEIS[desculpa.nivel].nome)
      .then((tela) => new Promise((ok, erro) => tela.toBlob((b) => (b ? ok(b) : erro(new Error('sem imagem'))), 'image/png')));
    try {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': png })]);
      avisarNoBotao(botao, 'Copiada');
    } catch {
      // Sem permissão para copiar imagem: baixa o arquivo no lugar.
      try {
        const link = document.createElement('a');
        link.href = URL.createObjectURL(await png);
        link.download = `foi-o-ping-${desculpa.protocolo}.png`;
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 10000);
        avisarNoBotao(botao, 'Baixada');
      } catch {
        avisarNoBotao(botao, 'Não deu certo');
      }
    }
  });

  // --- Começo: desculpa que veio no link, ou uma nova ---
  function abrirDoLink() {
    if (location.hash.length < 2) return false;
    const recebida = G.lerProtocolo(location.hash.slice(1));
    if (!recebida) {
      $('aviso').textContent = 'Esse link não tem uma desculpa válida. Fique com esta aqui.';
      return false;
    }
    Object.assign(estado, { modo: 'desculpa', situacao: recebida.situacao, nivel: recebida.nivel });
    atualizarControles();
    $('aviso').textContent = 'Te mandaram esta desculpa. O sistema confirma: a culpa não é da pessoa.';
    $('aviso').hidden = false;
    // no celular as situações rolam para o lado: deixa a do link à vista
    const marcada = $('situacoes').querySelector(':checked').parentElement;
    $('situacoes').scrollLeft = marcada.offsetLeft - $('situacoes').offsetLeft - ($('situacoes').clientWidth - marcada.offsetWidth) / 2;
    mostrar(recebida, { investigar: false });
    return true;
  }

  addEventListener('hashchange', abrirDoLink);
  atualizarControles();
  if (!abrirDoLink()) {
    const linkRuim = Boolean($('aviso').textContent);
    gerar({ investigar: false });
    $('aviso').hidden = !linkRuim;
  }
  piscar();
})();
