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
