// O réu: um rosto em pixel art que vira madeira conforme a cara de pau aumenta.
// Tudo é desenhado numa tela de 48 x 52 pixels com 16 cores tiradas das 64 da placa EGA (1984).
(function (raiz) {
  'use strict';

  const L = 48;
  const A = 52;

  const COR = {
    preto: '#000000', azul: '#0000AA', azulEscuro: '#000055', azulMedio: '#0055AA',
    ciano: '#00AAAA', cinza: '#AAAAAA', chumbo: '#555555', branco: '#FFFFFF',
    vermelho: '#AA0000', rosa: '#FF5555', amarelo: '#FFFF55', pele: '#FFAA55',
    madeira: '#AA5500', cerne: '#550000', verde: '#00AA00', verdeClaro: '#55FF55',
  };

  // Contorno da cabeça: [linha inicial, linha final, coluna inicial]. O lado direito é espelhado.
  const CABECA = [[11, 11, 18], [12, 12, 16], [13, 14, 14], [15, 36, 13], [37, 38, 14], [39, 39, 15], [40, 40, 17], [41, 41, 19]];

  const inicioDaCabeca = (y) => {
    const faixa = CABECA.find(([a, b]) => y >= a && y <= b);
    return faixa ? faixa[2] : null;
  };

  // Veios da madeira: linhas verticais que ondulam e desviam de um nó no canto da testa.
  function corDaMadeira(x, y) {
    const dx = x - 29;
    const dy = (y - 16) * 1.3;
    const no = Math.sqrt(dx * dx + dy * dy);
    if (no < 1) return COR.cerne;
    if (no < 2) return COR.pele;
    if (no < 3.2) return COR.cerne;
    const onda = x + Math.round(1.3 * Math.sin(y / 4.5) + 4 / (no + 1));
    const veio = ((onda % 5) + 5) % 5;
    if (veio === 0) return (y + onda * 3) % 13 < 11 ? COR.cerne : COR.madeira;
    if (veio === 2 && (y + onda * 7) % 12 < 4) return COR.pele;
    return COR.madeira;
  }

  // nivel 0 = pele, 1 = metade madeira, 2 = rosto todo, 3 = árvore.
  function desenhar(ctx, { nivel = 0, expressao = 'normal', boca = 0, piscando = false } = {}) {
    const p = (x, y, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); };
    const r = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
    const mapa = (x0, y0, linhas, cores) => linhas.forEach((linha, y) => [...linha].forEach((c, x) => cores[c] && p(x0 + x, y0 + y, cores[c])));
    const sumiu = expressao === 'invisivel';
    const arvore = nivel >= 3 && !sumiu;

    // Fundo da câmera: um degradê de dois tons feito só com pontilhado.
    r(0, 0, L, A, COR.ciano);
    const PONTOS = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
    for (let y = 14; y < A; y++) for (let x = 0; x < L; x++) if (PONTOS[y % 4][x % 4] < ((y - 14) / (A - 14)) * 15) p(x, y, COR.azulMedio);

    // Moletom
    const ombros = [[44, 13], [45, 9], [46, 7], [47, 6], [48, 5], [49, 5], [50, 4], [51, 4]];
    for (const [y, x] of ombros) {
      r(x, y, L - 2 * x, 1, COR.vermelho);
      p(x, y, COR.preto);
      p(L - 1 - x, y, COR.preto);
    }
    r(12, 43, 24, 1, COR.preto);
    if (sumiu) {
      r(15, 43, 18, 3, COR.preto);
      r(17, 46, 14, 1, COR.preto);
      r(14, 42, 20, 1, COR.vermelho);
    } else {
      r(18, 40, 12, 6, nivel >= 1 ? COR.madeira : COR.pele);
      r(18, 41, 12, 2, nivel >= 1 ? COR.cerne : COR.madeira);
      r(16, 45, 16, 1, COR.preto);
      r(17, 46, 14, 1, COR.vermelho);
    }
    r(19, 47, 1, 5, COR.branco);
    r(28, 47, 1, 4, COR.branco);

    if (!sumiu) {
      // Cabeça. No nível 1 a madeira toma o rosto na diagonal, com uma borda lascada.
      const LASCA = [0, 1, 1, 3, 2, 0, 2, 1];
      for (let y = 11; y <= 41; y++) {
        const x0 = inicioDaCabeca(y);
        for (let x = x0; x < L - x0; x++) {
          const limite = 31 - Math.floor((y - 11) / 3) + LASCA[y % 8];
          const ehMadeira = nivel >= 2 || (nivel === 1 && x >= limite);
          let c = ehMadeira ? corDaMadeira(x, y) : COR.pele;
          if (nivel === 1 && x === limite) c = COR.cerne;
          if (!ehMadeira && (x > L - x0 - 3) && (x + y) % 2) c = COR.madeira;
          p(x, y, c);
        }
        p(x0 - 1, y, COR.preto);
        p(L - x0, y, COR.preto);
      }
      r(19, 42, 10, 1, COR.preto);

      // Cabelo, ou copa da árvore
      if (!arvore) {
        const cabelo = [[7, 18, 13], [8, 15, 19], [9, 14, 21], [10, 13, 22], [11, 12, 24], [12, 12, 24], [13, 12, 24], [14, 12, 9], [15, 12, 7], [16, 12, 5], [17, 12, 3], [18, 12, 2], [19, 12, 2]];
        for (const [y, x, w] of cabelo) r(x, y, w, 1, COR.preto);
        r(24, 14, 4, 1, COR.preto); r(30, 14, 6, 1, COR.preto); r(32, 15, 4, 1, COR.preto); r(33, 16, 3, 1, COR.preto); r(34, 17, 2, 3, COR.preto);
        r(19, 9, 6, 1, COR.chumbo); r(17, 10, 4, 1, COR.chumbo);
        if (nivel === 2) mapa(29, 1, ['..gG.', '.gGg.', '..mg.', '..m..', '..m..', '..m..', '..m..'], { g: COR.verde, G: COR.verdeClaro, m: COR.cerne });
      } else {
        const copa = [[4, 18, 11], [5, 14, 19], [6, 12, 23], [7, 10, 27], [8, 9, 30], [9, 8, 31], [10, 8, 32], [11, 8, 32], [12, 9, 31], [13, 9, 29], [14, 10, 12], [14, 25, 13], [15, 11, 7], [15, 32, 6], [16, 12, 4], [16, 34, 3]];
        for (const [y, x, w] of copa) for (let i = x; i < x + w; i++) {
          const v = (i * 7 + y * 13 + ((i * y) % 5) * 3) % 12;
          p(i, y, v < 3 ? COR.verdeClaro : v === 11 ? COR.preto : COR.verde);
        }
        for (const [y, x, w] of copa) { p(x - 1, y, COR.preto); p(x + w, y, COR.preto); }
        // Cogumelo e broto na bochecha
        mapa(34, 32, ['.rrr.', 'rbrrb', '.ccc.'], { r: COR.rosa, b: COR.branco, c: COR.branco });
      }
    }

    // Fone de ouvido
    const arco = [[4, 17, 14], [5, 13, 4], [5, 31, 4], [6, 11, 3], [6, 34, 3], [7, 10, 2], [7, 36, 2]];
    const dy = arvore ? -1 : 0;
    if (!arvore) for (const [y, x, w] of arco) { r(x, y + dy, w, 1, COR.cinza); r(x, y + 1 + dy, w, 1, COR.chumbo); }
    if (!arvore) { r(9, 8, 2, 12, COR.cinza); r(37, 8, 2, 12, COR.cinza); p(9, 8, COR.cinza); }
    else { r(9, 17, 2, 3, COR.cinza); r(37, 17, 2, 3, COR.cinza); }
    for (const x of [7, 36]) {
      r(x, 20, 5, 11, COR.preto);
      r(x + 1, 19, 3, 13, COR.preto);
      r(x + 1, 21, 3, 9, COR.amarelo);
      r(x + (x < 24 ? 3 : 1), 21, 1, 9, COR.madeira);
    }
    // Microfone
    r(9, 32, 1, 3, COR.chumbo); r(10, 35, 2, 1, COR.chumbo); r(12, 36, 3, 1, COR.chumbo);
    r(15, 35, 4, 3, COR.preto); r(16, 36, 2, 1, COR.rosa);

    if (sumiu) return;

    // Rosto
    const traco = nivel >= 2 ? COR.preto : COR.cerne;
    const olhos = (px, py) => {
      for (const x of [16, 27]) {
        if (piscando || expressao === 'dormindo') { r(x, 25, 5, 1, COR.preto); if (expressao === 'dormindo') { p(x, 24, COR.preto); p(x + 4, 24, COR.preto); } continue; }
        r(x, 21, 5, 6, COR.preto);
        r(x, 22, 5, 4, COR.branco);
        r(x + 1, 21, 3, 6, COR.branco);
        p(x + 1, 21, COR.preto); p(x + 3, 21, COR.preto); p(x + 2, 21, COR.preto);
        r(x + px, py, 2, 3, COR.preto);
        p(x + px, py, COR.azulMedio);
      }
    };
    const sobrancelhas = (e, d) => { for (const [x, y, w] of [...e, ...d]) r(x, y, w, 1, arvore ? COR.verde : COR.preto); };

    if (expressao === 'bravo') {
      olhos(2, 23);
      sobrancelhas([[15, 18, 3], [17, 19, 3], [19, 20, 3]], [[30, 18, 3], [28, 19, 3], [26, 20, 3]]);
    } else if (expressao === 'dormindo') {
      olhos(0, 0);
      sobrancelhas([[16, 20, 4]], [[28, 20, 4]]);
    } else if (nivel === 0) {
      olhos(2, 23);
      sobrancelhas([[16, 19, 5]], [[27, 19, 5]]);
    } else if (nivel === 1) {
      olhos(3, 23); // olhando para o lado
      sobrancelhas([[16, 18, 2], [18, 17, 3]], [[27, 17, 3], [30, 18, 2]]);
      mapa(14, 28, ['.b.', '.b.', 'bcb', 'bcb', '.b.'], { b: COR.azulMedio, c: COR.branco }); // suor
    } else if (nivel === 2) {
      olhos(2, 23);
      sobrancelhas([[16, 19, 5]], [[27, 16, 3], [30, 17, 2], [26, 17, 1]]); // uma sobrancelha erguida
      r(16, 21, 5, 2, corDaMadeira(17, 30)); r(16, 22, 5, 1, COR.preto);
    } else {
      // Óculos escuros: nada mais a declarar.
      r(14, 20, 20, 1, COR.preto);
      r(15, 21, 8, 4, COR.preto); r(16, 25, 6, 1, COR.preto);
      r(25, 21, 8, 4, COR.preto); r(26, 25, 6, 1, COR.preto);
      p(17, 22, COR.branco); p(18, 22, COR.branco); p(17, 23, COR.branco);
      p(27, 22, COR.branco); p(28, 22, COR.branco); p(27, 23, COR.branco);
    }

    // Nariz (vira um galhinho quando o rosto é de madeira)
    if (nivel >= 2) {
      r(23, 26, 3, 3, COR.pele); r(23, 29, 3, 1, COR.cerne); p(24, 27, COR.cerne); r(26, 26, 1, 3, COR.cerne);
    } else {
      r(24, 25, 1, 3, COR.madeira); r(22, 28, 3, 1, COR.madeira);
    }

    // Boca: 0 fechada, 1 meio aberta, 2 aberta
    if (boca) {
      const h = boca === 2 ? 4 : 2;
      r(20, 32, 9, h + 1, COR.preto);
      r(21, 32, 7, 1, COR.branco);
      if (boca === 2) r(22, 35, 5, 1, COR.rosa);
    } else if (expressao === 'bravo') {
      r(20, 33, 9, 1, traco); p(19, 34, traco); p(29, 34, traco);
    } else if (expressao === 'dormindo') {
      r(23, 33, 3, 2, COR.preto);
    } else if (nivel === 0) {
      r(20, 34, 8, 1, traco); p(19, 33, traco); p(28, 33, traco);
    } else if (nivel === 1) {
      mapa(19, 33, ['.xx..xx..', 'x..xx..xx'], { x: COR.preto }); // boca tremida
    } else {
      // sorriso de canto
      r(20, 34, 7, 1, COR.preto); r(26, 33, 3, 1, COR.preto); p(29, 32, COR.preto);
      if (nivel === 2) r(21, 33, 5, 1, COR.branco);
    }

    if (expressao === 'dormindo') {
      mapa(37, 9, ['zzzz', '..z.', '.z..', 'zzzz'], { z: COR.branco });
      mapa(43, 3, ['zzz', '.z.', 'zzz'], { z: COR.branco });
    }
    // Passarinho que resolveu morar ali
    if (arvore) mapa(26, 0, ['..aa..', '.apaa.', 'raaaaa', '.aaaam', '..aam.'], { a: COR.amarelo, p: COR.preto, r: COR.rosa, m: COR.madeira });
  }

  raiz.CARA = { desenhar, COR, LARGURA: L, ALTURA: A };
})(self);
