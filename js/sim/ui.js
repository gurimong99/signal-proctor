/* 관제실 UI — 대시보드, 컨트롤, 루프. 주변 기기가 보낸 이름은 textContent로만 표시한다(화면 안전). */
(function () {
  const SP = (window.SP = window.SP || {});
  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const fmtT = (t) => { const s = Math.max(0, Math.floor(t)); return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`; };
  SP.fmtT = fmtT;

  SP.initControlRoom = function () {
    const eng = new SP.Engine();
    const floor = new SP.FloorRenderer($("floor"));
    const wf = new SP.WaterfallRenderer($("waterfall"));
    let speed = 2, nextAuto = 0, dirty = { log: true, cases: true };

    // ── 컨트롤 ──
    $("btnBaseline").onclick = () => eng.startBaseline();
    $("btnExam").onclick = () => eng.startExam();
    $("btnReset").onclick = () => { eng.reset(); alertNodes.clear(); $("alerts").innerHTML = ""; dirty.cases = dirty.log = true; };

    const grid = $("injectGrid");
    Object.entries(SP.SCENARIOS).forEach(([k, sc]) => {
      const b = el("button", "inj");
      b.append(el("span", "inj-ico", sc.ico), el("b", null, sc.name), el("small", null, sc.hint));
      b.onclick = () => eng.inject(k);
      grid.append(b);
    });
    $("autoMode").onchange = (ev) => { nextAuto = eng.t + 3; if (ev.target.checked && eng.phase !== "exam") eng.log("자동 출제는 시험 중에만 동작합니다", "dim"); };

    const fixedSel = $("cfgFixed");
    SP.CHANNELS.forEach((c) => { const o = el("option", null, `ch ${c} (${c > 14 ? "5GHz" : "2.4GHz"})`); o.value = c; if (c === 36) o.selected = true; fixedSel.append(o); });
    const chans = $("cfgChans");
    SP.CHANNELS.forEach((c) => {
      const b = el("button", "chip on", String(c)); b.type = "button"; b.title = `채널 ${c} 순회 포함`;
      b.onclick = () => {
        const set = new Set(eng.cfg.channels);
        if (set.has(c)) { if (set.size === 1) return; set.delete(c); } else set.add(c);
        eng.cfg.channels = SP.CHANNELS.filter((x) => set.has(x)); eng.hop.idx = 0;
        b.classList.toggle("on", set.has(c));
      };
      chans.append(b);
    });
    $("cfgMode").onchange = (e) => { eng.cfg.mode = e.target.value; $("fixedWrap").classList.toggle("hidden", e.target.value !== "fixed"); chans.classList.toggle("hidden", e.target.value === "fixed"); $("cfgDwell").parentElement.classList.toggle("hidden", e.target.value === "fixed"); };
    fixedSel.onchange = (e) => (eng.cfg.fixed = +e.target.value);
    $("cfgDwell").oninput = (e) => { eng.cfg.dwell = +e.target.value; $("dwellVal").textContent = (+e.target.value).toFixed(1) + "s"; };
    $("cfgWifi").oninput = (e) => { eng.cfg.wifiThr = +e.target.value; $("wifiVal").textContent = e.target.value + " dBm"; };
    $("cfgBle").oninput = (e) => { eng.cfg.bleThr = +e.target.value; $("bleVal").textContent = e.target.value + " dBm"; };
    $("cfgBleMode").onchange = (e) => (eng.cfg.bleMode = e.target.value);
    $("cfgSpeed").onchange = (e) => (speed = +e.target.value);

    eng.on((type) => { if (type === "log") dirty.log = true; if (type === "cases") dirty.cases = true; if (type === "alert") flash(); });

    function flash() {
      const p = $("statusPill"); p.classList.remove("flash"); void p.offsetWidth; p.classList.add("flash");
    }

    // ── 경보 목록 (키 기반 갱신: 버튼 클릭이 재렌더링에 먹히지 않게) ──
    const alertNodes = new Map();
    function renderAlerts() {
      const ul = $("alerts");
      const list = [...eng.alerts.values()].sort((a, b) => (a.status === b.status ? b.last - a.last : a.status === "active" ? -1 : 1));
      const live = new Set();
      list.forEach((a) => {
        live.add(a.id);
        let n = alertNodes.get(a.id);
        if (!n) {
          n = el("li", "alert");
          n.innerHTML = '<div class="al-top"><span class="sev"></span><b class="al-type"></b></div><div class="al-meta mono"></div><div class="al-act"><button class="btn xs ack">확인</button><button class="btn xs allow">허용 등록</button></div>';
          n.querySelector(".ack").onclick = () => eng.ack(a.id);
          n.querySelector(".allow").onclick = () => { if (a.src) eng.allowMac(a.src); };
          if (a.key.startsWith("probe") || a.key.startsWith("blecount")) n.querySelector(".allow").remove();
          alertNodes.set(a.id, n);
        }
        n.className = `alert sev-${a.sev} ${a.status === "active" ? "is-active" : "is-cand"} ${a.ack ? "is-ack" : ""}`;
        n.querySelector(".sev").textContent = a.status === "active" ? SP.SEV_LABEL[a.sev] : `후보 ${a.hits.length}/3`;
        n.querySelector(".al-type").textContent = a.type;
        const dur = a.status === "active" ? `${Math.round(eng.t - a.raised)}초째` : "확인 중";
        const d = SP.estDistance(a.rssi, a.band).toFixed(1);
        n.querySelector(".al-meta").textContent = `${a.ch !== "–" ? "ch " + a.ch + " · " : "BLE · "}${a.rssi} dBm · 센서에서 ≈${d}m · ${dur}`;
        const ack = n.querySelector(".ack"); ack.disabled = !!a.ack || a.status !== "active"; ack.textContent = a.ack ? "확인됨" : "확인";
        if (n.parentNode !== ul) ul.append(n);
      });
      for (const [id, n] of alertNodes) if (!live.has(id)) { n.remove(); alertNodes.delete(id); }
      let empty = ul.querySelector(".empty");
      if (!list.length && !empty) ul.append(el("li", "empty", eng.phase === "baseline" ? "기준선 측정 중 — 경보 억제" : "경보 없음"));
      if (list.length && empty) empty.remove();
      list.forEach((a) => ul.append(alertNodes.get(a.id))); // 순서 유지
      $("alertCount").textContent = list.filter((a) => a.status === "active").length;
    }

    function renderStatus() {
      const p = $("statusPill"), span = p.querySelector("span");
      const active = [...eng.alerts.values()].filter((a) => a.status === "active");
      const unack = active.filter((a) => !a.ack).length;
      let cls = "s-idle", txt = "대기 · 기준선 없음";
      if (eng.phase === "baseline") { cls = "s-base"; txt = "기준선 측정 중 · 경보 일부 억제"; }
      else if (eng.phase === "armed") { cls = "s-idle"; txt = "기준선 완료 · 시험 시작 대기"; }
      else if (eng.phase === "exam") { cls = "s-ok"; txt = "감시 중 · 이상 없음"; }
      if (unack) { cls = "s-alert"; txt = `경보 ${unack}건 · 해당 구역 확인`; }
      else if (active.length && eng.phase === "exam") { cls = "s-warn"; txt = `감시 중 · 확인된 경보 ${active.length}건 진행`; }
      p.className = "status " + cls + (p.classList.contains("flash") ? " flash" : "");
      span.textContent = txt;
      document.querySelectorAll("#steps li").forEach((li) => {
        const order = { setup: 0, baseline: 1, armed: 1.5, exam: 2 }, me = order[li.dataset.p], cur = order[eng.phase];
        li.className = me === cur ? "cur" : me < cur ? "done" : "";
      });
      $("btnExam").disabled = eng.phase === "exam";
      $("btnBaseline").disabled = eng.phase === "baseline" || eng.phase === "exam";
      $("btnBaseline").textContent = eng.base.aps.size ? "① 기준선 재측정" : "① 기준선 측정";
      // 기준선 박스
      const box = $("baselineBox");
      const showBox = eng.phase === "baseline" || eng.phase === "armed";
      box.classList.toggle("hidden", !showBox);
      if (showBox) {
        const done = eng.phase !== "baseline";
        $("blLeft").textContent = done ? "완료" : `${Math.ceil(eng.baselineLeft)}초 남음`;
        $("blBar").style.width = (done ? 100 : (1 - eng.baselineLeft / SP.BASELINE_SECONDS) * 100) + "%";
        $("blCounts").textContent = `제외 AP ${eng.base.aps.size} · 주변 기기 ${eng.base.clients.size} · BLE ${eng.base.ble.size}`;
        const w = $("blWarn");
        w.classList.toggle("hidden", !eng.base.warn.size);
        if (eng.base.warn.size) w.textContent = `⚠ 실내 세기로 잡힌 항목 ${eng.base.warn.size}개: ${[...eng.base.warn.values()].slice(0, 3).join(", ")} — 모르는 기기라면 측정 전에 치우세요.`;
      }
    }

    const STATE_TXT = { base: "기준선", allow: "허용", weak: "실외", seen: "수신", cand: "후보", alert: "경보", off: "감시꺼짐" };
    function renderTable() {
      const tb = $("emitBody"); tb.textContent = "";
      const rows = [...eng.table.values()].sort((a, b) => b.rssi - a.rssi).slice(0, 10);
      rows.forEach((r) => {
        const tr = el("tr", "st-" + (r.state || "seen"));
        tr.append(el("td", null, `${r.band} ${r.kind}`), el("td", "mono addr", r.name ? r.name : r.mac.slice(0, 8) + "…"), el("td", "mono", String(r.ch)), el("td", "mono", String(r.rssi)), el("td", null, STATE_TXT[r.state] || "수신"));
        tb.append(tr);
      });
      if (!rows.length) { const tr = el("tr"); const td = el("td", "empty", "수신 대기"); td.colSpan = 5; tr.append(td); tb.append(tr); }
    }

    function renderLog() {
      const ul = $("log"); ul.textContent = "";
      eng.logs.slice(0, 60).forEach((l) => {
        const li = el("li", "lv-" + l.lvl);
        li.append(el("span", "t", "T+" + fmtT(l.t)), el("span", null, l.msg));
        ul.append(li);
      });
    }

    function renderCases() {
      const ul = $("cases"); ul.textContent = "";
      const cs = eng.cases;
      const det = cs.filter((c) => c.outcome === "detected"), miss = cs.filter((c) => c.outcome === "missed"), blind = cs.filter((c) => c.outcome === "blind");
      $("scDet").textContent = det.length; $("scMiss").textContent = miss.length; $("scBlind").textContent = blind.length;
      const withDelay = det.filter((c) => c.delay != null);
      $("scDelay").textContent = withDelay.length ? (withDelay.reduce((s, c) => s + c.delay, 0) / withDelay.length).toFixed(1) + "s" : "–";
      if (!cs.length) { ul.append(el("li", "empty", "아직 주입한 행동이 없습니다.")); return; }
      cs.slice(0, 12).forEach((c) => {
        const li = el("li", "case o-" + (c.outcome || "pending"));
        const tag = { detected: "적발", missed: "놓침", blind: "감지 불가" }[c.outcome] || "진행 중";
        li.append(el("span", "c-ico", c.ico));
        const body = el("div", "c-body");
        body.append(el("b", null, c.name), el("small", null,
          c.outcome === "detected" ? `${c.delay != null ? c.delay.toFixed(1) + "초 만에 · " : ""}${c.how}` :
          c.outcome ? c.why : `T+${fmtT(c.born)} 시작${c.meta ? " · " + c.meta : ""}`));
        li.append(body, el("span", "c-tag", tag));
        ul.append(li);
      });
    }

    // ── 루프 ──
    let last = performance.now(), acc = 0;
    function frame(now) {
      const real = Math.min(0.1, (now - last) / 1000); last = now;
      let sim = real * speed;
      while (sim > 0) { const d = Math.min(0.05, sim); eng.step(d); sim -= d; }
      if ($("autoMode").checked && eng.phase === "exam" && eng.t >= nextAuto) {
        const keys = ["glasses", "earbuds", "hotspot", "pocket", "neighbor", "airdrop", "cellular", "glasses", "earbuds", "hotspot"];
        eng.inject(keys[Math.floor(Math.random() * keys.length)]);
        nextAuto = eng.t + 20 + Math.random() * 20;
      }
      floor.draw(eng, real * speed);
      acc += real;
      if (acc > 0.2) {
        acc = 0;
        $("clock").textContent = `T+${fmtT(eng.t)} · ${eng.cfg.mode === "hop" ? `순회 ${eng.cfg.channels.length}ch / ${eng.cfg.dwell.toFixed(1)}s` : `고정 ch ${eng.cfg.fixed}`} · ${speed}×`;
        renderStatus(); renderAlerts(); renderTable(); wf.draw(eng);
        if (dirty.log) { renderLog(); dirty.log = false; }
        if (dirty.cases) { renderCases(); dirty.cases = false; }
      }
      requestAnimationFrame(frame);
    }
    window.addEventListener("resize", () => { floor.resize(); wf.resize(); });
    requestAnimationFrame(frame);

    // ?demo — 발표용: 기준선을 빠르게 지나 자동 출제로 시험을 돌린다
    if (/[?&]demo\b/.test(location.search)) {
      speed = 8; $("cfgSpeed").value = "8";
      eng.startBaseline();
      eng.on((type) => {
        if (type === "phase" && eng.phase === "armed") {
          eng.startExam(); $("autoMode").checked = true; nextAuto = eng.t + 1;
          speed = 2; $("cfgSpeed").value = "2";
        }
      });
    }
    SP.engine = eng; // 디버그용
  };
})();
