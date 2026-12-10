// 발표 대본 작업 화면. 실행: node tools/workbench/server.mjs → http://127.0.0.1:4820 (상상 작업대: /brain)
// 화면에서 쓴 내용은 data.json에 자동 저장된다. 이 컴퓨터 안에서만 연다.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const DATA = path.join(DIR, 'data.json');
const FONTS = path.join(DIR, '../../submission/booklet-10/public/fonts');
// 상상 작업대(/brain): 장마다 생각나는 대로 쓴 글·장면 순서를 brainstorm.json에 저장한다.
// 대본·화면 문구·목표 시간은 content/SLIDE_SCRIPT.md, 장의 역할은 SLIDE_OUTLINE.md에서 매번 새로 읽는다.
const BRAIN = path.join(DIR, 'brainstorm.json');
const CONTENT = path.join(DIR, '../../content');
const PUB = path.join(DIR, '../../presentation/public');
const readBrain = () => fs.existsSync(BRAIN) ? JSON.parse(fs.readFileSync(BRAIN, 'utf8')) : { current: 1, slides: {} };
function brainData() {
  const md = fs.readFileSync(path.join(CONTENT, 'SLIDE_SCRIPT.md'), 'utf8');
  const outline = fs.readFileSync(path.join(CONTENT, 'SLIDE_OUTLINE.md'), 'utf8');
  const store = readBrain(), slides = [];
  let part = '';
  for (const blk of md.split(/^(?=## |### )/m)) {
    const h2 = blk.match(/^## (.*)/); if (h2) { part = h2[1].trim(); continue; }
    const h = blk.match(/^### (\d+)\. (.*)/); if (!h) continue;
    const n = +h[1], time = (md.match(new RegExp(`^\\| ${n} \\| [^|]*\\| [^|]*\\| (\\d+):(\\d+) \\|`, 'm')) || []);
    slides.push({
      n, title: h[2].trim(), part,
      role: ((outline.match(new RegExp(`^\\| ${n} \\| [^|]*\\| ([^|]*) \\|`, 'm')) || [])[1] || '').trim(),
      target: time[1] ? +time[1] * 60 + +time[2] : 0,
      screen: ((blk.match(/\*\*화면 문구:\*\* (.*)/) || [])[1] || '').trim(),
      demo: ((blk.match(/\*\*시연 [^*]*\*\*\s*(.*)/) || [])[0] || '').replace(/\*\*/g, '').trim(),
      script: ((blk.match(/\*\*발표 대본[^*]*\*\*\n([\s\S]*?)\n\*\*(?:근거|화면·애니메이션)/) || [])[1] || '').trim(),
      ...(store.slides[n] || {})
    });
  }
  return { current: store.current || 1, slides };
}
const types = { '.html': 'text/html; charset=utf-8', '.otf': 'font/otf', '.json': 'application/json; charset=utf-8', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml' };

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
  if (url.pathname === '/brain/data' && req.method === 'GET') {
    res.writeHead(200, { 'content-type': types['.json'], 'cache-control': 'no-store' });
    return res.end(JSON.stringify(brainData()));
  }
  const ar = url.pathname.match(/^\/brain\/(\d+)\/archive$/);
  if (ar && req.method === 'POST') {
    // 반영이 끝난 메모를 '지난 입력'으로 옮기고 입력 칸을 비운다
    const store = readBrain(), s = store.slides[ar[1]] ||= {};
    const has = (s.brain || '').trim() || (s.beats || []).some(x => x.say || x.show);
    if (has) (s.past ||= []).unshift({ brain: s.brain || '', beats: s.beats || [], savedAt: s.savedAt || null, doneAt: new Date().toISOString() });
    s.brain = ''; s.beats = []; s.savedAt = new Date().toISOString();
    fs.writeFileSync(BRAIN, JSON.stringify(store, null, 2));
    res.writeHead(200, { 'content-type': types['.json'] }); return res.end(JSON.stringify(s));
  }
  const b = url.pathname.match(/^\/brain\/(\d+)$/);
  if (b && req.method === 'POST') {
    let body = '';
    req.on('data', c => { body += c; if (body.length > 8e6) req.destroy(); });
    return req.on('end', () => {
      try {
        const next = JSON.parse(body), store = readBrain(), s = store.slides[b[1]] ||= {};
        if (typeof next.brain === 'string') s.brain = next.brain;
        if (Array.isArray(next.beats)) s.beats = next.beats.map(x => ({ say: String(x.say || ''), show: String(x.show || '') }));
        s.savedAt = new Date().toISOString(); store.current = Number(b[1]);
        fs.writeFileSync(BRAIN, JSON.stringify(store, null, 2));
        res.writeHead(200, { 'content-type': types['.json'] }); res.end(JSON.stringify({ savedAt: s.savedAt }));
      } catch { res.writeHead(400); res.end(); }
    });
  }
  const file = url.pathname === '/' ? path.join(DIR, 'index.html') : url.pathname === '/brain' ? path.join(DIR, 'brainstorm.html') : url.pathname === '/old-deck' ? path.join(DIR, 'old-deck.html') : url.pathname.startsWith('/public/') && !url.pathname.includes('..') ? path.join(PUB, decodeURIComponent(url.pathname.slice(8))) : url.pathname.startsWith('/fonts/') ? path.join(FONTS, path.basename(url.pathname)) : null;
  if (!file || !fs.existsSync(file)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-cache' });
  fs.createReadStream(file).pipe(res);
}).listen(4820, '127.0.0.1', () => console.log('http://127.0.0.1:4820'));
