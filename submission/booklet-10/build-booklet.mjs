import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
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

function box(slide, name, x, y, w, h, fill) {
  slide.shapes.add({ name, geometry:'rect', position:{left:x,top:y,width:w,height:h}, fill, line:{fill:'none',width:0} });
}

function band(slide, value, y, h = 56) {
  box(slide,'결론띠',88,y,1104,h,C.light);
  text(slide,'결론',value,110,y+(h-30)/2,1060,32,25,true,C.teal);
}

function stat(slide, name, value, total, x, y, size = 46, color = C.teal, side = C.muted) {
  text(slide,`${name}수치`,String(value),x,y,size*1.2,size*1.25,size,true,color);
  text(slide,`${name}전체`,`/${total}명`,x+size*1.2+6,y+size*0.55,110,size*0.65,size*0.5,true,side);
}

function rows(slide, name, list, x, y, gap, labelWidth, width, size = 20) {
  list.forEach(([label,value],i)=>{
    text(slide,`${name}${i+1}이름`,label,x,y+i*gap,labelWidth,size*1.5,size,true,C.teal);
    text(slide,`${name}${i+1}`,value,x+labelWidth,y+i*gap,width-labelWidth,size*1.5,size);
  });
}

function source(slide, value) {
  text(slide,'출처',value,88,680,1050,24,16,false,C.muted);
}

function frame(slide, name, x, y, w, h) {
  box(slide,name,x-2,y-2,w+4,h+4,'#AFC6C9');
}

function photo(slide, id, label, shape, x, y, w, h) {
  const file = path.join(ROOT, `public/photos/${id}.jpg`);
  if (fs.existsSync(file)) return slide.images.add({ path:file, alt:label.replace(/\n/g,' '), fit:'cover', position:{left:x,top:y,width:w,height:h} });
  slide.shapes.add({ name:`사진${id}`, geometry:'rect', position:{left:x,top:y,width:w,height:h}, fill:'#E3ECEC', line:{fill:'#8FB0B2',width:1.5,style:'dashed'} });
  text(slide,`사진${id}안내`,`사진 ${id} · ${shape}\n${label}`,x+12,y+10,w-24,h-20,w<300?19:24,false,C.teal);
}

function page(presentation, number, section, title, note, titleSize = 44, titleColor = C.ink) {
  const slide = presentation.slides.add({width:1280,height:720});
  slide.background.fill='#FFFFFF';
  text(slide,'분야',section,88,44,1100,28,20,true,C.teal);
  text(slide,'제목',title,88,76,1110,60,titleSize,true,titleColor);
  box(slide,'제목선',88,146,1104,2,C.teal);
  text(slide,'쪽번호',String(number).padStart(2,'0'),1166,678,30,24,17,false,C.muted);
  slide.speakerNotes.text=note;
  return slide;
}

function table(slide, rows, widths, top, rowHeight=47, width=1104, strong=[]) {
  const tbl = slide.tables.add({rows:rows.length,columns:rows[0].length,left:88,top,width,height:rows.length*rowHeight,columnWidths:widths,values:rows});
  tbl.borders.assign({fill:'#FFFFFF',width:0});
  for(let r=0;r<rows.length;r++) {
    tbl.rows[r].height=rowHeight;
    for(let c=0;c<rows[0].length;c++) {
      const cell=tbl.getCell(r,c);
      const on=strong.includes(r);
      cell.fill=on?C.teal:r%2===0?C.light:'#FFFFFF';
      cell.text.style={typeface:FONT,fontSize:22,color:on?'#FFFFFF':c===0?C.teal:C.ink,bold:on||c===0||(rows[0].length===3&&c===1),insets:{left:14,right:12,top:10,bottom:7},wrap:'square'};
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
      text(s,'보고구분','2026 디지털 기반 혁신 교육혁신 연구회(학교안)',88,86,900,38,25,true,C.teal);
      text(s,'표지제목','강릉오성학교\nAI 하이터치 수업 연구회\n성과보고',88,158,660,222,60,true);
      box(s,'표지선',88,412,72,6,C.teal);
      text(s,'연구주제','바이브코딩 기반 개별화교육 웹앱 개발과\n전자칠판 활용을 통한 보편적 학습설계(UDL) 실현 방안',88,450,650,85,25,false,C.body);
      text(s,'활동규모','교사 19명 · 3개 분과 · 사례 공유회 2회',88,548,650,40,27,true,C.teal);
      text(s,'쪽번호','01',640,644,60,30,20,false,C.muted);
      photo(s,'1-1','전자칠판에 손을 뻗은 학생의 뒷모습','세로',760,0,520,720);
      s.speakerNotes.text='근거: CODEX_START_PROMPT.md의 확정 연구회명·연구 주제, 발표자 도입 문안. 책자 제출용 요약본의 표지.';
    }
    if(n===2) {
      const s=page(presentation,n,'연구 배경과 방향','사용하는 AI에서 만드는 AI로','근거: 발표자의 도입 수정 문안, content/SLIDE_SCRIPT.md 3~5장. 학교 현장의 배경에 관한 발표자 설명이며 학생 수 증감의 통계치는 제시하지 않는다.',50,C.teal);
      text(s,'현실표제','교사 혼자 감당하기 어려운 교실의 현실',88,166,652,34,24,true,C.muted);
      [
        ['늘어나고 다양해진 학생','학생 수는 늘고, 장애의 특성과 정도는 다양해지며\n더 많은 지원이 필요한 학생들이 함께하고 있습니다.'],
        ['학생마다 다른 참여 방법','같은 교실에서도 이해하는 방식과 참여할 수 있는 활동,\n필요한 도움이 다릅니다.'],
        ['구현하기 어려운 개별화·UDL','필요성을 아는 것과 매일의 수업으로 구현하는 일 사이의\n간격은 교사 혼자 감당하기 어려웠습니다.']
      ].forEach(([title,body],i)=>{const y=208+i*96;
        if(i) box(s,`가름선${i}`,88,y-8,652,2,C.rule);
        text(s,`현실${i+1}번`,String(i+1),88,y,40,40,30,true,C.teal);
        text(s,`현실${i+1}`,title,132,y+1,600,36,27,true);
        text(s,`현실${i+1}설명`,body,132,y+36,608,50,19,false,C.body);
      });
      photo(s,'2-1','태블릿 자료로 활동하는 학생의 손','가로',764,172,516,316);
      box(s,'선택면',88,508,1104,156,C.teal);
      text(s,'질문','이런 현실을 AI로\n해결할 수 없을까?',116,538,500,96,38,true,'#FFFFFF');
      text(s,'선택설명','이 질문에서 출발해, 학생과 교실을 가장 잘 아는\n특수교사가 수업의 필요를 판단하고\n자료를 직접 설계하는 길을 택했습니다.',640,544,540,86,23,false,'#FFFFFF');
    }
    if(n===3) {
      const s=page(presentation,n,'연구회 운영','19명의 교사, 3개의 분과, 2번의 수업나눔회','근거: 발표자 최신 보완 U01~U04, content/PART1_YEAR_TIMELINE.md, content/FACTS_AND_SOURCES.md. 4.23 운영진 5명 구성. 7.6 발표자 16명, 11.2 발표자 13명은 최신 설명을 우선한다. 10월 두 공동 프로젝트를 기획했으며 모두 10월에 배포 완료했다는 뜻은 아니다.');
      [['초등','초등교육분과','6명','초등교사'],['교과','교과·게임분과','6명','중학부·체육전담'],['진로','진로·전환분과','7명','고등부·전공과']].forEach(([k,name,count,who],i)=>{const x=88+i*226;
        text(s,k,name,x,170,210,32,23,true);
        text(s,`${k}인원`,count,x,200,210,58,46,true,C.teal);
        text(s,`${k}설명`,who,x,258,210,28,19,false,C.muted);
      });
      table(s,[
        ['4월','연구회 발족','운영진 구성, 바이브코딩 기초 연수'],
        ['5월','제작 연수','자료 제작 연수, 노션 연수'],
        ['6월','분과 협의','제작의 어려움 공유, 분과별 피드백'],
        ['7월','1차 수업나눔회','교사 16명 사례 발표'],
        ['9월','동료장학','분과별 수업 설계, 결산 보고서 작성'],
        ['10월','공동 제작','개발 환경 연수, 공동 프로젝트 기획'],
        ['11월','2차 수업나눔회','교사 13명 사례 발표, 만족도 조사']
      ],[84,206,384],300,48,674,[3,6]);
      text(s,'연수강사','모든 연수는 연구회 교사가 강사가 되어 진행했습니다.',88,646,674,30,21,true,C.teal);
      photo(s,'3-1','연수장 전체 모습','가로',790,176,402,222);
      photo(s,'3-2','수업 실천 사례 공유회','가로',790,414,402,222);
    }
    if(n===4) {
      const s=page(presentation,n,'실천을 가능하게 한 운영','“딸깍”으로 AI가 만들어낸 자료는 통하지 않아, 함께 고쳤다','근거: U02~U04, 본 발표 8~10장, 분과별 활동 보고 및 사례 공유 기록. 다섯별 피드백은 연구회 사례 공유회의 별점·의견 도구이다. 설문 결과와 구분한다. 쉽게 만든 자료의 시행착오는 F0606 활동을 통해 얻은 교훈. 도움 14/15명은 S01 참여 응답 15명의 문항 4-2. 전원 환경 구축은 U04와 2026-11-30 사용자 설명.');
      const steps=[
        ['함께 배우기','연수 장면'],
        ['공동 설계','분과 협의 장면'],
        ['수업 실천','태블릿 자료를 쓰는 수업 장면'],
        ['사례 나눔','사례 공유회 장면']
      ];
      steps.forEach(([label,guide],i)=>{const x=88+i*282;
        box(s,`과정면${i+1}`,x,164,258,38,C.teal);
        text(s,`과정${i+1}`,label,x+14,169,226,30,22,true,'#FFFFFF');
        if(i<3) text(s,`화살표${i+1}`,'→',x+260,169,24,28,20,true,C.teal);
        photo(s,`4-${i+1}`,guide,'가로',x,202,258,112);
      });
      text(s,'실패제목','우리 학생에게는 부족했던 깊이',88,326,510,34,25,true);
      text(s,'실패본문','쉽게 완성한 자료는 깊이가 부족했고, 기존 수업을\n대체할 만큼 더 나은 의미를 갖지 못했습니다.',88,362,530,48,19,false,C.body);
      box(s,'가름선',642,330,2,76,C.rule);
      text(s,'보완제목','함께 검토하고 다시 고친 과정',686,326,506,34,25,true);
      text(s,'보완본문','막힌 점은 분과에서 피드백을 나누고, 동료장학\n수업을 함께 설계해 공유회에서 결과를 나눴습니다.',686,362,510,48,19,false,C.body);
      box(s,'고도화면',88,422,1104,158,C.light);
      text(s,'고도화제목','기술을 고도화해, 한 땀 한 땀 만드는 연구회로 발전',110,434,1060,42,31,true,C.teal);
      text(s,'고도화설명','자체 연수로 연구회 전원이 코딩 AI 에이전트 환경을 구축했습니다',110,478,1060,30,21,true);
      let cx=110;
      [['클로드코드(코덱스)',277,'+',['claude','codex']],['깃허브',124,'+',['github']],['슈파베이스',161,'+',['supabase']],['버셀',106,'=',['vercel']],['코딩 AI 에이전트 환경',238,'',[]]].forEach(([label,w,sign,icons],i)=>{
        box(s,`도구면${i+1}`,cx,516,w,50,i===4?C.teal:'#FFFFFF');
        icons.forEach((name,j)=>s.images.add({path:path.join(ROOT,`public/icons/${name}.png`),alt:`${name} 아이콘`,fit:'contain',position:{left:cx+12+j*37,top:525,width:32,height:32}}));
        text(s,`도구${i+1}`,label,cx+(icons.length?15+icons.length*37:16),529,w-30,28,20,true,i===4?'#FFFFFF':C.ink);
        if(sign) text(s,`기호${i+1}`,sign,cx+w+11,525,24,32,25,true,C.teal);
        cx+=w+38;
      });
      box(s,'설문면',88,590,1104,80,C.teal);
      text(s,'설문표제','교사 설문 결과',112,596,200,24,16,true,'#CFE6E4');
      stat(s,'도움',14,15,112,614,44,'#FFFFFF','#CFE6E4');
      text(s,'도움문항','공개수업 공동 설계와 수업 후 사례 나눔이\n내 수업을 바꾸는 데 도움이 되었다고 답했습니다',310,602,860,58,23,true,'#FFFFFF');
      source(s,'2026.11.27 설문, 연구회 참여 응답 교사 15명 중 5점 척도의 4~5점. 교사의 인식입니다.');
    }
    if(n===5) {
      const s=page(presentation,n,'성과 1 · 수업','교실에서 찾은 어려움에 맞춰 자료를 만들었다','근거: 본 발표 12~14장, K19~K26, F0324·F0002·F0340·F0225·F0389·F0606. 아침열기의 특정 버전 기록 기능은 제외. 다음 정류장의 반복 연습은 교사 관찰이며 실제 버스 독립 수행 효과를 입증하지 않는다. 사무보조·보치아·태양계는 교사가 보고한 수업 과정이다. 다음 정류장의 3~4회 반복 관찰은 K22(F0340·F0002). 아침 활동 의견은 K48 익명 자유응답의 요지로 시연 버전과의 동일 여부는 미확인. 한글쓰기·방향의 기사는 2026-11-30 사용자 제공 설명과 화면이며 수업 결과 기록은 확인하지 못함.');
      [
        ['다음 정류장','5-3','다음 정류장 버스 안 화면','현장실습 뒤 버스 하차 벨을\n누르지 못하는 학생','안내를 듣고 벨 누르기를\n반복하는 버스 시뮬레이션'],
        ['아침열기','5-2','전자칠판 앞 아침활동 장면','출석·날씨·일과 활동이\n여러 자료에 흩어짐','아침 활동을 하나로 이은\n학급경영 자료'],
        ['한글쓰기','5-5','글자 바르게 쓰기 화면','칸에 맞춰 쓰기\n힘든 학생','쓰기 개별화\n맞춤 교육자료'],
        ['방향의 기사','5-6','방향의 기사 첫 화면','왼쪽·오른쪽 방향을\n모르는 고등학생','방향을 재밌게 익히는\n게이미피케이션 자료']
      ].forEach(([title,id,alt,problem,made],i)=>{const x=88+i*282;
        photo(s,id,alt,'앱 화면',x,168,258,160);
        text(s,`사례${i+1}제목`,title,x,338,258,44,32,true,C.teal);
        text(s,`사례${i+1}문제이름`,'개발 배경',x,390,258,24,17,true,C.muted);
        text(s,`사례${i+1}문제`,problem,x,412,264,52,20);
        box(s,`사례${i+1}선`,x,471,258,2,C.rule);
        text(s,`사례${i+1}자료이름`,'만든 자료',x,480,258,24,17,true,C.muted);
        text(s,`사례${i+1}자료`,made,x,502,264,52,20,true);
      });
      box(s,'설문면',88,568,632,98,C.teal);
      text(s,'설문표제','교사 설문 결과',112,580,200,26,18,true,'#CFE6E4');
      stat(s,'참여',25,28,112,602,50,'#FFFFFF','#CFE6E4');
      text(s,'참여문항','교사가 만든 자료로 수업할 때\n학생 참여가 늘었다고 답했습니다',290,588,424,62,23,true,'#FFFFFF');
      box(s,'관찰면',732,568,460,98,C.light);
      text(s,'관찰표제','교사가 관찰한 변화',752,580,360,26,18,true,C.teal);
      text(s,'관찰','다음 정류장  3~4회 반복 뒤 타이밍을 익힘\n아침열기  날짜를 모르던 학생이 달력에서 오늘을 찾음',752,608,434,50,17,false,C.ink);
      source(s,'2026.11.27 설문, 응답 교사 28명 중 5점 척도의 4~5점. 교사의 인식·관찰이며 학생의 학습 효과를 잰 값은 아닙니다.');
    }
    if(n===6) {
      const s=page(presentation,n,'성과 1 · 공동 제작과 확산','우리가 만든 자료를 전국의 학생들이 썼다','근거: U04, K30~K33, F0367·F0606, 본 발표 15장. 독도경비대는 발표자의 표현인 ‘5명의 선생님과 협업’을 유지한다. 난이도·도움·조작 방식은 공동 검토 내용이며 모두 최종 구현되었다고 단정하지 않는다. CANE DO는 한글 점자의 날 일반 초등학생 대상 장애이해교육 자료. 외부 사용 통계는 제외했다. 참여 규모(3,500명, 30개 학급 이상)는 2026-11-30 사용자 제공.');
      const works=[
        ['독도','독도경비대','독도의 날 계기교육 자료',[['대상','특수교육대상학생'],['내용','학생의 수준·도움·조작 방법을 함께 검토'],['공유','도내 특수학교에 공유']],'독도경비대 첫 화면','약 3,500명','전국 특수교육대상학생 참여'],
        ['케인','CANE DO','한글 점자의 날 장애이해교육 자료',[['대상','일반 초등학교 학생'],['내용','길을 안내하며 일상에 필요한 도움 생각하기'],['공유','장애이해교육 자료로 제작·배포']],'CANE DO 화면','30개 학급 이상','전국 초등학교 일반학급 참여']
      ];
      works.forEach(([key,title,sub,list,screen,count,who],i)=>{const x=88+i*598;
        text(s,`${key}제목`,title,x,162,506,48,38,true,C.teal);
        text(s,`${key}소제목`,sub,x,212,506,32,23,true);
        photo(s,`6-${i+1}`,screen,'앱 화면 2:1',x,248,438,211);
        rows(s,key,list,x,468,26,62,506,19);
        text(s,`${key}참여`,count,x,553,250,46,36,true,C.teal);
        text(s,`${key}참여대상`,who,x+(i?256:196),565,300,30,20,true);
      });
      box(s,'협업면',88,608,1104,62,C.teal);
      text(s,'협업','교사 5명이 깃허브(GitHub) 협업으로 제작',112,624,560,34,25,true,'#FFFFFF');
      text(s,'협업설명','서로 다른 학생의 참여 방식을 함께 검토하고,\n다른 교사도 활용할 자료로 넓혔습니다.',700,615,480,50,19,false,'#FFFFFF');
    }
    if(n===7) {
      const s=page(presentation,n,'성과 2 · 업무','전화와 메신저로 전하던 방문 정보를 한곳에 모았다','근거: 착수 프롬프트 확정 실적 문안, K34~K35, F0606, 본 발표 16장. 학사일정·전 교직원 공유정보 관리·학교 방문자 관리 시스템을 도입·운영. 방문 정보 등록·공유 사례이며 업무 시간 절감의 측정치는 없다. 외부강사 현황·남은 수업 시간은 F0606 발표자 설명. 설문 3-4·3-5 문항.');
      text(s,'도입실적','온라인 교무실의 세 가지 시스템',88,158,758,32,23,true);
      table(s,[
        ['학사일정','학교의 일정을 함께 확인'],
        ['전 교직원 공유정보 관리','여러 교직원이 사용하는 정보를 한곳에서 관리'],
        ['학교 방문자 관리','외부강사·방문 정보를 등록하고 교문·교사가 공유']
      ],[264,494],194,44,758);
      box(s,'사례면',88,342,758,166,C.light);
      text(s,'사례표제','대표 사례 · 학교 방문자 관리',108,350,700,32,23,true,C.teal);
      [['문제','외부강사 관리·통계가\n없고 전화·메신저로 소통'],['만든 것','누구나 방문자를 등록하면\n보안관에게 전달'],['달라진 점','외부강사 현황과 남은\n수업 시간을 한눈에 확인']].forEach(([label,value],i)=>{const x=104+i*250;
        box(s,`사례${i+1}면`,x,390,226,102,'#FFFFFF');
        text(s,`사례${i+1}이름`,label,x+12,398,200,28,20,true,C.teal);
        text(s,`사례${i+1}`,value,x+12,434,210,46,18);
        if(i<2) text(s,`사례${i+1}화살표`,'→',x+228,426,22,28,19,true,C.teal);
      });
      box(s,'설문면',88,526,758,130,C.teal);
      text(s,'설문표제','교사 설문 결과',110,538,300,26,18,true,'#CFE6E4');
      stat(s,'탐색',28,28,110,566,50,'#FFFFFF','#CFE6E4');
      text(s,'탐색문항','온라인 교무실로 업무와\n자료를 찾기 쉬워졌다고\n답했습니다',256,572,210,74,18,true,'#FFFFFF');
      box(s,'설문가름선',474,570,2,70,'#5E9A9C');
      stat(s,'도움',25,28,494,566,50,'#FFFFFF','#CFE6E4');
      text(s,'도움문항','학교 문제 해결 시스템이\n실제로 도움이 되었다고\n답했습니다',640,572,202,74,18,true,'#FFFFFF');
      frame(s,'화면테두리',866,194,324,146);
      photo(s,'7-1','온라인 교무실 첫 화면','앱 화면',866,194,324,146);
      text(s,'화면설명','온라인 교무실 첫 화면',866,346,324,24,16,false,C.muted);
      frame(s,'현장테두리',866,388,324,238);
      photo(s,'7-2','교문에서 방문 정보를 확인하는 모습','가로',866,388,324,238);
      text(s,'현장설명','교문에서 방문 정보를 확인하는 모습',866,632,324,24,16,false,C.muted);
      source(s,'2026.11.27 설문 교사 28명 중 5점 척도의 4~5점. 25/28명은 방문자 관리 등 여러 시스템을 묶어 물은 결과입니다.');
    }
    if(n===8) {
      const s=page(presentation,n,'성과 3 · 문화','개인정보와 보안의 중요성, 학교 시스템으로 만들었다','근거: K36~K38, F0606·F0340·F0381·F0347·F0389, 본 발표 17~18·20장. 기기 사용 기준은 학기 초부터의 맥락. 공통 AI 작업지침은 기획과 공개 전 점검을 지원하며 안전을 보장한다는 뜻은 아니다. 공유 누리집은 후기 설문 이전부터 운영. https://special-edu-hub.vercel.app/ 2주 교육·6가지 규칙·배부 조정은 K36 발표자 제공. 점검은 안전을 보장하거나 모든 문제를 차단한다는 뜻이 아니다. 3월 한 달·25개 학급·6가지 약속은 2026-11-30 사용자 제공(F0606에는 3월 2주로 기록).');
      const items=[
        ['3월 한 달, 25개 모든 학급 태블릿 집중 교육','강릉오성학교의 ‘태블릿 6가지 약속’을 함께 만들고,\n태블릿은 장난감이 아니라 수업의 도구임을 교육했습니다.','태블릿 6가지 약속',''],
        ['기획·공개 전 점검','‘특수교육 그릴미’의 질문으로 아이디어를 구체화하고,\n‘에듀테크앱런치’로 공개 전 개인정보·저작권·보안을 점검합니다.','안전점검 스킬 에듀테크앱런치','15/15명 공통 스킬이 도움이 되었다'],
        ['자료·방법의 공유','특수교육 디지털 교육자료 누리집에서 교육자료와 연수자료를 나누고,\n함께 만들 동료를 찾을 수 있게 했습니다.','공유 누리집 첫 화면','']
      ];
      items.forEach((r,i)=>{const y=170+i*166;
        if(i) box(s,`가름선${i}`,88,y-16,1104,2,C.rule);
        frame(s,`문화${i+1}테두리`,90,y,240,135);
        photo(s,`8-${i+1}`,r[2],'16:9',90,y,240,135);
        text(s,`문화${i+1}제목`,r[0],364,y+4,r[3]?440:828,44,32,true,C.teal);
        if(r[3]) {box(s,'설문면',822,y,370,58,C.teal);text(s,'설문표제','교사 설문 결과',840,y+7,200,22,15,true,'#CFE6E4');text(s,`문화${i+1}결과`,r[3],840,y+27,344,28,21,true,'#FFFFFF');}
        text(s,`문화${i+1}내용`,r[1],364,y+64,828,66,22,false,C.body);
      });
      frame(s,'큐알테두리',1060,502,130,130);
      s.images.add({path:path.join(ROOT,'public/icons/hub-qr.png'),alt:'특수교육 디지털 교육자료 누리집 QR 코드',fit:'contain',position:{left:1060,top:502,width:130,height:130}});
      text(s,'큐알설명','누리집 바로가기',1068,636,130,22,15,true,C.teal);
      source(s,'2026.11.27 설문, 연구회 참여 응답 교사 15명 중 5점 척도의 4~5점(학교 공통 스킬은 자료 제작에 도움이 되었다).');
    }
    if(n===9) {
      const s=page(presentation,n,'후기 설문','1년간의 성장을 데이터로 확인하다','근거 S01: 2026학년도 AI·디지털 활용 수업 및 업무 변화 회고식 설문. 공개 집계는 content/VERIFIED_SUMMARY.md 참조. 2026.11.27 실제 응답 28명, 연구회 참여 15명·비참여 13명. 긍정=4~5점. 학생 참여 25/28, 온라인 교무실 28/28, 현재 분위기 27/28, 현재 공유 행동 16/28. 교사 인식·관찰의 서술 통계이며 학생 참여율, 전교원 비율, 인과 효과가 아니다. 개인별 응답 원본과 원본 시트 주소는 공개 저장소에서 제외한다. 참여 응답 15명 회고식 자기평가 F·G, H·I, J·K열. 시간 감소 R열 22/28, 분위기 Q열 27/28, 비참여 응답 13명 중 동료 자료 사용 11명(D열 복수 선택).');
      box(s,'강조면',88,164,1104,174,C.teal);
      text(s,'강조안내','연구회 참여 응답 교사 15명의 자기평가 · 5점 만점',112,176,760,26,18,true,'#CFE6E4');
      text(s,'강조문항','AI를 활용해 수업자료를 직접 만들 수 있다',112,204,760,44,33,true,'#FFFFFF');
      [['3월',1.8,'#8DBDBE',262],['현재',4.4,'#FFFFFF',298]].forEach(([label,value,color,y])=>{
        text(s,`강조${label}`,label,112,y-2,60,28,20,true,'#FFFFFF');
        box(s,`강조${label}막대`,176,y,540*value/5,24,color);
        text(s,`강조${label}값`,value.toFixed(2),188+540*value/5,y-4,90,32,24,true,'#FFFFFF');
      });
      box(s,'강조가름선',836,184,2,134,'#5E9A9C');
      text(s,'변화표제','3월보다',868,184,300,32,24,true,'#CFE6E4');
      text(s,'변화값','+2.60점',868,214,310,82,62,true,'#FFFFFF');
      text(s,'변화설명','1.80점에서 4.40점으로',868,294,310,28,20,true,'#FFFFFF');
      [['학생에 맞게 자료 수준을 조정할 수 있다','3월 2.40  →  현재 4.33'],['AI로 학교·업무 문제를 해결할 수 있다','3월 2.40  →  현재 4.40']].forEach(([label,value],i)=>{const x=88+i*564;
        text(s,`점수${i+1}문항`,label,x,352,540,30,21,true);
        text(s,`점수${i+1}값`,value,x,382,540,34,25,true,C.teal);
      });
      box(s,'변화면',88,432,1104,180,C.light);
      [[22,28,'수업 준비나 업무 시간이\n줄었다'],[27,28,'AI·디지털 활용을 교사들이\n함께 해 나가는 분위기다'],[11,13,'연구회에 참여하지 않은 교사도\n동료가 만든 자료를 썼다']].forEach(([v,t,label],i)=>{const x=112+i*368;
        stat(s,`변화${i+1}`,v,t,x,442,68);
        text(s,`변화${i+1}문항`,label,x,540,346,64,22,true);
      });
      text(s,'설문범위','2026.11.27 교사 28명 응답(연구회 참여 15명·비참여 13명). 22·27명은 5점 척도의 4~5점입니다.\n3월 점수는 11월에 돌아보며 매긴 자기평가로, 실제 능력이나 연구회만의 효과를 잰 값은 아닙니다.',88,624,1060,46,17,false,C.muted);
    }
    if(n===10) {
      const s=page(presentation,n,'다음 실천','얻은 교훈과 남은 과제','근거: 본 발표 20~22장, K39~K40·K47·K50, F0606·F0389, S01 자유응답. 수준별 연수·멘토멘티·아이디어 대화 요구를 다음 지원 방향에 반영. 학교 밖의 개별화교육·교육과정·행동 지원 협력은 향후 지향이며 조직·예산·참여자 확정이 아니다. 내년 참여 AC열 예 13·아니요 1·잘 모르겠다 1.');
      box(s,'교훈면',88,164,1104,102,C.teal);
      text(s,'교훈표제','얻은 교훈',112,174,110,32,22,true,'#CFE6E4');
      text(s,'교훈방향','특수학교에서의 AI 활용의 방향',224,172,700,36,25,true,'#FFFFFF');
      [['학생 중심',112],['학생을 아는 교사의 판단',356],['안전과 윤리의 공통 절차',778]].forEach(([v,x],i)=>{
        text(s,`교훈${i+1}번`,String(i+1),x,214,30,38,29,true,'#CFE6E4');
        text(s,`교훈${i+1}`,v,x+34,214,340,38,29,true,'#FFFFFF');
      });
      text(s,'과제표제','남은 과제',88,286,600,34,25,true,C.teal);
      [
        ['교사의 공유와 참여로 기술적 장벽 허물기','수준별 연수와 멘토멘티로 누구나 만들 수 있도록 지원'],
        ['화면에서 배운 것을 실생활로 일반화','화면에서 익힌 기능을 실제 생활에서도 쓰는지 확인하고 지도'],
        ['지속가능하고 성장하는 AI 연구회로 활동 환경 조성','학교 밖 동료와 함께 배우고 현장의 문제를 풀어가는 연구회']
      ].forEach(([title,body],i)=>{const y=334+i*82;
        text(s,`과제${i+1}번`,String(i+1),88,y,34,38,28,true,C.teal);
        text(s,`과제${i+1}`,title,124,y,616,38,28,true);
        text(s,`과제${i+1}설명`,body,124,y+38,616,30,20,false,C.body);
      });
      photo(s,'10-1','함께 고민하는 선생님들','가로',764,286,516,284);
      box(s,'설문면',88,584,1104,82,C.teal);
      text(s,'설문표제','교사 설문 결과',112,612,170,30,20,true,'#CFE6E4');
      stat(s,'지속',13,15,310,592,52,'#FFFFFF','#CFE6E4');
      text(s,'지속문항','내년에도 연구회에 참여하고 싶다고 답했습니다',494,608,690,38,27,true,'#FFFFFF');
      source(s,'2026.11.27 설문, 연구회 참여 응답 교사 15명 중 ‘예’라고 답한 교사 수입니다.');
    }
  }
  return {count:presentation.slides.items.length,fontAvailable:FontLibrary.has(FONT)};
}

export async function render({presentation,input}) {
  const FontLibrary = fonts(input.runtimeNodeModules);
  await presentation.render(input?.slides?{slide:input.slides}:{});
  return {count:presentation.slides.items.length,fontAvailable:FontLibrary.has(FONT)};
}
