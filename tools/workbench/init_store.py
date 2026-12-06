"""content/SLIDE_SCRIPT.md의 20장을 작업대(data.json)에 올린다. 이미 있는 장의 대본과 메모는 지키고 비어 있는 장만 채운다.
실행: python3 tools/workbench/init_store.py [--reset N]   (--reset N: N장을 대본 문서의 내용으로 다시 채움)"""
import json, re, sys, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
SCRIPT = (ROOT / 'content/SLIDE_SCRIPT.md').read_text()
DATA = pathlib.Path(__file__).with_name('data.json')
DEMO = {1: 60, 10: 120, 11: 60, 12: 40, 13: 40, 14: 60, 15: 30, 17: 30}

def part(n):
    m = re.search(r'^### %d\. (.*?)\n(.*?)(?=^### |^## |\Z)' % n, SCRIPT, re.S | re.M)
    body = m.group(2); sc = re.search(r'\*\*화면 문구:\*\* (.*)', body)
    return {'title': m.group(1).strip(), 'screen': sc.group(1).strip() if sc else '',
            'script': re.search(r'\*\*발표 대본\*\*\n(.*?)\n\*\*근거', body, re.S).group(1).strip(),
            'memo': '', 'status': '확정' if '**검토 상태:** 사용자 확정' in body else '검토 전', 'demoSec': DEMO.get(n, 0), 'history': []}

old = json.loads(DATA.read_text()) if DATA.exists() else {}
store = old if 'slides' in old else {'current': old.get('n', 1), 'slides': {}}
if 'slides' not in old and old.get('n'):   # 예전 한 장짜리 작업대에서 옮김
    p = part(old['n']); p.update(title=old['title'], screen=old['draft']['screen'], script=old['draft']['script'], memo=old.get('memo', ''))
    store['slides'][str(old['n'])] = p
reset = int(sys.argv[2]) if len(sys.argv) > 2 and sys.argv[1] == '--reset' else None
for n in range(1, 21):
    if str(n) not in store['slides'] or n == reset:
        store['slides'][str(n)] = part(n)
DATA.write_text(json.dumps(store, ensure_ascii=False, indent=2))
print(len(store['slides']), '장, 현재', store['current'])
