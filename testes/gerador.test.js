// Rode com: node --test
const test = require('node:test');
const assert = require('node:assert/strict');
const { NIVEIS, SITUACOES, STATUS, LIMITE_STATUS } = require('../js/desculpas.js');
const G = require('../js/gerador.js');

const SEMENTES = Array.from({ length: 60 }, (_, i) => (i * 36284317 + 11) % 36 ** 6);

function* todasAsDesculpas() {
  for (const s of SITUACOES)
    for (let n = 0; n < s.niveis.length; n++)
      for (let i = 0; i < s.niveis[n].length; i++) yield [s.id, n, i];
}

test('toda situação tem os quatro níveis, com pelo menos quatro desculpas em cada', () => {
  for (const s of SITUACOES) {
    assert.equal(s.niveis.length, NIVEIS.length, s.id);
    s.niveis.forEach((lista, n) => assert.ok(lista.length >= 4, `${s.id} nível ${n + 1}`));
  }
});

test('nenhum texto sai com colchete ou trecho sem trocar', () => {
  for (const [id, n, i] of todasAsDesculpas())
    for (const semente of SEMENTES) {
      const d = G.montarDesculpa(id, n, i, semente);
      for (const campo of [d.codigo, d.texto, d.resposta]) assert.doesNotMatch(campo, /[[\]$|]|undefined/, `${d.protocolo}: ${campo}`);
    }
});

test('número repetido no código e na frase é o mesmo', () => {
  for (const semente of SEMENTES) {
    const d = G.montarDesculpa('lag', 0, 0, semente);
    assert.ok(d.texto.includes(d.codigo.match(/\d+/)[0]), `${d.codigo} / ${d.texto}`);
  }
});

test('a chance de colar respeita a faixa do nível', () => {
  for (const [id, n, i] of todasAsDesculpas())
    for (const semente of SEMENTES) {
      const { chance } = G.montarDesculpa(id, n, i, semente);
      const [min, max] = NIVEIS[n].chance;
      assert.ok(chance >= min && chance <= max);
    }
});

test('o link abre exatamente a mesma desculpa', () => {
  for (const [id, n, i] of todasAsDesculpas())
    for (const semente of SEMENTES.slice(0, 8)) {
      const d = G.montarDesculpa(id, n, i, semente);
      assert.deepEqual(G.lerProtocolo(d.protocolo), d);
    }
});

test('protocolo inventado é recusado', () => {
  for (const ruim of ['', 'lag', 'lag-9-1-aaaaaa', 'lag-1-99-aaaaaa', 'xxx-1-1-aaaaaa', 'lag-1-1-<b>', '__proto__-1-1-aaaaaa', 'lag-1-1-aaaaaaa'])
    assert.equal(G.lerProtocolo(ruim), null, ruim);
});

test('todo status cabe no limite do Discord', () => {
  for (const estado of STATUS)
    estado.frases.forEach((_, i) => {
      for (const semente of SEMENTES) {
        const { texto } = G.montarStatus(estado.id, i, semente);
        assert.ok(texto.length <= LIMITE_STATUS, texto);
        assert.doesNotMatch(texto, /[[\]$|]|undefined/);
      }
    });
});

test('não repete desculpa antes de passar por todas', () => {
  const tirar = G.criarBaralho();
  const primeiras = Array.from({ length: 4 }, () => tirar('x', 4));
  assert.deepEqual([...primeiras].sort(), [0, 1, 2, 3]);
  assert.notEqual(tirar('x', 4), primeiras[3]);
});

test('não há desculpa nem código repetido', () => {
  const textos = SITUACOES.flatMap((s) => s.niveis.flat().map((d) => d.t));
  const codigos = SITUACOES.flatMap((s) => s.niveis.flat().map((d) => d.c));
  assert.equal(new Set(textos).size, textos.length);
  assert.equal(new Set(codigos).size, codigos.length);
});

test('links antigos continuam abrindo a mesma desculpa', () => {
  const antigos = {
    'crash-1-1-0000a1': 'ERR_GFX_STATE', 'lag-3-3-0000a1': 'ERR_POMBO_NA_FIBRA', 'atraso-4-4-k9x2f1': 'ERR_CAPIVARA',
    'mal-2-3-0000a1': 'ERR_MAO_FRIA', 'mudo-3-1-0000a1': 'ERR_ESCUTA_ATIVA', 'sair-4-2-0000a1': 'ERR_IDENTIDADE_SECRETA',
  };
  for (const [protocolo, codigo] of Object.entries(antigos)) assert.equal(G.lerProtocolo(protocolo).codigo, codigo, protocolo);
});

test('código, desculpa e resposta cabem na página e na imagem', () => {
  for (const [id, n, i] of todasAsDesculpas())
    for (const semente of SEMENTES) {
      const d = G.montarDesculpa(id, n, i, semente);
      assert.ok(d.codigo.length <= 26, `${d.protocolo}: ${d.codigo}`);
      assert.ok(d.texto.length <= 115, `${d.protocolo}: ${d.texto}`);
      assert.ok(d.resposta.length <= 85, `${d.protocolo}: ${d.resposta}`);
    }
});
