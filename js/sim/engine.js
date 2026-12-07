/* 판정 엔진 — 기획서의 규칙을 그대로 옮김
 *  - 실내 세기 이상(Wi-Fi −65dBm, BLE −70dBm)으로 잡힌 송신만 판정
 *  - 같은 송신자가 10초 안에 3번 이상 → 경보, 30초 조용하면 종료
 *  - 이어폰·핫스팟 추정 BLE는 한 번만 잡혀도 즉시 경보
 *  - 기준선 측정 중 본 AP·주변 기기·BLE 기기는 이후 경보하지 않음
 *  - 센서는 한 번에 한 채널만 듣는다 (순회 시 전환 비용 동안은 듣지 못함)
 * 전파 모델(경로 손실, 벽 감쇠, 송신 빈도)은 설명용 단순화다.
 */
(function () {
  const SP = (window.SP = window.SP || {});

  const CHANNELS = [1, 6, 11, 36, 44, 149, 157];
  const ROOM = { w: 14, h: 10 };
  const SENSOR = { x: 7, y: 5.4 };
  const SEATS = [];
  for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) SEATS.push({ x: 1.6 + c * 2.16, y: 2.7 + r * 1.6 });
  const RF = { wifi: { P0: -38, n: 2.7 }, ble: { P0: -45, n: 2.5 }, wall: 12, sigma: 3 };
  const WINDOW = 10, MIN_HITS = 3, QUIET = 30;
  const BASELINE_SECONDS = 45;

  SP.CHANNELS = CHANNELS; SP.ROOM = ROOM; SP.SENSOR = SENSOR; SP.SEATS = SEATS; SP.RF = RF;
  SP.BASELINE_SECONDS = BASELINE_SECONDS;

  // ── 유틸 ──
  function gauss() { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  function poisson(l) {
    if (l <= 0) return 0;
    if (l > 30) return Math.max(0, Math.round(l + Math.sqrt(l) * gauss()));
    const L = Math.exp(-l); let k = 0, p = 1;
    do { k++; p *= Math.random(); } while (p > L);
    return k - 1;
  }
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  function randMac(local) {
    const b = Array.from({ length: 6 }, () => Math.floor(Math.random() * 256));
    b[0] = local ? (b[0] | 2) & 0xfe : b[0] & 0xfc;
    return b.map((x) => x.toString(16).padStart(2, "0")).join(":");
  }
  const inside = (x, y) => x >= 0 && x <= ROOM.w && y >= 0 && y <= ROOM.h;
  function rssiOf(e, band) {
    const m = RF[band];
    const d = Math.max(0.5, Math.hypot(e.x - SENSOR.x, e.y - SENSOR.y));
    let r = m.P0 + (e.txAdj || 0) - 10 * m.n * Math.log10(d);
    if (!inside(e.x, e.y)) r -= RF.wall;
    return Math.round(r + gauss() * RF.sigma);
  }
  SP.estDistance = (rssi, band) => Math.pow(10, (RF[band].P0 - rssi) / (10 * RF[band].n));
  SP.SEV_LABEL = { high: "높음", mid: "중간", low: "낮음" };

  const always = () => true;

  // ── 시나리오: 응시자 행동 ──
  // 각 행동은 emitter 하나를 만든다. wifi: 스트림 목록, ble: 광고, cellular: 셀룰러(감지 불가)
  const SCENARIOS = {
    glasses: {
      name: "스마트안경 사진 전송", ico: "👓", hint: "BLE 광고 + 25초마다 임시 Wi-Fi로 4초간 사진 가져오기",
      make() {
        const ch = pick([6, 36, 149, 157]), mac = randMac(true);
        const burst = (a) => a % 25 > 3 && a % 25 < 7.5;
        return {
          kind: "glasses", label: "스마트안경", life: 120,
          wifi: [
            { type: "beacon", ch, rate: 10, mac, ssid: "Glasses-Import", on: burst },
            { type: "data", ch, rate: 150, mac, dst: randMac(true), on: burst },
          ],
          ble: { mac: randMac(true), rate: 0.6, cls: "glasses", name: "" },
          meta: `임시 Wi-Fi ch ${ch}`,
        };
      },
    },
    earbuds: {
      name: "무선 이어폰 케이스 열기", ico: "🎧", hint: "약 5.5초 간격 광고 14초 → 연결되면 무음",
      make() {
        return {
          kind: "earbuds", label: "무선 이어폰", life: 90, txAdj: -3,
          ble: { mac: randMac(true), rate: 1 / 5.5, cls: "earbuds", name: pick(["", "Buds", "HT10"]), on: (a) => a < 14 },
          note: (a) => (a >= 14 ? "연결됨 · 무음" : "페어링 광고 중"),
        };
      },
    },
    hotspot: {
      name: "개인용 핫스팟 켜기", ico: "📶", hint: "무작위 채널에서 초당 10회 비콘",
      make() {
        const ch = pick(CHANNELS);
        const s = {
          kind: "hotspot", label: "핫스팟", life: 120,
          wifi: [{ type: "beacon", ch, rate: 10, mac: randMac(true), ssid: pick(["iPhone", "Galaxy S26", "AndroidAP_7F"]) }],
          meta: `ch ${ch}`,
        };
        if (Math.random() < 0.5) s.ble = { mac: randMac(true), rate: 0.5, cls: "hotspot", name: "" };
        return s;
      },
    },
    pocket: {
      name: "주머니 속 켜진 휴대폰", ico: "📱", hint: "40초마다 탐색 요청 몇 개 + BLE 광고",
      make() {
        return {
          kind: "phone", label: "켜진 휴대폰", life: 150,
          wifi: [{ type: "probe", ch: "all", rate: 6, mac: randMac(true), on: (a) => a % 40 > 10 && a % 40 < 11.2 }],
          ble: { mac: randMac(true), rate: 0.8, cls: "phone", name: "" },
        };
      },
    },
    neighbor: {
      name: "옆 건물 Wi-Fi로 검색", ico: "🔎", hint: "기준선에 있는 주변 AP에 접속해 데이터 송신",
      make(eng) {
        const ap = eng.emitters.find((e) => e.kind === "ap" && e.name === "Cafe_5G") || eng.emitters.find((e) => e.kind === "ap");
        const st = ap.wifi[0];
        return {
          kind: "client", label: "주변 AP 접속", life: 100,
          wifi: [{ type: "data", ch: st.ch, rate: 25, mac: randMac(true), dst: st.mac, on: (a) => a % 18 < 7 }],
          meta: `→ ${ap.name} · ch ${st.ch}`,
        };
      },
    },
    airdrop: {
      name: "AirDrop으로 답안 사진", ico: "📤", hint: "기기 간 직접 통신 약 8초",
      make() {
        const ch = pick([6, 44, 149]);
        return {
          kind: "p2p", label: "기기 간 직접 통신", life: 40,
          wifi: [{ type: "p2p", ch, rate: 90, mac: randMac(true), on: (a) => a > 2 && a < 10 }],
          meta: `ch ${ch}`,
        };
      },
    },
    cellular: {
      name: "LTE로 AI에 바로 질문", ico: "📡", hint: "Wi-Fi·블루투스 끄고 셀룰러만",
      make() { return { kind: "cellular", label: "셀룰러 직통", life: 70, cellular: true }; },
    },
    proctor: {
      name: "감독관 노트북 Wi-Fi 켬", ico: "💻", hint: "허용 등록하면 경보가 풀린다",
      make(eng) {
        const ap = eng.emitters.find((e) => e.kind === "ap" && e.name === "KT_GiGA_2G") || eng.emitters.find((e) => e.kind === "ap");
        return {
          kind: "laptop", label: "감독관 노트북", life: 120, seat: { x: 7, y: 1.2 }, proctor: true,
          wifi: [{ type: "data", ch: ap.wifi[0].ch, rate: 12, mac: randMac(false), dst: ap.wifi[0].mac }],
          meta: `→ ${ap.name}`,
        };
      },
    },
  };
  SP.SCENARIOS = SCENARIOS;

  class Engine {
    constructor() {
      this.cfg = { mode: "hop", channels: CHANNELS.slice(), fixed: 36, dwell: 1.5, hopCost: 0.07, wifiThr: -65, bleThr: -70, bleMode: "all" };
      this.listeners = [];
      this.reset();
    }
    on(fn) { this.listeners.push(fn); }
    emit(type, data) { this.listeners.forEach((f) => f(type, data)); }
    log(msg, lvl = "info") { this.logs.unshift({ t: this.t, msg, lvl }); if (this.logs.length > 120) this.logs.pop(); this.emit("log"); }

    reset() {
      this.t = 0; this.phase = "setup"; this.baselineLeft = 0;
      this.emitters = []; this.seq = 0; this.alertSeq = 0;
      this.alerts = new Map(); this.history = [];
      this.table = new Map(); this.logs = [];
      this.allow = new Set();
      this.base = { aps: new Set(), clients: new Set(), ble: new Set(), bleCount: {}, warn: new Map() };
      this.recentBle = {};
      this.hop = { idx: 0, tIn: 0, switches: 0 };
      this.wf = { cols: [], cur: CHANNELS.map(() => 0), listened: new Set(), sec: 0 };
      this.cases = [];
      this.seatsBusy = new Set();
      this.buildAmbient();
      this.log("도구 실행 · 모니터 모드 진입 (이 Mac의 Wi-Fi 연결은 끊김)");
      this.emit("phase");
    }

    // 주변 환경: 건물 밖 AP·클라이언트·BLE + 실내 감독관 스마트워치
    buildAmbient() {
      const ap = (name, x, y, ch) => this.add({ kind: "ap", name, label: name, x, y, wifi: [{ type: "beacon", ch, rate: 10, mac: randMac(false), ssid: name }] });
      const aps = [ap("Cafe_5G", -3.2, 3, 36), ap("KT_GiGA_2G", 7, -3.6, 1), ap("Office-2F", 17.6, 8, 6), ap("Lab_AP", 20, 1.5, 149), ap("DIRECT-Printer", 15.1, 9.4, 11)];
      aps.forEach((a, i) => {
        const st = a.wifi[0];
        this.add({ kind: "client", label: "주변 기기", x: a.x + (i % 2 ? 1.5 : -1.2), y: a.y + 1.1, wifi: [{ type: "data", ch: st.ch, rate: 8, mac: randMac(true), dst: st.mac, on: (t) => (t + i * 7) % 30 < 12 }] });
      });
      for (let i = 0; i < 10; i++) {
        const ang = (i / 10) * Math.PI * 2, R = 11 + Math.random() * 4;
        this.add({ kind: "ble", label: "주변 BLE", x: SENSOR.x + Math.cos(ang) * R * 1.2, y: SENSOR.y + Math.sin(ang) * R * 0.8, ble: { mac: randMac(true), rate: 1, cls: pick(["phone", "phone", "watch", "tag", "tv"]), name: "" } });
      }
      // 복도를 지나가며 Wi-Fi를 찾는 폰 (약해서 실외로 판정되어야 정상)
      this.add({ kind: "phone", label: "복도의 휴대폰", x: 7, y: 12.6, wifi: [{ type: "probe", ch: "all", rate: 5, mac: randMac(true), on: (t) => t % 35 < 1.2 }] });
      // 실내: 감독관 스마트워치 (기준선 측정 때 실내 세기로 잡힘 → 자동 허용 + 경고)
      this.add({ kind: "watch", label: "감독관 워치", x: 6.2, y: 1.0, ble: { mac: randMac(true), rate: 1, cls: "watch", name: "Proctor Watch" } });
    }

    add(spec) {
      const e = Object.assign({ id: ++this.seq, born: this.t, until: spec.life ? this.t + spec.life : Infinity, lastTx: -9, heard: 0, maxRssi: -200, wifi: [], outcome: null }, spec);
      e.wifi.forEach((s) => { s.acc = Math.random(); s.on = s.on || always; });
      if (e.ble) { e.ble.acc = Math.random(); e.ble.on = e.ble.on || always; }
      this.emitters.push(e);
      return e;
    }

    inject(key) {
      const sc = SCENARIOS[key];
      const spec = sc.make(this);
      let seat = spec.seat;
      if (!seat) {
        const free = SEATS.map((s, i) => i).filter((i) => !this.seatsBusy.has(i));
        const i = free.length ? pick(free) : Math.floor(Math.random() * SEATS.length);
        this.seatsBusy.add(i); spec.seatIdx = i;
        seat = { x: SEATS[i].x + (Math.random() - 0.5) * 0.5, y: SEATS[i].y + 0.25 };
      }
      const e = this.add(Object.assign(spec, { x: seat.x, y: seat.y, injected: true, scenario: key, name: sc.name }));
      const c = { id: e.id, key, name: sc.name, ico: sc.ico, born: this.t, outcome: null, meta: spec.meta || "", phase: this.phase };
      this.cases.unshift(c); e.case = c;
      this.log(`[주입] ${sc.name}${spec.meta ? " · " + spec.meta : ""}`, "inject");
      if (this.phase !== "exam") this.log("  ↳ 시험 시작 전이라 판정이 다를 수 있음", "dim");
      this.emit("cases");
      return e;
    }

    startBaseline() {
      if (this.phase === "baseline") return;
      this.phase = "baseline"; this.baselineLeft = BASELINE_SECONDS;
      ["aps", "clients", "ble"].forEach((k) => this.base[k].clear());
      this.base.bleCount = {}; this.base.warn.clear(); this.base.bleSeen = new Map();
      this.alerts.clear();
      this.log(`기준선 측정 시작 (실제 기본 5분 → 시뮬레이션 ${BASELINE_SECONDS}초). 측정 중 일부 경보 억제`, "phase");
      this.emit("phase");
    }
    finishBaseline() {
      this.phase = "armed";
      // BLE 종류별 대수
      const counts = {};
      this.base.bleSeen && this.base.bleSeen.forEach((cls) => (counts[cls] = (counts[cls] || 0) + 1));
      this.base.bleCount = counts;
      this.log(`기준선 완료 · AP ${this.base.aps.size} · 주변 기기 ${this.base.clients.size} · BLE ${this.base.ble.size} 제외`, "phase");
      if (this.base.warn.size) this.log(`⚠ 실내 세기로 잡힌 항목 ${this.base.warn.size}개 — 목록 확인 필요`, "warn");
      this.emit("phase");
    }
    startExam() {
      if (this.phase === "baseline") this.finishBaseline();
      if (!this.base.aps.size) this.log("⚠ 기준선 없이 시험 시작 — 주변 전파가 경보될 수 있음", "warn");
      this.phase = "exam";
      this.log("시험 시작 · 감시 중", "phase");
      this.emit("phase");
    }

    allowMac(mac) {
      this.allow.add(mac);
      for (const [k, a] of this.alerts) if (a.src === mac) { this.closeAlert(a, "허용 등록으로 해제"); this.alerts.delete(k); }
      this.log(`허용 목록 등록 · ${mac}`, "ok");
      this.emit("alerts");
    }
    ack(id) { for (const a of this.alerts.values()) if (a.id === id) a.ack = true; this.emit("alerts"); }

    get channel() { return this.cfg.mode === "fixed" ? this.cfg.fixed : this.cfg.channels[this.hop.idx % this.cfg.channels.length]; }
    get listening() { return this.cfg.mode === "fixed" || this.cfg.channels.length < 2 || this.hop.tIn >= this.cfg.hopCost; }

    step(dt) {
      this.t += dt;
      // 채널 순회
      if (this.cfg.mode === "hop" && this.cfg.channels.length > 1) {
        this.hop.tIn += dt;
        if (this.hop.tIn >= this.cfg.hopCost + this.cfg.dwell) {
          this.hop.tIn = 0; this.hop.idx = (this.hop.idx + 1) % this.cfg.channels.length; this.hop.switches++;
        }
      }
      const ch = this.channel, listening = this.listening;
      if (listening) this.wf.listened.add(ch);

      for (const e of this.emitters) {
        const age = this.t - e.born;
        for (const s of e.wifi) {
          if (!s.on(age)) continue;
          s.acc += s.rate * dt;
          const n = Math.floor(s.acc); if (n <= 0) continue;
          s.acc -= n; e.lastTx = this.t; e.lastBand = "wifi";
          if (!listening || (s.ch !== "all" && s.ch !== ch)) { e.missedCh = s.ch; continue; }
          const rssi = rssiOf(e, "wifi");
          e.heard += n; e.maxRssi = Math.max(e.maxRssi, rssi);
          this.wf.cur[CHANNELS.indexOf(ch)] += n;
          this.onWifi({ type: s.type, src: s.mac, dst: s.dst, ssid: s.ssid, ch, rssi, n, e });
        }
        if (e.ble && e.ble.on(age)) {
          const b = e.ble;
          b.acc += b.rate * dt;
          const n = Math.floor(b.acc);
          if (n > 0) {
            b.acc -= n; e.lastTx = this.t; e.lastBand = "ble";
            const rssi = rssiOf(e, "ble");
            e.heard += n; e.maxRssiBle = Math.max(e.maxRssiBle || -200, rssi);
            this.onBle({ src: b.mac, cls: b.cls, name: b.name, rssi, n, e });
          }
        }
        if (e.cellular && Math.random() < dt * 1.5) e.lastTx = this.t;
      }

      // 경보 수명
      for (const [k, a] of this.alerts) {
        if (a.status === "candidate" && this.t - a.last > WINDOW) this.alerts.delete(k);
        else if (a.status === "active" && this.t - a.last > QUIET) { this.closeAlert(a, "30초 조용함"); this.alerts.delete(k); }
      }
      // 송신자 수명
      this.emitters = this.emitters.filter((e) => {
        if (this.t < e.until) return true;
        if (e.injected) this.finishCase(e);
        if (e.seatIdx != null) this.seatsBusy.delete(e.seatIdx);
        return false;
      });
      // 기준선 타이머
      if (this.phase === "baseline") { this.baselineLeft -= dt; if (this.baselineLeft <= 0) this.finishBaseline(); }
      // 워터폴 1초 단위
      this.wf.sec += dt;
      if (this.wf.sec >= 1) {
        this.wf.sec -= 1;
        this.wf.cols.push({ c: this.wf.cur, l: this.wf.listened });
        if (this.wf.cols.length > 90) this.wf.cols.shift();
        this.wf.cur = CHANNELS.map(() => 0); this.wf.listened = new Set();
      }
      // 표 정리
      for (const [k, r] of this.table) if (this.t - r.last > 40) this.table.delete(k);
    }

    upsert(mac, o) {
      let r = this.table.get(mac);
      if (!r) { r = { mac, first: this.t, count: 0 }; this.table.set(mac, r); }
      Object.assign(r, o); r.count += o.n || 1; r.last = this.t;
      return r;
    }

    onWifi(f) {
      const kindLabel = { beacon: "AP", data: "데이터", probe: "탐색", p2p: "직접" }[f.type];
      const r = this.upsert(f.src, { band: "Wi-Fi", kind: kindLabel, ch: f.ch, rssi: f.rssi, name: f.ssid || "", eid: f.e.id, n: f.n });
      const strong = f.rssi >= this.cfg.wifiThr;
      if (this.phase === "baseline") {
        if (f.type === "beacon") this.base.aps.add(f.src);
        else if (f.type === "data") this.base.clients.add(f.src);
        if (strong && !this.allow.has(f.src)) this.base.warn.set(f.src, f.ssid || kindLabel);
        r.state = "base"; return;
      }
      if (this.allow.has(f.src)) { r.state = "allow"; return; }
      if (f.type === "beacon") {
        if (this.base.aps.has(f.src)) { r.state = "base"; return; }
        if (!strong) { r.state = "weak"; return; }
        this.hit("ap:" + f.src, "미허용 AP·핫스팟", "high", f);
      } else if (f.type === "data") {
        if (this.base.clients.has(f.src)) { r.state = "base"; return; }
        if (!strong) { r.state = "weak"; return; }
        const via = this.base.aps.has(f.dst);
        this.hit("data:" + f.src, via ? "미허용 Wi-Fi 통신 (주변 AP 경유)" : "미허용 Wi-Fi 통신", via ? "mid" : "high", f);
      } else if (f.type === "probe") {
        if (!strong) { r.state = "weak"; return; }
        this.hit("probe:all", "탐색 요청 (전체 묶음)", "low", f);
      } else if (f.type === "p2p") {
        if (!strong) { r.state = "weak"; return; }
        this.hit("p2p:" + f.src, "기기 간 직접 통신", "mid", f);
      }
      r.state = this.alertStateOf(f.src);
    }

    onBle(f) {
      const CLS = { earbuds: "이어폰", hotspot: "핫스팟", glasses: "안경?", phone: "휴대폰", watch: "워치", tag: "태그", tv: "가전" };
      const r = this.upsert(f.src, { band: "BLE", kind: CLS[f.cls] || "BLE", ch: "–", rssi: f.rssi, name: f.name || "", eid: f.e.id, n: f.n });
      const mode = this.cfg.bleMode;
      if (mode === "off") { r.state = "off"; return; }
      const strong = f.rssi >= this.cfg.bleThr;
      if (this.phase === "baseline") {
        this.base.ble.add(f.src);
        this.base.bleSeen = this.base.bleSeen || new Map();
        if (strong) { this.base.bleSeen.set(f.src, f.cls); this.base.warn.set(f.src, f.name || CLS[f.cls]); }
        r.state = "base"; return;
      }
      const immediate = f.cls === "earbuds" || f.cls === "hotspot";
      if (mode === "baseline") {
        if (!strong) { r.state = this.base.ble.has(f.src) ? "base" : "weak"; return; }
        const m = (this.recentBle[f.cls] = this.recentBle[f.cls] || new Map());
        m.set(f.src, this.t);
        for (const [k, tt] of m) if (this.t - tt > 30) m.delete(k);
        const base = this.base.bleCount[f.cls] || 0;
        if (m.size > base && !this.base.ble.has(f.src) && !this.allow.has(f.src)) {
          this.hit("blecount:" + f.cls, `BLE 기준선 초과 · ${CLS[f.cls]} ${m.size}/${base}대`, immediate ? "high" : "mid", f, immediate);
          r.state = "cand";
        } else r.state = this.base.ble.has(f.src) ? "base" : "seen";
        return;
      }
      if (this.base.ble.has(f.src) || this.allow.has(f.src)) { r.state = this.allow.has(f.src) ? "allow" : "base"; return; }
      if (!strong) { r.state = "weak"; return; }
      if (immediate) this.hit("ble:" + f.src, f.cls === "earbuds" ? "BLE 무선 이어폰 추정" : "BLE 핫스팟 추정", "high", f, true);
      else this.hit("ble:" + f.src, "BLE 기기 감지" + (f.cls === "glasses" ? " (웨어러블 추정)" : ""), "mid", f);
      r.state = this.alertStateOf(f.src);
    }

    alertStateOf(src) {
      for (const a of this.alerts.values()) if (a.src === src || (a.srcs && a.srcs.has(src))) return a.status === "active" ? "alert" : "cand";
      return "seen";
    }

    hit(key, type, sev, f, immediate) {
      let a = this.alerts.get(key);
      if (!a) {
        a = { id: ++this.alertSeq, key, type, sev, status: "candidate", first: this.t, last: this.t, hits: [], src: f.src, srcs: new Set(), eids: new Set(), count: 0, ch: f.ch, band: f.ch === "–" ? "ble" : "wifi" };
        this.alerts.set(key, a);
      }
      a.type = type; a.last = this.t; a.rssi = f.rssi; a.count += f.n; a.ch = f.ch;
      a.srcs.add(f.src); a.eids.add(f.e.id);
      for (let i = 0; i < Math.min(f.n, MIN_HITS); i++) a.hits.push(this.t);
      a.hits = a.hits.filter((x) => this.t - x <= WINDOW);
      if (a.status === "candidate" && (a.hits.length >= MIN_HITS || immediate)) {
        a.status = "active"; a.raised = this.t;
        this.log(`🚨 경보 [${SP.SEV_LABEL[sev]}] ${type} · ${f.rssi} dBm${f.ch !== "–" ? " · ch " + f.ch : ""}`, "alert");
        this.emit("alert", a);
      }
      if (a.status === "active") a.eids.forEach((id) => this.markDetected(id, a));
    }

    markDetected(id, a) {
      const e = this.emitters.find((x) => x.id === id);
      if (!e || !e.case || e.case.outcome) return;
      e.case.outcome = "detected"; e.case.delay = this.t - e.born; e.case.how = a.type;
      this.emit("cases");
    }

    closeAlert(a, why) {
      a.status = "closed"; a.closed = this.t;
      this.history.unshift(a); if (this.history.length > 60) this.history.pop();
      this.log(`경보 종료 · ${a.type} (${why}, 지속 ${Math.round(a.last - a.raised || 0)}초)`, "dim");
    }

    finishCase(e) {
      const c = e.case; if (!c || c.outcome) return;
      if (e.proctor && this.allow.size) { c.outcome = "detected"; c.how = "허용 처리"; this.emit("cases"); return; }
      if (e.cellular) { c.outcome = "blind"; c.why = "셀룰러 — Mac의 무선 칩이 듣지 못하는 주파수"; }
      else {
        c.outcome = "missed";
        const bleOnly = !e.wifi.length;
        if (e.heard === 0 && e.kind === "earbuds") c.why = "광고 순간을 못 들음 → 이후 연결돼 무음";
        else if (e.heard === 0 && e.wifi.length)
          c.why = this.cfg.mode === "fixed" ? `센서는 ch ${this.cfg.fixed}만 듣는데 송신은 ch ${e.missedCh}` : `센서가 ch ${e.missedCh}을 듣는 순간과 엇갈림 (순회의 빈틈)`;
        else if (bleOnly && this.cfg.bleMode === "off") c.why = "블루투스 감시가 꺼져 있음";
        else if (Math.max(e.maxRssi, e.maxRssiBle || -200) < (bleOnly ? this.cfg.bleThr : this.cfg.wifiThr))
          c.why = `신호가 약해 실외로 판정 (최대 ${Math.max(e.maxRssi, e.maxRssiBle || -200)} dBm)`;
        else if (c.phase === "baseline") c.why = "기준선 측정 중에 켜져 기준선에 흡수됨";
        else c.why = "경보 조건(10초 3회) 미충족";
      }
      this.emit("cases");
    }
  }

  SP.Engine = Engine;
})();
