// 발표 대본 작업 화면. 실행: node tools/workbench/server.mjs → http://127.0.0.1:4820
// 화면에서 쓴 내용은 data.json에 자동 저장된다. 이 컴퓨터 안에서만 연다.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const DATA = path.join(DIR, 'data.json');
const FONTS = path.join(DIR, '../../submission/booklet-10/public/fonts');
const types = { '.html': 'text/html; charset=utf-8', '.otf': 'font/otf', '.json': 'application/json; charset=utf-8' };

http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/data' && req.method === 'GET') {
    res.writeHead(200, { 'content-type': types['.json'], 'cache-control': 'no-store' });
    return res.end(fs.readFileSync(DATA));
  }
  const m = url.pathname.match(/^\/slide\/(\d+)$/);
  if (m && req.method === 'POST') {
    let body = '';
    req.on('data', c => { body += c; if (body.length > 2e6) req.destroy(); });
    return req.on('end', () => {
      try {
        const next = JSON.parse(body), cur = JSON.parse(fs.readFileSync(DATA, 'utf8')), slide = cur.slides[m[1]];
        if (!slide) throw new Error('no slide');
        for (const k of ['screen', 'script', 'memo']) if (typeof next[k] === 'string') slide[k] = next[k];
        slide.savedAt = new Date().toISOString(); cur.current = Number(m[1]);
        fs.writeFileSync(DATA, JSON.stringify(cur, null, 2));
        res.writeHead(200, { 'content-type': types['.json'] }); res.end(JSON.stringify({ savedAt: slide.savedAt }));
      } catch { res.writeHead(400); res.end(); }
    });
  }
  const file = url.pathname === '/' ? path.join(DIR, 'index.html') : url.pathname.startsWith('/fonts/') ? path.join(FONTS, path.basename(url.pathname)) : null;
  if (!file || !fs.existsSync(file)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
}).listen(4820, '127.0.0.1', () => console.log('http://127.0.0.1:4820'));
