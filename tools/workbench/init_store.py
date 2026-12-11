"""content/SLIDE_SCRIPT.md의 모든 장을 작업대(data.json)에 올린다. 이미 있는 장의 대본과 메모는 지키고 비어 있는 장만 채운다.
실행: python3 tools/workbench/init_store.py [--reset N | --rebuild]   (--reset N: N장을 대본 문서로 다시 채움, --rebuild: 장 구성이 바뀌었을 때 전체를 대본 문서로 다시 만듦)"""
import json, re, sys, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
SCRIPT = (ROOT / 'content/SLIDE_SCRIPT.md').read_text()
DATA = pathlib.Path(__file__).with_name('data.json')
CHAPTERS = [int(n) for n in re.findall(r'^### (\d+)\. ', SCRIPT, re.M)]
def sec(t):  # index.html의 읽기 시간 어림과 같은 방식(분당 260자, 대괄호 안내 제외)
    return round(len(re.findall(r'[가-힣A-Za-z0-9]', re.sub(r'\[[^\]]*\]', '', t))) / 260 * 60)
def target(n):  # 대본 문서 목차 표의 장별 시간
    m = re.search(r'^\| %d \| [^|]*\| [^|]*\| (\d+):(\d+) \|' % n, SCRIPT, re.M)
    return int(m.group(1)) * 60 + int(m.group(2)) if m else 0

def part(n):
    m = re.search(r'^### %d\. (.*?)\n(.*?)(?=^### |^## |\Z)' % n, SCRIPT, re.S | re.M)
    body = m.group(2); sc = re.search(r'\*\*화면 문구:\*\* (.*)', body)
    return {'title': m.group(1).strip(), 'screen': sc.group(1).strip() if sc else '',
            'script': re.search(r'\*\*발표 대본\*\*\n(.*?)\n\*\*근거', body, re.S).group(1).strip(),
            'memo': '', 'status': '확정' if '**검토 상태:** 사용자 확정' in body else '검토 전', 'history': []}

old = json.loads(DATA.read_text()) if DATA.exists() else {}
store = old if 'slides' in old else {'current': old.get('n', 1), 'slides': {}}
if 'slides' not in old and old.get('n'):   # 예전 한 장짜리 작업대에서 옮김
    p = part(old['n']); p.update(title=old['title'], screen=old['draft']['screen'], script=old['draft']['script'], memo=old.get('memo', ''))
    store['slides'][str(old['n'])] = p
reset = int(sys.argv[2]) if len(sys.argv) > 2 and sys.argv[1] == '--reset' else None
if sys.argv[1:2] == ['--rebuild']:
    store = {'current': 1, 'slides': {}}
for n in CHAPTERS:
    if str(n) not in store['slides'] or n == reset:
        p = part(n)
        # 시연 시간 = 목차 표의 장 시간 - 대본 읽는 시간 - 넘김 6초 (표와 작업대 합계가 맞도록)
        d = target(n) - sec(p['script']) - 6
        p['demoSec'] = d if d >= 10 else 0
        store['slides'][str(n)] = p
DATA.write_text(json.dumps(store, ensure_ascii=False, indent=2))
print(len(store['slides']), '장, 현재', store['current'])
