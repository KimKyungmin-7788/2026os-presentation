// 미리보기와 같은 요소로 편집 가능한 PPTX를 만든다.
// 실행: PPTXGENJS=<pptxgenjs 폴더> node export-pptx.mjs <저장 경로>
import { createRequire } from 'node:module';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import { items } from './capture.mjs';

const require = createRequire(import.meta.url);
const PptxGenJS = require(process.env.PPTXGENJS || 'pptxgenjs');
const FONT = bold => `학교안심 바른돋움 ${bold ? 'B' : 'R'}`;
const inch = px => px / 96;
const hex = c => c.replace('#', '').toUpperCase();
const at = p => ({ x: inch(p.left), y: inch(p.top), w: inch(p.width), h: inch(p.height) });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'booklet-img-'));

// 미리보기의 '채우기' 사진은 칸 비율로 미리 자른다.
let count = 0;
function cover(file, w, h) {
  const out = path.join(tmp, `${count++}.jpg`);
  execFileSync('python3', ['-c', `
import sys
from PIL import Image
f,o,w,h=sys.argv[1],sys.argv[2],float(sys.argv[3]),float(sys.argv[4])
im=Image.open(f).convert('RGB');W,H=im.size;r=w/h
cw,ch=(W,W/r) if W/H<r else (H*r,H)
im.crop((round((W-cw)/2),round((H-ch)/2),round((W+cw)/2),round((H+ch)/2))).save(o,quality=93)`, file, out, w, h]);
  return out;
}

const pres = new PptxGenJS();
pres.defineLayout({ name: 'BOOKLET', width: inch(1280), height: inch(720) });
pres.layout = 'BOOKLET';
pres.title = '강릉오성학교 AI 하이터치 수업 연구회 성과보고';
pres.theme = { headFontFace: FONT(true), bodyFontFace: FONT(false) };
for (const [name, size, color] of [['제목', 33, '163440'], ['강조 제목', 37.5, '0F6B70']])
  pres.defineSlideMaster({ title: name, background: { color: 'FFFFFF' }, objects: [{ placeholder: { options: {
    name: 'title', type: 'title', ...at({ left: 88, top: 76, width: 1110, height: 60 }), fontFace: FONT(true), fontSize: size, color, margin: 0, align: 'left', valign: 'top' }, text: '' } }] });

items.forEach((slide, i) => {
  const title = slide.els.find(e => e.name === '제목');
  const s = pres.addSlide(title ? { masterName: title.text.style.fontSize > 44 ? '강조 제목' : '제목' } : undefined);
  slide.els.forEach((e, k) => {
    const objectName = `${e.name || e.alt || '요소'} ${k + 1}`;
    if (e.kind === 'image') {
      const p = e.position;
      s.addImage({ path: e.fit === 'cover' ? cover(e.path, p.width, p.height) : e.path, ...at(p), altText: e.alt, objectName });
    } else if (e.kind === 'table') {
      s.addTable(e.values.map((row, r) => row.map((v, c) => {
        const cell = e.cells[`${r},${c}`], st = cell.text.style;
        return { text: v, options: { fill: { color: hex(cell.fill) }, fontFace: FONT(st.bold), fontSize: st.fontSize * .75, color: hex(st.color), valign: 'middle', margin: [0, 0.08, 0, 0.14] } };
      })), { x: inch(e.left), y: inch(e.top), w: inch(e.width), colW: e.columnWidths.map(inch), rowH: e.rowsMeta.map(m => inch(m.height)), border: { type: 'none' }, objectName });
    } else if (e.geometry === 'rect') {
      s.addShape('rect', { ...at(e.position), fill: { color: hex(e.fill) }, line: { type: 'none' }, objectName });
    } else if (e.name === '제목') {
      s.addText(e.text.value, { placeholder: 'title' });
    } else {
      const st = e.text.style;
      s.addText(e.text.value, { ...at(e.position), isTextBox: true, margin: 0, wrap: false, align: 'left', valign: 'top', fontFace: FONT(st.bold), fontSize: st.fontSize * .75, color: hex(st.color), lineSpacing: st.fontSize * .9, objectName });
    }
  });
});
await pres.writeFile({ fileName: process.argv[2] });
fs.rmSync(tmp, { recursive: true });
console.log(items.length + '장');
