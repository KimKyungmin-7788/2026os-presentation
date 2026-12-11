import fs from 'fs';
const h=fs.readFileSync('presentation/index.html','utf8');
const grab=(name)=>{const i=h.indexOf(`const ${name}=`);let j=h.indexOf('=',i)+1,d=0,k=j;for(;k<h.length;k++){const c=h[k];if(c==='"'||c==="'"||c==='`'){const q=c;k++;while(h[k]!==q){if(h[k]==='\\')k++;k++}continue}if(c==='{'||c==='[')d++;if(c==='}'||c===']'){d--;if(d===0)break}}return eval('('+h.slice(j,k+1)+')')};
const SCRIPT=grab('SCRIPT'),TITLES=grab('TITLES');
const secs=[...h.matchAll(/<section class="slide[^"]*" id="([^"]+)" data-steps="(\d+)" data-no="(\d+)"/g)].map(m=>({id:m[1],steps:+m[2],no:+m[3]}));
// 안경에서 깨질 수 있는 문자를 기본 문자로
const clean=t=>t.replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/\s*[—–]\s*/g,', ').replace(/\s*·\s*/g,'/').replace(/,\s*,/g,',').replace(/→/g,'>').replace(/…/g,'...').replace(/[①-⑨]/g,c=>(c.charCodeAt(0)-0x245F)+')').replace(/\s+/g,' ').trim();
// 한 문장씩 줄 나누기
const wrap=x=>{if(x.length<=45)return[x];const parts=x.split(/(?<=,)\s+/);const o=[];let cur='';for(const p of parts){if(cur&&(cur+' '+p).length>45){o.push(cur);cur=p}else cur=cur?cur+' '+p:p}if(cur)o.push(cur);return o};
const split=t=>clean(t).split(/(?<=[.?!])\s+/).filter(Boolean).flatMap(wrap);
const shortCue=t=>clean(t.replace(/^\[|\]$/g,'')).replace(/^(시연|영상|녹화):\s*/,'$1: ');
const out=[];let clicks=0;
secs.forEach((s,si)=>{
  for(let k=0;k<s.steps;k++){
    const tag=`[클릭 ${s.no}-${k+1}]`;
    if(k===0){out.push('',`${si>0?tag+' ':''}${s.no}장 ${clean(TITLES[s.no-1]).replace(/\//g,', ').split(':')[0]}`);if(si>0)clicks++}
    else{out.push('',tag);clicks++}
    for(const r of (SCRIPT[s.id]||[]).filter(r=>r[0]===k)){
      if(r[2]==='cue')out.push('('+shortCue(r[1])+')');else out.push(...split(r[1]));
    }
  }
});
out.push('','끝');
const txt=out.join('\n').trim()+'\n';
fs.writeFileSync('content/prompter-evenrealities.txt',txt);
const odd=[...new Set(txt.match(/[^ -~가-힣\n]/g)||[])];
const lens=txt.split('\n').map(l=>l.length);
console.log('clicks',clicks,'bytes',Buffer.byteLength(txt),'lines',lens.length,'maxline',Math.max(...lens),'특수문자',odd.join(' '));
