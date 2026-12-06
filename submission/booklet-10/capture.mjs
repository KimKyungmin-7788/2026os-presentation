// build-booklet.mjs의 build()를 실행해 장별 요소 목록을 돌려준다. preview.mjs와 export-pptx.mjs가 함께 쓴다.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from './build-booklet.mjs';

export const ROOT = fileURLToPath(new URL('.', import.meta.url));

// build()가 요구하는 글꼴 등록 모듈만 빈 모듈로 대신한다. 글꼴은 CSS로 불러온다.
const modules = fs.mkdtempSync(path.join(os.tmpdir(), 'booklet-'));
fs.mkdirSync(path.join(modules, '@oai/artifact-tool'), { recursive: true });
fs.writeFileSync(path.join(modules, '@oai/artifact-tool/package.json'), '{}');
const skia = path.join(modules, '@oai/artifact-tool/node_modules/skia-canvas');
fs.mkdirSync(skia, { recursive: true });
fs.writeFileSync(path.join(skia, 'index.js'), 'exports.FontLibrary={use(){},has(){return true}};');

export const items = [];
const presentation = { slides: { items, add() {
  const els = [];
  const slide = {
    els, background: {}, speakerNotes: {},
    shapes: { add(o) { const el = { kind: 'text', ...o }; els.push(el);
      let value = '', style = {};
      Object.defineProperty(el, 'text', { get: () => ({ get value() { return value; }, get style() { return style; }, set style(v) { style = v; } }), set: v => { value = v; } });
      return el; } },
    images: { add(o) { els.push({ kind: 'image', ...o }); } },
    tables: { add(o) { const cells = {}; const el = { kind: 'table', ...o, cells, rowsMeta: Array.from({ length: o.rows }, () => ({})) };
      els.push(el);
      return { borders: { assign() {} }, rows: el.rowsMeta, getCell: (r, c) => cells[`${r},${c}`] ??= { text: {} } }; } },
  };
  items.push(slide);
  return slide;
} } };
await build({ presentation, input: { runtimeNodeModules: modules, begin: 1, end: 10 } });
fs.rmSync(modules, { recursive: true });

