// Sorteia desculpas e status a partir de uma semente. A mesma semente sempre dá o mesmo texto,
// e é por isso que o link compartilhado abre exatamente a desculpa que a pessoa mandou.
(function (raiz) {
  'use strict';

  const emNode = typeof module !== 'undefined' && module.exports;
  const { NIVEIS, SITUACOES, STATUS } = emNode ? require('./desculpas.js') : raiz.DESCULPAS;

  const MAIOR_SEMENTE = 36 ** 6; // cabe em 6 letras ou números no protocolo

  // mulberry32: gerador pequeno e previsível, bom para sortear piada (e só para isso).
  function sorteador(semente) {
    let s = semente >>> 0;
    return () => {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const inteiro = (rnd, min, max) => min + Math.floor(rnd() * (max - min + 1));

  // Troca os trechos entre colchetes. "guardados" é dividido entre código, desculpa e resposta.
  function preencher(modelo, rnd, guardados) {
    return modelo.replace(/\[([^\]]+)\]/g, (_, dentro) => {
      if (dentro[0] === '$') {
        const nome = dentro.slice(1);
        if (!(nome in guardados)) throw new Error(`[$${nome}] usado antes de ser definido em: ${modelo}`);
        return guardados[nome];
      }
      const [, nome, regra] = dentro.match(/^(?:([a-z]\w*)=)?(.*)$/s);
      const faixa = regra.match(/^#(\d+)-(\d+)$/);
      const opcoes = regra.split('|');
      const valor = faixa ? String(inteiro(rnd, +faixa[1], +faixa[2])) : opcoes[inteiro(rnd, 0, opcoes.length - 1)];
      if (nome) guardados[nome] = valor;
      return valor;
    });
  }

  function novaSemente() {
    if (raiz.crypto && raiz.crypto.getRandomValues) {
      return raiz.crypto.getRandomValues(new Uint32Array(1))[0] % MAIOR_SEMENTE;
    }
    return Math.floor(Math.random() * MAIOR_SEMENTE);
  }

  function montarDesculpa(situacaoId, nivel, indice, semente) {
    const situacao = SITUACOES.find((s) => s.id === situacaoId);
    const lista = situacao && situacao.niveis[nivel];
    const modelo = lista && lista[indice];
    if (!modelo) return null;
    const rnd = sorteador(semente);
    const guardados = {};
    const codigo = preencher(modelo.c, rnd, guardados);
    const texto = preencher(modelo.t, rnd, guardados);
    const resposta = preencher(modelo.r, rnd, guardados);
    const [min, max] = NIVEIS[nivel].chance;
    return {
      tipo: 'desculpa', situacao: situacaoId, nivel, indice, semente,
      codigo, texto, resposta,
      chance: inteiro(rnd, min, max),
      protocolo: [situacaoId, nivel + 1, indice + 1, semente.toString(36).padStart(6, '0')].join('-'),
    };
  }

  function montarStatus(estadoId, indice, semente) {
    const estado = STATUS.find((s) => s.id === estadoId);
    const modelo = estado && estado.frases[indice];
    if (!modelo) return null;
    return { tipo: 'status', estado: estadoId, indice, semente, texto: preencher(modelo, sorteador(semente), {}) };
  }

  // Evita repetir: só volta a sortear uma frase depois que todas as outras da lista já saíram.
  function criarBaralho() {
    const usados = new Map();
    return (chave, tamanho) => {
      let vistos = usados.get(chave);
      if (!vistos) usados.set(chave, (vistos = []));
      if (vistos.length >= tamanho) vistos.splice(0, vistos.length - 1);
      const livres = [];
      for (let i = 0; i < tamanho; i++) if (!vistos.includes(i)) livres.push(i);
      const escolhido = livres[Math.floor(Math.random() * livres.length)];
      vistos.push(escolhido);
      return escolhido;
    };
  }

  const baralho = criarBaralho();

  function sortearDesculpa(situacaoId, nivel) {
    const total = SITUACOES.find((s) => s.id === situacaoId).niveis[nivel].length;
    return montarDesculpa(situacaoId, nivel, baralho(`${situacaoId}/${nivel}`, total), novaSemente());
  }

  function sortearStatus(estadoId) {
    const total = STATUS.find((s) => s.id === estadoId).frases.length;
    return montarStatus(estadoId, baralho(`status/${estadoId}`, total), novaSemente());
  }

  // Lê "lag-3-2-k9x2f1". Qualquer coisa fora do formato vira null, nunca texto na tela.
  function lerProtocolo(texto) {
    const m = /^([a-z]{3,8})-([1-9])-([1-9]\d?)-([0-9a-z]{6})$/.exec(String(texto).trim().toLowerCase());
    if (!m) return null;
    return montarDesculpa(m[1], +m[2] - 1, +m[3] - 1, parseInt(m[4], 36));
  }

  const api = { preencher, sorteador, montarDesculpa, montarStatus, sortearDesculpa, sortearStatus, lerProtocolo, criarBaralho };
  if (emNode) module.exports = api;
  else raiz.GERADOR = api;
})(typeof self !== 'undefined' ? self : globalThis);
