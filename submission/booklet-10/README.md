# 책자 제출용 10장 요약본

2026-11-30 사용자 요청. 표지 포함 10장, 가로 16:9(1280×720). 본 발표와 별도로 제작했다.

## 결과물

- 편집 가능한 슬라이드: `page_be06414ca23081919915911b69663ace`
- 위 Page ID로 `connect_spaces_artifact`를 호출해 현재 작업의 Artifact Ref를 다시 받는다. 이전 세션의 임시 Ref는 보관·재사용하지 않는다.
- 최종 화면 문안: `../../content/BOOKLET_10_OUTLINE.md`
- 검토용 렌더: `previews/slide-1.png`~`slide-10.png`
- 편집 소스: `build-booklet.mjs`의 `build` 콜백을 연결된 Artifact Session에서 실행한다. 독립 실행용 프로그램이 아니다. 기존 장을 중복 생성하지 않도록 시작 장수 검사를 둔다.

PPTX 다운로드: https://chatgpt.com/api/pages/page_be06414ca23081919915911b69663ace/download/pptx (해당 슬라이드에 접근 가능한 계정 필요). 사용자 요청으로 현재 소스·문안·미리보기·글꼴을 GitHub에 보존한다. 저장소 자체에는 클라우드 문서의 로그인 권한이나 개인별 설문 자료가 포함되지 않는다.

## 현재 제출본과 로컬 편집 방법 — 2026-11-30 갱신

- 제출본: `output/`의 PDF와 PPTX(표지 포함 10장). 학생·교사 사진이 있어 `output/`과 `public/photos/`는 공개 저장소에서 제외한다.
- 편집 소스는 `build-booklet.mjs` 하나다. `capture.mjs`가 요소를 읽고, `node preview.mjs`가 `preview.html`을, `PPTXGENJS=<pptxgenjs 폴더> node export-pptx.mjs <저장 경로>`가 PPTX를 만든다. 만든 뒤 `zip -dq <PPTX> '*/'`로 폴더 항목을 지운다. PDF는 `preview.html`을 브라우저에서 인쇄(여백 없음, 배경 포함)한다.
- PPTX에는 출처 메모(발표자 노트)를 넣지 않았다. 글꼴은 ‘학교안심 바른돋움 R/B’이며 `output/fonts/`에 원본을 함께 둔다.
- `previews/`와 위 Page의 원본 슬라이드는 이 수정 전 화면이다. 사진이 공개 저장소에 올라가지 않도록 `previews/`는 갱신하지 않았다.
- 아래 ‘사진은 넣지 않았다’는 설명은 최초 제작 당시의 기록이다. 현재 문안과 사진 목록은 `../../content/BOOKLET_10_OUTLINE.md`를 따른다.

## 새 환경에서 수정하기

1. `../../AGENTS.md`의 최신 작업 재개 지침과 `../../content/BOOKLET_10_OUTLINE.md`를 읽는다. 수정할 장의 `previews/` 이미지를 먼저 확인한다.
2. `load_workspace_dependencies`에서 현재 환경의 **Node.js packages** 경로를 확인한다. 이 경로를 콜백 입력의 `runtimeNodeModules`에 전달한다. 원본 글꼴은 저장소에 포함되어 있으며 프로젝트 루트는 소스 파일 위치에서 계산한다.
3. 위 Page ID를 `connect_spaces_artifact`로 연결하고 기존 10장을 읽은 뒤 사용자 지시에 따라 수정한다. 접근 권한이 없는 환경에서는 로컬 문안·소스를 수정하고, 원본 연결 또는 명시적인 재생성 요청 시에만 새 덱을 만든다.
4. `build-booklet.mjs`는 Artifact Session의 콜백 모듈이다. 빈 새 덱을 재생성하는 경우에만 `build`에 `{begin:1,end:1,runtimeNodeModules}`를 넘겨 표지를 만들고, 이어서 `{begin:2,end:10,runtimeNodeModules}`로 나머지를 만든다. 초기 빈 슬라이드가 있으면 먼저 확인해 제거한다. 기존 10장에 `build`를 다시 호출해 중복 생성하지 않는다.
5. 기존 덱의 검토에는 `render` 콜백에 `{runtimeNodeModules,slides:[수정한_장의_0기반_번호]}`를 넘긴다. 수정한 문안·제작 소스·미리보기를 함께 갱신하고 전체 10장인지 확인한다.

저장소에 원본 PPTX는 포함되지 않는다. 편집 가능한 원본은 위 Page에 있고, 로컬에는 전체 화면 문안·제작 소스·미리보기 10장·원본 글꼴이 있다. 원본 슬라이드에 접근할 수 있는 사용자는 위 링크로 PPTX를 내보낼 수 있다.

## 구성 원칙

배경 → 연간 운영 → 공동 실천 → 수업·업무·문화 사례 → 설문 → 다음 실천으로 구성했다. 인쇄물에서 설명 없이 읽을 수 있게 짧은 설명문을 붙였다. 설문 수치에는 응답 범위와 해석을 표시했다. 자료 출처와 해석 범위는 각 장의 노트에도 기록했다.

본문·수치·연표·업무 표는 편집 가능한 요소다. 실제 활동으로 오해할 사진이나 생성 이미지는 넣지 않았다. 10장 모두 렌더한 화면을 확인했다.

## 글꼴

학교안심 글꼴 키트의 **학교안심 바른돋움** R/B 원본 OTF와 `OFL.txt`를 `public/fonts/`에 복사했다. `public/hakgyoansim.css`에는 해당 글꼴의 선언만 남겼다. 글꼴을 변환하거나 글자를 추리지 않았다. 로컬 렌더러에는 이 원본 파일을 등록했다.

## 본 발표 검토 재개

본 발표는 앱 시연 중심의 19장·30분 구성으로 다시 써서 1장부터 검토한다. 이 책자가 본 발표의 미검토 대본을 확정하는 것은 아니다.
