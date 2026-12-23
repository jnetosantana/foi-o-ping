// Monta a imagem de 1200 x 630 para colar no grupo.
(function (raiz) {
  'use strict';
  const { COR, desenhar, LARGURA, ALTURA } = raiz.CARA;
  const FONTE = '"Foi o Ping"';

  function quebrar(ctx, texto, largura) {
    const linhas = [''];
    for (const palavra of texto.split(' ')) {
      const tentativa = linhas.at(-1) ? `${linhas.at(-1)} ${palavra}` : palavra;
      if (ctx.measureText(tentativa).width <= largura) linhas[linhas.length - 1] = tentativa;
      else linhas.push(palavra);
    }
    return linhas;
  }

  async function montar(desculpa, nomeDoNivel) {
    await Promise.all([document.fonts.load(`24px ${FONTE}`), document.fonts.load(`700 24px ${FONTE}`)]);
    const tela = document.createElement('canvas');
    tela.width = 1200;
    tela.height = 630;
    const ctx = tela.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.textBaseline = 'alphabetic';
    const caixa = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
    const escrever = (t, x, y, tamanho, cor, peso = 400) => { ctx.font = `${peso} ${tamanho}px ${FONTE}`; ctx.fillStyle = cor; ctx.fillText(t, x, y); };

    caixa(0, 0, 1200, 630, COR.azul);

    const rosto = document.createElement('canvas');
    rosto.width = LARGURA;
    rosto.height = ALTURA;
    desenhar(rosto.getContext('2d'), { nivel: desculpa.nivel });
    caixa(60, 72, 342, 370, COR.preto);
    caixa(45, 57, 342, 370, COR.branco);
    ctx.drawImage(rosto, 48, 60, LARGURA * 7, ALTURA * 7);
    escrever('Cara de pau:', 48, 492, 24, COR.branco);
    escrever(nomeDoNivel, 48, 531, 36, COR.amarelo);

    const x = 435;
    const w = 705;
    caixa(x + 15, 72, w, 486, COR.preto);
    caixa(x, 57, w, 486, COR.branco);
    caixa(x + 3, 111, w - 6, 429, COR.vermelho);
    escrever(desculpa.codigo, x + 24, 96, 36, COR.vermelho, 700);

    // O texto usa o maior tamanho que ainda deixa espaço para a resposta.
    let tamanho = 84;
    let linhas;
    do {
      tamanho -= 12;
      ctx.font = `${tamanho}px ${FONTE}`;
      linhas = quebrar(ctx, desculpa.texto, w - 60);
    } while (linhas.length * tamanho * 1.25 > 240 && tamanho > 24);
    linhas.forEach((l, i) => escrever(l, x + 27, 120 + tamanho * 1.05 + i * tamanho * 1.25, tamanho, COR.branco));

    ctx.font = `24px ${FONTE}`;
    const resposta = quebrar(ctx, `Se duvidarem, diga: ${desculpa.resposta}`, w - 60);
    resposta.forEach((l, i) => escrever(l, x + 27, 462 - (resposta.length - 1 - i) * 30, 24, COR.amarelo));

    escrever('Chance de colar', x + 27, 516, 24, COR.branco);
    const cheios = Math.round(desculpa.chance / 5);
    for (let i = 0; i < 20; i++) caixa(x + 225 + i * 15, 498, 12, 21, i < cheios ? COR.branco : COR.cerne);
    escrever(`${desculpa.chance}%`, x + 540, 516, 24, COR.branco, 700);

    escrever('Foi o ping', 48, 603, 36, COR.branco, 700);
    ctx.textAlign = 'right';
    escrever(desculpa.protocolo, x + w, 600, 24, COR.cinza);
    return tela;
  }

  raiz.IMAGEM = { montar };
})(self);
