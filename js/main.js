/* 지면 렌더링 + 초기화 */
(function () {
  const SP = window.SP;
  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const srcLink = (key, label) => {
    const s = SP.SOURCES[key];
    if (!s || !s.u) { const sp = el("span", "src", label || (s ? s.by : "")); return sp; }
    const a = el("a", "src", label || `${s.by}${s.d ? " · " + s.d : ""}`); a.href = s.u; a.target = "_blank"; a.rel = "noopener noreferrer";
    return a;
  };

  // 날짜
  const d = new Date();
  $("todayStr").textContent = `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 ${"일월화수목금토"[d.getDay()]}요일`;

  // 숫자
  const sl = $("statList");
  SP.STATS.forEach((s) => {
    const row = el("div", "stat");
    const num = el("div", "stat-n"); num.dataset.n = s.n; num.textContent = "0";
    const u = el("span", "stat-u", s.unit); num.append(u);
    const txt = el("div", "stat-t");
    txt.append(el("b", null, s.label), el("small", null, s.note + " "), srcLink(s.src, "↗ 출처"));
    row.append(num, txt); sl.append(row);
  });
  const io = new IntersectionObserver((ents) => ents.forEach((en) => {
    if (!en.isIntersecting) return;
    const n = en.target, target = +n.dataset.n, u = n.querySelector(".stat-u"); io.unobserve(n);
    const t0 = performance.now();
    (function tick(now) {
      const k = Math.min(1, (now - t0) / 1200), v = Math.round(target * (1 - Math.pow(1 - k, 3)));
      n.firstChild.nodeValue = v.toLocaleString("ko-KR");
      if (k < 1) requestAnimationFrame(tick); else n.firstChild.nodeValue = target.toLocaleString("ko-KR");
    })(t0);
    n.append(u);
  }), { threshold: 0.4 });
  document.querySelectorAll(".stat-n").forEach((n) => io.observe(n));

  // 속보 띠 (두 번 반복해 끊김 없이 흐르게)
  const ti = $("tickerInner");
  for (let r = 0; r < 2; r++) SP.TICKER.forEach(([by, t, key]) => {
    const a = el("a", "tk"); a.href = SP.SOURCES[key].u; a.target = "_blank"; a.rel = "noopener noreferrer";
    a.append(el("b", null, by), document.createTextNode(" " + t));
    ti.append(a);
  });

  // 연표
  const tl = $("timeline");
  SP.TIMELINE.forEach((it) => {
    const li = el("li", it.tag === "오늘" ? "today" : "");
    li.append(el("div", "tl-d", it.d));
    const body = el("div", "tl-b");
    body.append(el("span", "tl-tag", it.tag), el("h4", null, it.t), el("p", null, it.b), srcLink(it.src));
    li.append(body); tl.append(li);
  });

  // 사각지대
  const bg = $("blindGrid");
  SP.BLIND.forEach((b) => {
    const c = el("div", "blind-card");
    c.append(el("span", "bc-sev", b.sev), el("h4", null, b.k), el("p", null, b.why), el("div", "bc-fix", "대응 · " + b.fix));
    bg.append(c);
  });

  // 참고 자료
  const groups = [
    ["수능·시험 부정행위", ["khan_suneung", "khan_suneung98", "wikitree_474", "newsis_5yr"]],
    ["대학가 AI 커닝", ["newsis_yonsei", "khan_korea", "newsis_all", "khan_question"]],
    ["스마트안경과 해외", ["kt_glasses", "nz_glasses", "the_glasses", "gizmodo_sat", "meta_share", "bloomberg_gaokao", "mothership_gaokao"]],
    ["전파 차단·탐지 정책", ["zdnet_jam", "bizwatch_jam", "korea_detector"]],
    ["논문·기술", ["vanhoef2016", "martin2017", "plan"]],
  ];
  SP.VIDEOS.forEach((v) => (SP.SOURCES["yt_" + v.id] = { t: v.t, by: v.ch + " · YouTube", d: v.d, u: "https://www.youtube.com/watch?v=" + v.id }));
  groups.push(["방송 영상", SP.VIDEOS.map((v) => "yt_" + v.id)]);
  const rg = $("refs");
  groups.forEach(([g, keys]) => {
    const col = el("div", "ref-col"); col.append(el("h4", null, g));
    const ul = el("ul");
    keys.forEach((k) => {
      const s = SP.SOURCES[k], li = el("li");
      if (s.u) { const a = el("a", null, s.t); a.href = s.u; a.target = "_blank"; a.rel = "noopener noreferrer"; li.append(a); }
      else li.append(el("span", null, s.t));
      li.append(el("small", null, `${s.by}${s.d ? " · " + s.d : ""}`));
      ul.append(li);
    });
    col.append(ul); rg.append(col);
  });

  SP.initVideos();
  SP.initControlRoom();
  SP.initHopCalc();
})();
