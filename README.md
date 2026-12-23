# Foi o ping

Gerador de desculpas técnicas para quando o jogo fecha, o ping sobe ou você atrasa na call. Também faz status para o Discord.

**[Abrir o Foi o ping](https://jnetosantana.github.io/foi-o-ping/)**

![O personagem vai virando madeira conforme a desculpa fica mais cara de pau](imagens/demo.gif)

## Como usar

1. Escolha o que aconteceu: o jogo fechou, deu lag, atrasei na call, joguei mal, não respondi ou preciso sair.
2. Ajuste a cara de pau. Ela vai de "Quase verdade" a "Madeira maciça", e o seu rosto acompanha.
3. Copie o texto, a imagem ou o link e mande no grupo.

Toda desculpa vem com a chance de colar e com o que responder se alguém duvidar. Quem abre o link vê exatamente a mesma desculpa, confirmada pelo sistema.

## O que tem por trás

- **Nenhuma biblioteca.** HTML, CSS e JavaScript puros. Não tem servidor, cadastro nem rastreamento, e nada do que você faz sai do navegador.
- **Fonte própria.** As letras foram desenhadas pixel por pixel em [`fonte/letras.js`](fonte/letras.js), e [`fonte/montar.js`](fonte/montar.js) escreve o arquivo TrueType byte por byte.
- **16 cores.** O site inteiro usa só 16 das 64 cores da placa de vídeo EGA, de 1984.
- **Personagem em código.** Os quatro estágios de madeira e as expressões do modo Discord são desenhados numa tela de 48 x 52 pixels, em [`js/cara.js`](js/cara.js).
- **Link sem banco de dados.** Um código como `lag-3-3-0000a1` guarda a situação, o nível, a frase e a semente do sorteio. Com ele, qualquer navegador remonta a mesma desculpa.
- **Alguns erros são reais.** `ERR_GFX_STATE`, `0x887A0006` e `0xC0000005` existem. `ERR_POMBO_NA_FIBRA`, por enquanto, não.

## Mande a sua desculpa

São 96 desculpas e 40 status, todos em [`js/desculpas.js`](js/desculpas.js). Para adicionar uma, coloque no **fim** da lista do nível certo, para não mudar os links já compartilhados:

```js
{ c: 'ERR_POMBO_NA_FIBRA', t: 'Um pombo pousou na fibra. Estou esperando ele terminar.', r: 'Terminar o quê, eu não perguntei.' },
```

`c` é o código do erro, `t` é a desculpa e `r` é a resposta para quem duvidar. Dá para variar o texto com `[isto|aquilo]` e `[#3-9]` (um número de 3 a 9).

## Rodar no seu computador

Abra o `index.html` no navegador. Se preferir um endereço local, use o Node.js:

```
node servidor.js
```

Para conferir as frases e os links, `node --test`. Para refazer a fonte depois de mudar uma letra, `node fonte/montar.js`.
