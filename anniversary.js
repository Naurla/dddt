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
  // little handwritten captions under the 4 polaroids on the phone wallpaper
  wallCaptions: ["us ♡", "3 years", "still choosing you", "2027 is ours"],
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
let filter = "none", theme = "cream", stream = null, busy = false, lastSource = "cam";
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
  if (raw.length === 4) scheduleRender();   // filter can change after shooting too
}));
document.querySelectorAll("#frameChips .swatch").forEach((b) => b.addEventListener("click", () => {
  document.querySelectorAll("#frameChips .swatch").forEach((x) => x.classList.remove("active"));
  b.classList.add("active"); theme = b.dataset.c;
  if (raw.length === 4) scheduleRender();   // re-color existing strip
}));
stickerToggle.addEventListener("change", () => { if (raw.length === 4) scheduleRender(); });

const camAlive = () => stream && stream.getVideoTracks().some((t) => t.readyState === "live");
async function startCamera(quiet) {
  if (camAlive()) return true;
  const old = stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 1920 }, height: { ideal: 1440 } }, audio: false });
    video.srcObject = stream;
    video.play().catch(() => {});
    camOff.classList.add("hidden");
    shootBtn.disabled = false;
    if (old) { old.getTracks().forEach((t) => { try { t.stop(); } catch (e) {} }); swapCallTrack(); }
  } catch (e) {
    if (quiet === true) return !!stream;
    alert("I couldn't open the camera 🥺\nAllow camera access when the browser asks (the site must be opened from a https:// link or Live Server), or tap 'make a strip from our photos'.");
    return false;
  }
  return true;
}
/* new camera track → send it on the call that's already running */
function swapCallTrack() {
  const pc = typeof mediaCall !== "undefined" && mediaCall && mediaCall.peerConnection, t = stream && stream.getVideoTracks()[0];
  if (!pc || !t) return;
  pc.getSenders().forEach((s) => { if (s.track && s.track.kind === "video") s.replaceTrack(t).catch(() => {}); });
}
document.getElementById("camBtn").addEventListener("click", () => startCamera());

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

/* ===========================================================
   SHOTS: high quality capture
   Each shot keeps each person's picture separately at high res,
   and the filter is added only when the strip/wallpaper is drawn,
   so you can still change filter or color after shooting.
   =========================================================== */
const HALF_W = 900, HALF_H = 1350;     // one person's side of a split shot (2:3)
const FULL_W = 1800, FULL_H = 1350;    // a whole "same place" shot (4:3)
let raw = [];                          // per shot: { full, me, them, live }
let remoteHi = [];                     // sharp copies of their side, sent from their screen (live mode)
let outKind = "strip";                 // "strip" | "wall"
let lastBlob = null, lastUrl = "", renderTimer = 0;

/* draw src into a box with "cover" cropping; mirror for selfie camera */
function cover(x, src, srcW, srcH, dx, dy, dw, dh, mirror = false, yBias = .5) {
  const r = dw / dh; let sw = srcW, sh = srcW / r;
  if (sh > srcH) { sh = srcH; sw = srcH * r; }
  const sx = (srcW - sw) / 2, sy = (srcH - sh) * yBias;
  x.save(); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = "high";
  if (mirror) { x.translate(dx + dw, dy); x.scale(-1, 1); x.drawImage(src, sx, sy, sw, sh, 0, 0, dw, dh); }
  else x.drawImage(src, sx, sy, sw, sh, dx, dy, dw, dh);
  x.restore();
}
/* one person's picture as its own canvas (+ face props) */
function snap(src, srcW, srcH, mirror, yBias, w, h, who) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const x = c.getContext("2d");
  cover(x, src, srcW, srcH, 0, 0, w, h, mirror, yBias);
  if (who) Props.drawOn(x, who, srcW, srcH, 0, 0, w, h, mirror, yBias, "none");
  return c;
}
/* capture shot i. me = camera video or a photo */
function grab(me, meW, meH, mirror, i) {
  const cam = me === video, yb = mirror ? .5 : .3;
  if (mode === "together") return { full: true, me: snap(me, meW, meH, mirror, yb, FULL_W, FULL_H, cam && "local") };
  const shot = { full: false, live: cam && mode === "live", them: null, me: snap(me, meW, meH, mirror, yb, HALF_W, HALF_H, cam && "local") };
  const t = mode === "ldr" && theirs.length ? theirs[i % theirs.length] : null;
  if (mode === "live" && remoteVideo.videoWidth) shot.them = snap(remoteVideo, remoteVideo.videoWidth, remoteVideo.videoHeight, true, .5, HALF_W, HALF_H, "remote");
  else if (t) shot.them = snap(t, t.naturalWidth || t.width, t.naturalHeight || t.height, false, .3, HALF_W, HALF_H);
  return shot;
}
/* draw shot i into a 4:3 box, with the chosen filter */
function drawShot(x, i, dx, dy, dw, dh) {
  const s = raw[i]; if (!s) return;
  x.save();
  x.beginPath(); x.rect(dx, dy, dw, dh); x.clip();
  x.filter = FILTERS[filter];
  if (s.full) { cover(x, s.me, s.me.width, s.me.height, dx, dy, dw, dh); x.restore(); return; }
  const hw = dw / 2, k = dh / 600;
  cover(x, s.me, s.me.width, s.me.height, dx, dy, hw, dh);
  const them = (s.live && remoteHi[i]) || s.them;
  if (them) cover(x, them, them.naturalWidth || them.width, them.naturalHeight || them.height, dx + hw, dy, hw, dh);
  else {
    x.filter = "none";
    x.fillStyle = "#4b3027"; x.fillRect(dx + hw, dy, hw, dh);
    x.fillStyle = "#e7b7b2"; x.font = `600 ${46 * k}px Caveat, cursive`; x.textAlign = "center"; x.textBaseline = "middle";
    x.fillText("missing you ♡", dx + hw * 1.5, dy + dh / 2);
  }
  // divider + heart
  x.filter = "none";
  x.fillStyle = "#fffdf8"; x.fillRect(dx + hw - 3 * k, dy, 6 * k, dh);
  x.beginPath(); x.arc(dx + hw, dy + dh / 2, 26 * k, 0, 7); x.fill();
  x.fillStyle = "#c9776f"; x.font = `${30 * k}px serif`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("♡", dx + hw, dy + dh / 2 + 2 * k);
  x.restore();
}

/* live mode: send my sharp side to them, receive theirs */
function sendShot(i, canvas) {
  if (!(conn && conn.open)) return;
  canvas.toBlob(async (b) => {
    if (!b) return;
    try { conn.send({ type: "shot", i, img: await b.arrayBuffer() }); } catch (e) {}
  }, "image/jpeg", .92);
}
function onRemoteShot(d) {
  if (!d.img || typeof d.i !== "number") return;
  const im = new Image();
  im.onload = () => { remoteHi[d.i] = im; if (!busy && raw.length === 4 && raw[d.i] && raw[d.i].live) scheduleRender(); };
  im.src = URL.createObjectURL(new Blob([d.img], { type: "image/jpeg" }));
}
async function waitForRemote(ms) {
  const end = performance.now() + ms;
  while (performance.now() < end && [0, 1, 2, 3].some((i) => !remoteHi[i])) await wait(150);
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
  busy = true; shootBtn.disabled = true; raw = []; remoteHi = []; lastSource = "cam";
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
    const shot = grab(video, video.videoWidth, video.videoHeight, true, s);
    raw.push(shot);
    if (shot.live) sendShot(s, shot.me);
    dots[s].classList.add("done");
    await wait(700);
  }
  showOverlay(0);
  if (raw.some((s) => s.live)) await waitForRemote(2500);   // wait a moment for their sharp photos
  renderOut(true);
  busy = false; shootBtn.disabled = false;
}

document.getElementById("noCamBtn").addEventListener("click", async () => {
  const pool = [...CONFIG.photos].sort(() => Math.random() - .5).slice(0, 4);
  try {
    const imgs = await Promise.all(pool.map((p) => loadImage(p.img)));
    raw = imgs.map((im, i) => grab(im, im.naturalWidth, im.naturalHeight, false, i));
    remoteHi = []; lastSource = "photos";
    dots.forEach((d) => d.classList.add("done"));
    renderOut(true);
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

/* background in the chosen color (S = scale) */
function paintBg(x, W, H, th, S) {
  if (th.bg === "plaid") {
    x.fillStyle = "#4b3027"; x.fillRect(0, 0, W, H);
    x.globalAlpha = .45;
    for (let i = 0; i < W; i += 60 * S) { x.fillStyle = "#e8dcc7"; x.fillRect(i, 0, 18 * S, H); x.fillStyle = "#8a6a55"; x.fillRect(i + 30 * S, 0, 4 * S, H); }
    for (let j = 0; j < H; j += 60 * S) { x.fillStyle = "#e8dcc7"; x.fillRect(0, j, W, 18 * S); x.fillStyle = "#8a6a55"; x.fillRect(0, j + 30 * S, W, 4 * S); }
    x.globalAlpha = 1;
  } else { x.fillStyle = th.bg; x.fillRect(0, 0, W, H); }
}
/* soft paper grain so flat colors don't look plastic */
function grain(x, W, H, a = .05) {
  const t = document.createElement("canvas"); t.width = t.height = 160;
  const tx = t.getContext("2d"), d = tx.createImageData(160, 160);
  for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
  tx.putImageData(d, 0, 0);
  x.save(); x.globalAlpha = a; x.globalCompositeOperation = "overlay"; x.fillStyle = x.createPattern(t, "repeat"); x.fillRect(0, 0, W, H); x.restore();
}
function seeded(n) { return () => { n |= 0; n = (n + 0x6D2B79F5) | 0; let t = Math.imul(n ^ (n >>> 15), 1 | n); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/* classic 4-photo strip, 1200px wide (2x sharper than before) */
function buildStrip() {
  const S = 2, th = THEMES[theme];
  const W = 600 * S, pad = 36 * S, fw = W - pad * 2, fh = fw * .75, gap = 22 * S, top = 40 * S, foot = 175 * S;
  const H = top + fh * 4 + gap * 3 + foot;
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const x = c.getContext("2d");
  paintBg(x, W, H, th, S);
  raw.forEach((s, i) => {
    const y = top + i * (fh + gap);
    x.fillStyle = "rgba(0,0,0,.18)"; x.fillRect(pad + 4 * S, y + 5 * S, fw, fh);
    x.fillStyle = "#fffdf8"; x.fillRect(pad - 6 * S, y - 6 * S, fw + 12 * S, fh + 12 * S);
    drawShot(x, i, pad, y, fw, fh);
  });
  if (stickerToggle.checked) {
    const kinds = ["heart", "star", "heart", "♡", "heart", "star", "✿", "heart"];
    const spots = [[pad + 14 * S, top + 10 * S], [W - pad - 10 * S, top + fh - 20 * S], [pad + 6 * S, top + fh * 2 + gap + 8 * S], [W - pad - 22 * S, top + fh + gap + 30 * S],
                   [W - pad - 16 * S, top + (fh + gap) * 2 + 14 * S], [pad + 18 * S, top + (fh + gap) * 3 - 10 * S], [W - pad - 24 * S, top + (fh + gap) * 3 + fh - 40 * S], [pad + 30 * S, top + (fh + gap) * 3 + fh - 18 * S]];
    spots.forEach(([sx, sy], i) => drawSticker(x, sx, sy, (34 + (i % 3) * 8) * S, kinds[i], i % 2 ? th.accent : "#c9776f"));
  }
  const fy = top + fh * 4 + gap * 3;
  x.fillStyle = th.ink; x.textAlign = "center"; x.textBaseline = "alphabetic";
  x.font = `700 ${64 * S}px Caveat, cursive`;
  x.fillText(CONFIG.stripTitle + " ♡", W / 2, fy + 85 * S);
  x.font = `500 ${20 * S}px 'DM Sans', sans-serif`;
  x.globalAlpha = .85; x.fillText(CONFIG.stripSub.toUpperCase().split("").join(" "), W / 2, fy + 128 * S); x.globalAlpha = 1;
  return c;
}

/* phone wallpaper: 1440 x 3120 (fits iPhone + Android). Top is kept clear for the lock-screen clock */
function buildWall() {
  const W = 1440, H = 3120, th = THEMES[theme], dark = th.bg === "#4b3027" || th.bg === "#6d7350" || th.bg === "plaid";
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const x = c.getContext("2d");
  paintBg(x, W, H, th, 2.4);
  // soft light in the middle + gentle vignette
  let g = x.createRadialGradient(W / 2, H * .5, 80, W / 2, H * .5, H * .62);
  g.addColorStop(0, "rgba(255,255,255,.16)"); g.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  g = x.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * .75);
  g.addColorStop(0, "rgba(40,25,20,0)"); g.addColorStop(1, `rgba(40,25,20,${dark ? .35 : .14})`);
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  // tiny hearts + sparkles scattered in the background
  const rnd = seeded(1212);
  for (let i = 0; i < 46; i++) {
    const sx = rnd() * W, sy = 260 + rnd() * (H - 360), sz = 18 + rnd() * 34;
    x.globalAlpha = .14 + rnd() * .2;
    drawSticker(x, sx, sy, sz, rnd() < .55 ? "heart" : "star", rnd() < .5 ? th.accent : (dark ? "#fffdf8" : "#c9776f"));
  }
  x.globalAlpha = 1;
  grain(x, W, H, dark ? .06 : .045);

  // 4 polaroids, staggered
  const PW = 600, PH = 450, side = 30, bottom = 120, FW = PW + side * 2, FH = PH + side + bottom;
  const spots = [[385, 1160, -5], [1055, 1450, 4], [385, 1905, 3], [1055, 2195, -4]];
  const caps = CONFIG.wallCaptions || [];
  raw.forEach((s, i) => {
    const [cx, cy, deg] = spots[i];
    x.save(); x.translate(cx, cy); x.rotate((deg * Math.PI) / 180);
    x.shadowColor = "rgba(30,18,12,.38)"; x.shadowBlur = 46; x.shadowOffsetY = 20;
    x.fillStyle = "#fffdf8"; x.fillRect(-FW / 2, -FH / 2, FW, FH);
    x.shadowColor = "transparent";
    drawShot(x, i, -PW / 2, -FH / 2 + side, PW, PH);
    x.fillStyle = "rgba(0,0,0,.08)"; x.fillRect(-PW / 2, -FH / 2 + side, PW, 2);
    if (caps[i]) {
      x.fillStyle = "#4b3027"; x.font = "600 58px Caveat, cursive"; x.textAlign = "center"; x.textBaseline = "middle";
      x.fillText(caps[i], 0, FH / 2 - bottom / 2 + 4);
    }
    // washi tape
    x.save(); x.translate(i % 2 ? 150 : -150, -FH / 2 + 4); x.rotate(i % 2 ? .35 : -.35);
    x.globalAlpha = .82; x.fillStyle = i % 2 ? "#e7b7b2" : "#efe2c9"; x.fillRect(-85, -24, 170, 48);
    x.globalAlpha = .25; x.fillStyle = "#fff"; for (let k = -80; k < 85; k += 22) x.fillRect(k, -24, 8, 48);
    x.restore();
    x.restore();
  });
  if (stickerToggle.checked) {
    [[700, 1050, "heart", 70], [90, 1560, "star", 64], [1360, 1830, "heart", 60], [715, 2060, "star", 56], [120, 2380, "heart", 58], [1330, 1180, "✿", 74]]
      .forEach(([sx, sy, k, sz], i) => drawSticker(x, sx, sy, sz, k, i % 2 ? th.accent : "#c9776f"));
  }
  // title
  x.fillStyle = th.ink; x.textAlign = "center"; x.textBaseline = "alphabetic";
  x.font = "700 118px Caveat, cursive";
  x.fillText(CONFIG.stripTitle + " ♡", W / 2, 2725);
  x.font = "500 34px 'DM Sans', sans-serif"; x.globalAlpha = .8;
  x.fillText(CONFIG.stripSub.toUpperCase().split("").join(" "), W / 2, 2800); x.globalAlpha = 1;
  return c;
}

function scheduleRender() { clearTimeout(renderTimer); renderTimer = setTimeout(() => renderOut(false), 250); }
async function renderOut(animate = false) {
  if (raw.length < 4) return;
  try { await document.fonts.ready; } catch (e) {}
  const c = outKind === "wall" ? buildWall() : buildStrip();
  let blob = null;
  try { blob = await new Promise((res) => c.toBlob(res, "image/jpeg", .95)); } catch (e) { blob = null; }
  if (!blob) {
    // happens only when opening the html file straight from disk with "our photos" mode
    stripHolder.innerHTML = ""; c.style.width = "88%"; c.style.marginTop = "4px"; stripHolder.appendChild(c);
    downloadBtn.disabled = true; retakeBtn.disabled = false;
    if (animate) alert("Made it! To save it as a picture, open the site with Live Server in VS Code (right-click the html file → Open with Live Server).");
    return;
  }
  lastBlob = blob;
  if (lastUrl) URL.revokeObjectURL(lastUrl);
  lastUrl = URL.createObjectURL(blob);
  stripHolder.innerHTML = "";
  const img = new Image(); img.src = lastUrl; img.alt = outKind === "wall" ? "phone wallpaper" : "photobooth strip";
  if (outKind === "wall") img.classList.add("wall");
  if (!animate) img.style.animation = "none";
  stripHolder.appendChild(img);
  downloadBtn.disabled = false; retakeBtn.disabled = false;
  if (animate) setTimeout(() => { const r = stripHolder.getBoundingClientRect(); confetti(90, r.left + r.width / 2, r.top + 60); }, 1800);
}

/* strip ↔ wallpaper switch */
function setOut(k) {
  outKind = k;
  document.querySelectorAll("#outSwitch .chip").forEach((b) => b.classList.toggle("active", b.dataset.o === k));
  downloadBtn.textContent = k === "wall" ? "⬇ save wallpaper" : "⬇ save strip";
  if (raw.length === 4) renderOut(false);
  else stripHolder.innerHTML = `<p class="strip-empty">your ${k === "wall" ? "wallpaper" : "strip"} will print here ↓</p>`;
}
document.querySelectorAll("#outSwitch .chip").forEach((b) => b.addEventListener("click", () => setOut(b.dataset.o)));

/* save: on phones this opens the share sheet → "Save Image" puts it in Photos */
downloadBtn.addEventListener("click", async () => {
  if (!lastBlob) return;
  const name = `${outKind === "wall" ? "our-wallpaper" : "our-photobooth"}-${Date.now()}.jpg`;
  const file = new File([lastBlob], name, { type: "image/jpeg" });
  if (matchMedia("(pointer: coarse)").matches && navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return; }
    catch (e) { if (e && e.name === "AbortError") return; }
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(lastBlob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
});
retakeBtn.addEventListener("click", () => {
  raw = []; remoteHi = []; lastBlob = null;
  stripHolder.innerHTML = `<p class="strip-empty">your ${outKind === "wall" ? "wallpaper" : "strip"} will print here ↓</p>`;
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
let isHost = false, hostReady = false, reopenTimer = null;   // host = the one who created the room
let linked = false, joinTimer = null, joinTries = 0;          // joiner keeps retrying while the room is away
const JOIN_MAX_TRIES = 40;                                     // ~2 minutes of waiting for the room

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
function clearTimers() { clearTimeout(reopenTimer); reopenTimer = null; clearTimeout(joinTimer); joinTimer = null; }
function resetPeer() {
  clearTimers();
  const c = conn, m = mediaCall, p = peer;
  peer = conn = mediaCall = null; linked = false; hostReady = false;
  try { if (m) m.close(); } catch (e) {}
  try { if (c) c.close(); } catch (e) {}
  try { if (p) p.destroy(); } catch (e) {}
  remoteVideo.srcObject = null; remoteVideo.classList.remove("has");
  Props.clearRemote();
  showOverlay(0);
}
function libReady() {
  if (typeof Peer === "undefined") { setStatus("couldn't load the live connection, check your internet and refresh", "off"); return false; }
  return true;
}
/* a newer connection always wins (e.g. they refreshed or rejoined), the old one is dropped quietly */
function attachConn(c) {
  const old = conn; conn = c;
  if (old && old !== c) { try { old.close(); } catch (e) {} }
  c.on("open", () => {
    if (conn !== c) return;
    linked = true; clearTimeout(joinTimer); joinTimer = null;
    if (!remoteVideo.srcObject) setStatus("connected 💞 waiting for video…", "wait");
  });
  c.on("data", (d) => {
    if (conn !== c) return;
    if (d && d.type === "start" && !busy) runShoot();
    else if (d && d.type === "face") Props.onRemote(d);    // their face points + props
    else if (d && d.type === "shot") onRemoteShot(d);      // their sharp photo for the strip
  });
  c.on("close", () => { if (conn === c) onLost(); });
  c.on("error", () => {});
}
function attachCall(c) {
  const old = mediaCall; mediaCall = c;
  if (old && old !== c) { try { old.close(); } catch (e) {} }
  c.on("stream", (s) => {
    if (mediaCall !== c) return;
    linked = true; clearTimeout(joinTimer); joinTimer = null;
    remoteVideo.srcObject = s; remoteVideo.classList.add("has");
    remoteVideo.play().catch(() => {});
    showOverlay(0);
    setStatus("connected 💞 you can see each other. press start together!", "on");
    confetti(80, innerWidth / 2, innerHeight / 3);
  });
  c.on("close", () => { if (mediaCall === c) onLost(); });
  c.on("error", () => {});
}
function onLost() {
  const was = linked; linked = false;
  remoteVideo.srcObject = null; remoteVideo.classList.remove("has"); Props.clearRemote(); showOverlay(0);
  if (!peer || !was) return;
  if (isHost) setStatus("they got disconnected 🥺 the room is still open, they can join again with code " + roomCode, "wait");
  else { setStatus("lost them 🥺 trying to reconnect…", "wait"); joinTries = 0; scheduleDial(2000); }
}
function onPeerError(err, p) {
  if (p && p !== peer) return;                  // an old peer we already replaced
  const t = err && err.type;
  // ---- host: keep the SAME code alive, never swap it for a new one after it was shared ----
  if (isHost) {
    if (t === "unavailable-id" && !hostReady) { roomCode = makeCode(); openHostPeer(); return; }   // real clash on a brand-new code
    if (hostReady && (t === "unavailable-id" || t === "network" || t === "server-error" || t === "socket-error" || t === "socket-closed" || t === "disconnected")) {
      setStatus("reopening room " + roomCode + "… keep this page open ♡", "wait");
      scheduleReopen(2500);
      return;
    }
  }
  // ---- joiner: the room might just be away for a moment (they switched apps), keep trying ----
  if (!isHost && t === "peer-unavailable") {
    if (joinTries < JOIN_MAX_TRIES) {
      setStatus("waiting for room " + roomCode + " to open… ask them to keep the booth page open ♡", "wait");
      scheduleDial(3000);
    } else setStatus("room not found 🥺 check the code, or ask them to create the room again", "off");
    return;
  }
  if (t === "peer-unavailable") setStatus("room not found 🥺 check the code, or ask them to create the room again", "off");
  else if (t === "network" || t === "server-error" || t === "socket-error" || t === "socket-closed") setStatus("can't reach the connection server. check your internet and try again", "off");
  else if (t === "browser-incompatible") setStatus("this browser can't do live mode, try Chrome or Safari (not inside Messenger)", "off");
  else setStatus("connection problem (" + t + "), try again", "off");
}

/* ---------- the one who creates the room ---------- */
async function createRoom() {
  if (!libReady()) return;
  if (!(await startCamera())) return;
  resetPeer();
  isHost = true; hostReady = false;
  roomCode = makeCode();
  setStatus("creating your room…", "wait");
  await openHostPeer();
}
async function openHostPeer() {
  const cfg = await iceConfig();
  if (!isHost) return;
  try { if (peer && !peer.destroyed) peer.destroy(); } catch (e) {}
  const p = new Peer(ROOM_PREFIX + roomCode, { config: cfg, debug: 1 });
  peer = p;
  p.on("open", () => {
    if (peer !== p) return;
    clearTimeout(reopenTimer); reopenTimer = null;
    const first = !hostReady; hostReady = true;
    roomCodeEl.textContent = roomCode; inviteBox.hidden = false;
    if (liveConnected()) return;
    setStatus(first ? "room ready! send the code or invite link, then come back to this page and wait ♡"
                    : "room " + roomCode + " is open again ♡ they can join now", "wait");
  });
  p.on("connection", (c) => { if (peer === p) attachConn(c); });
  p.on("call", async (c) => {
    if (peer !== p) return;
    await startCamera(true);                     // the phone may have turned the camera off while away
    c.answer(stream); attachCall(c);
  });
  p.on("disconnected", () => { if (peer === p && hostReady) scheduleReopen(1500); });
  p.on("error", (e) => onPeerError(e, p));
}
function scheduleReopen(ms) {
  if (reopenTimer) return;
  reopenTimer = setTimeout(() => { reopenTimer = null; reopenRoom(); }, ms);
}
/* put the room back on the server with the same code (after a phone went to the background etc.) */
function reopenRoom() {
  if (!isHost || !peer) return;
  if (peer.destroyed) { openHostPeer(); return; }
  if (peer.disconnected) {
    try { peer.reconnect(); } catch (e) { openHostPeer(); return; }
    scheduleReopen(4000);                        // check again; stops once "open" fires
  }
}

/* ---------- the one who joins ---------- */
async function joinRoom() {
  const code = joinInput.value.trim().toUpperCase();
  if (code.length < 4) { joinInput.focus(); setStatus("type the room code first", "off"); return; }
  if (!libReady()) return;
  if (!(await startCamera())) return;
  resetPeer();
  isHost = false; joinTries = 0;
  roomCode = code; inviteBox.hidden = true;
  setStatus("joining room " + code + "…", "wait");
  const p = new Peer({ config: await iceConfig(), debug: 1 });
  peer = p;
  p.on("open", () => { if (peer === p) dial(); });
  p.on("call", async (c) => { if (peer !== p) return; await startCamera(true); c.answer(stream); attachCall(c); });
  p.on("disconnected", () => { if (peer === p && !linked) { try { p.reconnect(); } catch (e) {} } });
  p.on("error", (e) => onPeerError(e, p));
}
function dial() {
  if (!peer || peer.destroyed || isHost) return;
  if (peer.disconnected) { try { peer.reconnect(); } catch (e) {} scheduleDial(3000); return; }
  joinTries++;
  attachConn(peer.connect(ROOM_PREFIX + roomCode, { reliable: true }));
  attachCall(peer.call(ROOM_PREFIX + roomCode, stream));
  // if no video after 20s, it's probably the network blocking a direct connection
  const p = peer, tries = joinTries;
  setTimeout(() => { if (peer === p && !p.destroyed && joinTries === tries && !remoteVideo.srcObject) setStatus("still connecting… if this takes long, try Wi-Fi on both sides (or use 'with their photos')", "wait"); }, 20000);
}
function scheduleDial(ms) {
  clearTimeout(joinTimer);
  joinTimer = setTimeout(() => { joinTimer = null; if (!linked) dial(); }, ms);
}

document.getElementById("createRoom").addEventListener("click", createRoom);
document.getElementById("joinBtn").addEventListener("click", joinRoom);
joinInput.addEventListener("keydown", (e) => { if (e.key === "Enter") joinRoom(); });
document.getElementById("copyLink").addEventListener("click", async () => {
  const link = `${location.origin}${location.pathname}?room=${roomCode}#booth`;
  try { await navigator.clipboard.writeText(link); setStatus("invite link copied! send it, then come back here and wait ♡", "wait"); }
  catch (e) { prompt("Copy this link and send it:", link); }
});

/* phones pause the page when you switch to Messenger to send the code.
   when the page is back: wake the camera and put the room back up with the same code */
document.addEventListener("visibilitychange", async () => {
  if (document.visibilityState !== "visible") return;
  if (stream) { await startCamera(true); video.play().catch(() => {}); }
  if (remoteVideo.srcObject) remoteVideo.play().catch(() => {});
  if (isHost && peer && (peer.disconnected || peer.destroyed)) { clearTimeout(reopenTimer); reopenTimer = null; setStatus("reopening room " + roomCode + "…", "wait"); reopenRoom(); }
  if (!isHost && peer && !linked && !joinTimer) { joinTries = Math.min(joinTries, JOIN_MAX_TRIES - 10); scheduleDial(500); }
});
addEventListener("pagehide", (e) => { if (!e.persisted) resetPeer(); });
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