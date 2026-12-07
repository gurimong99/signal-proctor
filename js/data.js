/* 지면 콘텐츠 데이터 — 모든 수치는 아래 SOURCES의 보도·논문에서 확인한 것만 사용 */
(function () {
  const SP = (window.SP = window.SP || {});

  SP.SOURCES = {
    khan_suneung: { t: "“스마트안경 쓰고 카메라 촬영하고···수능 부정행위 111건 적발”", by: "주간경향", d: "2026.11.20", u: "https://weekly.khan.co.kr/article/202611201134001" },
    khan_suneung98: { t: "교육부 “소형캠·스마트안경까지, 수능 부정행위자 98명 적발”", by: "주간경향", d: "2026.11.19", u: "https://weekly.khan.co.kr/article/202611191906001" },
    wikitree_474: { t: "무려 70% 급증…수능 부정행위 적발 건수 공개", by: "위키트리", d: "2026.11", u: "https://www.wikitree.co.kr/articles/1178255" },
    newsis_5yr: { t: "2020~2024학년도 5년간 1174건의 부정행위 사례 적발", by: "뉴시스", d: "2024.11.13", u: "https://www.newsis.com/view/NISX20241113_0002957998" },
    khan_korea: { t: "연세대 이어 고려대에서도 ‘집단 커닝’···중간고사 무효화", by: "주간경향", d: "2025.11.10", u: "https://weekly.khan.co.kr/article/202511101540021" },
    newsis_yonsei: { t: "연세대 중간고사서 ‘생성형 AI’ 활용 등 부정행위", by: "뉴시스", d: "2025.11.10", u: "https://mobile.newsis.com/view/NISX20251110_0003396613" },
    newsis_all: { t: "“한 대학만의 일이 아니다”…‘오픈채팅방·AI 커닝’ 만연", by: "뉴시스", d: "2025.11.11", u: "https://www.newsis.com/view/NISX20251111_0003398294" },
    khan_question: { t: "‘AI 커닝’ 사태가 던진 질문", by: "주간경향", d: "2025.11.19", u: "https://weekly.khan.co.kr/article/202511190600001" },
    bloomberg_gaokao: { t: "Alibaba, Tencent Freeze AI Tools During High-Stakes China Exam", by: "Bloomberg", d: "2025.06.09", u: "https://www.bloomberg.com/news/articles/2025-06-09/alibaba-tencent-freeze-ai-tools-during-high-stakes-china-exam" },
    mothership_gaokao: { t: "Alibaba, Tencent and others restrict AI features during gaokao", by: "Mothership", d: "2025.06", u: "https://mothership.sg/2025/06/alibaba-tencent-gaokao/" },
    kt_glasses: { t: "As AI glasses get harder to detect, universities scramble to update exam rules", by: "The Korea Times", d: "2026.08.03", u: "https://koreatimes.co.kr/southkorea/society/20260803/as-ai-glasses-get-harder-to-detect-universities-scramble-to-update-exam-rules" },
    nz_glasses: { t: "Uni student caught wearing smart glasses in exam", by: "1News", d: "2026.09.04", u: "https://www.1news.co.nz/2026/09/04/uni-student-caught-wearing-smart-glasses-in-exam/" },
    the_glasses: { t: "‘Checkmate’ looms for traditional tests amid AI glasses epidemic", by: "Times Higher Education", d: "2026", u: "https://www.timeshighereducation.com/news/checkmate-looms-traditional-tests-amid-ai-glasses-epidemic" },
    gizmodo_sat: { t: "The College Board is banning students from using smart glasses during the SATs", by: "Gizmodo", d: "2026", u: "https://gizmodo.com/the-college-board-is-banning-students-from-using-smart-glasses-during-the-sats-2000718422" },
    zdnet_jam: { t: "“수능장만 전파 차단 안 돼”…정부가 휴대폰 수거·사후 추적 선택한 이유", by: "ZDNet Korea", d: "2026.11.18", u: "https://zdnet.co.kr/view?no=20261118101051" },
    bizwatch_jam: { t: "시험장 전파 차단과 전파법", by: "비즈워치", d: "2026.12.02", u: "https://news.bizwatch.co.kr/article/mobile/2026/12/02/0035" },
    korea_detector: { t: "국가자격시험 부정행위 대응 강화 — 전파탐지기 도입", by: "대한민국 정책브리핑", d: "2026", u: "https://m.korea.kr/news/policyNewsView.do?newsId=148976381" },
    meta_share: { t: "How to share photos and videos with AI glasses", by: "Meta Help Center", d: "", u: "https://www.meta.com/help/ai-glasses/683425686669295/" },
    vanhoef2016: { t: "Why MAC Address Randomization is not Enough: An Analysis of Wi-Fi Network Discovery Mechanisms (ASIA CCS 2016)", by: "Vanhoef, Matte, Cunche, Cardoso, Piessens", d: "2016", u: "https://lirias.kuleuven.be/bitstream/123456789/543617/1//asiaccs2016.pdf" },
    martin2017: { t: "A Study of MAC Address Randomization in Mobile Devices and When it Fails", by: "Martin et al. (arXiv:1703.02874)", d: "2017", u: "https://arxiv.org/pdf/1703.02874" },
    plan: { t: "시험장 무선 통신 감지 도구 기획서", by: "내부 기획서", d: "2026.12.07", u: "" },
  };

  SP.STATS = [
    { n: 111, unit: "건", label: "2027학년도 수능 전자기기 관련 부정행위", note: "스마트안경·소형 카메라·무선 이어폰 포함 · 교육부 11.20 집계", src: "khan_suneung" },
    { n: 474, unit: "건", label: "같은 수능 전체 부정행위 적발", note: "전년 대비 +69.9% · 11.25 기준 국회 업무보고", src: "wikitree_474" },
    { n: 1400, unit: "명", label: "중간고사가 무효가 된 고려대 비대면 강의 수강 인원", note: "2025.11 · 채팅방 화면 공유 정황", src: "khan_korea" },
    { n: 4, unit: "일", label: "가오카오 기간 중국 AI 챗봇이 사진 인식을 멈춘 기간", note: "2025.6.7–10 · Qwen, Yuanbao, Kimi, Doubao", src: "mothership_gaokao" },
    { n: 0, unit: "", label: "시험 목적의 전파 차단을 허용하는 현행 전파법 조항", note: "차단은 국방 등 예외로 한정 · 수거와 사후 추적을 택한 이유", src: "zdnet_jam" },
  ];

  SP.TICKER = [
    ["주간경향", "수능 전자기기 부정행위 111건… 스마트안경·소형 카메라까지", "khan_suneung"],
    ["ZDNet", "“수능장만 전파 차단 안 돼”… 정부, 휴대폰 수거·사후 추적 선택", "zdnet_jam"],
    ["Korea Times", "AI 안경 탐지 어려워지자 대학들 시험 규정 개정 서둘러", "kt_glasses"],
    ["Bloomberg", "알리바바·텐센트, 가오카오 기간 AI 사진 인식 기능 중단", "bloomberg_gaokao"],
    ["뉴시스", "“한 대학만의 일 아니다”… 오픈채팅방·AI 커닝 만연", "newsis_all"],
    ["1News", "오클랜드대, 시험 중 스마트안경 착용 학생 적발", "nz_glasses"],
    ["Gizmodo", "College Board, SAT에서 스마트안경 사용 금지", "gizmodo_sat"],
    ["정책브리핑", "국가자격시험에 전파탐지기 도입 추진", "korea_detector"],
  ];

  SP.TIMELINE = [
    { d: "2016", t: "“MAC 주소 무작위화로는 부족하다”", b: "Vanhoef 등은 Wi-Fi 탐색 요청 속 정보만으로 기기를 상당 시간 추적할 수 있음을 보였다. 이 도구는 거꾸로, 일부러 ‘누구’를 묻지 않는다.", src: "vanhoef2016", tag: "논문" },
    { d: "2025.06", t: "AI가 시험 시간에 쉰다", b: "가오카오 기간 중국 주요 AI 챗봇이 시험 시간 동안 사진 인식·문제 풀이 기능을 멈췄다.", src: "bloomberg_gaokao", tag: "중국" },
    { d: "2025.11", t: "명문대의 AI 커닝", b: "연세대 비대면 강의에서 생성형 AI 집단 부정행위가, 고려대 1,400명 강의에선 화면 공유 정황이 드러나 중간고사가 무효가 됐다.", src: "khan_korea", tag: "대학" },
    { d: "2026.08", t: "AI 안경, 규정보다 빠르다", b: "대학들이 시험 규정 개정을 서두른다. 중앙대 의대는 시험장 AI 안경을 금지했고, 아직 논의조차 못 한 곳도 있다.", src: "kt_glasses", tag: "대학" },
    { d: "2026.09", t: "안경 쓴 응시자", b: "뉴질랜드 오클랜드대에서 사전 공지에도 시험 중 스마트안경을 쓴 학생이 감독관 눈에 적발됐다.", src: "nz_glasses", tag: "해외" },
    { d: "2026.11.18", t: "차단 대신 수거", b: "정부는 수능장 전파 차단 대신 휴대폰 수거와 사후 추적을 택했다. 전파법과 주변 통신 피해 때문이다.", src: "zdnet_jam", tag: "정책" },
    { d: "2026.11.19", t: "2027학년도 수능", b: "전자기기 관련 부정행위 111건. 스마트안경, 소형 카메라, 무선 이어폰이 나왔다. 전체 부정행위는 474건으로 늘었다.", src: "khan_suneung", tag: "수능" },
    { d: "2026.12.07", t: "듣기만 하는 감독관", b: "Mac 한 대로 Wi-Fi·BLE를 듣는 감지 도구가 실기기에서 동작을 확인했다. 미허용 AP, AirDrop류 직접 통신, 이어폰 케이스 열기 경보. 셀룰러는 듣지 못한다.", src: "plan", tag: "오늘" },
  ];

  SP.BLIND = [
    { k: "셀룰러 (LTE/5G) 직접 통신", why: "Mac의 무선 칩으로는 들을 수 없는 주파수", fix: "기기 수거 · 감독", sev: "치명" },
    { k: "연결이 끝난 블루투스 음성", why: "이어폰은 케이스를 여는 전후의 신호만 잡힌다", fix: "입실 전 육안 확인", sev: "큼" },
    { k: "다른 채널의 통신", why: "센서 한 대는 한 번에 한 채널만 듣는다", fix: "채널 순회 · 센서 추가", sev: "큼" },
    { k: "측정 때 이미 실내에 있던 기기", why: "기준선에 포함되어 제외된다", fix: "반드시 입실 전 측정", sev: "운영" },
    { k: "신호를 내지 않는 기기", why: "수신만 하는 도구에는 보이지 않는다", fix: "없음", sev: "근본" },
    { k: "주소를 바꾸는 기기끼리의 교체", why: "한 대가 나가고 한 대가 들어오면 대수가 같다", fix: "‘전부 알림’ 모드", sev: "작음" },
  ];
})();

/* 영상 브리핑 — 모두 YouTube oEmbed로 존재·임베드 허용·채널명을 확인한 공식 방송사 영상 (2026.12.07 확인). 제목은 원문 그대로. */
(function () {
  const SP = window.SP;
  SP.VIDEO_CATS = [
    { k: "all", n: "전체" },
    { k: "suneung", n: "수능 현장" },
    { k: "policy", n: "대책과 실험" },
    { k: "univ", n: "대학가 AI 커닝" },
    { k: "world", n: "해외 시선" },
  ];
  SP.VIDEOS = [
    { id: "je27ROC4Rso", ch: "JTBC News", d: "수능 이틀 전", cat: "policy", t: "수능 이틀 앞두고 AI 부정행위 비상…교육부도 \"못 잡을 것 같다\"? 스마트안경·초소형 카메라 직접 써봤더니｜빽투빽",
      note: "기자가 스마트안경과 초소형 카메라를 직접 써 본다. 육안 검사의 한계를 보여 주는 영상. 관제실의 ‘스마트안경’ 버튼과 같이 보면 좋다." },
    { id: "AF_y45KzHTU", ch: "KBS News", d: "2026.11.19", cat: "suneung", t: "[속보] 충남 천안 수능 시험장서 '스마트안경 부정행위 의심' 신고…경찰 수사/2026년 11월 19일(목)/KBS",
      note: "시험 당일 속보. 1면 숫자 111건 중 한 건이 신고되던 순간." },
    { id: "PQwCx-vZeS4", ch: "KBS News", d: "2026.11.19", cat: "suneung", t: "[이슈] 초유의 대책에도 부정행위자 98명/AI에 수능풀이 \"46초 만에 만점\"/2026년 11월 19일(목)/KBS",
      note: "당일 중간 집계 98명. AI가 문제를 푸는 데는 1분도 걸리지 않는다. 남은 시간은 그 답을 전달하는 데 쓰이고, 전달하는 길은 전파다." },
    { id: "6o60yrpTnGw", ch: "MBCNEWS", d: "2026.11.20", cat: "suneung", t: "\"갑자기 불려나갔어요\"‥카메라·AI안경·이어폰도 (2026.11.20/뉴스25/MBC)",
      note: "카메라, AI안경, 이어폰이 모두 나왔다. 셋 다 혼자서는 아무것도 못 하고 어딘가와 통신해야 하는 기기다." },
    { id: "F431oN7erP0", ch: "KBS News", d: "2026.11.16", cat: "policy", t: "수능 AI 부정행위 비상…정부 “수능 연기 없다” / KBS 2026.11.16.",
      note: "시험 사흘 전 정부 입장. 차단 대신 수거와 사후 추적을 택한 배경이다." },
    { id: "g_Zz422Sc4A", ch: "TJB NEWS", d: "2026", cat: "policy", t: "\"시험 시작하자 안경 바꿔\" 중·고교 AI 안경 부정행위｜ TJB 대전·세종·충남뉴스",
      note: "입실 검사를 통과한 뒤 안경을 바꿔 쓰는 수법. ‘입실 전 기준선’만으로는 부족하고 시험 중 감시가 필요한 이유다." },
    { id: "DhOKM4i2oB8", ch: "뉴스TVCHOSUN", d: "2026", cat: "policy", t: "시험 시작하자 안경 바꿔 썼다가…대입 수리논술 시험장서 '스마트 안경' 적발 [뉴스9]",
      note: "수능 전 대학 논술에서도 같은 수법이 나왔다. 수능 날에만 생긴 일이 아니었다." },
    { id: "bJYaq_q3P0c", ch: "연합뉴스", d: "2025.11", cat: "univ", t: "수백명 'AI커닝' 연세대 발칵…\"발뺌하면 유기정학\" / 연합뉴스 (Yonhapnews)",
      note: "비대면 시험에는 감독할 방 자체가 없다. 전파 감지 도구도 손쓸 수 없는 영역이다." },
    { id: "08S5YY-Lft4", ch: "SBS 뉴스", d: "2025.11", cat: "univ", t: "연세대, AI로 집단 부정행위…\"평가 방식 바꿔야\" / SBS 8뉴스",
      note: "“평가 방식을 바꿔야 한다”는 지적은 이 지면의 사설과 결론이 같다." },
    { id: "wJPGcfSDxI8", ch: "JTBC News", d: "2025.11", cat: "univ", t: "대규모 '커닝' 사태에 대학가 '충격'…\"AI 부정행위 판쳐\" / JTBC 아침&",
      note: "연세대에 이어 고려대까지 번진 사태를 정리한 아침 뉴스." },
    { id: "R6WdmGwflRE", ch: "CNN", d: "2026", cat: "world", t: "AI glasses are creating a cheating problem",
      note: "CNN이 본 동아시아 시험장의 AI 안경 문제. 시험 문화가 치열한 곳일수록 장비도 빨리 들어온다." },
    { id: "JwvH1Yu-n3o", ch: "BBC World Service", d: "2026", cat: "world", t: "Can exam cheating using smart glasses be stopped? - Asia Specific podcast, BBC World Service",
      note: "“막을 수 있는가?”라는 질문에 대해 이 도구는 막지 못하고 들을 뿐이라고 답한다." },
    { id: "-LuZesi9t5M", ch: "The Star", d: "2026.11", cat: "world", t: "Korea to inspect glasses worn by exam candidates after AI cheating scandal",
      note: "해외 언론이 전한 수능 안경 전수 검사. 육안 검사는 사람의 눈에 기대는 방식이라 수법이 바뀌면 따라가기 어렵다." },
  ];
})();
