/* 채널 순회 적발 확률 — 몬테카를로
 * 표적: 무작위 채널 하나에서 시작 시점 무작위로 T초간 초당 r프레임 송신 (프레임 도착은 포아송)
 * 센서: C개 채널을 차례로 (전환 h초 → 청취 D초) 반복. 경보 = 들은 프레임 중 10초 안에 3개 이상.
 */
(function () {
  const SP = (window.SP = window.SP || {});
  const $ = (id) => document.getElementById(id);
  const SERIES = [
    { C: 3, color: "#338ced", name: "3채널" },
    { C: 7, color: "#e76624", name: "7채널" },
    { C: 13, color: "#00a888", name: "13채널" },
  ];

  function poisson(l) {
    if (l > 40) return Math.max(0, Math.round(l + Math.sqrt(l) * (Math.random() + Math.random() + Math.random() - 1.5) * 2));
    const L = Math.exp(-l); let k = 0, p = 1;
    do { k++; p *= Math.random(); } while (p > L);
    return k - 1;
  }

  function simulate({ C, D, h, T, r, trials = 1500 }) {
    if (C === 1) h = 0;
    const slot = D + h, cyc = C * slot;
    let det = 0, delay = 0;
    for (let i = 0; i < trials; i++) {
      const k = Math.floor(Math.random() * C), s = Math.random() * cyc, e = s + T;
      const times = [];
      for (let m = Math.floor(s / cyc) - 1; m <= Math.floor(e / cyc); m++) {
        const a = Math.max(s, m * cyc + k * slot + h), b = Math.min(e, m * cyc + (k + 1) * slot);
        if (b <= a) continue;
        const n = poisson((b - a) * r);
        for (let j = 0; j < n; j++) times.push(a + Math.random() * (b - a));
        if (times.length > 200) break;
      }
      if (times.length < 3) continue;
      times.sort((x, y) => x - y);
      for (let j = 2; j < times.length; j++) if (times[j] - times[j - 2] <= 10) { det++; delay += times[j] - s; break; }
    }
    return { p: det / trials, delay: det ? delay / det : null };
  }
  SP.simulateHop = simulate;

  SP.initHopCalc = function () {
    const st = { T: 4, r: 150, C: 7, D: 1.5, h: 0.07 };
    const presets = [
      { n: "스마트안경 사진 전송", T: 4, r: 150 },
      { n: "AirDrop 사진 한 장", T: 2, r: 100 },
      { n: "휴대폰 탐색 요청", T: 1, r: 6 },
      { n: "핫스팟 비콘 (상시)", T: 30, r: 10 },
    ];
    const pw = $("presets");
    presets.forEach((p) => {
      const b = document.createElement("button"); b.className = "chip"; b.type = "button"; b.textContent = p.n;
      b.onclick = () => { st.T = p.T; st.r = p.r; $("calcT").value = p.T; $("calcR").value = p.r; sync(); };
      pw.append(b);
    });
    const bind = (id, key, fmt) => { $(id).oninput = (e) => { st[key] = key === "h" ? +e.target.value / 1000 : +e.target.value; sync(); }; st._fmt = st._fmt || {}; st._fmt[key] = fmt; };
    bind("calcT", "T"); bind("calcR", "r"); bind("calcC", "C"); bind("calcD", "D"); bind("calcH", "h");

    // 범례
    const lg = $("chartLegend");
    SERIES.forEach((s) => { const sp = document.createElement("span"); sp.innerHTML = `<i style="background:${s.color}"></i>`; sp.append(s.name); lg.append(sp); });

    let timer = null;
    function sync() {
      $("cT").textContent = st.T.toFixed(1) + "s"; $("cR").textContent = st.r; $("cC").textContent = st.C;
      $("cD").textContent = st.D.toFixed(1) + "s"; $("cH").textContent = Math.round(st.h * 1000) + "ms";
      clearTimeout(timer); timer = setTimeout(compute, 60);
    }
    function compute() {
      const res = simulate(Object.assign({}, st, { trials: 4000 }));
      $("cP").textContent = Math.round(res.p * 100) + "%";
      const cyc = st.C === 1 ? st.D : st.C * (st.D + st.h);
      $("cSub").textContent = `한 바퀴 ${cyc.toFixed(2)}s · 채널당 청취 비율 ${st.C === 1 ? 100 : Math.round((st.D / cyc) * 100)}%` + (res.delay != null ? ` · 적발 시 평균 ${res.delay.toFixed(1)}s` : "");
      drawChart();
    }

    const xs = []; for (let d = 0.2; d <= 5.001; d += 0.2) xs.push(+d.toFixed(1));
    function drawChart() {
      const data = SERIES.map((s) => xs.map((D) => simulate({ C: s.C, D, h: st.h, T: st.T, r: st.r, trials: 900 }).p));
      const box = $("chartBox");
      const W = box.clientWidth || 600, H = 300, m = { l: 44, r: 64, t: 12, b: 34 };
      const X = (d) => m.l + ((d - 0.2) / 4.8) * (W - m.l - m.r), Y = (p) => m.t + (1 - p) * (H - m.t - m.b);
      let svg = `<svg viewBox="0 0 ${W} ${H}" width="100%" height="${H}" role="img" aria-label="머무는 시간별 적발 확률">`;
      [0, 0.25, 0.5, 0.75, 1].forEach((p) => {
        svg += `<line x1="${m.l}" x2="${W - m.r}" y1="${Y(p)}" y2="${Y(p)}" stroke="#1f2a26" stroke-width="1"/>`;
        svg += `<text x="${m.l - 8}" y="${Y(p) + 4}" text-anchor="end" class="ax">${p * 100}%</text>`;
      });
      [0.2, 1, 2, 3, 4, 5].forEach((d) => (svg += `<text x="${X(d)}" y="${H - 12}" text-anchor="middle" class="ax">${d}s</text>`));
      svg += `<text x="${W - m.r}" y="${H - 0}" text-anchor="end" class="ax">채널당 머무는 시간 →</text>`;
      // 현재 설정 표시
      svg += `<line x1="${X(st.D)}" x2="${X(st.D)}" y1="${m.t}" y2="${H - m.b}" stroke="#7d8f87" stroke-dasharray="3 4"/>`;
      svg += `<text x="${X(st.D) + 4}" y="${m.t + 10}" class="ax">현재 ${st.D.toFixed(1)}s</text>`;
      data.forEach((ys, i) => {
        const s = SERIES[i];
        const d = ys.map((p, j) => `${j ? "L" : "M"}${X(xs[j]).toFixed(1)},${Y(p).toFixed(1)}`).join("");
        svg += `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
        const lastY = Y(ys[ys.length - 1]);
        svg += `<text x="${W - m.r + 8}" y="${lastY + 4 + (i - 1) * 2}" class="dl">${s.name}</text>`;
      });
      svg += `<g id="hover" style="display:none"><line id="hvLine" y1="${m.t}" y2="${H - m.b}" stroke="#d7e2dc" stroke-opacity=".4"/>${SERIES.map((s, i) => `<circle id="hvDot${i}" r="4.5" fill="${s.color}" stroke="#0f1513" stroke-width="2"/>`).join("")}</g>`;
      svg += `<rect id="hit" x="${m.l}" y="${m.t}" width="${W - m.l - m.r}" height="${H - m.t - m.b}" fill="transparent"/></svg><div class="tip" id="tip"></div>`;
      box.innerHTML = svg;
      const hit = box.querySelector("#hit"), g = box.querySelector("#hover"), tip = box.querySelector("#tip");
      hit.addEventListener("mousemove", (ev) => {
        const rect = box.querySelector("svg").getBoundingClientRect();
        const px = ((ev.clientX - rect.left) / rect.width) * W;
        const j = Math.max(0, Math.min(xs.length - 1, Math.round(((px - m.l) / (W - m.l - m.r)) * 4.8 / 0.2)));
        g.style.display = ""; const x = X(xs[j]);
        box.querySelector("#hvLine").setAttribute("x1", x); box.querySelector("#hvLine").setAttribute("x2", x);
        data.forEach((ys, i) => { const c = box.querySelector("#hvDot" + i); c.setAttribute("cx", x); c.setAttribute("cy", Y(ys[j])); });
        tip.innerHTML = `<b>머무는 시간 ${xs[j]}s</b>` + SERIES.map((s, i) => `<div><i style="background:${s.color}"></i>${s.name}<span>${Math.round(data[i][j] * 100)}%</span></div>`).join("");
        tip.style.display = "block";
        const left = (x / W) * rect.width;
        tip.style.left = Math.min(rect.width - 160, left + 12) + "px"; tip.style.top = "20px";
      });
      hit.addEventListener("mouseleave", () => { g.style.display = "none"; tip.style.display = "none"; });
      // 표
      let t = "<table><thead><tr><th>머무는 시간</th>" + SERIES.map((s) => `<th>${s.name}</th>`).join("") + "</tr></thead><tbody>";
      xs.forEach((d, j) => { if (j % 2 === 0 || j === xs.length - 1) t += `<tr><td>${d}s</td>${data.map((ys) => `<td>${Math.round(ys[j] * 100)}%</td>`).join("")}</tr>`; });
      $("chartTable").innerHTML = t + "</tbody></table>";
    }
    window.addEventListener("resize", () => { clearTimeout(timer); timer = setTimeout(drawChart, 200); });
    sync();
  };
})();
