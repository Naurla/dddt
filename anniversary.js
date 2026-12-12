/* ===========================================================
   EASY EDITS — change these if you want
   =========================================================== */
const CONFIG = {
  fromName: "me",          // how you sign the letter, e.g. "your babu"
  startDate: "",           // the day you met, e.g. "2023-12-12" → shows a "days together" counter. Leave "" to hide it.
  stripTitle: "3 years of us",
  // long-distance photobooth: optional photos of YOU (inside img/) that load automatically,
  // e.g. ["me1", "me2", "me3", "me4"]. She can also upload them herself on the page.
  theirPhotos: [],
  // live photobooth (optional): paste a TURN credentials URL from metered.ca (free Open Relay)
  // to help it connect on mobile data. Leave "" to skip.
  turnCredentialsUrl: "",
  stripSub: "since 2023 · 12.2026",
  // memory wall: file name (inside img/) + caption. Order = order on the page.
  photos: [
    { img: "dd4",  cap: "my favorite face" },
    { img: "dd20", cap: "this wink ♡" },
    { img: "dd2",  cap: "olive suits you" },
    { img: "dd3",  cap: "plaid girl" },
    { img: "dd6",  cap: "peace ✌︎" },
    { img: "dd7",  cap: "lil fighter" },
    { img: "dd1",  cap: "mirror check" },
    { img: "dd11", cap: "that pout" },
    { img: "dd18", cap: "golden hour" },
    { img: "dd12", cap: "all dressed up" },
  ],
  // 8 photos used in the memory match game
  memoryPhotos: ["dd4", "dd20", "dd2", "dd3", "dd6", "dd7", "dd11", "dd12"],
};

/* ===========================================================
   image loader — tries .jpg / .png / .jpeg / .webp automatically
   =========================================================== */
const EXTS = ["jpg", "png", "jpeg", "webp", "JPG", "PNG", "JPEG"];
function setImg(el, name) {
  let i = 0;
  el.onerror = () => { i++; if (i < EXTS.length) el.src = `img/${name}.${EXTS[i]}`; else el.onerror = null; };
  el.src = `img/${name}.${EXTS[0]}`;
}
function loadImage(name) {
  return new Promise((res, rej) => {
    const im = new Image(); let i = 0;
    im.onload = () => res(im);
    im.onerror = () => { i++; if (i < EXTS.length) im.src = `img/${name}.${EXTS[i]}`; else rej(); };
    im.src = `img/${name}.${EXTS[0]}`;
  });
}
document.querySelectorAll("img[data-img]").forEach((el) => setImg(el, el.dataset.img));
document.getElementById("signName").textContent = CONFIG.fromName;

/* days counter */
if (CONFIG.startDate) {
  const days = Math.floor((Date.now() - new Date(CONFIG.startDate + "T00:00:00")) / 86400000);
  if (days > 0) document.getElementById("counter").innerHTML = `we've known each other for <b>${days.toLocaleString()}</b> days`;
}

/* ===========================================================
   FX — confetti + fireworks on one canvas
   =========================================================== */
const fx = document.getElementById("fx");
const fctx = fx.getContext("2d");
let parts = [], fxRunning = false;
const COLS = ["#4b3027", "#6b4537", "#6d7350", "#a9ad8a", "#e7b7b2", "#c9776f", "#fffdf8", "#f2c879"];
function fxResize() { fx.width = innerWidth * devicePixelRatio; fx.height = innerHeight * devicePixelRatio; }
fxResize(); addEventListener("resize", fxResize);

function confetti(n = 140, x = innerWidth / 2, y = innerHeight / 2) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, s = 3 + Math.random() * 9;
    parts.push({ t: "c", x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 6, w: 6 + Math.random() * 7, h: 9 + Math.random() * 9,
      r: Math.random() * 6, vr: (Math.random() - .5) * .3, c: COLS[(Math.random() * COLS.length) | 0], life: 0, heart: Math.random() < .2 });
  }
  runFx();
}
function firework(x, y) {
  const c = COLS[(Math.random() * COLS.length) | 0], n = 70;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, s = 2 + Math.random() * 4.5;
    parts.push({ t: "f", x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, c, life: 0, max: 60 + Math.random() * 30 });
  }
  runFx();
}
function runFx() { if (!fxRunning) { fxRunning = true; requestAnimationFrame(fxTick); } }
function heartPath(x, y, s) {
  fctx.beginPath();
  fctx.moveTo(x, y + s * .3);
  fctx.bezierCurveTo(x, y, x - s / 2, y, x - s / 2, y + s * .3);
  fctx.bezierCurveTo(x - s / 2, y + s * .6, x, y + s * .8, x, y + s);
  fctx.bezierCurveTo(x, y + s * .8, x + s / 2, y + s * .6, x + s / 2, y + s * .3);
  fctx.bezierCurveTo(x + s / 2, y, x, y, x, y + s * .3);
  fctx.fill();
}
function fxTick() {
  fctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  fctx.clearRect(0, 0, innerWidth, innerHeight);
  parts.forEach((p) => {
    p.life++;
    if (p.t === "c") {
      p.vy = Math.min(p.vy + .18, 6); p.vx *= .99; p.x += p.vx + Math.sin(p.life / 10) * .5; p.y += p.vy; p.r += p.vr;
      fctx.save(); fctx.translate(p.x, p.y); fctx.rotate(p.r); fctx.fillStyle = p.c;
      if (p.heart) heartPath(0, -p.w / 2, p.w * 1.6); else fctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.life / 8)));
      fctx.restore();
    } else {
      p.vy += .05; p.vx *= .98; p.vy *= .98; p.x += p.vx; p.y += p.vy;
      fctx.globalAlpha = Math.max(0, 1 - p.life / p.max);
      fctx.fillStyle = p.c; fctx.beginPath(); fctx.arc(p.x, p.y, 2.4, 0, 7); fctx.fill();
      fctx.globalAlpha = 1;
    }
  });
  parts = parts.filter((p) => (p.t === "c" ? p.y < innerHeight + 40 : p.life < p.max));
  if (parts.length) requestAnimationFrame(fxTick); else { fxRunning = false; fctx.clearRect(0, 0, innerWidth, innerHeight); }
}

/* ===========================================================
   INTRO
   =========================================================== */
const countUp = document.getElementById("countUp");
let n = 0;
const ci = setInterval(() => { n++; countUp.textContent = n; if (n >= 3) clearInterval(ci); }, 450);
document.getElementById("startBtn").addEventListener("click", () => {
  document.getElementById("intro").classList.add("gone");
  document.body.classList.remove("locked");
  document.getElementById("nav").classList.add("show");
  confetti(200);
  setTimeout(() => { firework(innerWidth * .25, innerHeight * .3); firework(innerWidth * .75, innerHeight * .25); }, 400);
});

/* reveal on scroll */
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .12 });
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

/* ===========================================================
   MEMORY WALL + LIGHTBOX
   =========================================================== */
const wall = document.getElementById("wall");
CONFIG.photos.forEach((p, i) => {
  const f = document.createElement("figure");
  f.className = "polaroid reveal";
  const rot = [-4, 3, -2, 5, -3, 2, -5, 4, -1, 3][i % 10];
  f.style.transform = `rotate(${rot}deg)`;
  f.style.transitionDelay = (i % 5) * .08 + "s";
  f.innerHTML = `<span class="tape ${i % 2 ? "t2" : ""}"></span><img alt="" loading="lazy"><figcaption></figcaption>`;
  setImg(f.querySelector("img"), p.img);
  f.querySelector("img").alt = p.cap;
  f.querySelector("figcaption").textContent = p.cap;
  f.addEventListener("click", () => openLB(i));
  wall.appendChild(f);
  io.observe(f);
});
const lb = document.getElementById("lightbox"), lbImg = document.getElementById("lbImg"), lbCap = document.getElementById("lbCap");
let lbI = 0;
function openLB(i) { lbI = i; showLB(); lb.classList.add("open"); }
function showLB() { lbImg.src = wall.children[lbI].querySelector("img").src; lbCap.textContent = CONFIG.photos[lbI].cap; }
function navLB(d) { lbI = (lbI + d + CONFIG.photos.length) % CONFIG.photos.length; showLB(); }
document.getElementById("lbClose").onclick = () => lb.classList.remove("open");
document.getElementById("lbPrev").onclick = () => navLB(-1);
document.getElementById("lbNext").onclick = () => navLB(1);
lb.addEventListener("click", (e) => { if (e.target === lb) lb.classList.remove("open"); });
addEventListener("keydown", (e) => {
  if (!lb.classList.contains("open")) return;
  if (e.key === "Escape") lb.classList.remove("open");
  if (e.key === "ArrowLeft") navLB(-1);
  if (e.key === "ArrowRight") navLB(1);
});

/* ===========================================================
   PHOTOBOOTH
   =========================================================== */
const video = document.getElementById("video");
const camOff = document.getElementById("camOff");
const shootBtn = document.getElementById("shootBtn");
const countdownEl = document.getElementById("countdown");
const flashEl = document.getElementById("flash");
const dots = [...document.querySelectorAll("#shotDots i")];
const stripHolder = document.getElementById("stripHolder");
const downloadBtn = document.getElementById("downloadBtn");
const retakeBtn = document.getElementById("retakeBtn");
const stickerToggle = document.getElementById("stickerToggle");

const FILTERS = {
  none: "none",
  warm: "sepia(.25) saturate(1.3) brightness(1.05) hue-rotate(-8deg)",
  bw: "grayscale(1) contrast(1.15)",
  vintage: "sepia(.55) contrast(.95) brightness(1.05) saturate(.85)",
  rosy: "saturate(1.15) brightness(1.06) hue-rotate(-12deg) contrast(.95)",
};
const THEMES = {
  cream: { bg: "#f6efe3", ink: "#4b3027", accent: "#c9776f" },
  cocoa: { bg: "#4b3027", ink: "#f6efe3", accent: "#e7b7b2" },
  olive: { bg: "#6d7350", ink: "#fffdf8", accent: "#f3d9d5" },
  rose:  { bg: "#e7b7b2", ink: "#4b3027", accent: "#fffdf8" },
  plaid: { bg: "plaid", ink: "#fffdf8", accent: "#e7b7b2" },
};
let filter = "none", theme = "cream", shots = [], stream = null, busy = false, lastCanvas = null, lastSource = "cam";
let mode = "live";                // "live" = 2 screens | "ldr" = their photos | "together" = same place
let theirs = [];                  // their photos for long-distance mode (Image objects)
const screenEl = document.getElementById("screen");
const ldrPanel = document.getElementById("ldrPanel");
const ldrSlots = document.getElementById("ldrSlots");
const ldrOverlayImg = document.getElementById("ldrOverlayImg");
const ldrEmpty = document.getElementById("ldrEmpty");

/* ---- mode switch ---- */
function setMode(m) {
  mode = m;
  document.querySelectorAll("#modeSwitch .mode").forEach((b) => b.classList.toggle("active", b.dataset.mode === m));
  screenEl.classList.toggle("split", m !== "together");
  ldrPanel.classList.toggle("hidden", m !== "ldr");
  document.getElementById("livePanel").classList.toggle("hidden", m !== "live");
  showOverlay(0);
}
document.querySelectorAll("#modeSwitch .mode").forEach((b) => b.addEventListener("click", () => setMode(b.dataset.mode)));

/* ---- their photos (upload, or preset in CONFIG.theirPhotos) ---- */
function renderSlots() {
  ldrSlots.innerHTML = "";
  for (let i = 0; i < 4; i++) {
    const d = document.createElement("div"); d.className = "ldr-slot";
    if (theirs[i]) {
      const im = document.createElement("img"); im.src = theirs[i].src; d.appendChild(im);
      const x = document.createElement("button"); x.textContent = "×"; x.title = "remove";
      x.onclick = () => { theirs.splice(i, 1); renderSlots(); showOverlay(0); };
      d.appendChild(x);
    } else d.textContent = i + 1;
    ldrSlots.appendChild(d);
  }
}
function showOverlay(i) {
  const rv = document.getElementById("remoteVideo");
  if (mode === "live") {
    ldrOverlayImg.classList.remove("has");
    const live = rv.srcObject && rv.classList.contains("has");
    ldrEmpty.textContent = "waiting for your person… ♡";
    ldrEmpty.style.display = live ? "none" : "";
    rv.style.visibility = "visible";
    return;
  }
  rv.style.visibility = "hidden";
  ldrEmpty.textContent = "add their photo ♡";
  const im = theirs.length ? theirs[i % theirs.length] : null;
  if (im) { ldrOverlayImg.src = im.src; ldrOverlayImg.classList.add("has"); ldrEmpty.style.display = "none"; }
  else { ldrOverlayImg.classList.remove("has"); ldrEmpty.style.display = ""; }
}
document.getElementById("ldrUpload").addEventListener("change", (e) => {
  const files = [...e.target.files].slice(0, 4 - theirs.length);
  let left = files.length;
  files.forEach((f) => {
    const im = new Image();
    im.onload = () => { theirs.push(im); if (--left === 0) { renderSlots(); showOverlay(0); } };
    im.src = URL.createObjectURL(f);
  });
  e.target.value = "";
});
(CONFIG.theirPhotos || []).slice(0, 4).forEach((n) => loadImage(n).then((im) => { theirs.push(im); renderSlots(); showOverlay(0); }).catch(() => {}));
renderSlots();

document.querySelectorAll("#filterChips .chip").forEach((b) => b.addEventListener("click", () => {
  document.querySelectorAll("#filterChips .chip").forEach((x) => x.classList.remove("active"));
  b.classList.add("active"); filter = b.dataset.f;
  video.className = filter === "none" ? "" : "f-" + filter;
  const fc = filter === "none" ? "" : "f-" + filter;
  ldrOverlayImg.className = (ldrOverlayImg.classList.contains("has") ? "has " : "") + fc;
  const rv = document.getElementById("remoteVideo"); rv.className = (rv.classList.contains("has") ? "has " : "") + fc;
  Props.setFilter(FILTERS[filter]);
}));
document.querySelectorAll("#frameChips .swatch").forEach((b) => b.addEventListener("click", () => {
  document.querySelectorAll("#frameChips .swatch").forEach((x) => x.classList.remove("active"));
  b.classList.add("active"); theme = b.dataset.c;
  if (shots.length === 4) renderStrip();   // re-color existing strip
}));
stickerToggle.addEventListener("change", () => { if (shots.length === 4) renderStrip(); });

async function startCamera() {
  if (stream) return true;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 960 } }, audio: false });
    video.srcObject = stream;
    camOff.classList.add("hidden");
    shootBtn.disabled = false;
  } catch (e) {
    alert("I couldn't open the camera 🥺\nAllow camera access when the browser asks (the site must be opened from a https:// link or Live Server), or tap 'make a strip from our photos'.");
    return false;
  }
  return true;
}
document.getElementById("camBtn").addEventListener("click", startCamera);

/* shutter click via Web Audio */
let actx;
function shutter() {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const len = actx.sampleRate * .08, buf = actx.createBuffer(1, len, actx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    const src = actx.createBufferSource(), g = actx.createGain(); g.gain.value = .35;
    src.buffer = buf; src.connect(g); g.connect(actx.destination); src.start();
  } catch (e) {}
}
function beep() {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const o = actx.createOscillator(), g = actx.createGain();
    o.frequency.value = 880; o.connect(g); g.connect(actx.destination);
    g.gain.setValueAtTime(.08, actx.currentTime); g.gain.exponentialRampToValueAtTime(.001, actx.currentTime + .15);
    o.start(); o.stop(actx.currentTime + .16);
  } catch (e) {}
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/* draw src into a box with "cover" cropping; mirror for selfie camera */
function cover(x, src, srcW, srcH, dx, dy, dw, dh, mirror = false, yBias = .5) {
  const r = dw / dh; let sw = srcW, sh = srcW / r;
  if (sh > srcH) { sh = srcH; sw = srcH * r; }
  const sx = (srcW - sw) / 2, sy = (srcH - sh) * yBias;
  x.save(); x.filter = FILTERS[filter];
  if (mirror) { x.translate(dx + dw, dy); x.scale(-1, 1); x.drawImage(src, sx, sy, sw, sh, 0, 0, dw, dh); }
  else x.drawImage(src, sx, sy, sw, sh, dx, dy, dw, dh);
  x.restore();
}
/* build one 800x600 frame. me = camera/video or image; i = shot index */
function makeFrame(me, meW, meH, mirror, i) {
  const W = 800, H = 600, c = document.createElement("canvas"); c.width = W; c.height = H;
  const x = c.getContext("2d");
  const cam = me === video;   // props only go on live camera faces
  if (mode === "together") {
    cover(x, me, meW, meH, 0, 0, W, H, mirror, mirror ? .5 : .3);
    if (cam) Props.drawOn(x, "local", meW, meH, 0, 0, W, H, mirror, .5, FILTERS[filter]);
    return c;
  }
  cover(x, me, meW, meH, 0, 0, W / 2, H, mirror, mirror ? .5 : .3);
  if (cam) Props.drawOn(x, "local", meW, meH, 0, 0, W / 2, H, mirror, .5, FILTERS[filter]);
  const rv = document.getElementById("remoteVideo");
  const t = mode === "ldr" && theirs.length ? theirs[i % theirs.length] : null;
  if (mode === "live" && rv.videoWidth) {
    cover(x, rv, rv.videoWidth, rv.videoHeight, W / 2, 0, W / 2, H, true, .5);
    Props.drawOn(x, "remote", rv.videoWidth, rv.videoHeight, W / 2, 0, W / 2, H, true, .5, FILTERS[filter]);
  }
  else if (t) cover(x, t, t.naturalWidth || t.width, t.naturalHeight || t.height, W / 2, 0, W / 2, H, false, .3);
  else {
    x.fillStyle = "#4b3027"; x.fillRect(W / 2, 0, W / 2, H);
    x.fillStyle = "#e7b7b2"; x.font = "600 46px Caveat, cursive"; x.textAlign = "center"; x.fillText("missing you ♡", W * .75, H / 2 + 14);
  }
  // divider + heart
  x.fillStyle = "#fffdf8"; x.fillRect(W / 2 - 3, 0, 6, H);
  x.beginPath(); x.arc(W / 2, H / 2, 26, 0, 7); x.fill();
  x.fillStyle = "#c9776f"; x.font = "30px serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("♡", W / 2, H / 2 + 2);
  return c;
}

shootBtn.addEventListener("click", () => {
  if (busy || !stream) return;
  if (mode === "ldr" && !theirs.length && !confirm("You haven't added their photos yet. Shoot anyway?")) return;
  if (mode === "live") {
    if (!liveConnected()) { alert("You're not connected yet 🥺 create a room or join one first (or switch to 'with their photos')."); return; }
    try { conn.send({ type: "start" }); } catch (e) {}
  }
  runShoot();
});
async function runShoot() {
  if (busy) return;
  if (!stream) { const ok = await startCamera(); if (!ok) return; await wait(600); }
  busy = true; shootBtn.disabled = true; shots = []; lastSource = "cam";
  dots.forEach((d) => d.classList.remove("done"));
  for (let s = 0; s < 4; s++) {
    showOverlay(s);
    for (let k = 3; k >= 1; k--) {
      countdownEl.textContent = k; countdownEl.classList.remove("pop"); void countdownEl.offsetWidth; countdownEl.classList.add("pop");
      beep(); await wait(900);
    }
    countdownEl.textContent = "";
    shutter();
    flashEl.classList.remove("on"); void flashEl.offsetWidth; flashEl.classList.add("on");
    shots.push(makeFrame(video, video.videoWidth, video.videoHeight, true, s));
    dots[s].classList.add("done");
    await wait(700);
  }
  showOverlay(0);
  renderStrip(true);
  busy = false; shootBtn.disabled = false;
}

document.getElementById("noCamBtn").addEventListener("click", async () => {
  const pool = [...CONFIG.photos].sort(() => Math.random() - .5).slice(0, 4);
  try {
    const imgs = await Promise.all(pool.map((p) => loadImage(p.img)));
    shots = imgs.map((im, i) => makeFrame(im, im.naturalWidth, im.naturalHeight, false, i));
    lastSource = "photos";
    dots.forEach((d) => d.classList.add("done"));
    renderStrip(true);
  } catch (e) { alert("Couldn't load the photos. Make sure the img folder is next to index.html."); }
});

function drawSticker(x, cx, cy, size, kind, color) {
  x.save(); x.translate(cx, cy); x.fillStyle = color;
  if (kind === "heart") {
    x.rotate(-.25);
    x.beginPath();
    const s = size; x.moveTo(0, s * .3);
    x.bezierCurveTo(0, 0, -s / 2, 0, -s / 2, s * .3); x.bezierCurveTo(-s / 2, s * .6, 0, s * .8, 0, s);
    x.bezierCurveTo(0, s * .8, s / 2, s * .6, s / 2, s * .3); x.bezierCurveTo(s / 2, 0, 0, 0, 0, s * .3);
    x.fill();
  } else if (kind === "star") {
    x.beginPath();
    for (let i = 0; i < 8; i++) { const r = i % 2 ? size * .2 : size * .5, a = (i / 8) * Math.PI * 2; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    x.closePath(); x.fill();
  } else {
    x.font = `${size}px Caveat, cursive`; x.textAlign = "center"; x.fillText(kind, 0, 0);
  }
  x.restore();
}

async function renderStrip(animate = false) {
  try { await document.fonts.ready; } catch (e) {}
  const th = THEMES[theme];
  const W = 600, pad = 36, fw = W - pad * 2, fh = fw * .75, gap = 22, top = 40, foot = 175;
  const H = top + fh * 4 + gap * 3 + foot;
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const x = c.getContext("2d");
  // background
  if (th.bg === "plaid") {
    x.fillStyle = "#4b3027"; x.fillRect(0, 0, W, H);
    x.globalAlpha = .45;
    for (let i = 0; i < W; i += 60) { x.fillStyle = "#e8dcc7"; x.fillRect(i, 0, 18, H); x.fillStyle = "#8a6a55"; x.fillRect(i + 30, 0, 4, H); }
    for (let j = 0; j < H; j += 60) { x.fillStyle = "#e8dcc7"; x.fillRect(0, j, W, 18); x.fillStyle = "#8a6a55"; x.fillRect(0, j + 30, W, 4); }
    x.globalAlpha = 1;
  } else { x.fillStyle = th.bg; x.fillRect(0, 0, W, H); }
  // photos
  shots.forEach((s, i) => {
    const y = top + i * (fh + gap);
    x.fillStyle = "rgba(0,0,0,.18)"; x.fillRect(pad + 4, y + 5, fw, fh);
    x.fillStyle = "#fffdf8"; x.fillRect(pad - 6, y - 6, fw + 12, fh + 12);
    x.drawImage(s, pad, y, fw, fh);
  });
  // stickers
  if (stickerToggle.checked) {
    const kinds = ["heart", "star", "heart", "♡", "heart", "star", "✿", "heart"];
    const spots = [[pad + 14, top + 10], [W - pad - 10, top + fh - 20], [pad + 6, top + fh * 2 + gap + 8], [W - pad - 22, top + fh + gap + 30],
                   [W - pad - 16, top + (fh + gap) * 2 + 14], [pad + 18, top + (fh + gap) * 3 - 10], [W - pad - 24, top + (fh + gap) * 3 + fh - 40], [pad + 30, top + (fh + gap) * 3 + fh - 18]];
    spots.forEach(([sx, sy], i) => drawSticker(x, sx, sy, 34 + (i % 3) * 8, kinds[i], i % 2 ? th.accent : "#c9776f"));
  }
  // footer text
  const fy = top + fh * 4 + gap * 3;
  x.fillStyle = th.ink; x.textAlign = "center";
  x.font = "700 64px Caveat, cursive";
  x.fillText(CONFIG.stripTitle + " ♡", W / 2, fy + 85);
  x.font = "500 20px 'DM Sans', sans-serif";
  x.globalAlpha = .85; x.fillText(CONFIG.stripSub.toUpperCase().split("").join(" "), W / 2, fy + 128); x.globalAlpha = 1;

  lastCanvas = c;
  let url;
  try { url = c.toDataURL("image/png"); }
  catch (e) {
    // happens only when opening index.html directly from disk with "our photos" mode
    stripHolder.innerHTML = ""; c.style.width = "88%"; c.style.marginTop = "4px"; stripHolder.appendChild(c);
    downloadBtn.disabled = true; retakeBtn.disabled = false;
    alert("Strip made! To save it as a picture, open the site with Live Server in VS Code (right-click index.html → Open with Live Server).");
    return;
  }
  stripHolder.innerHTML = "";
  const img = new Image(); img.src = url; img.alt = "photobooth strip";
  if (!animate) img.style.animation = "none";
  stripHolder.appendChild(img);
  downloadBtn.disabled = false; retakeBtn.disabled = false;
  if (animate) setTimeout(() => { const r = stripHolder.getBoundingClientRect(); confetti(90, r.left + r.width / 2, r.top + 60); }, 1800);
}

downloadBtn.addEventListener("click", () => {
  if (!lastCanvas) return;
  try {
    const a = document.createElement("a");
    a.download = `our-photobooth-${Date.now()}.png`;
    a.href = lastCanvas.toDataURL("image/png");
    a.click();
  } catch (e) { alert("Open the site with Live Server to save the strip ♡"); }
});
retakeBtn.addEventListener("click", () => {
  shots = []; lastCanvas = null;
  stripHolder.innerHTML = '<p class="strip-empty">your strip will print here ↓</p>';
  dots.forEach((d) => d.classList.remove("done"));
  downloadBtn.disabled = true; retakeBtn.disabled = true;
  if (lastSource === "cam" && stream) shootBtn.focus();
});

/* ===========================================================
   GAME TABS
   =========================================================== */
document.querySelectorAll(".tab").forEach((t) => t.addEventListener("click", () => {
  document.querySelectorAll(".tab").forEach((x) => x.classList.remove("active"));
  document.querySelectorAll(".panel").forEach((x) => x.classList.remove("active"));
  t.classList.add("active");
  const p = document.getElementById("panel-" + t.dataset.tab);
  p.classList.add("active", "in");
}));

/* ---------- MEMORY MATCH ---------- */
const memGrid = document.getElementById("memGrid");
const movesEl = document.getElementById("moves"), pairsEl = document.getElementById("pairs"), timerEl = document.getElementById("timer"), memWin = document.getElementById("memWin");
let first = null, lock = false, moves = 0, pairs = 0, secs = 0, tInt = null;
function memInit() {
  memGrid.innerHTML = ""; first = null; lock = false; moves = 0; pairs = 0; secs = 0;
  clearInterval(tInt); tInt = null;
  movesEl.textContent = 0; pairsEl.textContent = 0; timerEl.textContent = "0:00"; memWin.textContent = "";
  const deck = [...CONFIG.memoryPhotos, ...CONFIG.memoryPhotos].sort(() => Math.random() - .5);
  deck.forEach((name) => {
    const card = document.createElement("div");
    card.className = "m-card"; card.dataset.name = name;
    card.innerHTML = `<div class="m-face m-back">♡</div><div class="m-face m-front"><img alt=""></div>`;
    setImg(card.querySelector("img"), name);
    card.addEventListener("click", () => flip(card));
    memGrid.appendChild(card);
  });
}
function flip(card) {
  if (lock || card === first || card.classList.contains("matched")) return;
  if (!tInt) tInt = setInterval(() => { secs++; timerEl.textContent = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`; }, 1000);
  card.classList.add("flip");
  if (!first) { first = card; return; }
  moves++; movesEl.textContent = moves;
  if (first.dataset.name === card.dataset.name) {
    first.classList.add("matched"); card.classList.add("matched");
    pairs++; pairsEl.textContent = pairs; first = null;
    if (pairs === 8) {
      clearInterval(tInt);
      memWin.textContent = `you found all of you in ${moves} moves ♡ still the prettiest every time`;
      const r = memGrid.getBoundingClientRect(); confetti(200, r.left + r.width / 2, r.top + r.height / 3);
    }
  } else {
    lock = true;
    setTimeout(() => { first.classList.remove("flip"); card.classList.remove("flip"); first = null; lock = false; }, 850);
  }
}
document.getElementById("memReset").addEventListener("click", memInit);
memInit();

/* ---------- WHO'S MORE LIKELY ---------- */
const LIKELY = [
  "fall asleep first during a movie", "say 'I love you' first after a fight", "get hungry right after eating",
  "cry during a sad movie", "forget an important date", "plan a surprise date", "get lost even with Google Maps",
  "take 100 selfies to get one good one", "start a playful argument", "eat the last piece without asking",
  "be late to a date", "send a random 'I miss you'", "get jealous first", "spend all their money on food",
  "laugh at their own joke", "wake up the other one just to talk", "steal the other's clothes",
  "apologize first", "overthink a text message", "be the first to say goodnight but keep chatting",
  "get excited about a cute animal", "remember what the other said months ago", "cook something that fails",
  "binge a whole series in one night", "make the other one laugh when they're upset", "start planning our future",
  "get scared during a horror movie", "pick the restaurant (and then change their mind)", "take the longest to get ready",
  "be the clingy one",
];
let likelyOrder = [...LIKELY].sort(() => Math.random() - .5), li = 0;
const tally = { me: 0, you: 0, both: 0 };
const likelyQ = document.getElementById("likelyQ"), likelyCount = document.getElementById("likelyCount");
function showLikely() {
  likelyQ.classList.add("fade");
  setTimeout(() => {
    if (li >= likelyOrder.length) {
      likelyQ.textContent = tally.me > tally.you ? "game over: it's mostly YOU, babu 😆" : tally.you > tally.me ? "game over: it's mostly HIM 😆" : "game over: perfectly matched 💞";
      likelyCount.textContent = "tap any button to play again";
    } else {
      likelyQ.textContent = likelyOrder[li] + "?";
      likelyCount.textContent = `${li + 1} / ${likelyOrder.length}`;
    }
    likelyQ.classList.remove("fade");
  }, 250);
}
document.querySelectorAll(".likely-btns .btn").forEach((b) => b.addEventListener("click", () => {
  if (li >= likelyOrder.length) {
    likelyOrder = [...LIKELY].sort(() => Math.random() - .5); li = 0;
    tally.me = tally.you = tally.both = 0;
  } else {
    tally[b.dataset.a]++; li++;
    if (b.dataset.a === "both") { const r = b.getBoundingClientRect(); confetti(30, r.left + r.width / 2, r.top); }
  }
  document.getElementById("tMe").textContent = tally.me;
  document.getElementById("tYou").textContent = tally.you;
  document.getElementById("tBoth").textContent = tally.both;
  showLikely();
}));
showLikely();

/* ---------- LOVE QUESTIONS ---------- */
const QUESTIONS = {
  sweet: [
    "What was your first impression of me back in 2023?",
    "What's one small thing I do that makes you smile?",
    "Which moment with me do you replay in your head the most?",
    "What's your favorite photo of us, and why?",
    "When did you first realize you liked me?",
    "What's a song that reminds you of us?",
    "What's something I said that you still remember?",
    "What's your favorite thing about the way I love you?",
  ],
  deep: [
    "What's one thing I can do to make you feel more loved?",
    "What's something you've been wanting to tell me but haven't?",
    "How can I support you better when you're stressed?",
    "What helps you feel safe and trusted in a relationship?",
    "What's one thing this year taught you about us?",
    "What's a way I've grown that you've noticed?",
    "When you're upset, what do you need from me first: space, hugs, or talking?",
    "What does 'starting fresh' mean to you?",
  ],
  fun: [
    "If we were a food combo, what would we be?",
    "Which of my habits is the most annoying (be honest 😭)?",
    "If we switched bodies for a day, what's the first thing you'd do?",
    "What would our couple name be?",
    "What's the funniest moment we've had together?",
    "If we had a pet together, what would we name it?",
    "Rate my kissing out of 10 (no pressure)",
    "What animal do I remind you of?",
  ],
  future: [
    "Where do you want to travel together first?",
    "What's one date we have to do in 2027?",
    "How do you picture us 5 years from now?",
    "What tradition do you want us to start?",
    "What's one goal you want us to work on together?",
    "How should we celebrate after your thesis defense?",
    "What's one thing you want us to do more of next year?",
    "What does our dream weekend look like?",
  ],
};
let qCat = "all", qDeck = [], qCount = 0;
const qCard = document.getElementById("qCard");
function buildDeck() {
  const cats = qCat === "all" ? Object.keys(QUESTIONS) : [qCat];
  qDeck = cats.flatMap((c) => QUESTIONS[c].map((q) => ({ c, q }))).sort(() => Math.random() - .5);
}
document.querySelectorAll("#qCats .chip").forEach((b) => b.addEventListener("click", () => {
  document.querySelectorAll("#qCats .chip").forEach((x) => x.classList.remove("active"));
  b.classList.add("active"); qCat = b.dataset.cat; buildDeck(); qCard.classList.remove("flipped");
}));
qCard.addEventListener("click", () => {
  if (qCard.classList.contains("flipped")) { qCard.classList.remove("flipped"); return; }
  if (!qDeck.length) buildDeck();
  const { c, q } = qDeck.pop(); qCount++;
  document.getElementById("qCat").textContent = c;
  document.getElementById("qText").textContent = q;
  document.getElementById("qNum").textContent = `card #${qCount} · tap to draw again`;
  qCard.classList.add("flipped");
});
buildDeck();

/* ---------- 2027 JAR ---------- */
const jarGlass = document.getElementById("jarGlass");
const PAPER_COLS = ["#e7b7b2", "#a9ad8a", "#f2c879", "#fffdf8", "#d9b8a0", "#c9d6c0"];
let jar = [];
try { jar = JSON.parse(localStorage.getItem("jar2027") || "[]"); } catch (e) {}
function saveJar() { try { localStorage.setItem("jar2027", JSON.stringify(jar)); } catch (e) {} }
function addPaper(item, i, animate) {
  const p = document.createElement("div");
  p.className = "paper";
  const row = Math.floor(i / 4), col = i % 4;
  p.style.left = 14 + col * 48 + (row % 2 ? 18 : 0) + (Math.random() * 10 - 5) + "px";
  p.style.bottom = Math.min(12 + row * 22, 250) + "px";
  p.style.background = item.color;
  p.style.rotate = (Math.random() * 50 - 25) + "deg";
  p.title = `${item.text} (${item.who})`;
  if (!animate) p.style.animation = "none";
  jarGlass.appendChild(p);
}
function renderJar() { jarGlass.querySelectorAll(".paper").forEach((p) => p.remove()); jar.forEach((it, i) => addPaper(it, i, false)); }
document.getElementById("jarForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = document.getElementById("jarInput"), text = input.value.trim();
  if (!text) return;
  const item = { text, who: document.getElementById("jarWho").value, color: PAPER_COLS[jar.length % PAPER_COLS.length] };
  jar.push(item); saveJar(); addPaper(item, jar.length - 1, true);
  input.value = "";
  document.getElementById("jarPicked").textContent = "dropped in ♡";
});
document.getElementById("jarPick").addEventListener("click", () => {
  const out = document.getElementById("jarPicked");
  if (!jar.length) { out.textContent = "the jar is empty, add something first!"; return; }
  const it = jar[(Math.random() * jar.length) | 0];
  out.textContent = `“${it.text}” (${it.who})`;
  const r = document.getElementById("jar").getBoundingClientRect(); confetti(60, r.left + r.width / 2, r.top);
});
document.getElementById("jarClear").addEventListener("click", () => {
  if (!jar.length || !confirm("Empty the whole jar?")) return;
  jar = []; saveJar(); renderJar(); document.getElementById("jarPicked").textContent = "";
});
renderJar();

/* ===========================================================
   ENDING — fireworks
   =========================================================== */
document.getElementById("fireBtn").addEventListener("click", () => {
  for (let i = 0; i < 7; i++) setTimeout(() => firework(innerWidth * (.15 + Math.random() * .7), innerHeight * (.15 + Math.random() * .4)), i * 280);
  setTimeout(() => confetti(160, innerWidth / 2, innerHeight * .4), 900);
});

/* ===========================================================
   LIVE 2-SCREEN PHOTOBOOTH (PeerJS)
   one person creates a room → sends the code/link → the other joins.
   Both see each other live; "start" counts down on both screens.
   =========================================================== */
const ROOM_PREFIX = "ddd-3yrs-booth-";
const remoteVideo = document.getElementById("remoteVideo");
const liveStatus = document.getElementById("liveStatus"), liveDot = document.getElementById("liveDot");
const inviteBox = document.getElementById("invite"), roomCodeEl = document.getElementById("roomCode");
const joinInput = document.getElementById("joinCode");
let peer = null, conn = null, mediaCall = null, roomCode = "";

function setStatus(txt, state) { liveStatus.textContent = txt; liveDot.className = "live-dot " + state; }
const liveConnected = () => conn && conn.open && remoteVideo.srcObject;
function makeCode() { const a = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; return Array.from({ length: 5 }, () => a[(Math.random() * a.length) | 0]).join(""); }
async function iceConfig() {
  const servers = [{ urls: "stun:stun.l.google.com:19302" }, { urls: "stun:stun1.l.google.com:19302" }, { urls: "stun:stun.relay.metered.ca:80" }];
  if (CONFIG.turnCredentialsUrl) {
    try { const r = await fetch(CONFIG.turnCredentialsUrl); const extra = await r.json(); if (Array.isArray(extra)) servers.push(...extra); } catch (e) {}
  }
  return { iceServers: servers };
}
function resetPeer() {
  try { if (mediaCall) mediaCall.close(); } catch (e) {}
  try { if (conn) conn.close(); } catch (e) {}
  try { if (peer) peer.destroy(); } catch (e) {}
  peer = conn = mediaCall = null;
  remoteVideo.srcObject = null; remoteVideo.classList.remove("has");
  Props.clearRemote();
  showOverlay(0);
}
function libReady() {
  if (typeof Peer === "undefined") { setStatus("couldn't load the live connection, check your internet and refresh", "off"); return false; }
  return true;
}
function attachConn(c) {
  conn = c;
  c.on("open", () => { setStatus("connected 💞 waiting for video…", "wait"); });
  c.on("data", (d) => {
    if (d && d.type === "start" && !busy) runShoot();
    else if (d && d.type === "face") Props.onRemote(d);   // their face points + props
  });
  c.on("close", onLost);
  c.on("error", () => {});
}
function attachCall(c) {
  mediaCall = c;
  c.on("stream", (s) => {
    remoteVideo.srcObject = s; remoteVideo.classList.add("has");
    remoteVideo.play().catch(() => {});
    showOverlay(0);
    setStatus("connected 💞 you can see each other. press start together!", "on");
    confetti(80, innerWidth / 2, innerHeight / 3);
  });
  c.on("close", onLost);
  c.on("error", () => {});
}
function onLost() {
  remoteVideo.srcObject = null; remoteVideo.classList.remove("has"); Props.clearRemote(); showOverlay(0);
  setStatus("disconnected. create or join a room again", "off");
}
function onPeerError(err) {
  const t = err && err.type;
  if (t === "peer-unavailable") setStatus("room not found 🥺 check the code, or ask them to create the room again", "off");
  else if (t === "unavailable-id") createRoom();                       // code already taken, make a new one
  else if (t === "network" || t === "server-error" || t === "socket-error" || t === "socket-closed") setStatus("can't reach the connection server. check your internet and try again", "off");
  else if (t === "browser-incompatible") setStatus("this browser can't do live mode, try Chrome or Safari", "off");
  else setStatus("connection problem (" + t + "), try again", "off");
}

async function createRoom() {
  if (!libReady()) return;
  if (!(await startCamera())) return;
  resetPeer();
  roomCode = makeCode();
  setStatus("creating your room…", "wait");
  peer = new Peer(ROOM_PREFIX + roomCode, { config: await iceConfig(), debug: 1 });
  peer.on("open", () => {
    roomCodeEl.textContent = roomCode; inviteBox.hidden = false;
    setStatus("room ready! send the code or invite link, then wait here ♡", "wait");
  });
  peer.on("connection", (c) => { if (conn && conn.open) { c.close(); return; } attachConn(c); });
  peer.on("call", (c) => { c.answer(stream); attachCall(c); });
  peer.on("disconnected", () => { try { peer.reconnect(); } catch (e) {} });
  peer.on("error", onPeerError);
}
async function joinRoom() {
  const code = joinInput.value.trim().toUpperCase();
  if (code.length < 4) { joinInput.focus(); setStatus("type the room code first", "off"); return; }
  if (!libReady()) return;
  if (!(await startCamera())) return;
  resetPeer();
  roomCode = code; inviteBox.hidden = true;
  setStatus("joining room " + code + "…", "wait");
  peer = new Peer({ config: await iceConfig(), debug: 1 });
  peer.on("open", () => {
    attachConn(peer.connect(ROOM_PREFIX + code, { reliable: true }));
    attachCall(peer.call(ROOM_PREFIX + code, stream));
    // if no video after 20s, it's probably the network blocking a direct connection
    setTimeout(() => { if (!remoteVideo.srcObject && peer && !peer.destroyed) setStatus("still connecting… if this takes long, try Wi-Fi on both sides (or use 'with their photos')", "wait"); }, 20000);
  });
  peer.on("call", (c) => { c.answer(stream); attachCall(c); });
  peer.on("error", onPeerError);
}
document.getElementById("createRoom").addEventListener("click", createRoom);
document.getElementById("joinBtn").addEventListener("click", joinRoom);
joinInput.addEventListener("keydown", (e) => { if (e.key === "Enter") joinRoom(); });
document.getElementById("copyLink").addEventListener("click", async () => {
  const link = `${location.origin}${location.pathname}?room=${roomCode}#booth`;
  try { await navigator.clipboard.writeText(link); setStatus("invite link copied! send it to them ♡", "wait"); }
  catch (e) { prompt("Copy this link and send it:", link); }
});
addEventListener("beforeunload", resetPeer);

/* opened from an invite link? */
const invited = new URLSearchParams(location.search).get("room");
if (invited) {
  joinInput.value = invited.toUpperCase();
  setStatus("you've been invited 💌 tap join (allow the camera)", "wait");
  document.getElementById("startBtn").addEventListener("click", () => setTimeout(() => document.getElementById("booth").scrollIntoView({ behavior: "smooth" }), 900));
}

/* face props (ears, masks, glasses…), see props.js */
Props.init({
  video, remoteVideo, screen: screenEl,
  getMode: () => mode,
  send: (msg) => { if (conn && conn.open) { try { conn.send(msg); } catch (e) {} } },
});

setMode("live");