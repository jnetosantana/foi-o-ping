// Transforma os desenhos de letras.js em arquivos de fonte de verdade (TrueType), sem nenhuma
// biblioteca. Rode com: node fonte/montar.js
const fs = require('node:fs');
const path = require('node:path');
const { todas } = require('./letras.js');

const P = 128;           // tamanho de um pixel, em unidades da fonte
const EM = 12 * P;       // 12 pixels de altura: font-size 24px deixa cada pixel com 2px exatos
const SOBE = 10 * P;
const DESCE = 2 * P;
const TOPO = 7;          // a linha 0 do desenho fica 7 pixels acima da linha de base

// Contorna os pixels acesos. Cada pixel soma suas quatro bordas; bordas entre dois pixels
// vizinhos se anulam, e o que sobra é o contorno, já com os furos no sentido contrário.
function contornos(pixels) {
  const acesos = new Set(pixels.map(([x, y]) => `${x},${y}`));
  const saidas = new Map();
  const borda = (x0, y0, x1, y1) => {
    const k = `${x0},${y0}`;
    if (!saidas.has(k)) saidas.set(k, []);
    saidas.get(k).push([x1, y1]);
  };
  for (const [x, linha] of pixels) {
    const y = TOPO - linha - 1;
    const tem = (dx, dl) => acesos.has(`${x + dx},${linha + dl}`);
    if (!tem(-1, 0)) borda(x, y, x, y + 1);
    if (!tem(0, -1)) borda(x, y + 1, x + 1, y + 1);
    if (!tem(1, 0)) borda(x + 1, y + 1, x + 1, y);
    if (!tem(0, 1)) borda(x + 1, y, x, y);
  }
  const voltas = [];
  while (saidas.size) {
    const inicio = saidas.keys().next().value;
    let atual = inicio.split(',').map(Number);
    let vindo = null;
    const volta = [];
    do {
      const k = atual.join(',');
      const opcoes = saidas.get(k);
      // Quando dois pixels se tocam só pela ponta, vira sempre para o mesmo lado (direita).
      let i = 0;
      if (opcoes.length > 1 && vindo) {
        i = opcoes.findIndex(([x, y]) => vindo[0] * (y - atual[1]) - vindo[1] * (x - atual[0]) < 0);
        if (i < 0) i = 0;
      }
      const [prox] = opcoes.splice(i, 1);
      if (!opcoes.length) saidas.delete(k);
      const rumo = [prox[0] - atual[0], prox[1] - atual[1]];
      if (!vindo || rumo[0] !== vindo[0] || rumo[1] !== vindo[1]) volta.push(atual);
      vindo = rumo;
      atual = prox;
    } while (atual.join(',') !== inicio);
    voltas.push(volta.map(([x, y]) => [x * P, y * P]));
  }
  return voltas;
}

const u16 = (...v) => { const b = Buffer.alloc(v.length * 2); v.forEach((n, i) => b.writeUInt16BE(n & 0xffff, i * 2)); return b; };
const u32 = (...v) => { const b = Buffer.alloc(v.length * 4); v.forEach((n, i) => b.writeUInt32BE(n >>> 0, i * 4)); return b; };
const alinhar = (b) => Buffer.concat([b, Buffer.alloc((4 - (b.length % 4)) % 4)]);

function desenhoTTF(voltas) {
  if (!voltas.length) return { bytes: Buffer.alloc(0), caixa: [0, 0, 0, 0], pontos: 0, voltas: 0 };
  const pontos = voltas.flat();
  const xs = pontos.map((p) => p[0]);
  const ys = pontos.map((p) => p[1]);
  const caixa = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  let fim = -1;
  const fins = voltas.map((v) => (fim += v.length));
  const deltas = (lista) => u16(...lista.map((n, i) => n - (i ? lista[i - 1] : 0)));
  const bytes = alinhar(Buffer.concat([
    u16(voltas.length, ...caixa), u16(...fins), u16(0),
    Buffer.alloc(pontos.length, 0x01), deltas(xs), deltas(ys),
  ]));
  return { bytes, caixa, pontos: pontos.length, voltas: voltas.length };
}

function montar({ estilo, peso, negrito }) {
  const letras = todas();
  const lista = [{ codigo: null, ...letras['□'] }];
  for (const [letra, desenho] of Object.entries(letras)) if (letra !== '□') lista.push({ codigo: letra.codePointAt(0), ...desenho });
  lista.sort((a, b) => (a.codigo ?? -1) - (b.codigo ?? -1));

  const glifos = lista.map((g) => {
    let { pixels, largura } = g;
    if (negrito && pixels.length) {
      const unicos = new Map();
      for (const [x, y] of pixels) for (const dx of [0, 1]) unicos.set(`${x + dx},${y}`, [x + dx, y]);
      pixels = [...unicos.values()];
      largura += 1;
    }
    return { ...g, avanco: (largura + 1) * P, ...desenhoTTF(contornos(pixels)) };
  });

  const locais = [0];
  for (const g of glifos) locais.push(locais.at(-1) + g.bytes.length);
  const cheios = glifos.filter((g) => g.pontos);
  const caixa = [0, 1, 2, 3].map((i) => (i < 2 ? Math.min : Math.max)(...cheios.map((g) => g.caixa[i])));
  const maiorAvanco = Math.max(...glifos.map((g) => g.avanco));

  // cmap formato 4: um trecho para cada sequência de códigos seguidos.
  const trechos = [];
  glifos.forEach((g, i) => {
    if (g.codigo === null) return;
    const ultimo = trechos.at(-1);
    if (ultimo && ultimo.fim === g.codigo - 1) ultimo.fim = g.codigo;
    else trechos.push({ ini: g.codigo, fim: g.codigo, glifo: i });
  });
  trechos.push({ ini: 0xffff, fim: 0xffff, glifo: 0 });
  const n = trechos.length;
  const pot = Math.floor(Math.log2(n));
  const corpo = Buffer.concat([
    u16(n * 2, 2 * 2 ** pot, pot, 2 * n - 2 * 2 ** pot),
    u16(...trechos.map((t) => t.fim)), u16(0),
    u16(...trechos.map((t) => t.ini)),
    u16(...trechos.map((t) => (t.ini === 0xffff ? 1 : t.glifo - t.ini))),
    u16(...trechos.map(() => 0)),
  ]);
  const cmap = Buffer.concat([u16(0, 1, 3, 1), u32(12), u16(4, corpo.length + 6, 0), corpo]);

  const familia = 'Foi o Ping';
  const nomes = [[1, familia], [2, estilo], [3, `${familia} ${estilo} 1.0`], [4, `${familia} ${estilo}`], [5, 'Version 1.0'], [6, `FoiOPing-${estilo}`]];
  const textos = nomes.map(([, t]) => Buffer.from(t, 'utf16le').swap16());
  let pos = 0;
  const registros = nomes.map(([id], i) => { const r = u16(3, 1, 0x409, id, textos[i].length, pos); pos += textos[i].length; return r; });
  const name = Buffer.concat([u16(0, nomes.length, 6 + 12 * nomes.length), ...registros, ...textos]);

  const codigos = glifos.map((g) => g.codigo).filter((c) => c !== null);
  const tabelas = {
    'OS/2': Buffer.concat([
      u16(4, 5 * P, peso, 5, 0, 6 * P, 6 * P, 0, P, 6 * P, 6 * P, 0, 3 * P, P, 3 * P, 0),
      Buffer.alloc(10), u32(1, 0, 0, 0), Buffer.from('SNTN'),
      u16(negrito ? 0x20 : 0x40, Math.min(...codigos), Math.max(...codigos), SOBE, -DESCE, 0, SOBE, DESCE),
      u32(1, 0), u16(5 * P, 7 * P, 0, 32, 1),
    ]),
    cmap,
    glyf: Buffer.concat(glifos.map((g) => g.bytes)),
    head: Buffer.concat([u32(0x10000, 0x10000, 0, 0x5f0f3cf5), u16(0x0b, EM), Buffer.alloc(16), u16(...caixa, negrito ? 1 : 0, 8, 2, 1, 0)]),
    hhea: Buffer.concat([u32(0x10000), u16(SOBE, -DESCE, 0, maiorAvanco, 0, 0, caixa[2], 1, 0, 0, 0, 0, 0, 0, 0, glifos.length)]),
    hmtx: Buffer.concat(glifos.map((g) => u16(g.avanco, g.caixa[0]))),
    loca: u32(...locais),
    maxp: Buffer.concat([u32(0x10000), u16(glifos.length, Math.max(...glifos.map((g) => g.pontos)), Math.max(...glifos.map((g) => g.voltas)), 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0)]),
    name,
    post: Buffer.concat([u32(0x30000, 0), u16(-P, P), u32(0, 0, 0, 0, 0)]),
  };

  const soma = (b) => { const a = alinhar(b); let s = 0; for (let i = 0; i < a.length; i += 4) s = (s + a.readUInt32BE(i)) >>> 0; return s; };
  const nomesTab = Object.keys(tabelas).sort((a, b) => (a < b ? -1 : 1));
  const nt = nomesTab.length;
  const pt = Math.floor(Math.log2(nt));
  let deslocamento = 12 + 16 * nt;
  const indice = [];
  const partes = [];
  let posHead = 0;
  for (const nome of nomesTab) {
    const b = tabelas[nome];
    if (nome === 'head') posHead = deslocamento;
    indice.push(Buffer.from(nome.padEnd(4)), u32(soma(b), deslocamento, b.length));
    const a = alinhar(b);
    partes.push(a);
    deslocamento += a.length;
  }
  const arquivo = Buffer.concat([u32(0x10000), u16(nt, 16 * 2 ** pt, pt, 16 * nt - 16 * 2 ** pt), ...indice, ...partes]);
  arquivo.writeUInt32BE((0xb1b0afba - soma(arquivo)) >>> 0, posHead + 8);
  return { arquivo, total: codigos.length };
}

for (const [nome, opcoes] of [['foi-o-ping', { estilo: 'Regular', peso: 400 }], ['foi-o-ping-negrito', { estilo: 'Bold', peso: 700, negrito: true }]]) {
  const { arquivo, total } = montar(opcoes);
  fs.writeFileSync(path.join(__dirname, `${nome}.ttf`), arquivo);
  console.log(`${nome}.ttf: ${total} caracteres, ${(arquivo.length / 1024).toFixed(1)} KB`);
}
