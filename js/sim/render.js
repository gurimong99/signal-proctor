/* 평면도·워터폴 렌더러 (Canvas 2D) */
(function () {
  const SP = (window.SP = window.SP || {});
  const W = { x0: -6, x1: 20, y0: -5, y1: 15 };
  const C = {
    bg: "#0a0f0d", grid: "#121a17", wall: "#3a4d45", room: "#0f1714", desk: "#1a2521", deskBusy: "#2b3832",
    text: "#d7e2dc", dim: "#6f8079", base: "#55665f", seen: "#4cc9f0", cand: "#f5b13d", alert: "#ff5a52", cell: "#9887ef", ok: "#3ddc97",
  };
  SP.COLORS = C;

  class FloorRenderer {
    constructor(canvas) { this.cv = canvas; this.ctx = canvas.getContext("2d"); this.sweep = 0; this.resize(); }
    resize() {
      const dpr = window.devicePixelRatio || 1;
      const w = this.cv.clientWidth, h = w * ((W.y1 - W.y0) / (W.x1 - W.x0));
      this.cv.style.height = h + "px";
      this.cv.width = w * dpr; this.cv.height = h * dpr;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.s = w / (W.x1 - W.x0); this.w = w; this.h = h;
    }
    X(x) { return (x - W.x0) * this.s; }
    Y(y) { return (y - W.y0) * this.s; }

    draw(eng, dt) {
      const g = this.ctx, s = this.s, R = SP.ROOM, S = SP.SENSOR;
      this.sweep += dt * 1.6;
      g.fillStyle = C.bg; g.fillRect(0, 0, this.w, this.h);
      // 격자 1m
      g.strokeStyle = C.grid; g.lineWidth = 1;
      for (let x = Math.ceil(W.x0); x <= W.x1; x++) { g.beginPath(); g.moveTo(this.X(x), 0); g.lineTo(this.X(x), this.h); g.stroke(); }
      for (let y = Math.ceil(W.y0); y <= W.y1; y++) { g.beginPath(); g.moveTo(0, this.Y(y)); g.lineTo(this.w, this.Y(y)); g.stroke(); }
      // 바깥 표기
      g.fillStyle = C.dim; g.font = `${Math.max(10, s * 0.42)}px "JetBrains Mono", monospace`;
      g.fillText("건물 밖 · 카페", this.X(-5.6), this.Y(1.2));
      g.fillText("복도", this.X(6.3), this.Y(12.2));
      g.fillText("옆 사무실", this.X(16.2), this.Y(6.4));
      g.fillText("윗층 통신사 AP", this.X(4.6), this.Y(-4.4));
      // 방
      g.fillStyle = C.room; g.fillRect(this.X(0), this.Y(0), R.w * s, R.h * s);
      // 실내 세기 경계 (Wi-Fi 기준값 → 거리)
      const dW = SP.estDistance(eng.cfg.wifiThr, "wifi");
      g.save(); g.setLineDash([3, 6]); g.strokeStyle = "rgba(61,220,151,.28)"; g.lineWidth = 1.2;
      g.beginPath(); g.arc(this.X(S.x), this.Y(S.y), dW * s, 0, Math.PI * 2); g.stroke(); g.restore();
      g.fillStyle = "rgba(61,220,151,.5)"; g.font = `${Math.max(9, s * 0.34)}px "JetBrains Mono", monospace`;
      g.fillText(`┄ 실내 판정 경계 ≈ ${dW.toFixed(1)}m (Wi-Fi ${eng.cfg.wifiThr}dBm)`, 8, this.h - 8);
      // 칠판·책상
      g.fillStyle = "#24332d"; g.fillRect(this.X(3), this.Y(0.15), 8 * s, 0.35 * s);
      g.fillStyle = C.dim; g.fillText("칠판", this.X(6.6), this.Y(0.95) - 2);
      g.fillStyle = C.desk; g.fillRect(this.X(5.6), this.Y(1.1), 2.8 * s, 0.7 * s);
      g.fillStyle = C.dim; g.fillText("감독관", this.X(6.4), this.Y(1.62));
      SP.SEATS.forEach((p, i) => {
        g.fillStyle = eng.seatsBusy.has(i) ? C.deskBusy : C.desk;
        g.fillRect(this.X(p.x - 0.7), this.Y(p.y - 0.3), 1.4 * s, 0.6 * s);
        g.fillStyle = "#2a3833"; g.beginPath(); g.arc(this.X(p.x), this.Y(p.y + 0.55), 0.22 * s, 0, Math.PI * 2); g.fill();
      });
      // 벽 (문, 창)
      g.strokeStyle = C.wall; g.lineWidth = Math.max(3, s * 0.18);
      g.beginPath();
      g.moveTo(this.X(0), this.Y(0)); g.lineTo(this.X(R.w), this.Y(0));
      g.moveTo(this.X(0), this.Y(0)); g.lineTo(this.X(0), this.Y(R.h)); g.lineTo(this.X(10.5), this.Y(R.h));
      g.moveTo(this.X(12), this.Y(R.h)); g.lineTo(this.X(R.w), this.Y(R.h));
      g.stroke();
      g.save(); g.strokeStyle = "#5c7d70"; g.setLineDash([s * 0.5, s * 0.25]);
      g.beginPath(); g.moveTo(this.X(R.w), this.Y(0)); g.lineTo(this.X(R.w), this.Y(R.h)); g.stroke(); g.restore();
      g.fillStyle = C.dim; g.save(); g.translate(this.X(R.w) + 12, this.Y(4)); g.rotate(Math.PI / 2); g.fillText("창가 — 세기 경계가 흐린 곳", 0, 0); g.restore();
      g.fillText("문", this.X(10.9), this.Y(R.h) + 14);

      // 레이더 스윕
      const sx = this.X(S.x), sy = this.Y(S.y), sr = 12 * s;
      {
        const a = this.sweep % (Math.PI * 2);
        const grad = g.createConicGradient ? g.createConicGradient(a - 0.6, sx, sy) : null;
        if (grad) {
          grad.addColorStop(0, "rgba(61,220,151,0)"); grad.addColorStop(0.09, "rgba(61,220,151,.10)"); grad.addColorStop(0.0955, "rgba(61,220,151,0)"); grad.addColorStop(1, "rgba(61,220,151,0)");
          g.fillStyle = grad; g.beginPath(); g.arc(sx, sy, sr, 0, Math.PI * 2); g.fill();
        }
      }

      // 경보: 추정 거리 링 (센서 한 대는 방향을 모른다)
      for (const al of eng.alerts.values()) {
        if (al.status !== "active") continue;
        const d = SP.estDistance(al.rssi, al.band);
        g.save(); g.setLineDash([6, 5]); g.strokeStyle = al.ack ? "rgba(255,90,82,.3)" : "rgba(255,90,82,.75)"; g.lineWidth = 1.5;
        g.beginPath(); g.arc(sx, sy, Math.min(d, 16) * s, 0, Math.PI * 2); g.stroke(); g.restore();
      }

      // 송신자
      const now = eng.t;
      for (const e of eng.emitters) {
        const x = this.X(e.x), y = this.Y(e.y);
        const col = this.colorOf(e, eng);
        const since = now - e.lastTx;
        if (since < 0.9) {
          const rr = (since / 0.9) * (e.cellular ? 3 : 1.6) * s + 4;
          g.save(); if (e.cellular) g.setLineDash([3, 4]);
          g.strokeStyle = hexA(col, 0.9 * (1 - since / 0.9)); g.lineWidth = 1.6;
          g.beginPath(); g.arc(x, y, rr, 0, Math.PI * 2); g.stroke(); g.restore();
        }
        const r = e.injected ? Math.max(5, s * 0.28) : Math.max(3, s * 0.17);
        g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
        if (e.injected) {
          g.strokeStyle = C.bg; g.lineWidth = 2; g.stroke();
          const sc = SP.SCENARIOS[e.scenario];
          g.font = `${Math.max(12, s * 0.6)}px system-ui`; g.fillText(sc.ico, x + r + 2, y - r);
          g.font = `${Math.max(9, s * 0.36)}px "IBM Plex Sans KR", sans-serif`; g.fillStyle = C.text;
          const note = e.note ? e.note(now - e.born) : e.cellular ? "LTE · 들리지 않음" : "";
          g.fillText(e.label + (note ? " · " + note : ""), x + r + 2, y + r + 9);
        } else if (e.kind === "ap") {
          g.font = `${Math.max(9, s * 0.36)}px "JetBrains Mono", monospace`; g.fillStyle = C.dim;
          g.fillText(`${e.name} ch${e.wifi[0].ch}`, x + 6, y - 6);
        }
      }

      // 센서 Mac
      g.fillStyle = "#cfe9dc"; g.fillRect(sx - 0.45 * s, sy - 0.3 * s, 0.9 * s, 0.55 * s);
      g.fillStyle = "#0a0f0d"; g.fillRect(sx - 0.38 * s, sy - 0.24 * s, 0.76 * s, 0.42 * s);
      g.fillStyle = eng.listening ? C.ok : C.cand; g.beginPath(); g.arc(sx, sy - 0.03 * s, 0.1 * s, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#cfe9dc"; g.fillRect(sx - 0.6 * s, sy + 0.25 * s, 1.2 * s, 0.08 * s);
      g.font = `600 ${Math.max(10, s * 0.4)}px "JetBrains Mono", monospace`; g.fillStyle = C.text;
      const chTxt = eng.listening ? `센서 · ch ${eng.channel}` : "센서 · 채널 전환 중";
      g.fillText(chTxt, sx - 0.9 * s, sy + 0.95 * s);
    }

    colorOf(e, eng) {
      if (e.cellular) return C.cell;
      let worst = null;
      for (const a of eng.alerts.values()) if (a.eids.has(e.id)) worst = a.status === "active" ? "alert" : worst || "cand";
      if (worst) return C[worst];
      const macs = e.wifi.map((s) => s.mac).concat(e.ble ? [e.ble.mac] : []);
      const rows = macs.map((m) => eng.table.get(m)).filter(Boolean);
      if (!rows.length) return "#2f3b37";
      if (rows.some((r) => r.state === "seen")) return C.seen;
      return C.base;
    }
  }

  function hexA(hex, a) {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a.toFixed(3)})`;
  }

  class WaterfallRenderer {
    constructor(canvas) { this.cv = canvas; this.ctx = canvas.getContext("2d"); this.resize(); }
    resize() {
      const dpr = window.devicePixelRatio || 1;
      this.w = this.cv.clientWidth; this.h = 170;
      this.cv.width = this.w * dpr; this.cv.height = this.h * dpr; this.cv.style.height = this.h + "px";
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    draw(eng) {
      const g = this.ctx, chs = SP.CHANNELS, padL = 46, rowH = (this.h - 14) / chs.length, colW = (this.w - padL) / 90;
      g.fillStyle = "#0a0f0d"; g.fillRect(0, 0, this.w, this.h);
      g.font = '11px "JetBrains Mono", monospace';
      const cur = eng.channel;
      chs.forEach((ch, i) => {
        g.fillStyle = ch === cur && eng.listening ? C.ok : C.dim;
        g.fillText((ch === cur ? "▸" : " ") + String(ch).padStart(3, " "), 2, i * rowH + rowH / 2 + 4);
      });
      const cols = eng.wf.cols, off = 90 - cols.length;
      cols.forEach((col, j) => {
        chs.forEach((ch, i) => {
          const x = padL + (off + j) * colW, y = i * rowH;
          if (!col.l.has(ch)) { g.fillStyle = "#0d1311"; g.fillRect(x, y + 1, colW - 1, rowH - 2); return; }
          const v = col.c[i], k = v ? Math.min(1, 0.25 + Math.log10(1 + v) / 2.4) : 0.06;
          g.fillStyle = `rgba(61,220,151,${k.toFixed(3)})`;
          g.fillRect(x, y + 1, colW - 1, rowH - 2);
        });
      });
      g.fillStyle = C.dim; g.fillText("-90s", padL, this.h - 2); g.fillText("지금", this.w - 30, this.h - 2);
    }
  }

  SP.FloorRenderer = FloorRenderer;
  SP.WaterfallRenderer = WaterfallRenderer;
})();
