import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = fileURLToPath(new URL('.', import.meta.url));
const FONT = '학교안심 바른돋움';
const C = { ink: '#163440', teal: '#0F6B70', body: '#4B616B', muted: '#6D7D84', rule: '#D5E1E3', light: '#EFF6F5' };

function fonts(runtimeNodeModules) {
  if (!runtimeNodeModules) throw new Error('load_workspace_dependencies에서 확인한 Node.js packages 경로를 input.runtimeNodeModules에 전달하세요.');
  const runtimeRequire = createRequire(path.join(runtimeNodeModules, '@oai/artifact-tool/package.json'));
  const { FontLibrary } = runtimeRequire('skia-canvas');
  FontLibrary.use(FONT, [path.join(ROOT,'public/fonts/HakgyoansimBareondotumR.otf'), path.join(ROOT,'public/fonts/HakgyoansimBareondotumB.otf')]);
  return FontLibrary;
}

function text(slide, name, value, x, y, w, h, size = 27, bold = false, color = C.ink) {
  const box = slide.shapes.add({ name, geometry: 'textbox', position: {left:x, top:y, width:w, height:h}, fill:'none', line:{fill:'none',width:0} });
  box.text = value;
  box.text.style = { typeface:FONT, fontSize:size, bold, color, wrap:'square', autoFit:'none', insets:0 };
  return box;
}

function page(presentation, number, section, title, note) {
  const slide = presentation.slides.add({width:1280,height:720});
  slide.background.fill='#FFFFFF';
  text(slide,'분야',section,88,52,1100,34,23,true,C.teal);
  text(slide,'제목',title,88,102,1110,75,44,true);
  text(slide,'쪽번호',String(number).padStart(2,'0'),1140,654,55,28,19,false,C.muted);
  slide.speakerNotes.text=note;
  return slide;
}

function table(slide, rows, widths, top, rowHeight=47) {
  const tbl = slide.tables.add({rows:rows.length,columns:rows[0].length,left:88,top,width:1104,height:rows.length*rowHeight,columnWidths:widths,values:rows});
  tbl.borders.assign({fill:'#FFFFFF',width:0});
  for(let r=0;r<rows.length;r++) {
    tbl.rows[r].height=rowHeight;
    for(let c=0;c<rows[0].length;c++) {
      const cell=tbl.getCell(r,c);
      cell.fill=r%2===0?C.light:'#FFFFFF';
      cell.text.style={typeface:FONT,fontSize:23,color:c===0?C.teal:C.ink,bold:c===0,insets:{left:14,right:12,top:10,bottom:7},wrap:'square'};
    }
  }
  return tbl;
}

export async function build({presentation,input}) {
  const FontLibrary = fonts(input.runtimeNodeModules);
  const begin=input.begin, end=input.end;
  if (presentation.slides.items.length !== begin-1) throw new Error(`예상 장수 ${begin-1}장과 현재 장수가 다릅니다.`);
  for(let n=begin;n<=end;n++) {
    if(n===1) {
      const s=presentation.slides.add({width:1280,height:720});
      s.background.fill='#FFFFFF';
      text(s,'보고구분','2026 연구회 성과보고',88,86,900,38,25,true,C.teal);
      text(s,'표지제목','학생을 아는 교사가\n직접 만드는 수업',88,182,1090,175,66,true);
      text(s,'연구회명','강릉오성학교 AI 하이터치 수업 연구회',92,410,1090,45,32,true);
      text(s,'연구주제','바이브코딩 기반 개별화교육 웹앱 개발과\n전자칠판 활용을 통한 보편적 학습설계(UDL) 실현 방안',92,478,1090,85,25,false,C.body);
      text(s,'활동연도','2026학년도 활동 요약',92,644,700,30,20,false,C.muted);
      text(s,'쪽번호','01',1130,644,60,30,20,false,C.muted);
      s.speakerNotes.text='근거: CODEX_START_PROMPT.md의 확정 연구회명·연구 주제, 발표자 도입 문안. 책자 제출용 요약본의 표지.';
    }
    if(n===2) {
      const s=page(presentation,n,'연구 배경과 방향','학생을 아는 교사가 필요한 자료를 직접 만들다','근거: 발표자의 도입 수정 문안, content/SLIDE_SCRIPT.md 3~5장. 학교 현장의 배경에 관한 발표자 설명이며 학생 수 증감의 통계치는 제시하지 않는다.');
      text(s,'현실표제','교실에서 마주한 현실',88,208,495,42,27,true);
      text(s,'현실','늘어나는 학생 수,\n다양하고 중증화되는 교육적 요구',88,267,515,95,31,true);
      text(s,'필요','개별화교육·보편적 학습설계(UDL)를\n내 수업에 구현하는 일은\n교사 혼자 감당하기 어려웠습니다.',88,382,515,120,26,false,C.body);
      text(s,'선택표제','연구회의 선택',686,208,506,42,27,true);
      text(s,'전환','사용하는 AI에서\n만드는 AI로',686,265,506,102,39,true,C.teal);
      text(s,'선택설명','학생과 교실을 가장 잘 아는 특수교사가\n수업의 필요를 판단하고\n자료를 직접 설계했습니다.',686,382,506,120,26,false,C.body);
      text(s,'세성과','수업  학생에게 맞는 자료     업무  공통 문제 해결     문화  함께 쓰는 기준과 공유',88,563,1104,64,28,true,C.teal);
    }
    if(n===3) {
      const s=page(presentation,n,'연구회 운영','19명의 교사가 3개 분과로 함께한 1년','근거: 발표자 최신 보완 U01~U04, content/PART1_YEAR_TIMELINE.md, content/FACTS_AND_SOURCES.md. 4.23 운영진 5명 구성. 7.6 발표자 16명, 11.2 발표자 13명은 최신 설명을 우선한다. 10월 두 공동 프로젝트를 기획했으며 모두 10월에 배포 완료했다는 뜻은 아니다.');
      text(s,'초등','초등교육 6명',88,192,350,42,29,true,C.teal);
      text(s,'초등설명','초등교사',88,237,350,36,23,false,C.body);
      text(s,'교과','교과·게임 6명',470,192,350,42,29,true,C.teal);
      text(s,'교과설명','중학부·체육전담',470,237,350,36,23,false,C.body);
      text(s,'진로','진로·전환 7명',852,192,350,42,29,true,C.teal);
      text(s,'진로설명','고등부·전공과',852,237,350,36,23,false,C.body);
      table(s,[
        ['4.23 · 4.29','운영진 구성 → 공식 발족·바이브코딩 첫 연수'],
        ['5~6월','자료 제작·노션 연수 → 과제 제작·분과별 피드백'],
        ['7.6','1차 수업 실천 사례 공유회 — 16명 발표'],
        ['9월','분과 중심 동료장학 → 결산 회의·분과 보고서'],
        ['10월','개발 환경 고도화 연수·공동 프로젝트 기획'],
        ['11.2','2차 수업 실천 사례 공유회 — 13명 발표'],
        ['11.27','전교원 대상 활동 회고·만족도 조사']
      ],[192,912],301,46);
    }
    if(n===4) {
      const s=page(presentation,n,'실천을 가능하게 한 운영','함께 설계하고, 수업에서 확인하고, 다시 고쳤다','근거: U02~U04, 본 발표 8~10장, 분과별 활동 보고 및 사례 공유 기록. 다섯별 피드백은 연구회 사례 공유회의 별점·의견 도구이다. 설문 결과와 구분한다.');
      text(s,'과정','함께 배우기    →    공동 설계    →    수업 실천    →    사례 나눔',88,207,1104,57,35,true,C.teal);
      text(s,'지원제목','막히는 지점은 분과에서',88,319,510,45,29,true);
      text(s,'지원본문','아이디어 선정·기능 구현·혼자 다시 만들기 등\n교사마다 다른 어려움을 나눴습니다.\n분과장이 협의를 이끌며 피드백을 연결했습니다.',88,382,510,132,25,false,C.body);
      text(s,'연결제목','동료장학의 경험을 공유회로',686,319,506,45,29,true);
      text(s,'연결본문','제작 자료가 실제 수업에서 맡을 역할을\n동료와 검토했습니다. 실천 후 작성한\n분과 보고서를 11월 공유회로 이어갔습니다.',686,382,506,132,25,false,C.body);
      text(s,'실천자료','자료 시연·학생 참여·어려움을 공유하고, 다섯별 피드백으로 의견을 남겼습니다.',88,557,1104,70,27,true,C.teal);
    }
    if(n===5) {
      const s=page(presentation,n,'성과 1 · 수업','학생에게 필요한 활동을 수업자료로 구현하다','근거: 본 발표 12~14장, K19~K26, F0324·F0002·F0340·F0225·F0389·F0606. 아침열기의 특정 버전 기록 기능은 제외. 다음 정류장의 반복 연습은 교사 관찰이며 실제 버스 독립 수행 효과를 입증하지 않는다. 사무보조·보치아·태양계는 교사가 보고한 수업 과정이다.');
      text(s,'아침제목','아침열기',88,206,505,54,37,true,C.teal);
      text(s,'아침핵심','하루의 시작을 하나의 흐름으로',88,278,515,43,28,true);
      text(s,'아침내용','출석과 학생의 상태, 날짜·날씨,\n오늘의 일과를 함께 살핍니다.\n흩어진 일상 활동을 교사가 연결했습니다.',88,342,515,126,26,false,C.body);
      text(s,'버스제목','다음 정류장',686,206,506,54,37,true,C.teal);
      text(s,'버스핵심','안내 듣기 → 목적지 확인 → 하차 벨',686,278,506,43,27,true);
      text(s,'버스내용','실제 상황에서 반복하기 어려운\n하차 순간을 화면에서 연습합니다.\n실생활에서의 수행은 계속 살펴볼 과제입니다.',686,342,506,126,26,false,C.body);
      text(s,'실제연결','화면의 연습을 실제 활동으로',88,529,1104,40,28,true);
      text(s,'실제예시','사무보조: 문서 정리     ·     보치아: 실제 경기     ·     태양계: 모형 제작과 복습',88,582,1104,52,24,false,C.body);
    }
    if(n===6) {
      const s=page(presentation,n,'성과 1 · 공동 제작과 확산','여러 교실의 필요를 담아, 학교 밖으로 나누다','근거: U04, K30~K33, F0367·F0606, 본 발표 15장. 독도경비대는 발표자의 표현인 ‘5명의 선생님과 협업’을 유지한다. 난이도·도움·조작 방식은 공동 검토 내용이며 모두 최종 구현되었다고 단정하지 않는다. CANE DO는 한글 점자의 날 일반 초등학생 대상 장애이해교육 자료. 외부 사용 통계는 제외했다.');
      text(s,'독도제목','독도경비대',88,206,515,54,37,true,C.teal);
      text(s,'독도소제목','독도의 날 계기교육 자료',88,279,515,42,28,true);
      text(s,'독도본문','5명의 선생님과 협업하며\n학생의 수준·도움·조작 방법을 검토했습니다.\n완성한 자료를 도내 특수학교에 공유했습니다.',88,343,515,128,26,false,C.body);
      text(s,'케인제목','CANE DO',686,206,506,54,37,true,C.teal);
      text(s,'케인소제목','한글 점자의 날 장애이해교육 자료',686,279,506,42,28,true);
      text(s,'케인본문','이야기 속에서 길을 안내하며\n일상에 필요한 도움을 생각하도록 구성했습니다.\n일반 초등학교 학생을 대상으로 제작·배포했습니다.',686,343,506,128,25,false,C.body);
      text(s,'공통의미','서로 다른 학생의 참여 방식을 함께 검토하고, 다른 교사도 활용할 자료로 넓혔습니다.',88,552,1104,81,29,true);
    }
    if(n===7) {
      const s=page(presentation,n,'성과 2 · 업무','온라인 교무실로 학교의 공통 문제를 해결하다','근거: 착수 프롬프트 확정 실적 문안, K34~K35, F0606, 본 발표 16장. 학사일정·전 교직원 공유정보 관리·학교 방문자 관리 시스템을 도입·운영. 방문 정보 등록·공유 사례이며 업무 시간 절감의 측정치는 없다.');
      text(s,'도입실적','도입·운영한 세 가지 시스템',88,200,1104,44,28,true,C.teal);
      table(s,[
        ['학사일정','학교의 일정을 함께 확인'],
        ['전 교직원 공유정보 관리','여러 교직원이 사용하는 정보를 한곳에서 관리'],
        ['학교 방문자 관리','외부강사·방문 정보를 등록하고 교문·교사가 공유']
      ],[375,729],264,71);
      text(s,'업무사례','방문자 관리의 출발점',88,522,310,44,28,true);
      text(s,'업무판단','과정별로 흩어진 방문 정보와 전달의 불편을 발견하고,\n학교의 일하는 과정을 아는 교사가 등록·공유의 흐름을 연결했습니다.',434,518,758,94,27,false,C.body);
    }
    if(n===8) {
      const s=page(presentation,n,'성과 3 · 문화','개인의 경험을 학교가 함께 쓰는 기준으로 남기다','근거: K36~K38, F0606·F0340·F0381·F0347·F0389, 본 발표 17~18·20장. 기기 사용 기준은 학기 초부터의 맥락. 공통 AI 작업지침은 기획과 공개 전 점검을 지원하며 안전을 보장한다는 뜻은 아니다. 공유 누리집은 후기 설문 이전부터 운영. https://special-edu-hub.vercel.app/');
      const rows=[
        ['기기를 쓰는 기준','학생의 준비 상태와 수업 목적에 따라 태블릿·전자칠판을 선택하고,\n함께 지킬 사용 규칙을 익혔습니다.'],
        ['기획·공개 전 점검','‘특수교육 그릴미’로 기획을 구체화하고, ‘에듀테크런치’로\n개인정보·저작권·보안을 살피는 공통 AI 작업지침을 마련했습니다.'],
        ['자료·방법의 공유','특수교육 디지털 교육자료 누리집에서 교육자료와 연수자료를 나누고,\n함께 제작할 동료와 연결될 기반을 마련했습니다.']
      ];
      rows.forEach((r,i)=>{const y=216+i*136;text(s,`문화${i}제목`,r[0],88,y,300,62,29,true,C.teal);text(s,`문화${i}내용`,r[1],429,y,763,99,26,false,C.body);});
    }
    if(n===9) {
      const s=page(presentation,n,'후기 설문','교사들이 체감한 수업·업무·문화의 변화','근거 S01: 2026학년도 AI·디지털 활용 수업 및 업무 변화 회고식 설문. 공개 집계는 content/VERIFIED_SUMMARY.md 참조. 2026.11.27 실제 응답 28명, 연구회 참여 15명·비참여 13명. 긍정=4~5점. 학생 참여 25/28, 온라인 교무실 28/28, 현재 분위기 27/28, 현재 공유 행동 16/28. 교사 인식·관찰의 서술 통계이며 학생 참여율, 전교원 비율, 인과 효과가 아니다. 개인별 응답 원본과 원본 시트 주소는 공개 저장소에서 제외한다.');
      const cols=[
        [88,'수업','25/28명','교사 제작 자료로 수업할 때\n학생 참여가 늘었다'],
        [470,'업무','28/28명','온라인 교무실로\n업무·자료를 찾기 쉬워졌다'],
        [852,'문화','27/28명','학교가 AI·디지털 활용을\n함께 해 나가는 분위기다']
      ];
      cols.forEach(([x,label,value,body])=>{text(s,label,label,x,220,340,40,28,true,C.teal);text(s,`${label}수치`,value,x,277,340,93,59,true);text(s,`${label}문항`,body,x,388,340,96,27,false,C.body);});
      text(s,'남은과제','자료·방법을 동료와 나누고 발전시킨다는 긍정 응답은 16/28명',88,530,1104,49,28,true,C.teal);
      text(s,'설문범위','2026.11.27 교사 28명 응답(연구회 참여 15명·비참여 13명).\n긍정: 5점 척도의 4~5점. 교사의 인식·관찰에 대한 결과입니다.',88,604,1060,63,19,false,C.muted);
    }
    if(n===10) {
      const s=page(presentation,n,'다음 실천','학생을 아는 교사가, 동료와 함께 이어갑니다','근거: 본 발표 20~22장, K39~K40·K47·K50, F0606·F0389, S01 자유응답. 수준별 연수·멘토멘티·아이디어 대화 요구를 다음 지원 방향에 반영. 학교 밖의 개별화교육·교육과정·행동 지원 협력은 향후 지향이며 조직·예산·참여자 확정이 아니다.');
      text(s,'원칙제목','계속 지킬 세 가지 기준',88,208,1104,45,29,true,C.teal);
      text(s,'원칙','학생 중심    ·    학생을 아는 교사의 판단    ·    안전과 윤리의 공통 절차',88,272,1104,85,32,true);
      text(s,'지원제목','더 많은 교사가 참여하도록',88,398,516,43,29,true);
      text(s,'지원내용','수준별 연수·멘토멘티·아이디어 대화를 통해\n자료 제작과 공동 설계에 참여할\n기회를 넓혀가고자 합니다.',88,462,516,129,27,false,C.body);
      text(s,'협력제목','학교 밖의 동료와 함께',686,398,506,43,29,true);
      text(s,'협력내용','수업자료 제작의 경험을 바탕으로\n개별화교육·교육과정·행동 지원 등\n현장의 문제를 함께 풀어가고자 합니다.',686,462,506,129,27,false,C.body);
    }
  }
  return {count:presentation.slides.items.length,fontAvailable:FontLibrary.has(FONT)};
}

export async function render({presentation,input}) {
  const FontLibrary = fonts(input.runtimeNodeModules);
  await presentation.render(input?.slides?{slide:input.slides}:{});
  return {count:presentation.slides.items.length,fontAvailable:FontLibrary.has(FONT)};
}
