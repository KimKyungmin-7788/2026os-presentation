"""로컬 원본 목록화 및 텍스트 추출. 원본을 수정하거나 실행하지 않는다."""
from pathlib import Path
import csv, io, json, hashlib, zipfile, unicodedata as u, re, datetime, collections
from xml.etree import ElementTree as ET
from pypdf import PdfReader
from PIL import Image, ImageOps, ImageDraw
root=Path(__file__).resolve().parents[1]; out=root/'.review'; out.mkdir(exist_ok=True)
nfc=lambda s:u.normalize('NFC',str(s))
manifest=out/'inventory.json'
previous=json.loads(manifest.read_text()) if manifest.exists() else []
# 재실행 때 생성된 발표 파일을 원본으로 세지 않고 최초 스냅샷을 유지한다.
if previous:
 original=[Path(r['disk']) for r in previous if r['origin']=='원본']
 for r in previous:
  if r['origin']=='원본' and (not Path(r['disk']).exists() or hashlib.sha256(Path(r['disk']).read_bytes()).hexdigest()!=r['sha256']):
   raise SystemExit('원본이 변경되었습니다. 기존 인벤토리를 보존하고 새 스냅샷을 별도로 작성하세요: '+r['id'])
else:
 original=sorted([p for p in root.rglob('*') if p.is_file() and not any(t in p.relative_to(root).parts for t in ['.review','content','scripts','public','.git']) and p.name not in ['.gitignore','README.md']],key=lambda p:nfc(p))
rows=[];seen={}; texts=[]; images=[]
def process(p,logical,origin='원본'):
 b=p.read_bytes(); h=hashlib.sha256(b).hexdigest(); ext=p.suffix.lower(); id=f'F{len(rows)+1:04d}'
 row=dict(id=id,path=nfc(logical),disk=str(p),type=ext or '확장자 없음',bytes=len(b),mtime=datetime.datetime.fromtimestamp(p.stat().st_mtime,datetime.timezone.utc).isoformat(),sha256=h,origin=origin,duplicate=seen.get(h,''),status='대기')
 rows.append(row)
 if h in seen: row['status']='중복: '+seen[h];return
 seen[h]=id
 try:
  text=''
  if ext in ['.md','.csv','.html'] or p.name=='.gitignore':
   text=b.decode('utf-8-sig');row['status']='텍스트 추출 완료; 내용 검토 대기'
   if ext=='.csv':
    data=list(csv.reader(io.StringIO(text)));row['records']=max(0,len(data)-1);row['columns']=data[0] if data else []
  elif ext=='.pdf':
   pdf=PdfReader(p);parts=[];row['pages']=len(pdf.pages)
   for i,page in enumerate(pdf.pages): parts.append(f'\n[쪽 {i+1}]\n'+(page.extract_text() or ''))
   text='\n'.join(parts);row['status']='PDF 전쪽 텍스트 추출; 시각 검토 대기'
  elif ext=='.pptx':
   z=zipfile.ZipFile(p);parts=[]
   names=sorted([n for n in z.namelist() if re.fullmatch(r'ppt/slides/slide\d+.xml',n)],key=lambda n:int(re.search(r'(\d+)\.xml',n)[1]))
   for i,n in enumerate(names):
    xml=ET.fromstring(z.read(n));parts.append(f'\n[슬라이드 {i+1}]\n'+'\n'.join(x.text for x in xml.iter() if x.tag.endswith('}t') and x.text))
    note=f'ppt/notesSlides/notesSlide{i+1}.xml'
    if note in z.namelist():parts.append('[노트]\n'+'\n'.join(x.text for x in ET.fromstring(z.read(note)).iter() if x.tag.endswith('}t') and x.text))
   text='\n'.join(parts);row['pages']=len(names); row['status']='슬라이드·노트 전체 추출; 이미지 별도 점검'
   media=out/'ppt-media'/id;media.mkdir(parents=True,exist_ok=True)
   for n in z.namelist():
    if n.startswith('ppt/media/') and Path(n).suffix.lower() in ['.png','.jpg','.jpeg']:
     q=media/Path(n).name;q.write_bytes(z.read(n));images.append((id+'/'+q.name,q))
  elif ext in ['.png','.jpg','.jpeg']:
   im=Image.open(p);im.load();row['dimensions']=list(im.size);row['status']='이미지 디코딩 완료; 시각 검토 대기';images.append((id,p))
  elif ext=='.zip':
   z=zipfile.ZipFile(p);row['status']='압축 무결성·전체 항목 확인';row['members']=len([i for i in z.infolist() if not i.is_dir()])
   dest=out/'unpacked'/id; dest.mkdir(parents=True,exist_ok=True)
   for i in z.infolist():
    if i.is_dir():continue
    q=(dest/i.filename).resolve()
    if not q.is_relative_to(dest.resolve()) or ((i.external_attr>>16)&0o170000)==0o120000:raise ValueError('안전하지 않은 압축 경로')
    q.parent.mkdir(parents=True,exist_ok=True);q.write_bytes(z.read(i));process(q,str(logical)+'!/'+i.filename,'압축 내부')
  elif p.name=='.DS_Store':row['status']='운영체제 메타데이터; 내용 검토 제외'
  else:row['status']='형식 확인 필요'
  if text:
   (out/(id+'.txt')).write_text(nfc(text));texts.append((id,ext,nfc(logical),nfc(text)))
 except Exception as e:row['status']='읽기 실패: '+str(e)
for p in original:process(p,p.relative_to(root))
for row,old in zip(rows,previous):
 if row['id']==old['id'] and row['sha256']==old['sha256'] and not row['status'].startswith('읽기 실패'):
  row['status']=old['status']
(out/'inventory.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2))
# 링크 주소는 별도 원문에 보존하고 사람이 읽는 배치에서는 긴 URL을 축약한다.
batch=[];size=0;k=1
for id,ext,path,t in texts:
 if ext!='.md':continue
 t=re.sub(r'\]\([^\n]*?\)','](링크)',t)
 chunk=f'\n### {id} {path}\n{t}\n'
 if size+len(chunk)>18000 and batch:
  (out/f'batch-{k:02d}.txt').write_text(''.join(batch));batch=[];size=0;k+=1
 batch.append(chunk);size+=len(chunk)
if batch:(out/f'batch-{k:02d}.txt').write_text(''.join(batch))
# 모든 이미지와 PPT 내장 이미지의 번호 있는 접촉 시트
(out/'image-map.json').write_text(json.dumps([(a,str(p)) for a,p in images],ensure_ascii=False,indent=2))
for start in range(0,len(images),20):
 sheet=Image.new('RGB',(1500,5*230),'#dddddd');d=ImageDraw.Draw(sheet)
 for j,(id,p) in enumerate(images[start:start+20]):
  im=Image.open(p).convert('RGB');im.thumbnail((365,200));x=(j%4)*375;y=(j//4)*230
  sheet.paste(im,(x+(375-im.width)//2,y+23));d.text((x+5,y+5),id,fill='black')
 sheet.save(out/f'contact-{start//20+1:02d}.jpg')
print(json.dumps({'files':len(rows),'unique':len(seen),'duplicates':sum(bool(r['duplicate']) for r in rows),'types':dict(collections.Counter(r['type'] for r in rows)),'batches':k,'images_with_ppt_media':len(images)},ensure_ascii=False))
