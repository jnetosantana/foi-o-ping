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
  ];

  const estado = { modo: 'desculpa', situacao: SITUACOES[0].id, nivel: 0, discord: STATUS[0].id, atual: null };
  let rodada = 0; // cada sorteio novo cancela a animação do anterior

  // --- O rosto ---
  const pincel = $('cara').getContext('2d');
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
  for (let i = 0; i < 20; i++) $('medidor').append(document.createElement('i'));

  // --- Resultado ---
  const espera = (ms) => new Promise((ok) => setTimeout(ok, ms));
  const medir = (valor) => [...$('medidor').children].forEach((b, i) => b.classList.toggle('cheio', i < Math.round(valor / 5)));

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

    const revelar = () => {
      $('resposta').textContent = ehDesculpa ? `Se duvidarem, diga: ${novo.resposta}` : '';
      $('chance').textContent = ehDesculpa ? `${novo.chance}%` : '';
      medir(ehDesculpa ? novo.chance : 0);
    };

    if (!animado) {
      $('texto').textContent = novo.texto;
      return revelar();
    }

    $('resposta').textContent = '';
    $('chance').textContent = '';
    medir(0);
    if (ehDesculpa && investigar) {
      $('codigo').textContent = INVESTIGACOES[Math.floor(Math.random() * INVESTIGACOES.length)];
      $('texto').textContent = '';
      for (let i = 1; i <= 10; i++) {
        await espera(50);
        if (minha !== rodada) return;
        medir(i * 10);
      }
      medir(0);
      $('codigo').textContent = novo.codigo;
    }

    // Fala a desculpa: três letras por vez, mexendo a boca.
    for (let i = 0; i < novo.texto.length; i += 3) {
      $('texto').textContent = novo.texto.slice(0, i + 3);
      rosto.boca = [1, 2, 1, 0][(i / 3) % 4];
      pintarRosto();
      await espera(28);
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

  // No celular as perguntas ficam embaixo: volta para a janela quando ela sair da tela.
  function voltarParaJanela() {
    if ($('janela').getBoundingClientRect().top < 0) {
      $('janela').scrollIntoView({ behavior: menosMovimento.matches ? 'auto' : 'smooth', block: 'start' });
    }
  }

  function atualizarControles() {
    document.body.dataset.modo = estado.modo;
    for (const b of document.querySelectorAll('.abas button')) b.setAttribute('aria-pressed', String(b.dataset.modo === estado.modo));
    $('nivel').value = estado.nivel + 1;
    $('nivel').setAttribute('aria-valuetext', NIVEIS[estado.nivel].nome);
    $('nivel-nome').textContent = NIVEIS[estado.nivel].nome;
    for (const campo of document.querySelectorAll('[name=situacao]')) campo.checked = campo.value === estado.situacao;
    $('gerar').textContent = estado.modo === 'desculpa' ? 'Outra desculpa' : 'Outro status';
    $('copiar-texto').textContent = estado.modo === 'desculpa' ? 'Copiar texto' : 'Copiar status';
  }

  // --- Eventos ---
  document.querySelector('.abas').addEventListener('click', (e) => {
    const modo = e.target.dataset.modo;
    if (!modo || modo === estado.modo) return;
    estado.modo = modo;
    atualizarControles();
    gerar({ investigar: false });
  });
  $('nivel').addEventListener('input', (e) => {
    estado.nivel = Number(e.target.value) - 1;
    atualizarControles();
    gerar({ investigar: false });
  });
  $('painel').addEventListener('change', (e) => {
    if (e.target.name === 'situacao') estado.situacao = e.target.value;
    if (e.target.name === 'discord') estado.discord = e.target.value;
    gerar();
    voltarParaJanela();
  });
  $('painel').addEventListener('submit', (e) => {
    e.preventDefault();
    gerar();
    voltarParaJanela();
  });

  // --- Copiar ---
  const prazos = new WeakMap();
  function avisarNoBotao(botao, recado) {
    if (!prazos.has(botao)) {
      botao.dataset.nome = botao.textContent;
      botao.style.minWidth = `${botao.offsetWidth}px`;
    } else clearTimeout(prazos.get(botao));
    botao.textContent = recado;
    $('leitor').textContent = recado;
    prazos.set(botao, setTimeout(() => {
      botao.textContent = botao.id === 'copiar-texto' ? (estado.modo === 'desculpa' ? 'Copiar texto' : 'Copiar status') : botao.dataset.nome;
      botao.style.minWidth = '';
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
    avisarNoBotao(botao, deu ? 'Copiado' : 'Não deu. Selecione e copie');
  });

  $('copiar-link').addEventListener('click', async (e) => {
    const botao = e.currentTarget;
    const deu = await copiar(`${location.href.split('#')[0]}#${estado.atual.protocolo}`);
    avisarNoBotao(botao, deu ? 'Copiado' : 'Não deu para copiar');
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
        avisarNoBotao(botao, 'Imagem baixada');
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
    $('aviso').textContent = 'Te mandaram esta desculpa. O sistema analisou e confirma: a culpa não é da pessoa.';
    $('aviso').hidden = false;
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
