/* Home signature "mark your area": a herringbone of pavers lays itself into the marked rectangle on an example plot,
   inside a string line; the approximate size goes into the hero form. No prices. Without this script: photo + form. */
(() => {
  "use strict";
  const fig = document.querySelector(".plot");
  if (!fig) return;
  const T = fig.dataset, css = getComputedStyle(document.documentElement), tok = (n) => css.getPropertyValue(n).trim();
  const C = { joint: tok("--color-joint"), kerb: tok("--color-kerb"), string: tok("--color-accent"), ink: tok("--color-ink"), shadow: tok("--color-shadow"),
    stones: [1, 2, 3, 1, 3, 4, 2, 5, 1].map((i) => tok("--color-stone-" + i)) };
  const rnd = (a, b) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n); };
  /* herringbone bond of 2:1 pavers anchored to the plot, so joints stay put while the area changes */
  const bond = (x0, y0, x1, y1, u) => {
    const out = [];
    for (let j = Math.floor(y0 / u) - 2; j <= Math.ceil(y1 / u) + 1; j++) for (let i = Math.floor(x0 / u) - 2; i <= Math.ceil(x1 / u) + 1; i++) {
      const k = (((i - j) % 4) + 4) % 4;
      if (k !== 0 && k !== 3) continue;
      const s = { x: i * u, y: j * u, w: k === 0 ? 2 * u : u, h: k === 0 ? u : 2 * u, t: C.stones[Math.floor(rnd(i, j) * C.stones.length)] };
      if (s.x + s.w > x0 && s.x < x1 && s.y + s.h > y0 && s.y < y1) out.push(s);
    }
    return out;
  };
  const stone = (g, s) => {
    g.fillStyle = s.t; g.fillRect(s.x + 0.8, s.y + 0.8, s.w - 1.6, s.h - 1.6);
    g.globalAlpha = 0.35; g.fillStyle = C.stones[2]; g.fillRect(s.x + 0.8, s.y + 0.8, s.w - 1.6, 1.4);
    g.globalAlpha = 0.3; g.fillStyle = C.joint; g.fillRect(s.x + 0.8, s.y + s.h - 2.2, s.w - 1.6, 1.4);
    g.globalAlpha = 1;
  };

  const course = document.querySelector(".course");
  const drawCourse = () => {
    const w = course.clientWidth, h = 48, d = Math.min(2, window.devicePixelRatio || 1), c = course.getContext("2d");
    course.width = w * d; course.height = h * d; c.scale(d, d);
    c.fillStyle = C.joint; c.fillRect(0, 0, w, h);
    bond(0, 0, w, h, 16).forEach((s) => stone(c, s));
    c.fillStyle = C.ink; c.fillRect(0, 5, w, 5); c.fillStyle = C.string; c.fillRect(0, 6, w, 3);
  };
  if (course) { drawCourse(); addEventListener("resize", drawCourse); }

  const cv = fig.querySelector("canvas"), g = cv.getContext("2d");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const PX = 38; /* image pixels per metre on the example plot */
  const BLOCK = [[121, 25, 573, 395], [270, 395, 371, 452], [78, 558, 276, 847]];   // house, steps, garage
  const BOUNDS = [44, 48, 1410, 1012];
  const buttons = Array.from(document.querySelectorAll(".preset"));
  const name = (key) => buttons.find((b) => b.dataset.p === key).textContent;
  const P = { drive: { r: [66, 847, 352, 1012], s: T.svcDrive }, path: { r: [296, 452, 346, 1012], s: T.svcYard },
    terrace: { r: [573, 190, 800, 395], s: T.svcYard }, yard: { r: [276, 490, 1390, 1012], s: T.svcYard } };
  let rect = P.drive.r.slice(), raf = 0, written = "";

  const overlap = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
  const metres = (r) => Math.round(BLOCK.reduce((a, b) => a - overlap(r, b), (r[2] - r[0]) * (r[3] - r[1])) / (PX * PX));
  const free = () => { g.beginPath(); g.rect(0, 0, 1448, 1086); BLOCK.forEach((b) => g.rect(b[0], b[1], b[2] - b[0], b[3] - b[1])); g.clip("evenodd"); };
  const string = (r) => {
    const e = 26, L = [[r[0] - e, r[1], r[2] + e, r[1]], [r[0] - e, r[3], r[2] + e, r[3]], [r[0], r[1] - e, r[0], r[3] + e], [r[2], r[1] - e, r[2], r[3] + e]];
    const z = cv.clientWidth < 600 ? 2 : 1;
    [[C.ink, 9], [C.string, 5]].forEach(([col, w]) => { g.strokeStyle = col; g.lineWidth = w * z; g.lineCap = "round"; g.beginPath(); L.forEach((l) => { g.moveTo(l[0], l[1]); g.lineTo(l[2], l[3]); }); g.stroke(); });
    L.forEach((l) => [[l[0], l[1]], [l[2], l[3]]].forEach((q) => { g.fillStyle = C.string; g.strokeStyle = C.ink; g.lineWidth = 3; g.beginPath(); g.arc(q[0], q[1], 6 * z, 0, 7); g.fill(); g.stroke(); }));
  };
  const kerb = (r) => {
    const t = 10, len = 22;
    g.fillStyle = C.joint; g.fillRect(r[0], r[1], r[2] - r[0], t); g.fillRect(r[0], r[3] - t, r[2] - r[0], t); g.fillRect(r[0], r[1], t, r[3] - r[1]); g.fillRect(r[2] - t, r[1], t, r[3] - r[1]);
    g.fillStyle = C.kerb;
    for (let x = r[0]; x < r[2]; x += len) { const w = Math.min(len, r[2] - x) - 1.6; if (w > 0) { g.fillRect(x + 0.8, r[1] + 0.8, w, t - 1.6); g.fillRect(x + 0.8, r[3] - t + 0.8, w, t - 1.6); } }
    for (let y = r[1] + t; y < r[3] - t; y += len) { const h = Math.min(len, r[3] - t - y) - 1.6; if (h > 0) { g.fillRect(r[0] + 0.8, y, t - 1.6, h); g.fillRect(r[2] - t + 0.8, y, t - 1.6, h); } }
  };
  const lay = (r, animate) => {
    cancelAnimationFrame(raf);
    const list = bond(r[0], r[1], r[2], r[3], cv.clientWidth < 600 ? 20 : 12);
    list.sort((a, b) => (b.y - a.y) || (a.x - b.x));     // laid from the near edge outwards, row after row
    let n = 0, start = 0;
    const dur = Math.min(1500, 450 + list.length * 1.1);
    g.clearRect(0, 0, 1448, 1086);
    g.save(); free(); g.shadowColor = C.shadow; g.shadowBlur = 14; g.shadowOffsetY = 3; g.fillStyle = C.joint; g.globalAlpha = animate ? 0.45 : 1; g.fillRect(r[0], r[1], r[2] - r[0], r[3] - r[1]); g.restore();
    const upto = (m) => { g.save(); free(); g.beginPath(); g.rect(r[0], r[1], r[2] - r[0], r[3] - r[1]); g.clip(); for (; n < m; n++) stone(g, list[n]); g.restore(); };
    const done = () => { upto(list.length); g.save(); free(); kerb(r); g.restore(); string(r); };
    if (!animate || reduce) { done(); return; }
    string(r);
    const step = (t) => {
      start = start || t;
      const k = Math.min(1, (t - start) / dur);
      upto(Math.floor(list.length * k)); string(r);
      if (k < 1) raf = requestAnimationFrame(step); else done();
    };
    raf = requestAnimationFrame(step);
  };

  const panel = fig.querySelector(".panel"), quick = document.querySelector(".quick");
  const size = fig.querySelector(".panel__size"), what = fig.querySelector(".panel__what"), qsize = document.querySelector(".quick__size");
  const form = document.getElementById("forma"), sel = form.elements.service, txt = form.elements.description;
  const readout = (r, label) => { size.textContent = `${T.size} ${metres(r)} m²`; qsize.textContent = size.textContent; what.textContent = `${label}, ${T.example}`; };
  const press = (key) => buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.p === key)));
  const toForm = (label, service) => {
    sel.value = service;
    const line = `${T.line}: ${label.toLowerCase()}, ${T.size} ${metres(rect)} m².`;
    const rest = written ? txt.value.replace(written, "").trim() : txt.value.trim();
    txt.value = rest ? `${rest}\n${line}` : line;
    written = line;
    txt.scrollTop = txt.scrollHeight;
  };
  let from = null, anchor = null, before = null;
  buttons.forEach((b) => b.addEventListener("click", () => {
    const key = b.dataset.p, p = P[key];
    anchor = null; rect = p.r.slice(); press(key); lay(rect, true); readout(rect, name(key)); toForm(name(key), p.s);
  }));
  const at = (e) => { const b = cv.getBoundingClientRect(); return [Math.max(BOUNDS[0], Math.min(BOUNDS[2], ((e.clientX - b.left) * 1448) / b.width)), Math.max(BOUNDS[1], Math.min(BOUNDS[3], ((e.clientY - b.top) * 1448) / b.width))]; };
  const box = (a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])];
  const outline = (r) => { cancelAnimationFrame(raf); g.clearRect(0, 0, 1448, 1086); g.save(); free(); g.globalAlpha = 0.4; g.fillStyle = C.string; g.fillRect(r[0], r[1], r[2] - r[0], r[3] - r[1]); g.restore(); string(r); readout(r, T.yours); };
  const commit = (r) => {
    if (r[2] - r[0] < 30 || r[3] - r[1] < 30 || metres(r) < 1) { lay(rect, false); readout(rect, T.yours); return; }
    rect = r; press("");
    const drive = r[3] > 970 && r[0] < 250 && r[2] > 110 && r[1] > 700;
    const label = drive ? name("drive") : T.yours;
    lay(rect, true); readout(rect, label); toForm(drive ? label : T.free, drive ? T.svcDrive : T.svcYard);
  };
  cv.addEventListener("pointerdown", (e) => { if (e.pointerType === "mouse") { e.preventDefault(); from = at(e); before = null; cv.setPointerCapture(e.pointerId); } });
  cv.addEventListener("pointermove", (e) => { if (from) { const r = box(from, at(e)); if (r[2] - r[0] > 8 || r[3] - r[1] > 8) { before = r; outline(r); } } });
  cv.addEventListener("pointerup", () => { if (from) { from = null; if (before) commit(before); } });
  cv.addEventListener("pointercancel", () => { from = null; lay(rect, false); });
  /* touch: two taps on opposite corners, so the page still scrolls under a finger */
  cv.addEventListener("click", (e) => {
    if (e.pointerType === "mouse") return;
    const q = at(e);
    if (!anchor) { anchor = q; lay(rect, false); g.fillStyle = C.string; g.strokeStyle = C.ink; g.lineWidth = 6; g.beginPath(); g.arc(q[0], q[1], 20, 0, 7); g.fill(); g.stroke(); what.textContent = T.tap; return; }
    const r = box(anchor, q); anchor = null; commit(r);
  });

  panel.hidden = false;
  quick.hidden = false;
  lay(rect, false);
  readout(rect, name("drive"));
  let narrow = cv.clientWidth < 600;
  addEventListener("resize", () => { if ((cv.clientWidth < 600) !== narrow) { narrow = !narrow; lay(rect, false); } });
})();
