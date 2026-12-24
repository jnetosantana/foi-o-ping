// Servidor mínimo para testar no computador: node servidor.js
// O site em si não precisa dele; no GitHub Pages os arquivos são servidos direto.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const TIPOS = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.ttf': 'font/ttf', '.woff2': 'font/woff2', '.png': 'image/png' };
const PORTA = process.env.PORT || 4187;

http.createServer((req, res) => {
  let pedido;
  try { pedido = decodeURIComponent(req.url.split('?')[0]); } catch { pedido = '/'; }
  const arquivo = path.join(__dirname, pedido.endsWith('/') ? `${pedido}index.html` : pedido);
  const tipo = TIPOS[path.extname(arquivo)];
  if (!tipo || !arquivo.startsWith(__dirname + path.sep)) return res.writeHead(404).end();
  fs.readFile(arquivo, (erro, dados) => {
    if (erro) return res.writeHead(404).end();
    res.writeHead(200, { 'Content-Type': tipo, 'Cache-Control': 'no-store' }).end(dados);
  });
}).listen(PORTA, '127.0.0.1', () => console.log(`Abra http://localhost:${PORTA}`));
