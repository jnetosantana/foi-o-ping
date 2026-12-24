// Monta a imagem de 1200 x 630 para colar no grupo: a mesma cena da página, parada.
(function (raiz) {
  'use strict';
  const { COR, FUNDOS, TABUA, desenhar, desenharTabua, LARGURA, ALTURA } = raiz.CARA;
  const LETRA = 'Grandstander';
  const PONTO = '"Foi o Ping"';
  const P = 9; // um pixel do desenho
  const MESA = 504; // altura em que a mesa começa

  function quebrar(ctx, texto, largura) {
    const linhas = [''];
    for (const palavra of texto.split(' ')) {
      const tentativa = linhas.at(-1) ? `${linhas.at(-1)} ${palavra}` : palavra;
      if (ctx.measureText(tentativa).width <= largura) linhas[linhas.length - 1] = tentativa;
      else linhas.push(palavra);
    }
    return linhas;
  }

  function emPixels(largura, altura, pintar) {
    const tela = document.createElement('canvas');
    tela.width = largura;
    tela.height = altura;
    pintar(tela.getContext('2d', { willReadFrequently: true }));
    return tela;
  }

  async function montar(desculpa, nomeDoNivel) {
    await Promise.all([`600 24px ${LETRA}`, `800 24px ${LETRA}`, `24px ${PONTO}`].map((f) => document.fonts.load(f)));
    const tela = document.createElement('canvas');
    tela.width = 1200;
    tela.height = 630;
    const ctx = tela.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const caixa = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
    const escrever = (t, x, y, fonte, cor = COR.tinta) => { ctx.font = fonte; ctx.fillStyle = cor; ctx.fillText(t, x, y); };

    // Cena
    caixa(0, 0, 1200, 630, FUNDOS.niveis[desculpa.nivel]);
    const rosto = emPixels(LARGURA, ALTURA, (c) => desenhar(c, { nivel: desculpa.nivel }));
    ctx.drawImage(rosto, 18, MESA - 54 * P, LARGURA * P, ALTURA * P);
    const tabua = emPixels(TABUA.largura, TABUA.altura, desenharTabua);
    ctx.drawImage(tabua, 0, MESA, TABUA.largura * P, TABUA.altura * P);

    // Código e chance de colar
    const x = 510;
    const w = 640;
    ctx.font = `24px ${PONTO}`;
    const larguraDoCodigo = Math.ceil(ctx.measureText(desculpa.codigo).width) + 24;
    caixa(x, 48, larguraDoCodigo, 40, COR.tinta);
    escrever(desculpa.codigo, x + 12, 76, `24px ${PONTO}`, COR.branco);
    const cheias = desculpa.chance === 0 ? 0 : Math.max(1, Math.round(desculpa.chance / 20));
    const xs = x + larguraDoCodigo + 18;
    for (let i = 0; i < 5; i++) {
      const h = 8 + i * 4;
      caixa(xs + i * 12, 81 - h, 8, h, i < cheias ? COR.tinta : 'rgb(255 255 255 / 0.5)');
    }
    ctx.font = `600 22px ${LETRA}`;
    const chance = `${desculpa.chance}% de chance de colar`;
    const cabe = xs + 70 + ctx.measureText(chance).width <= x + w;
    escrever(cabe ? chance : `${desculpa.chance}% de chance`, xs + 70, 78, `600 22px ${LETRA}`);

    // A resposta fica presa embaixo e a desculpa usa a maior letra que couber no que sobrou.
    ctx.font = `600 25px ${LETRA}`;
    const resposta = quebrar(ctx, `Se duvidarem, diga: “${desculpa.resposta}”`, w);
    const topoDaResposta = MESA - 40 - (resposta.length - 1) * 33;
    resposta.forEach((l, i) => escrever(l, x, topoDaResposta + i * 33, `600 25px ${LETRA}`));

    const topo = 112;
    const espaco = topoDaResposta - 46 - topo;
    let tamanho = 74;
    let linhas;
    do {
      tamanho -= 2;
      ctx.font = `800 ${tamanho}px ${LETRA}`;
      linhas = quebrar(ctx, desculpa.texto, w);
    } while (linhas.length * tamanho * 1.1 > espaco && tamanho > 30);
    linhas.forEach((l, i) => escrever(l, x, topo + tamanho * (0.86 + i * 1.1), `800 ${tamanho}px ${LETRA}`));

    // Na mesa: o nível e de onde veio
    escrever('Cara de pau:', 48, 590, `600 26px ${LETRA}`);
    const depois = 48 + ctx.measureText('Cara de pau: ').width;
    escrever(nomeDoNivel, depois, 590, `800 26px ${LETRA}`);
    ctx.textAlign = 'right';
    escrever('Foi o ping', x + w, 590, `800 30px ${LETRA}`);
    return tela;
  }

  raiz.IMAGEM = { montar };
})(self);
