// O réu: um rosto em pixel art que vira madeira conforme a cara de pau aumenta.
// O desenho ocupa 48 x 52 pixels, com fundo transparente e uma folga de 2 em volta para o contorno.
(function (raiz) {
  'use strict';

  const L = 48;
  const A = 52;

  const FOLGA = 2;

  // As 16 cores do projeto. As mesmas ficam em css/estilo.css.
  const COR = {
    tinta: '#231C52', roxo: '#5B47D6', roxoEscuro: '#4335A8', lilas: '#CFC8F7', branco: '#FFFFFF',
    pele: '#F9BF8F', peleSombra: '#E39A68',
    madeiraClara: '#E6AC66', veio: '#D9984F', madeira: '#B96F2E', cerne: '#7C3F1D',
    coral: '#FF5D5D', coralEscuro: '#C93A52', verde: '#2FA35B', verdeClaro: '#7ED36B', amarelo: '#FFD23F',
  };

  // A cor da página acompanha a situação, como a cor do ping: do azul tranquilo ao coral de alerta.
  const FUNDOS = {
    niveis: ['#8FD0F5', '#93DFB8', '#FFCB45', '#FF9E85'],
    estados: { online: '#93DFB8', ausente: '#C3BCF5', ocupado: '#FF9E85', invisivel: '#D3D8E8' },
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
    if (no < 2) return COR.madeiraClara;
    if (no < 3.2) return COR.cerne;
    const onda = x + Math.round(1.3 * Math.sin(y / 4.5) + 4 / (no + 1));
    const veio = ((onda % 5) + 5) % 5;
    if (veio === 0) return (y + onda * 3) % 13 < 11 ? COR.cerne : COR.madeira;
    if (veio === 2 && (y + onda * 7) % 12 < 4) return COR.madeiraClara;
    return COR.madeira;
  }

  // nivel 0 = pele, 1 = metade madeira, 2 = rosto todo, 3 = árvore.
  function desenhar(ctx, { nivel = 0, expressao = 'normal', boca = 0, piscando = false } = {}) {
    const p = (x, y, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); };
    const r = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
    const mapa = (x0, y0, linhas, cores) => linhas.forEach((linha, y) => [...linha].forEach((c, x) => cores[c] && p(x0 + x, y0 + y, cores[c])));
    const sumiu = expressao === 'invisivel';
    const arvore = nivel >= 3 && !sumiu;

    ctx.clearRect(0, 0, L + 2 * FOLGA, A + 2 * FOLGA);
    ctx.save();
    ctx.translate(FOLGA, FOLGA);

    // Moletom
    const ombros = [[44, 13], [45, 9], [46, 7], [47, 6], [48, 5], [49, 5], [50, 4], [51, 4]];
    for (const [y, x] of ombros) {
      r(x, y, L - 2 * x, 1, COR.roxo);
      r(L - x - 7, y, 7, 1, COR.roxoEscuro);
    }
    r(14, 43, 20, 3, COR.roxoEscuro); // capuz
    r(10, 49, 1, 3, COR.roxoEscuro);
    if (sumiu) {
      r(14, 42, 20, 1, COR.roxo);
      r(16, 43, 16, 3, COR.tinta);
      r(18, 46, 12, 1, COR.tinta);
    } else {
      r(18, 40, 12, 6, nivel >= 1 ? COR.madeira : COR.pele);
      r(18, 41, 12, 2, nivel >= 1 ? COR.cerne : COR.peleSombra);
      r(16, 45, 16, 1, COR.tinta);
      r(17, 46, 14, 1, COR.roxo);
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
          if (!ehMadeira && x > L - x0 - 4) c = COR.peleSombra;
          p(x, y, c);
        }
        p(x0 - 1, y, COR.tinta);
        p(L - x0, y, COR.tinta);
      }
      r(19, 42, 10, 1, COR.tinta);

      // Cabelo, ou copa da árvore
      if (!arvore) {
        // Volume dos lados, até encostar no fone
        for (const x of [11, 32]) r(x, 9, 5, 2, COR.tinta);
        for (const x of [11, 34]) r(x, 11, 3, 4, COR.tinta);
        for (const x of [11, 35]) r(x, 15, 2, 4, COR.tinta);
        r(12, 8, 7, 1, COR.tinta); r(30, 8, 6, 1, COR.tinta); p(17, 7, COR.tinta);
        const cabelo = [[7, 18, 13], [8, 15, 19], [9, 14, 21], [10, 13, 22], [11, 12, 24], [12, 12, 24], [13, 12, 24], [14, 12, 9], [15, 12, 7], [16, 12, 5], [17, 12, 3], [18, 12, 2], [19, 12, 2]];
        for (const [y, x, w] of cabelo) r(x, y, w, 1, COR.tinta);
        r(24, 14, 4, 1, COR.tinta); r(30, 14, 6, 1, COR.tinta); r(32, 15, 4, 1, COR.tinta); r(33, 16, 3, 1, COR.tinta); r(34, 17, 2, 3, COR.tinta);
        r(19, 9, 6, 1, COR.roxoEscuro); r(17, 10, 4, 1, COR.roxoEscuro);
        if (nivel === 2) mapa(29, 1, ['..gG.', '.gGg.', '..mg.', '..m..', '..m..', '..m..', '..m..'], { g: COR.verde, G: COR.verdeClaro, m: COR.cerne });
      } else {
        const copa = [[4, 18, 11], [5, 14, 19], [6, 12, 23], [7, 10, 27], [8, 9, 30], [9, 8, 31], [10, 8, 32], [11, 8, 32], [12, 9, 31], [13, 9, 29], [14, 10, 12], [14, 25, 13], [15, 11, 7], [15, 32, 6], [16, 12, 4], [16, 34, 3]];
        for (const [y, x, w] of copa) for (let i = x; i < x + w; i++) {
          const v = (i * 7 + y * 13 + ((i * y) % 5) * 3) % 12;
          p(i, y, v < 3 ? COR.verdeClaro : v === 11 ? COR.tinta : COR.verde);
        }
        for (const [y, x, w] of copa) { p(x - 1, y, COR.tinta); p(x + w, y, COR.tinta); }
        // Cogumelo e broto na bochecha
        mapa(34, 32, ['.rrr.', 'rbrrb', '.ccc.'], { r: COR.coral, b: COR.branco, c: COR.branco });
      }
    }

    // Fone de ouvido
    const arco = [[4, 17, 14], [5, 13, 4], [5, 31, 4], [6, 11, 3], [6, 34, 3], [7, 10, 2], [7, 36, 2]];
    const dy = arvore ? -1 : 0;
    if (!arvore) for (const [y, x, w] of arco) { r(x, y + dy, w, 1, COR.branco); r(x, y + 1 + dy, w, 1, COR.lilas); }
    if (!arvore) { r(9, 8, 2, 12, COR.branco); r(37, 8, 2, 12, COR.lilas); }
    else { r(9, 17, 2, 3, COR.branco); r(37, 17, 2, 3, COR.lilas); }
    for (const x of [7, 36]) {
      r(x, 20, 5, 11, COR.tinta);
      r(x + 1, 19, 3, 13, COR.tinta);
      r(x + 1, 21, 3, 9, COR.coral);
      r(x + (x < 24 ? 3 : 1), 21, 1, 9, COR.coralEscuro);
    }
    // Microfone
    r(9, 32, 1, 3, COR.tinta); r(10, 35, 2, 1, COR.tinta); r(12, 36, 3, 1, COR.tinta);
    r(15, 35, 4, 3, COR.tinta); r(16, 36, 2, 1, COR.coral);

    if (sumiu) return contornar(ctx);

    // Rosto
    const traco = nivel >= 2 ? COR.tinta : COR.cerne;
    const olhos = (px, py) => {
      for (const x of [16, 27]) {
        if (piscando || expressao === 'dormindo') { r(x, 25, 5, 1, COR.tinta); if (expressao === 'dormindo') { p(x, 24, COR.tinta); p(x + 4, 24, COR.tinta); } continue; }
        r(x, 21, 5, 6, COR.tinta);
        r(x, 22, 5, 4, COR.branco);
        r(x + 1, 21, 3, 6, COR.branco);
        p(x + 1, 21, COR.tinta); p(x + 3, 21, COR.tinta); p(x + 2, 21, COR.tinta);
        r(x + px, py, 2, 3, COR.tinta);
        p(x + px, py, COR.roxo);
      }
    };
    const sobrancelhas = (e, d) => { for (const [x, y, w] of [...e, ...d]) r(x, y, w, 1, arvore ? COR.verde : COR.tinta); };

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
      mapa(14, 28, ['.b.', '.b.', 'bcb', 'bcb', '.b.'], { b: COR.roxo, c: COR.branco }); // suor
    } else if (nivel === 2) {
      olhos(2, 23);
      sobrancelhas([[16, 19, 5]], [[27, 16, 3], [30, 17, 2], [26, 17, 1]]); // uma sobrancelha erguida
      r(16, 21, 5, 2, corDaMadeira(17, 30)); r(16, 22, 5, 1, COR.tinta);
    } else {
      // Óculos escuros: nada mais a declarar.
      r(14, 20, 20, 1, COR.tinta);
      r(15, 21, 8, 4, COR.tinta); r(16, 25, 6, 1, COR.tinta);
      r(25, 21, 8, 4, COR.tinta); r(26, 25, 6, 1, COR.tinta);
      p(17, 22, COR.branco); p(18, 22, COR.branco); p(17, 23, COR.branco);
      p(27, 22, COR.branco); p(28, 22, COR.branco); p(27, 23, COR.branco);
    }

    // Nariz (vira um galhinho quando o rosto é de madeira)
    if (nivel >= 2) {
      r(23, 26, 3, 3, COR.madeiraClara); r(23, 29, 3, 1, COR.cerne); p(24, 27, COR.cerne); r(26, 26, 1, 3, COR.cerne);
    } else {
      r(24, 25, 1, 3, COR.peleSombra); r(22, 28, 3, 1, COR.madeira);
    }

    // Boca: 0 fechada, 1 meio aberta, 2 aberta
    if (boca) {
      const h = boca === 2 ? 4 : 2;
      r(20, 32, 9, h + 1, COR.tinta);
      r(21, 32, 7, 1, COR.branco);
      if (boca === 2) r(22, 35, 5, 1, COR.coral);
    } else if (expressao === 'bravo') {
      r(20, 33, 9, 1, traco); p(19, 34, traco); p(29, 34, traco);
    } else if (expressao === 'dormindo') {
      r(23, 33, 3, 2, COR.tinta);
    } else if (nivel === 0) {
      r(20, 34, 8, 1, traco); p(19, 33, traco); p(28, 33, traco);
    } else if (nivel === 1) {
      mapa(19, 33, ['.xx..xx..', 'x..xx..xx'], { x: COR.tinta }); // boca tremida
    } else {
      // sorriso de canto
      r(20, 34, 7, 1, COR.tinta); r(26, 33, 3, 1, COR.tinta); p(29, 32, COR.tinta);
      if (nivel === 2) r(21, 33, 5, 1, COR.branco);
    }

    if (expressao === 'dormindo') {
      mapa(41, 8, ['zzzzz', '...z.', '..z..', '.z...', 'zzzzz'], { z: COR.tinta });
      mapa(45, 1, ['zzzz', '..z.', '.z..', 'zzzz'], { z: COR.tinta });
    }
    // Passarinho que resolveu morar ali
    if (arvore) mapa(26, 0, ['..aa..', '.apaa.', 'raaaaa', '.aaaam', '..aam.'], { a: COR.amarelo, p: COR.tinta, r: COR.coral, m: COR.madeira });
    contornar(ctx);
  }

  // Fecha o desenho com uma linha escura em volta, para ele se destacar sobre qualquer cor de página.
  function contornar(ctx) {
    ctx.restore();
    const w = L + 2 * FOLGA;
    const h = A + 2 * FOLGA;
    const { data } = ctx.getImageData(0, 0, w, h);
    const TINTA = parseInt(COR.tinta.slice(1, 3), 16);
    const pixel = (x, y) => (y * w + x) * 4;
    const dentro = (x, y) => x >= 0 && y >= 0 && x < w && y < h;
    const cheio = (x, y) => dentro(x, y) && data[pixel(x, y) + 3] > 0;
    const colorido = (x, y) => cheio(x, y) && data[pixel(x, y)] !== TINTA; // o que já é escuro não precisa de contorno
    ctx.fillStyle = COR.tinta;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (cheio(x, y)) continue;
      const vizinhos = [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]];
      if (vizinhos.some(([a, b]) => colorido(a, b)) || vizinhos.every(([a, b]) => cheio(a, b))) ctx.fillRect(x, y, 1, 1);
    }
  }

  // A mesa: uma tábua que se repete para os lados sem emenda aparente.
  const TABUA = { largura: 160, altura: 56 };
  function desenharTabua(ctx) {
    const { largura, altura } = TABUA;
    const volta = (x, vezes, fase) => Math.sin((x / largura) * Math.PI * 2 * vezes + fase);
    for (let y = 0; y < altura; y++) for (let x = 0; x < largura; x++) {
      let c = COR.madeiraClara;
      if (y === 0) c = COR.tinta;
      else if (y <= 2) c = COR.pele;
      else if (y === 3) c = COR.madeira;
      else {
        const onda = y + Math.round(1.4 * volta(x, 2, 0) + 0.9 * volta(x, 5, y / 9));
        const falha = (x + onda * 37) % 80;
        if (onda % 4 === 0 && falha > 14) c = COR.veio;
      }
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  raiz.CARA = { desenhar, desenharTabua, COR, FUNDOS, TABUA, LARGURA: L + 2 * FOLGA, ALTURA: A + 2 * FOLGA };
})(self);
