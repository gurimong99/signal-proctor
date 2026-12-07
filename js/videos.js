/* 방송으로 본 시험장 — 가벼운 임베드: 썸네일만 먼저 불러오고, 재생을 누를 때 iframe(youtube-nocookie)을 만든다.
 * file://로 열면 YouTube 플레이어가 출처(Referer)를 확인할 수 없어 재생이 막힐 수 있으므로 새 탭으로 연다. */
(function () {
  const SP = window.SP;
  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const thumb = (id, q = "hqdefault") => `https://i.ytimg.com/vi/${encodeURIComponent(id)}/${q}.jpg`;
  const watch = (id) => `https://www.youtube.com/watch?v=${encodeURIComponent(id)}`;
  const canEmbed = location.protocol === "http:" || location.protocol === "https:";

  SP.initVideos = function () {
    const vids = SP.VIDEOS, cats = SP.VIDEO_CATS;
    const catName = Object.fromEntries(cats.map((c) => [c.k, c.n]));
    let cur = vids[0], filter = "all";

    function stage(v, play) {
      cur = v;
      const p = $("tvPlayer"); p.textContent = "";
      if (play && canEmbed) {
        const f = document.createElement("iframe");
        f.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.id)}?autoplay=1&rel=0`;
        f.title = v.t; f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen = true;
        f.referrerPolicy = "strict-origin-when-cross-origin";
        p.append(f);
      } else {
        const b = el("button", "tv-poster"); b.type = "button"; b.setAttribute("aria-label", "재생: " + v.t);
        const img = el("img"); img.src = thumb(v.id, "maxresdefault"); img.alt = ""; img.loading = "lazy";
        img.onerror = () => { img.onerror = null; img.src = thumb(v.id); };
        b.append(img, el("span", "tv-play", "▶"));
        if (!canEmbed) b.append(el("span", "tv-file", "파일로 열어서 YouTube 새 탭으로 재생합니다"));
        b.onclick = () => (canEmbed ? stage(v, true) : window.open(watch(v.id), "_blank", "noopener"));
        p.append(b);
      }
      $("tvCh").textContent = `${v.ch} · ${v.d} · ${catName[v.cat]}`;
      $("tvTitle").textContent = v.t;
      $("tvNote").textContent = v.note;
      $("tvYt").href = watch(v.id);
      document.querySelectorAll(".tv-card").forEach((c) => c.classList.toggle("on", c.dataset.id === v.id));
    }

    const tabs = $("tvTabs");
    cats.forEach((c) => {
      const n = c.k === "all" ? vids.length : vids.filter((v) => v.cat === c.k).length;
      const b = el("button", "tv-tab" + (c.k === "all" ? " on" : ""), `${c.n} ${n}`);
      b.type = "button"; b.setAttribute("role", "tab");
      b.onclick = () => { filter = c.k; tabs.querySelectorAll(".tv-tab").forEach((t) => t.classList.toggle("on", t === b)); grid(); };
      tabs.append(b);
    });

    function grid() {
      const g = $("tvGrid"); g.textContent = "";
      vids.filter((v) => filter === "all" || v.cat === filter).forEach((v) => {
        const c = el("button", "tv-card" + (v.id === cur.id ? " on" : "")); c.type = "button"; c.dataset.id = v.id;
        const fig = el("div", "tv-thumb");
        const img = el("img"); img.src = thumb(v.id, "mqdefault"); img.alt = ""; img.loading = "lazy";
        fig.append(img, el("span", "tv-cat", catName[v.cat]));
        const body = el("div", "tv-body");
        body.append(el("small", null, `${v.ch} · ${v.d}`), el("b", null, v.t));
        c.append(fig, body);
        c.onclick = () => { stage(v, true); $("tv").scrollIntoView({ behavior: "smooth", block: "start" }); };
        g.append(c);
      });
    }

    stage(cur, false);
    grid();
  };
})();
