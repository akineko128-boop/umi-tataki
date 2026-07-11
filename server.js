// 動作確認用の簡易静的サーバー (外部依存なし)
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const PORT = 8644;
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml' };

const SPRITE_DIR = path.join(ROOT, 'assets', 'sprites');
fs.mkdirSync(SPRITE_DIR, { recursive: true });

http.createServer((req, res) => {
  // 切り出しツール (extract.html) からのスプライト保存
  if (req.method === 'POST' && req.url === '/save') {
    let body = '';
    req.on('data', c => { body += c; });
    req.on('end', () => {
      try {
        const { name, data } = JSON.parse(body);
        if (!/^[a-z0-9_-]+$/.test(name)) throw new Error('bad name');
        const b64 = data.replace(/^data:image\/png;base64,/, '');
        fs.writeFileSync(path.join(SPRITE_DIR, name + '.png'), Buffer.from(b64, 'base64'));
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end('{"ok":true}');
      } catch (e) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: false, error: String(e.message) }));
      }
    });
    return;
  }
  const urlPath = decodeURIComponent(req.url.split('?')[0]);
  const rel = urlPath === '/' ? 'index.html' : urlPath.slice(1);
  const file = path.join(ROOT, rel);
  if (!file.startsWith(ROOT)) { res.writeHead(403); res.end(); return; }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); res.end('Not Found'); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
    res.end(data);
  });
}).listen(PORT, () => console.log('umi-tataki server on http://localhost:' + PORT));
