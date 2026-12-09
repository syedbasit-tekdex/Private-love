(function () {
  const C = window.CONTENT;
  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const SVGNS = "http://www.w3.org/2000/svg";
  const svg = (tag, attrs = {}) => { const e = document.createElementNS(SVGNS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const N = C.chapters.length;
  const KEY = "betu-journey-v1";

  // ---------- state ----------
  if (/[?&]reset/.test(location.search)) { try { localStorage.removeItem(KEY); } catch {} }
  let done = 0;
  try { done = Math.min(N, parseInt(localStorage.getItem(KEY) || "0", 10) || 0); } catch {}
  const save = () => { try { localStorage.setItem(KEY, String(done)); } catch {} };

  // ---------- fill static copy ----------
  document.querySelectorAll("[data-k]").forEach((n) => {
    n.textContent = n.dataset.k.split(".").reduce((o, k) => o[k], C);
  });

  // ---------- toast ----------
  let toastT;
  function toast(msg) {
    const t = $("#toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2600);
  }

  // ---------- background petals ----------
  (function petals() {
    const cv = $("#petals"), ctx = cv.getContext("2d");
    let W, H, dpr; const P = [];
    const cols = ["#F2A3B3", "#F6C1A6", "#E9C46A", "#B9D3BF", "#C8B6E2"];
    function size() { dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    size(); addEventListener("resize", size);
    const count = W < 600 ? 14 : 22;
    for (let i = 0; i < count; i++) P.push(mk(true));
    function mk(any) {
      return { x: Math.random() * W, y: any ? Math.random() * H : -20, s: 5 + Math.random() * 7, v: 0.25 + Math.random() * 0.45, a: Math.random() * 6.28, va: (Math.random() - 0.5) * 0.02, sw: Math.random() * 6.28, heart: Math.random() < 0.3, c: cols[(Math.random() * cols.length) | 0], o: 0.35 + Math.random() * 0.35 };
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      P.forEach((p, i) => {
        p.y += p.v; p.sw += 0.012; p.x += Math.sin(p.sw) * 0.35; p.a += p.va;
        if (p.y > H + 20) P[i] = mk(false);
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.globalAlpha = p.o; ctx.fillStyle = p.c;
        if (p.heart) heartPath(ctx, 0, 0, p.s * 0.9); else { ctx.beginPath(); ctx.ellipse(0, 0, p.s, p.s * 0.55, 0, 0, 6.28); }
        ctx.fill(); ctx.restore();
      });
      if (!reduce) requestAnimationFrame(draw);
    }
    draw();
  })();

  function heartPath(ctx, x, y, s) {
    ctx.beginPath();
    ctx.moveTo(x, y + s * 0.35);
    ctx.bezierCurveTo(x - s * 1.1, y - s * 0.45, x - s * 0.45, y - s * 1.15, x, y - s * 0.45);
    ctx.bezierCurveTo(x + s * 0.45, y - s * 1.15, x + s * 1.1, y - s * 0.45, x, y + s * 0.35);
    ctx.closePath();
  }

  // ---------- heart bursts ----------
  const burst = (function () {
    const cv = $("#burst"), ctx = cv.getContext("2d"); let W, H, parts = [], running = false;
    function size() { const d = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); }
    size(); addEventListener("resize", size);
    const cols = ["#D6455D", "#F2A3B3", "#E9C46A", "#F6C1A6", "#ffffff", "#C8B6E2"];
    function loop() {
      ctx.clearRect(0, 0, W, H);
      parts = parts.filter((p) => p.life > 0);
      parts.forEach((p) => {
        p.vy += 0.09; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.life -= 1; p.r += p.vr;
        ctx.save(); ctx.globalAlpha = Math.min(1, p.life / 40); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c;
        heartPath(ctx, 0, 0, p.s); ctx.fill(); ctx.restore();
      });
      if (parts.length) requestAnimationFrame(loop); else { running = false; ctx.clearRect(0, 0, W, H); }
    }
    return function (x = W / 2, y = H / 2, n = 46, power = 7) {
      if (reduce) return;
      for (let i = 0; i < n; i++) {
        const a = Math.random() * 6.28, sp = power * (0.35 + Math.random() * 0.75);
        parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 3, s: 5 + Math.random() * 8, c: cols[(Math.random() * cols.length) | 0], life: 70 + Math.random() * 50, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.15 });
      }
      if (!running) { running = true; loop(); }
    };
  })();

  // ---------- music button ----------
  const muteBtn = $("#muteBtn");
  muteBtn.addEventListener("click", () => {
    const m = Music.toggleMute();
    muteBtn.classList.toggle("off", m);
    muteBtn.setAttribute("aria-label", m ? "Play music" : "Mute music");
  });

  // ---------- start ----------
  $("#startBtn").addEventListener("click", () => {
    Music.start(); muteBtn.hidden = false;
    const cover = $(".cover"); cover.classList.add("opening");
    setTimeout(() => {
      $("#intro").classList.remove("is-active");
      $("#trail").classList.add("is-active");
      buildMap();
      setTimeout(() => scrollToStop(Math.min(done, N), "auto"), 50);
      if (done === 0) toast(C.trailHint);
    }, reduce ? 0 : 900);
  });

  // ---------- map ----------
  const W = 400, TOP = 120, STEP = 175;
  const XS = [112, 288, 118, 282, 110, 290, 120, 280, 112, 288];
  let stops = [], segs = [], walker, mapSvg, finaleNode;

  function pos(i) {
    if (i >= N) return { x: 200, y: TOP + (N - 1) * STEP + 210 };
    return { x: XS[i % XS.length], y: TOP + i * STEP };
  }
  function segD(i) {
    const a = pos(i), b = pos(i + 1), k = (b.y - a.y) * 0.55;
    return `M${a.x} ${a.y} C${a.x} ${a.y + k} ${b.x} ${b.y - k} ${b.x} ${b.y}`;
  }

  function buildMap() {
    const map = $("#map"); map.innerHTML = "";
    const fin = pos(N), H = fin.y + 130;
    mapSvg = svg("svg", { class: "trail-svg", viewBox: `0 0 ${W} ${H}`, role: "group", "aria-label": "Journey map" });

    // soft washes behind
    const washes = svg("g", { filter: "url(#wcSoft)", opacity: ".45" });
    C.chapters.forEach((c, i) => { const p = pos(i); washes.appendChild(svg("circle", { cx: p.x + (i % 2 ? -30 : 30), cy: p.y + 10, r: 58, fill: c.color, opacity: ".35" })); });
    mapSvg.appendChild(washes);

    // start flag
    const s0 = pos(0);
    const startG = svg("g", { "aria-hidden": "true" });
    const st = svg("text", { x: s0.x + 34, y: s0.y - 52, "text-anchor": "start", style: "font-family:var(--hand);font-size:22px;fill:var(--ink-soft)" }); st.textContent = "start here, betu";
    startG.appendChild(st); mapSvg.appendChild(startG);

    // ghost trail
    let full = ""; for (let i = 0; i < N; i++) full += segD(i) + " ";
    mapSvg.appendChild(svg("path", { d: full, class: "trail-ghost", filter: "url(#pencil)" }));

    // painted segments
    segs = [];
    for (let i = 0; i < N; i++) {
      const p = svg("path", { d: segD(i), class: "trail-paint" });
      mapSvg.appendChild(p); segs.push(p);
    }

    // finale node
    finaleNode = svg("g", { class: "finale-node", tabindex: "0", role: "button" });
    const fx = fin.x, fy = fin.y;
    finaleNode.appendChild(svg("circle", { class: "glow", cx: fx, cy: fy, r: 52, fill: "none", stroke: "#D6455D", "stroke-width": 3 }));
    finaleNode.appendChild(svg("path", { d: heartD(fx, fy + 4, 62), fill: "#D6455D", filter: "url(#wc)", opacity: ".9" }));
    finaleNode.appendChild(svg("path", { d: heartD(fx - 6, fy - 2, 40), fill: "#F2A3B3", filter: "url(#wcSoft)", opacity: ".6" }));
    const lock = svg("g", { class: "lock" });
    lock.appendChild(svg("rect", { x: fx - 13, y: fy - 4, width: 26, height: 20, rx: 4, fill: "#FBF3F4" }));
    lock.appendChild(svg("path", { d: `M${fx - 8} ${fy - 4} v-7 a8 8 0 0 1 16 0 v7`, fill: "none", stroke: "#FBF3F4", "stroke-width": 4 }));
    finaleNode.appendChild(lock);
    const ft = svg("text", { x: fx, y: fy + 82, "text-anchor": "middle", style: "font-family:var(--serif);font-weight:700;font-size:21px;fill:var(--ink)" }); ft.textContent = C.finale.title;
    const fs = svg("text", { x: fx, y: fy + 106, "text-anchor": "middle", class: "fin-sub", style: "font-family:var(--hand);font-size:18px;fill:var(--ink-soft)" });
    finaleNode.append(ft, fs);
    finaleNode.addEventListener("click", tryFinale);
    finaleNode.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tryFinale(); } });
    mapSvg.appendChild(finaleNode);

    // stops
    stops = C.chapters.map((c, i) => {
      const p = pos(i), right = p.x < 200;
      const g = svg("g", { class: "stop", tabindex: "0", role: "button" });
      g.appendChild(svg("circle", { class: "ring", cx: p.x, cy: p.y, r: 34, fill: "none", stroke: c.color, "stroke-width": 3 }));
      g.appendChild(svg("circle", { class: "blob", cx: p.x, cy: p.y, r: 31, fill: c.color, filter: "url(#wc)" }));
      const num = svg("text", { class: "num", x: p.x, y: p.y + 9, "text-anchor": "middle" }); num.textContent = i + 1;
      const lx = right ? p.x + 46 : p.x - 46, anchor = right ? "start" : "end";
      const lab = svg("text", { class: "label", x: lx, y: p.y - 2, "text-anchor": anchor }); lab.textContent = c.title;
      const sub = svg("text", { class: "sub", x: lx, y: p.y + 20, "text-anchor": anchor }); sub.textContent = c.tag;
      const badge = svg("g", { class: "badge" });
      badge.appendChild(svg("circle", { cx: p.x + 23, cy: p.y - 23, r: 11, fill: "#FBF3F4" }));
      badge.appendChild(svg("path", { d: heartD(p.x + 23, p.y - 22, 13), fill: "#D6455D" }));
      g.append(num, lab, sub, badge);
      g.addEventListener("click", () => tryOpen(i));
      g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tryOpen(i); } });
      mapSvg.appendChild(g);
      return g;
    });

    // walker
    walker = svg("g", { class: "walker" });
    const u = svg("use", { href: "#strawberry", width: 44, height: 50, x: -22, y: -50 });
    walker.appendChild(u); mapSvg.appendChild(walker);
    placeWalker(pos(Math.min(done, N)));

    map.appendChild(mapSvg);
    refresh(true);
  }

  function heartD(x, y, s) {
    const h = s / 2;
    return `M${x} ${y + h * 0.75} C${x - h * 1.25} ${y - h * 0.1} ${x - h * 0.7} ${y - h * 1.15} ${x} ${y - h * 0.45} C${x + h * 0.7} ${y - h * 1.15} ${x + h * 1.25} ${y - h * 0.1} ${x} ${y + h * 0.75}Z`;
  }

  function placeWalker(p) {
    const off = p.y === pos(N).y ? -48 : -30;
    walker.setAttribute("transform", `translate(${p.x} ${p.y + off})`);
  }

  function refresh(instant) {
    stops.forEach((g, i) => {
      g.classList.toggle("locked", i > done);
      g.classList.toggle("current", i === done);
      g.classList.toggle("complete", i < done);
      g.querySelector(".badge").style.display = i < done ? "" : "none";
      g.setAttribute("aria-label", `Chapter ${i + 1}: ${C.chapters[i].title}${i > done ? " (locked)" : i < done ? " (done)" : ""}`);
    });
    segs.forEach((p, i) => {
      const L = p.getTotalLength(); p.style.strokeDasharray = L;
      if (instant) p.style.strokeDashoffset = i < done ? 0 : L;
    });
    const unlocked = done >= N;
    finaleNode.classList.toggle("locked", !unlocked); finaleNode.classList.toggle("unlocked", unlocked);
    finaleNode.querySelector(".lock").style.display = unlocked ? "none" : "";
    finaleNode.querySelector(".fin-sub").textContent = unlocked ? "the last page is open" : "locked until the end";
    finaleNode.setAttribute("aria-label", C.finale.title + (unlocked ? "" : " (locked)"));
    $("#progressText").textContent = `${done} of ${N} chapters`;
    $("#progressFill").style.width = (done / N) * 100 + "%";
  }

  function scrollToStop(i, behavior = "smooth") {
    if (!mapSvg) return;
    const p = pos(i), r = mapSvg.getBoundingClientRect(), scale = r.width / W;
    const y = r.top + scrollY + p.y * scale - innerHeight * 0.45;
    scrollTo({ top: Math.max(0, y), behavior: reduce ? "auto" : behavior });
  }

  function advanceAnim(i) {
    const seg = segs[i], L = seg.getTotalLength(), dur = reduce ? 10 : 1700, t0 = performance.now();
    refresh(false);
    scrollToStop(i + 1);
    function step(t) {
      const k = Math.min(1, (t - t0) / dur), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      seg.style.strokeDashoffset = L * (1 - e);
      const pt = seg.getPointAtLength(L * e);
      placeWalker(k < 1 ? { x: pt.x, y: pt.y } : pos(i + 1));
      if (k < 1) requestAnimationFrame(step);
      else {
        const r = (i + 1 >= N ? finaleNode : stops[i + 1]).getBoundingClientRect();
        burst(r.left + r.width / 2, r.top + r.height / 2, 30, 5);
        if (i + 1 >= N) toast(C.finale.unlockedHint);
      }
    }
    requestAnimationFrame(step);
  }

  function tryOpen(i) {
    if (i > done) { toast(`Finish chapter ${done + 1} first, betu 😌`); return; }
    openChapter(i);
  }
  function tryFinale() {
    if (done < N) { toast(C.finaleLockedHint); return; }
    openFinale();
  }

  // ---------- chapter page ----------
  let cleanup = [], current = -1;
  const page = $("#page");
  function openChapter(i) {
    const c = C.chapters[i]; current = i;
    cleanup.forEach((f) => f()); cleanup = [];
    const sheet = $(".page-sheet");
    sheet.style.setProperty("--accent", c.color);
    $("#pageChapter").textContent = `Chapter ${i + 1} of ${N}`;
    $("#pageTitle").textContent = c.title;
    $("#pageIntro").textContent = c.intro;
    $("#pageDone").hidden = true;
    const body = $("#pageBody"); body.innerHTML = "";
    page.hidden = false; document.body.style.overflow = "hidden";
    sheet.scrollTop = 0;
    R[c.id](body, c, () => complete(c));
    $("#pageClose").focus({ preventScroll: true });
  }
  function complete(c) {
    if (!$("#pageDone").hidden) return;
    $("#doneLine").textContent = c.done;
    $("#pageDone").hidden = false;
    Music.chime();
    if (navigator.vibrate) navigator.vibrate(30);
    burst(innerWidth / 2, innerHeight * 0.6, 50, 7);
    setTimeout(() => $("#pageDone").scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "end" }), 250);
  }
  function closePage() {
    cleanup.forEach((f) => f()); cleanup = [];
    page.hidden = true; document.body.style.overflow = "";
  }
  $("#pageClose").addEventListener("click", closePage);
  page.addEventListener("click", (e) => { if (e.target === page) closePage(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !page.hidden) closePage(); });
  $("#doneBtn").addEventListener("click", () => {
    const i = current; closePage();
    if (i === done) { done++; save(); setTimeout(() => advanceAnim(i), 250); }
  });

  // ---------- chapter renderers ----------
  const R = {};

  // 1. Swipe
  R.met = (body, c, finish) => {
    const zone = el("div", "swipe-zone");
    const card = el("div", "profile", `
      <span class="stamp like">YES</span><span class="stamp nope">NOPE</span>
      <div class="profile-art"><svg><use href="#strawberry"/></svg></div>
      <h3>${c.profile.name}</h3><p class="age">${c.profile.age}</p>
      <p class="bio">${c.profile.bio}</p>
      <div class="chips">${c.profile.tags.map((t) => `<span>${t}</span>`).join("")}</div>`);
    zone.appendChild(card);
    const btns = el("div", "swipe-btns", `<button class="round no" aria-label="Pass">✕</button><button class="round yes" aria-label="Like">♥</button>`);
    const msg = el("p", "nope-msg");
    body.append(zone, btns, msg);
    let nopeI = 0, sx = 0, dx = 0, drag = false, finished = false;
    const like = card.querySelector(".like"), nope = card.querySelector(".nope");
    const setT = (x, anim) => {
      card.style.transition = anim ? "transform .45s cubic-bezier(.3,1.3,.5,1)" : "none";
      card.style.transform = `translateX(${x}px) rotate(${x / 14}deg)`;
      like.style.opacity = Math.max(0, x / 90); nope.style.opacity = Math.max(0, -x / 90);
    };
    function yes() {
      if (finished) return; finished = true;
      card.style.transition = "transform .6s ease, opacity .6s"; card.style.transform = "translateX(140%) rotate(24deg)"; card.style.opacity = 0;
      btns.remove(); msg.remove();
      setTimeout(() => {
        zone.remove();
        const s = el("div", "story note-paper hand");
        c.story.forEach((line, k) => { const p = el("p", null); p.textContent = line; p.style.animationDelay = k * 0.9 + "s"; s.appendChild(p); });
        body.appendChild(s);
        setTimeout(finish, c.story.length * 900 + 400);
      }, 450);
    }
    function no() {
      setT(-70, true); setTimeout(() => setT(0, true), 260);
      msg.textContent = c.leftNope[nopeI++ % c.leftNope.length];
    }
    card.addEventListener("pointerdown", (e) => { if (finished) return; drag = true; sx = e.clientX; dx = 0; card.setPointerCapture(e.pointerId); });
    card.addEventListener("pointermove", (e) => { if (!drag) return; dx = e.clientX - sx; setT(dx); });
    const end = () => { if (!drag) return; drag = false; if (dx > 90) yes(); else if (dx < -90) no(); else setT(0, true); };
    card.addEventListener("pointerup", end); card.addEventListener("pointercancel", end);
    btns.querySelector(".yes").onclick = yes; btns.querySelector(".no").onclick = no;
  };

  // 2. Catch game
  R.catch = (body, c, finish) => {
    const wrap = el("div", "game-wrap");
    const cv = el("canvas"); const hud = el("div", "game-hud", `<span id="gScore">0 / ${c.goal}</span><span>💗 catch · ☁️ dodge</span>`);
    const startOv = el("div", "game-start", `<button class="btn btn-primary">Start catching</button>`);
    wrap.append(cv, hud, startOv); body.appendChild(wrap);
    const ctx = cv.getContext("2d"); let Wd, Ht, raf, items = [], score = 0, bx, running = false, last = 0, spawnT = 0, over = false;
    function size() { const d = Math.min(2, devicePixelRatio || 1); Wd = cv.clientWidth; Ht = cv.clientHeight; cv.width = Wd * d; cv.height = Ht * d; ctx.setTransform(d, 0, 0, d, 0, 0); if (bx == null) bx = Wd / 2; }
    size();
    const move = (e) => { const r = cv.getBoundingClientRect(); bx = Math.max(28, Math.min(Wd - 28, e.clientX - r.left)); };
    cv.addEventListener("pointerdown", move); cv.addEventListener("pointermove", move);
    function frame(t) {
      const dt = Math.min(40, t - (last || t)) / 16.7; last = t;
      spawnT -= dt;
      if (spawnT <= 0 && !over) { spawnT = 30 + Math.random() * 22; items.push({ x: 24 + Math.random() * (Wd - 48), y: -20, v: 2.2 + Math.random() * 1.6 + score * 0.06, cloud: Math.random() < 0.22, w: Math.random() * 6 }); }
      ctx.clearRect(0, 0, Wd, Ht);
      const by = Ht - 34;
      items.forEach((it) => {
        it.y += it.v * dt; it.w += 0.05 * dt;
        const x = it.x + Math.sin(it.w) * 8;
        if (!it.hit && it.y > by - 26 && it.y < by + 8 && Math.abs(x - bx) < 36) {
          it.hit = true;
          if (it.cloud) { score = Math.max(0, score - 1); toastMini("☁️ hesitation! -1"); }
          else { score++; if (navigator.vibrate) navigator.vibrate(12); }
          $("#gScore").textContent = `${score} / ${c.goal}`;
        }
        if (!it.hit) { ctx.font = it.cloud ? "30px serif" : "28px serif"; ctx.textAlign = "center"; ctx.fillText(it.cloud ? "☁️" : "💗", x, it.y); }
      });
      items = items.filter((it) => !it.hit && it.y < Ht + 30);
      ctx.font = "44px serif"; ctx.textAlign = "center"; ctx.fillText("🧺", bx, by + 22);
      if (score >= c.goal && !over) { over = true; items = []; finish(); }
      if (running && !over) raf = requestAnimationFrame(frame);
      else if (over) { ctx.clearRect(0, 0, Wd, Ht); ctx.font = "64px serif"; ctx.fillText("💝", Wd / 2, Ht / 2 + 20); }
    }
    let miniT;
    function toastMini(m) { hud.lastElementChild.textContent = m; clearTimeout(miniT); miniT = setTimeout(() => (hud.lastElementChild.textContent = "💗 catch · ☁️ dodge"), 900); }
    startOv.querySelector("button").onclick = () => { startOv.remove(); size(); running = true; raf = requestAnimationFrame(frame); };
    cleanup.push(() => { running = false; cancelAnimationFrame(raf); });
  };

  // 3. Quiz
  R.quiz = (body, c, finish) => {
    let qi = 0;
    function show() {
      body.innerHTML = "";
      const q = c.questions[qi];
      const count = el("p", "quiz-count"); count.textContent = `Question ${qi + 1} of ${c.questions.length}`;
      const h = el("p", "quiz-q"); h.textContent = q.q;
      const opts = el("div", "quiz-opts"); const react = el("p", "quiz-react");
      let locked = false;
      q.options.forEach((o, k) => {
        const b = el("button", "opt"); b.textContent = o;
        b.onclick = () => {
          if (locked) return;
          if (k === q.answer) {
            locked = true; b.classList.add("right"); react.textContent = q.right; Music.chime();
            setTimeout(() => { qi++; if (qi < c.questions.length) show(); else { body.innerHTML = ""; const p = el("p", "hand", "💯 5 out of 5. Teacher is impressed."); p.style.textAlign = "center"; body.appendChild(p); finish(); } }, 1500);
          } else { b.classList.remove("wrong"); void b.offsetWidth; b.classList.add("wrong"); react.textContent = q.wrong; }
        };
        opts.appendChild(b);
      });
      body.append(count, h, opts, react);
    }
    show();
  };

  // 4. Photo stack
  R.photos = (body, c, finish) => {
    const stack = el("div", "stack"); const cnt = el("p", "stack-count");
    body.append(stack, cnt);
    const seen = new Set(); let order = [...c.photos.keys()].reverse();
    function rot() { return (Math.random() * 10 - 5).toFixed(1); }
    const cards = c.photos.map((p, i) => {
      const f = el("figure", "polaroid", `<img src="${p.src}" alt="Photo ${i + 1} of Maheen" ${i > 2 ? 'loading="lazy"' : ""}/><figcaption></figcaption>`);
      f.querySelector("figcaption").textContent = p.caption; f.style.margin = "0"; f.dataset.r = rot();
      f.style.transform = `rotate(${f.dataset.r}deg)`; return f;
    });
    order.forEach((i) => stack.appendChild(cards[i]));
    const update = () => { cnt.textContent = seen.size >= c.photos.length ? "Swipe to go round again" : `Swipe or tap · ${seen.size + 1} of ${c.photos.length}`; };
    update();
    let drag = null;
    stack.addEventListener("pointerdown", (e) => {
      const top = stack.lastElementChild; if (!top || !top.contains(e.target)) return;
      drag = { el: top, sx: e.clientX, sy: e.clientY, dx: 0, dy: 0 }; top.setPointerCapture(e.pointerId); top.style.transition = "none";
    });
    stack.addEventListener("pointermove", (e) => {
      if (!drag) return; drag.dx = e.clientX - drag.sx; drag.dy = e.clientY - drag.sy;
      drag.el.style.transform = `translate(${drag.dx}px, ${drag.dy * 0.3}px) rotate(${+drag.el.dataset.r + drag.dx / 12}deg)`;
    });
    const end = () => {
      if (!drag) return; const d = drag; drag = null;
      const tap = Math.abs(d.dx) < 8 && Math.abs(d.dy) < 8;
      if (Math.abs(d.dx) > 70 || tap) {
        const dir = tap ? 1 : Math.sign(d.dx), idx = cards.indexOf(d.el);
        seen.add(idx);
        d.el.style.transition = "transform .4s ease, opacity .4s"; d.el.style.transform = `translate(${dir * 120}%, -20px) rotate(${dir * 18}deg)`; d.el.style.opacity = 0;
        setTimeout(() => {
          d.el.dataset.r = rot(); d.el.style.transition = "none"; d.el.style.opacity = 1; d.el.style.transform = `rotate(${d.el.dataset.r}deg)`;
          stack.prepend(d.el); update();
          if (seen.size >= c.photos.length) finish();
        }, 400);
      } else { d.el.style.transition = "transform .35s cubic-bezier(.3,1.3,.5,1)"; d.el.style.transform = `rotate(${d.el.dataset.r}deg)`; }
    };
    stack.addEventListener("pointerup", end); stack.addEventListener("pointercancel", end);
  };

  // 5. Scratch cards
  R.scratch = (body, c, finish) => {
    const list = el("div", "scratch-list"); body.appendChild(list); let cleared = 0;
    c.cards.forEach((cd, k) => {
      const box = el("div", "scratch", `<h4></h4><p></p>`);
      box.querySelector("h4").textContent = cd.title; box.querySelector("p").textContent = cd.body;
      const cv = el("canvas"); box.appendChild(cv); list.appendChild(box);
      requestAnimationFrame(() => {
        const d = Math.min(2, devicePixelRatio || 1), w = box.clientWidth, h = box.clientHeight;
        cv.width = w * d; cv.height = h * d; const ctx = cv.getContext("2d"); ctx.scale(d, d);
        const g = ctx.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#E9C46A"); g.addColorStop(0.5, "#F3D98F"); g.addColorStop(1, "#D9A94A");
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 40; i++) { ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.25})`; heartPath(ctx, Math.random() * w, Math.random() * h, 4 + Math.random() * 6); ctx.fill(); }
        ctx.fillStyle = "#7A5A1E"; ctx.font = "600 22px Caveat, cursive"; ctx.textAlign = "center"; ctx.fillText(`scratch me, gift ${k + 1} ✨`, w / 2, h / 2 + 7);
        ctx.globalCompositeOperation = "destination-out";
        let down = false, n = 0, gone = false, lp = null;
        const at = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
        const scr = (e) => {
          const [x, y] = at(e); ctx.lineWidth = 44; ctx.lineCap = "round";
          ctx.beginPath(); ctx.moveTo(...(lp || [x, y])); ctx.lineTo(x, y); ctx.stroke(); lp = [x, y];
          if (++n % 8 === 0 && !gone) {
            const data = ctx.getImageData(0, 0, cv.width, cv.height).data; let clear = 0, tot = 0;
            for (let i = 3; i < data.length; i += 4 * 40) { tot++; if (data[i] === 0) clear++; }
            if (clear / tot > 0.5) { gone = true; cv.style.opacity = 0; cv.style.pointerEvents = "none"; Music.chime(); if (++cleared === c.cards.length) finish(); }
          }
        };
        cv.addEventListener("pointerdown", (e) => { down = true; lp = null; cv.setPointerCapture(e.pointerId); scr(e); });
        cv.addEventListener("pointermove", (e) => down && scr(e));
        cv.addEventListener("pointerup", () => (down = false)); cv.addEventListener("pointercancel", () => (down = false));
      });
    });
  };

  // 6. Match
  R.match = (body, c, finish) => {
    const deck = [...c.pairs, ...c.pairs].map((v, i) => ({ v, i })).sort(() => Math.random() - 0.5);
    const grid = el("div", "match-grid"); body.appendChild(grid);
    let open = [], busy = false, found = 0;
    deck.forEach((d) => {
      const b = el("button", "mcard", `<div class="in"><div class="f">♡</div><div class="b">${d.v}</div></div>`);
      b.setAttribute("aria-label", "Hidden card");
      b.onclick = () => {
        if (busy || b.classList.contains("flip") || b.classList.contains("ok")) return;
        b.classList.add("flip"); b.setAttribute("aria-label", d.v); open.push([b, d]);
        if (open.length === 2) {
          busy = true; const [[b1, d1], [b2, d2]] = open; open = [];
          if (d1.v === d2.v) { setTimeout(() => { b1.classList.add("ok"); b2.classList.add("ok"); busy = false; if (++found === c.pairs.length) finish(); }, 350); }
          else setTimeout(() => { b1.classList.remove("flip"); b2.classList.remove("flip"); b1.setAttribute("aria-label", "Hidden card"); b2.setAttribute("aria-label", "Hidden card"); busy = false; }, 850);
        }
      };
      grid.appendChild(b);
    });
  };

  // 7. Jar
  R.jar = (body, c, finish) => {
    const area = el("div", "jar-area");
    const notes = ["#F2A3B3", "#E9C46A", "#B9D3BF", "#C8B6E2", "#F6C1A6", "#A9BEDD", "#F2A3B3", "#E9C46A", "#B9D3BF", "#C8B6E2"];
    const jarSvg = () => `<svg viewBox="0 0 160 190" aria-hidden="true">
      <rect x="44" y="8" width="72" height="22" rx="6" fill="#B07D62" filter="url(#wc)"/>
      <path d="M40 34h80c10 0 16 10 16 22v104c0 14-10 24-24 24H48c-14 0-24-10-24-24V56c0-12 6-22 16-22z" fill="rgba(169,190,221,.35)" stroke="#6E5468" stroke-width="2.5" filter="url(#pencil)"/>
      <g class="notes">${notes.map((col, k) => `<rect data-k="${k}" x="${38 + (k % 4) * 22 + (k % 3) * 2}" y="${150 - Math.floor(k / 4) * 24 - (k % 2) * 5}" width="22" height="16" rx="3" fill="${col}" transform="rotate(${(k * 37) % 30 - 15} ${49 + (k % 4) * 22} ${158 - Math.floor(k / 4) * 24})"/>`).join("")}</g>
      <path d="M44 50c-4 30-4 70 0 110" stroke="#fff" stroke-width="5" opacity=".55" fill="none" stroke-linecap="round"/>
    </svg>`;
    const btn = el("button", "jar-btn", jarSvg()); btn.setAttribute("aria-label", "Shake the jar");
    const out = el("div", "reason"); const cnt = el("p", "jar-count");
    area.append(btn, out, cnt); body.appendChild(area);
    let k = 0; cnt.textContent = `${c.reasons.length} notes inside · tap the jar`;
    btn.onclick = () => {
      if (k >= c.reasons.length) { k = 0; btn.innerHTML = jarSvg(); }
      btn.classList.remove("shake"); void btn.offsetWidth; btn.classList.add("shake");
      const note = btn.querySelector(`rect[data-k="${c.reasons.length - 1 - k}"]`); if (note) note.remove();
      const r = c.reasons[k++];
      setTimeout(() => {
        out.innerHTML = ""; const p = el("div", "note-paper hand"); p.textContent = r; out.appendChild(p);
        cnt.textContent = k < c.reasons.length ? `${c.reasons.length - k} left · tap again` : "That's all ten. Tap to read them again.";
        if (k === c.reasons.length) finish();
      }, 350);
    };
  };

  // 8. Open when
  R.openwhen = (body, c, finish) => {
    const list = el("div", "letters"); body.appendChild(list); const opened = new Set();
    c.letters.forEach((l, k) => {
      const b = el("button", "env", `<div class="env-front"><span class="env-seal">♥</span><span class="env-when">Open when ${l.when}</span></div><div class="env-body note-paper hand"></div>`);
      b.querySelector(".env-body").textContent = l.body;
      b.setAttribute("aria-expanded", "false");
      b.onclick = () => {
        const o = b.classList.toggle("open"); b.setAttribute("aria-expanded", String(o));
        if (o && !opened.has(k)) { opened.add(k); Music.chime(); if (opened.size === c.letters.length) finish(); }
      };
      list.appendChild(b);
    });
  };

  // 9. Promises
  R.promises = (body, c, finish) => {
    const list = el("div", "promises"); body.appendChild(list); let sealed = 0;
    c.promises.forEach((txt) => {
      const row = el("div", "promise", `<p></p><button class="hold" aria-label="Press and hold to seal"><svg viewBox="0 0 40 40"><circle class="track" cx="20" cy="20" r="18"/><circle class="fill" cx="20" cy="20" r="18"/></svg><span>🤙</span></button>`);
      row.querySelector("p").textContent = txt; list.appendChild(row);
      const btn = row.querySelector(".hold"), fill = row.querySelector(".fill");
      let raf, t0, isDone = false;
      const tick = (t) => {
        const k = Math.min(1, (t - t0) / 900); fill.style.strokeDashoffset = 113 * (1 - k);
        if (k < 1) raf = requestAnimationFrame(tick);
        else { isDone = true; row.classList.add("sealed"); btn.setAttribute("aria-label", "Sealed"); Music.chime(); if (navigator.vibrate) navigator.vibrate(25);
          const r = btn.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, 14, 4); if (++sealed === c.promises.length) finish(); }
      };
      const startH = (e) => { if (isDone) return; e.preventDefault(); t0 = performance.now(); raf = requestAnimationFrame(tick); };
      const stopH = () => { if (isDone) return; cancelAnimationFrame(raf); fill.style.transition = "stroke-dashoffset .3s"; fill.style.strokeDashoffset = 113; setTimeout(() => (fill.style.transition = ""), 300); };
      btn.addEventListener("pointerdown", startH); btn.addEventListener("pointerup", stopH); btn.addEventListener("pointerleave", stopH); btn.addEventListener("pointercancel", stopH);
      btn.addEventListener("contextmenu", (e) => e.preventDefault());
      btn.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && !e.repeat && !isDone) { e.preventDefault(); t0 = performance.now(); raf = requestAnimationFrame(tick); } });
      btn.addEventListener("keyup", stopH);
      cleanup.push(() => cancelAnimationFrame(raf));
    });
  };

  // 10. Stars
  R.stars = (body, c, finish) => {
    const sky = el("div", "sky"); body.appendChild(sky);
    const s = svg("svg", { viewBox: "0 0 300 290" });
    for (let i = 0; i < 60; i++) s.appendChild(svg("circle", { cx: Math.random() * 300, cy: Math.random() * 290, r: Math.random() * 1.2 + 0.2, fill: "#fff", opacity: Math.random() * 0.6 + 0.2 }));
    const lines = svg("g"); s.appendChild(lines);
    const fillHeart = svg("path", { fill: "#F2A3B3", opacity: 0, filter: "url(#wcSoft)" }); s.appendChild(fillHeart);
    const pts = [];
    for (let k = 0; k < 10; k++) {
      const t = (k / 10) * Math.PI * 2;
      const x = 16 * Math.pow(Math.sin(t), 3), y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
      pts.push({ x: 150 + x * 7.6, y: 118 - y * 7.6 });
    }
    fillHeart.setAttribute("d", "M" + pts.map((p) => `${p.x} ${p.y}`).join(" L") + "Z");
    let next = 0;
    const starEls = pts.map((p, k) => {
      const g = svg("g", { class: "star", tabindex: "0", role: "button", "aria-label": `Star ${k + 1}` });
      g.appendChild(svg("circle", { class: "hit", cx: p.x, cy: p.y, r: 20, fill: "transparent" }));
      g.appendChild(svg("circle", { class: "halo", cx: p.x, cy: p.y, r: 9, fill: "#FFF4D6", opacity: ".35" }));
      g.appendChild(svg("circle", { class: "core", cx: p.x, cy: p.y, r: k === 0 ? 4.5 : 3.2 }));
      const tx = svg("text", { x: p.x + 9, y: p.y - 8 }); tx.textContent = k + 1; g.appendChild(tx);
      const go = () => tap(k); g.addEventListener("click", go); g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
      s.appendChild(g); return g;
    });
    const msg = el("p", "sky-msg"); msg.textContent = c.message;
    sky.append(s, msg);
    const mark = () => starEls.forEach((g, k) => g.classList.toggle("next", k === next));
    mark();
    function line(a, b) {
      const l = svg("line", { x1: a.x, y1: a.y, x2: b.x, y2: b.y, stroke: "#FFF4D6", "stroke-width": 2, "stroke-linecap": "round" });
      const L = Math.hypot(b.x - a.x, b.y - a.y); l.style.strokeDasharray = L; l.style.strokeDashoffset = L; l.style.transition = "stroke-dashoffset .45s ease";
      lines.appendChild(l); requestAnimationFrame(() => requestAnimationFrame(() => (l.style.strokeDashoffset = 0)));
    }
    function tap(k) {
      if (k !== next) { if (next < 10) toastMini(); return; }
      if (k > 0) line(pts[k - 1], pts[k]);
      starEls[k].querySelector(".core").setAttribute("r", 5);
      next++;
      if (next === 10) {
        setTimeout(() => line(pts[9], pts[0]), 300);
        setTimeout(() => { fillHeart.style.transition = "opacity 1.6s"; fillHeart.style.opacity = 0.55; msg.classList.add("show"); finish(); }, 900);
      }
      mark();
    }
    function toastMini() { toast(`Star ${next + 1} next, munni ✨`); }
  };

  // ---------- finale ----------
  const ART = {
    home: `<svg viewBox="0 0 300 220" class="scene-art" aria-hidden="true">
      <circle cx="150" cy="120" r="95" fill="#F2A3B3" opacity=".35" filter="url(#wcSoft)"/>
      <rect x="90" y="100" width="120" height="90" fill="#F6E1C8" filter="url(#wc)"/>
      <path d="M78 106 150 48l72 58z" fill="#D6455D" filter="url(#wc)"/>
      <rect x="138" y="140" width="26" height="50" rx="12" fill="#B07D62" filter="url(#wc)"/>
      <rect x="102" y="120" width="26" height="24" fill="#F7D774" filter="url(#wc)"/><rect x="174" y="120" width="26" height="24" fill="#F7D774" filter="url(#wc)"/>
      <path d="M70 92q40 22 80-6q40 28 80 6" fill="none" stroke="#6E5468" stroke-width="1.5"/>
      ${[0, 1, 2, 3, 4, 5, 6, 7].map((k) => `<circle cx="${78 + k * 21}" cy="${96 + Math.sin(k * 1.3) * 6}" r="4" fill="${["#E9C46A", "#F2A3B3", "#B9D3BF"][k % 3]}"/>`).join("")}
      <path d="M62 190c0-20 8-34 16-40 8 6 14 20 14 40z" fill="#7FA88B" filter="url(#wc)"/><path d="M216 190c0-16 6-28 14-34 8 6 12 18 12 34z" fill="#7FA88B" filter="url(#wc)"/>
      <path d="M40 192h220" stroke="#6E5468" stroke-width="2" filter="url(#pencil)"/></svg>`,
    travel: `<svg viewBox="0 0 300 220" class="scene-art" aria-hidden="true">
      <circle cx="210" cy="70" r="30" fill="#E9C46A" filter="url(#wc)"/>
      <path d="M20 170 90 70l50 60 40-40 100 80z" fill="#8E7CC3" opacity=".75" filter="url(#wc)"/>
      <path d="M80 84 90 70l12 16-6 4z" fill="#fff" opacity=".8"/>
      <path d="M10 170q35-14 70 0t70 0 70 0 70 0v40H10z" fill="#6D9DC5" filter="url(#wc)"/>
      <path d="M10 186q35-12 70 0t70 0 70 0 70 0" fill="none" stroke="#fff" stroke-width="2.5" opacity=".7"/>
      <g transform="translate(120 140)"><path d="M0 0h26l-3 20H3z" fill="#F6E1C8" stroke="#6E5468" stroke-width="1.5"/><path d="M26 5c8 0 8 10 0 10" fill="none" stroke="#6E5468" stroke-width="1.5"/><path d="M8-6c-3-6 3-8 0-14M16-6c-3-6 3-8 0-14" stroke="#6E5468" stroke-width="1.3" fill="none" opacity=".6"/></g></svg>`,
    sunday: `<svg viewBox="0 0 300 220" class="scene-art" aria-hidden="true">
      <rect x="60" y="20" width="180" height="120" rx="6" fill="#BFD0EA" filter="url(#wc)"/>
      <path d="M150 20v120M60 80h180" stroke="#FBF3F4" stroke-width="6"/>
      <circle cx="200" cy="52" r="16" fill="#E9C46A" filter="url(#wc)"/>
      <path d="M30 150h240v14H30z" fill="#B07D62" filter="url(#wc)"/>
      <g transform="translate(96 110)"><path d="M0 0h34l-4 40H4z" fill="#F2A3B3" filter="url(#wc)"/><path d="M34 10c12 0 12 18 0 18" fill="none" stroke="#D6455D" stroke-width="3"/></g>
      <g transform="translate(166 110)"><path d="M0 0h34l-4 40H4z" fill="#B9D3BF" filter="url(#wc)"/><path d="M34 10c12 0 12 18 0 18" fill="none" stroke="#7FA88B" stroke-width="3"/></g>
      <path d="M150 104c-6-7-16-1-8 8l8 7 8-7c8-9-2-15-8-8z" fill="#D6455D"/>
      <path d="M106 100c-4-8 4-10 0-18M182 100c-4-8 4-10 0-18" stroke="#6E5468" stroke-width="1.5" fill="none" opacity=".55"/></svg>`,
    storm: `<svg viewBox="0 0 300 220" class="scene-art" aria-hidden="true">
      <path d="M70 70c0-22 22-34 40-24 8-20 46-22 56 2 22-8 46 8 40 30 16 4 16 28-4 28H80c-20 0-26-30-10-36z" fill="#A9B4C8" filter="url(#wc)"/>
      ${[0, 1, 2, 3, 4, 5, 6].map((k) => `<path d="M${90 + k * 20} ${118 + (k % 2) * 8}l-6 16" stroke="#6D9DC5" stroke-width="2.5" stroke-linecap="round"/>`).join("")}
      <path d="M95 150a55 40 0 0 1 110 0z" fill="#D6455D" filter="url(#wc)"/>
      <path d="M150 150v44c0 8-10 8-10 0" stroke="#3B2438" stroke-width="3" fill="none"/>
      <circle cx="130" cy="172" r="9" fill="#F6E1C8"/><path d="M118 210c0-18 6-28 12-28s12 10 12 28z" fill="#6E5468"/>
      <circle cx="170" cy="172" r="9" fill="#F6E1C8"/><path d="M158 210c0-18 6-28 12-28s12 10 12 28z" fill="#8E7CC3"/>
      <path d="M140 196h20" stroke="#F6E1C8" stroke-width="4" stroke-linecap="round"/></svg>`,
    old: `<svg viewBox="0 0 300 220" class="scene-art" aria-hidden="true">
      <circle cx="150" cy="110" r="100" fill="#F6C1A6" opacity=".45" filter="url(#wcSoft)"/>
      <path d="M60 160h180M70 160v36M230 160v36M60 140h180" stroke="#B07D62" stroke-width="8" stroke-linecap="round" filter="url(#wc)"/>
      <circle cx="122" cy="96" r="15" fill="#F6E1C8"/><path d="M108 90c2-14 26-14 28 0" fill="#E5E5EA"/><path d="M104 140c0-24 8-34 18-34s18 10 18 34z" fill="#8E7CC3" filter="url(#wc)"/>
      <circle cx="178" cy="96" r="15" fill="#F6E1C8"/><path d="M162 98c-2-20 34-20 32 0 0 14-4 20-4 20h-24s-4-6-4-20z" fill="#E5E5EA" opacity=".9"/><path d="M160 140c0-24 8-34 18-34s18 10 18 34z" fill="#D6455D" filter="url(#wc)"/>
      <path d="M140 128h20" stroke="#F6E1C8" stroke-width="5" stroke-linecap="round"/>
      <path d="M150 58c-5-6-13-1-7 6l7 6 7-6c6-7-2-12-7-6z" fill="#D6455D"/><path d="M128 40c-4-4-9 0-5 4l5 4 5-4c4-4-1-8-5-4z" fill="#F2A3B3"/><path d="M174 34c-4-4-9 0-5 4l5 4 5-4c4-4-1-8-5-4z" fill="#F2A3B3"/></svg>`,
  };

  let fwTimer;
  function openFinale() {
    const f = $("#finale"), stage = $("#finaleStage"); f.hidden = false; document.body.style.overflow = "hidden";
    Music.setIntensity(1);
    const S = C.finale.scenes; let k = 0;
    function scene() {
      stage.innerHTML = ""; f.scrollTop = 0;
      const sc = S[k], d = el("div", "scene");
      d.innerHTML = ART[sc.art] + `<p class="scene-step">${k + 1} of ${S.length}</p><h2></h2><p class="t"></p>`;
      d.querySelector("h2").textContent = sc.title; d.querySelector(".t").textContent = sc.text;
      const b = el("button", "btn btn-primary"); b.textContent = k < S.length - 1 ? "Next page" : "One last thing";
      b.onclick = () => { k++; k < S.length ? scene() : letter(); };
      d.appendChild(b); stage.appendChild(d); b.focus({ preventScroll: true });
    }
    function letter() {
      stage.innerHTML = ""; f.scrollTop = 0;
      const L = C.finale, d = el("div", "letter");
      const paper = el("div", "note-paper hand");
      L.letter.forEach((t) => { const p = el("p"); p.textContent = t; paper.appendChild(p); });
      const sg = el("p", "sign"); sg.textContent = L.signoff; paper.appendChild(sg);
      const last = el("p", "last-line");
      L.last.split("\n").forEach((t, i) => { const s = el("span"); s.textContent = t; s.style.animationDelay = 1 + i * 1.1 + "s"; last.appendChild(s); });
      const acts = el("div", "finale-actions");
      const again = el("button", "btn btn-primary"); again.textContent = L.replay; again.onclick = () => { clearInterval(fwTimer); k = 0; scene(); };
      const back = el("button", "btn btn-ghost"); back.textContent = "Back to the trail"; back.onclick = closeFinale;
      acts.append(again, back);
      d.append(paper, last, acts); stage.appendChild(d);
      let n = 0; clearInterval(fwTimer);
      fwTimer = setInterval(() => { burst(innerWidth * (0.2 + Math.random() * 0.6), innerHeight * (0.15 + Math.random() * 0.4), 40, 8); if (++n > 12) clearInterval(fwTimer); }, 650);
    }
    scene();
  }
  function closeFinale() { clearInterval(fwTimer); $("#finale").hidden = true; document.body.style.overflow = ""; Music.setIntensity(0); }

  // dev helper: ?unlock=N
  const m = location.search.match(/unlock=(\d+)/); if (m) { done = Math.min(N, +m[1]); save(); }
})();
