// build-booklet.mjs의 내용을 그대로 읽어 preview.html을 만든다. 실행: node preview.mjs
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, items } from './capture.mjs';

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const css = (s) => `font-size:${s.fontSize}px;font-weight:${s.bold ? 700 : 400};color:${s.color};`;
const html = items.map((s, i) => `<section id="s${i + 1}"><h2>${i + 1}장</h2><div class="slide">${s.els.map(e => {
  if (e.kind === 'text') { const p = e.position;
    if (e.geometry === 'rect') return `<div class="ph" style="left:${p.left}px;top:${p.top}px;width:${p.width}px;height:${p.height}px;background:${e.fill};border:${e.line.width}px ${e.line.style} ${e.line.fill}"></div>`;
    return `<div class="t" style="left:${p.left}px;top:${p.top}px;width:${p.width}px;height:${p.height}px;${css(e.text.style)}">${esc(e.text.value)}</div>`; }
  if (e.kind === 'image') { const p = e.position;
    return `<img class="pic" src="${path.relative(ROOT, e.path)}?${fs.statSync(e.path).mtimeMs}" alt="${esc(e.alt)}" style="left:${p.left}px;top:${p.top}px;width:${p.width}px;height:${p.height}px">`; }
  return `<table style="left:${e.left}px;top:${e.top}px;width:${e.width}px"><colgroup>${e.columnWidths.map(w => `<col style="width:${w}px">`).join('')}</colgroup>${e.values.map((row, r) =>
    `<tr style="height:${e.rowsMeta[r].height}px">${row.map((v, c) => { const k = e.cells[`${r},${c}`], n = k.text.style.insets;
      return `<td style="background:${k.fill};padding:${n.top}px ${n.right}px ${n.bottom}px ${n.left}px;${css(k.text.style)}">${esc(v)}</td>`; }).join('')}</tr>`).join('')}</table>`;
}).join('')}</div></section>`).join('');

fs.writeFileSync(path.join(ROOT, 'preview.html'), `<!doctype html><html lang="ko"><meta charset="utf-8"><title>강릉오성학교 AI 하이터치 수업 연구회 성과보고</title>
<style>
${fs.readFileSync(path.join(ROOT, 'public/hakgyoansim.css'), 'utf8').replaceAll("url('fonts/", "url('public/fonts/")}
body{margin:0;background:#E4E7E8;font-family:'학교안심 바른돋움',sans-serif}
main{width:1280px;margin:0 auto}
h2{margin:0;padding:22px 0 8px;font-size:22px;color:#4B616B}
.slide{position:relative;width:1280px;height:720px;background:#fff;overflow:hidden}
.pic{position:absolute;object-fit:cover}
.ph{position:absolute;box-sizing:border-box}
.t{position:absolute;white-space:pre-wrap;line-height:1.2;word-break:keep-all}
table{position:absolute;border-collapse:collapse;table-layout:fixed}
td{vertical-align:top;line-height:1.2;box-sizing:border-box}
@page{size:1280px 720px;margin:0}
@media print{body{background:#fff}main{zoom:1!important}h2{display:none}section{break-after:page}section:last-child{break-after:auto}*{print-color-adjust:exact;-webkit-print-color-adjust:exact}}
</style><main>${html}</main>
<script>const m=document.querySelector('main');const fit=()=>{m.style.zoom=Math.min(1,document.documentElement.clientWidth/1330)};fit();addEventListener('resize',fit)</script></html>`);
console.log(items.length + '장');
