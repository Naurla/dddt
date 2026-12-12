/* ===========================================================
   EASY EDITS — change these if you want
   =========================================================== */
const CONFIG = {
  fromName: "your boyfriend",   // how you sign the letter

  // Your letter. Each line = one paragraph. *word* = highlighted.
  letter: [
    "Happy birthday, my love,",
    "I know it's already this late to give you my gift, but I hope you like it. Thank you for always doing your best for us.",
    "I know it's been a rough year for the two of us, but I'm really happy we are still *together* until now. I love you so much, and I hope we can celebrate more of our birthdays in the upcoming future.",
    "Thank you so much for giving me a chance to improve. I'm really thankful for that, and I want you to know you're the *best girlfriend I ever had* in my life, and I hope you'll be the last girlfriend in my life.",
    "I love you so much. Happy birthday again.",
  ],
  typeSpeed: 24,                // ms per letter (smaller = faster)

  // messages inside the balloons (taken from your letter)
  balloons: [
    "thank you for always doing your best for us",
    "I'm really happy we're still together",
    "thank you for giving me a chance to improve",
    "you're the best girlfriend I ever had",
    "I hope you'll be the last one in my life",
    "more birthdays together, okay?",
    "I love you so much",
    "happy birthday, my love ♡",
  ],

  // gallery: file name (inside img/) + caption
  photos: [
    { img: "dd16", cap: "the way you look back at me" },
    { img: "dd9",  cap: "elevator selfie queen" },
    { img: "dd17", cap: "dressed up & dangerous" },
    { img: "dd10", cap: "that little smile" },
    { img: "dd19", cap: "even the back of your hair is pretty" },
    { img: "dd13", cap: "glowing under the chandeliers" },
    { img: "dd12", cap: "peace & pretty" },
    { img: "dd18", cap: "golden hour loves you too" },
    { img: "dd14", cap: "the prettiest guest in the room" },
    { img: "dd15", cap: "you, blooming ✿" },
  ],
  coupons: [
    { e: "🍝", t: "Video Call Dinner Date", d: "We dress up, eat the same food at the same time, and pretend we're at the same table." },
    { e: "🎬", t: "Movie Night",         d: "You choose the movie (even on call), I bring the snacks." },
    { e: "📞", t: "All-Night Call",       d: "I stay on call until you fall asleep, no complaining." },
    { e: "🎧", t: "A Playlist Just for You", d: "Songs that remind me of you, made by me. Play it when you miss me." },
    { e: "🫂", t: "Unlimited Hugs",       d: "Redeemable anytime, anywhere. Never expires." },
    { e: "✨", t: "You Win Any Argument", d: "One free 'you're right, babe'. Use wisely." },
  ],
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
document.querySelectorAll("img[data-img]").forEach((el) => setImg(el, el.dataset.img));
const $ = (id) => document.getElementById(id);

/* ===========================================================
   CONFETTI
   =========================================================== */
const cv = $("confetti"), ctx = cv.getContext("2d");
let pieces = [], animating = false;
const COLORS = ["#6e1e2e", "#8f2c40", "#c9a45c", "#e9d6a7", "#a9c4cf", "#5d7f8f", "#fbf6ee"];
function resize() { cv.width = innerWidth * devicePixelRatio; cv.height = innerHeight * devicePixelRatio; }
resize(); addEventListener("resize", resize);
function addPiece(o) {
  pieces.push(Object.assign({ w: 6 + Math.random() * 7, h: 8 + Math.random() * 10, r: Math.random() * Math.PI,
    vr: (Math.random() - .5) * .3, c: COLORS[(Math.random() * COLORS.length) | 0], heart: Math.random() < .18, life: 0 }, o));
}
function burst(count = 160, x = innerWidth / 2, y = innerHeight / 2) {
  for (let i = 0; i < count; i++) { const a = Math.random() * Math.PI * 2, s = 4 + Math.random() * 9; addPiece({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 6 }); }
  run();
}
function rain(count = 120) {
  for (let i = 0; i < count; i++) addPiece({ x: Math.random() * innerWidth, y: -20 - Math.random() * innerHeight * .5, vx: (Math.random() - .5) * 2, vy: 2 + Math.random() * 3 });
  run();
}
function run() { if (!animating) { animating = true; requestAnimationFrame(tick); } }
function drawHeart(x, y, s) {
  ctx.beginPath(); ctx.moveTo(x, y + s * .3);
  ctx.bezierCurveTo(x, y, x - s / 2, y, x - s / 2, y + s * .3); ctx.bezierCurveTo(x - s / 2, y + s * .6, x, y + s * .8, x, y + s);
  ctx.bezierCurveTo(x, y + s * .8, x + s / 2, y + s * .6, x + s / 2, y + s * .3); ctx.bezierCurveTo(x + s / 2, y, x, y, x, y + s * .3);
  ctx.fill();
}
function tick() {
  ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  pieces.forEach((p) => {
    p.life++; p.vy = Math.min(p.vy + .18, 6); p.vx *= .99;
    p.x += p.vx + Math.sin(p.life / 12) * .6; p.y += p.vy; p.r += p.vr;
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c;
    if (p.heart) drawHeart(0, -p.w / 2, p.w * 1.6); else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.life / 8)));
    ctx.restore();
  });
  pieces = pieces.filter((p) => p.y < innerHeight + 40);
  if (pieces.length) requestAnimationFrame(tick); else { animating = false; ctx.clearRect(0, 0, innerWidth, innerHeight); }
}
const burstAt = (el, n = 120) => { const r = el.getBoundingClientRect(); burst(n, r.left + r.width / 2, r.top + r.height / 2); };

/* background sparkles */
const sparkleBox = $("sparkles");
function sparkle() {
  const s = document.createElement("span");
  s.className = "sparkle";
  s.textContent = ["✦", "✧", "♡", "·", "✿"][(Math.random() * 5) | 0];
  s.style.left = Math.random() * 100 + "vw";
  s.style.fontSize = 8 + Math.random() * 14 + "px";
  s.style.animationDuration = 8 + Math.random() * 10 + "s";
  sparkleBox.appendChild(s);
  setTimeout(() => s.remove(), 19000);
}

/* ===========================================================
   SOUND — music-box "Happy Birthday" + little effects
   =========================================================== */
let audioCtx, musicOn = false, musicTimer;
const AC = () => (audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)());
const N = { G4: 392, A4: 440, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99 };
const SONG = [
  ["G4", .75], ["G4", .25], ["A4", 1], ["G4", 1], ["C5", 1], ["B4", 2],
  ["G4", .75], ["G4", .25], ["A4", 1], ["G4", 1], ["D5", 1], ["C5", 2],
  ["G4", .75], ["G4", .25], ["G5", 1], ["E5", 1], ["C5", 1], ["B4", 1], ["A4", 2],
  ["F5", .75], ["F5", .25], ["E5", 1], ["C5", 1], ["D5", 1], ["C5", 3],
];
function playNote(freq, t, dur, vol = .16) {
  const o = audioCtx.createOscillator(), o2 = audioCtx.createOscillator(), g = audioCtx.createGain(), g2 = audioCtx.createGain();
  o.type = "sine"; o2.type = "triangle"; o.frequency.value = freq; o2.frequency.value = freq * 2; g2.gain.value = .15;
  o.connect(g); o2.connect(g2); g2.connect(g); g.connect(audioCtx.destination);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + dur + .9);
  o.start(t); o2.start(t); o.stop(t + dur + 1); o2.stop(t + dur + 1);
}
function playSong() {
  if (!musicOn) return;
  const beat = .48; let t = audioCtx.currentTime + .1;
  SONG.forEach(([n, b]) => { playNote(N[n], t, b * beat); t += b * beat; });
  musicTimer = setTimeout(playSong, (SONG.reduce((s, [, b]) => s + b, 0) * beat + 2.5) * 1000);
}
const musicBtn = $("musicBtn");
function startMusic() { AC().resume(); musicOn = true; musicBtn.classList.add("playing"); playSong(); }
function stopMusic() { musicOn = false; clearTimeout(musicTimer); musicBtn.classList.remove("playing"); }
musicBtn.addEventListener("click", () => (musicOn ? stopMusic() : startMusic()));
function popSound() {
  try {
    AC(); const len = audioCtx.sampleRate * .12, buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 4);
    const s = audioCtx.createBufferSource(), g = audioCtx.createGain(); g.gain.value = .5;
    s.buffer = buf; s.connect(g); g.connect(audioCtx.destination); s.start();
  } catch (e) {}
}
function chime() { try { AC(); const t = audioCtx.currentTime; [1046.5, 1318.5, 1568].forEach((f, i) => playNote(f, t + i * .09, .3, .08)); } catch (e) {} }

/* ===========================================================
   INTRO
   =========================================================== */
const envelope = $("envelope"), intro = $("intro"), nav = $("nav");
function splitTitle() {
  const t = $("heroTitle"), words = t.textContent.trim().split(" "); t.textContent = "";
  let k = 0;
  words.forEach((w, wi) => {
    const ws = document.createElement("span"); ws.style.whiteSpace = "nowrap"; ws.style.display = "inline-block";
    [...w].forEach((ch) => {
      const s = document.createElement("span"); s.className = "ch"; s.textContent = ch;
      s.style.animationDelay = .3 + k++ * .06 + "s"; ws.appendChild(s);
    });
    t.appendChild(ws);
    if (wi < words.length - 1) t.appendChild(document.createTextNode(" "));
  });
}
function openEnvelope() {
  if (envelope.classList.contains("open")) return;
  envelope.classList.add("open"); startMusic();
  setTimeout(() => {
    burst(220); intro.classList.add("gone");
    document.body.classList.remove("locked");
    musicBtn.classList.add("show"); nav.classList.add("show");
    splitTitle();
    document.querySelectorAll("#hero .reveal").forEach((el) => el.classList.add("in"));
    setInterval(sparkle, 700);
  }, 1500);
}
envelope.addEventListener("click", openEnvelope);
envelope.addEventListener("keydown", (e) => (e.key === "Enter" || e.key === " ") && openEnvelope());

/* scroll reveal + active nav */
const io = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }), { threshold: .15 });
document.querySelectorAll(".reveal").forEach((el) => { if (!el.closest("#hero")) io.observe(el); });
const navLinks = [...nav.querySelectorAll("a")];
const secObs = new IntersectionObserver((es) => es.forEach((en) => {
  if (en.isIntersecting) navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id));
}), { rootMargin: "-45% 0px -50% 0px" });
navLinks.forEach((a) => { const s = document.querySelector(a.getAttribute("href")); if (s) secObs.observe(s); });

/* ===========================================================
   LETTER — envelope opens, then the letter types itself out
   =========================================================== */
const bigEnv = $("bigEnv"), paper = $("letterPaper"), body = $("letterBody");
const skipBtn = $("skipBtn"), replayBtn = $("replayBtn");
const toHTML = (s) => s.replace(/\*(.+?)\*/g, "<em>$1</em>");
const toText = (s) => s.replace(/\*/g, "");
let typing = false, skip = false;

function buildParas() {
  body.innerHTML = "";
  const paras = CONFIG.letter.map((line, i) => {
    const p = document.createElement("p");
    if (i === 0) p.className = "greet";
    body.appendChild(p); return { p, line };
  });
  const sign = document.createElement("p"); sign.className = "sign";
  body.appendChild(sign);
  paras.push({ p: sign, line: null });
  return paras;
}
function finishAll(paras) {
  paras.forEach(({ p, line }) => {
    if (line === null) p.innerHTML = `love always,<span class="script">${CONFIG.fromName}</span>`;
    else p.innerHTML = toHTML(line);
  });
}
async function typeLetter() {
  typing = true; skip = false; skipBtn.hidden = false; replayBtn.hidden = true;
  const paras = buildParas();
  const caret = document.createElement("span"); caret.className = "caret";
  for (const { p, line } of paras) {
    if (skip) break;
    if (line === null) { p.innerHTML = `love always,<span class="script">${CONFIG.fromName}</span>`; p.style.animation = "fadeUp .8s ease both"; break; }
    const txt = toText(line);
    for (let i = 0; i < txt.length; i++) {
      if (skip) break;
      p.textContent = txt.slice(0, i + 1); p.appendChild(caret);
      const ch = txt[i];
      await new Promise((r) => setTimeout(r, ch === "," ? CONFIG.typeSpeed * 8 : ".!?".includes(ch) ? CONFIG.typeSpeed * 14 : CONFIG.typeSpeed));
    }
    p.innerHTML = toHTML(line);           // swap in highlighted version
    if (!skip) await new Promise((r) => setTimeout(r, 350));
  }
  finishAll(paras);
  typing = false; skipBtn.hidden = true; replayBtn.hidden = false;
  burstAt(paper.querySelector(".sign") || paper, 80); chime();
}
function openLetter() {
  if (bigEnv.classList.contains("open")) return;
  bigEnv.classList.add("open"); chime();
  setTimeout(() => {
    bigEnv.classList.add("gone");
    paper.classList.add("show");
    setTimeout(() => paper.scrollIntoView({ behavior: "smooth", block: "start" }), 150);
    setTimeout(typeLetter, 900);
  }, 1500);
}
bigEnv.addEventListener("click", openLetter);
bigEnv.addEventListener("keydown", (e) => (e.key === "Enter" || e.key === " ") && openLetter());
skipBtn.addEventListener("click", () => { skip = true; });
replayBtn.addEventListener("click", () => { if (!typing) typeLetter(); });

/* ===========================================================
   CAKE & CANDLES
   =========================================================== */
const candlesBox = $("candles"), wishMsg = $("wishMsg");
function buildCandles() {
  candlesBox.innerHTML = "";
  for (let i = 0; i < 5; i++) {
    const c = document.createElement("div");
    c.className = "candle"; c.style.height = 46 + (i % 2 ? 0 : 12) + "px";
    c.innerHTML = '<div class="flame"></div>';
    c.addEventListener("click", () => blowOut(c));
    candlesBox.appendChild(c);
  }
  wishMsg.classList.remove("show");
}
function blowOut(c) {
  if (c.classList.contains("out")) return;
  c.classList.add("out");
  const sm = document.createElement("div"); sm.className = "smoke"; c.appendChild(sm); setTimeout(() => sm.remove(), 1700);
  if (!candlesBox.querySelector(".candle:not(.out)")) {
    stopMic(); const r = candlesBox.getBoundingClientRect();
    burst(200, r.left + r.width / 2, r.top); setTimeout(() => rain(120), 400);
    wishMsg.classList.add("show"); chime();
  }
}
buildCandles();
$("relightBtn").addEventListener("click", buildCandles);

const micBtn = $("micBtn"); let micStream, micRaf;
async function startMic() {
  try { micStream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
  catch (e) { alert("I couldn't use the mic 🥺 just tap the candles instead!"); return; }
  AC(); const src = audioCtx.createMediaStreamSource(micStream), an = audioCtx.createAnalyser(); an.fftSize = 512; src.connect(an);
  const data = new Uint8Array(an.frequencyBinCount);
  micBtn.classList.add("listening"); micBtn.textContent = "🎤 blow now…";
  let strong = 0;
  const loop = () => {
    an.getByteFrequencyData(data);
    let sum = 0; for (let i = 0; i < 40; i++) sum += data[i];
    if (sum / 40 > 120 && ++strong % 6 === 0) {
      const lit = candlesBox.querySelectorAll(".candle:not(.out)");
      if (lit.length) blowOut(lit[(Math.random() * lit.length) | 0]);
    }
    micRaf = requestAnimationFrame(loop);
  };
  loop();
}
function stopMic() {
  cancelAnimationFrame(micRaf);
  if (micStream) micStream.getTracks().forEach((t) => t.stop());
  micStream = null; micBtn.classList.remove("listening"); micBtn.textContent = "🎤 blow with mic";
}
micBtn.addEventListener("click", () => (micStream ? stopMic() : startMic()));

/* ===========================================================
   GALLERY + LIGHTBOX
   =========================================================== */
const grid = $("galleryGrid");
CONFIG.photos.forEach((p, i) => {
  const fig = document.createElement("figure");
  fig.className = "g-item reveal"; fig.style.transitionDelay = (i % 4) * .08 + "s";
  const img = document.createElement("img"); img.alt = p.cap; img.loading = "lazy"; setImg(img, p.img);
  const cap = document.createElement("figcaption"); cap.textContent = p.cap;
  fig.append(img, cap); fig.addEventListener("click", () => openLB(i));
  grid.appendChild(fig); io.observe(fig);
});
const lb = $("lightbox"), lbImg = $("lbImg"), lbCap = $("lbCap"); let lbIndex = 0;
function openLB(i) { lbIndex = i; showLB(); lb.classList.add("open"); }
function showLB() { lbImg.src = grid.children[lbIndex].querySelector("img").src; lbCap.textContent = CONFIG.photos[lbIndex].cap; }
function navLB(d) { lbIndex = (lbIndex + d + CONFIG.photos.length) % CONFIG.photos.length; showLB(); }
$("lbClose").onclick = () => lb.classList.remove("open");
$("lbPrev").onclick = () => navLB(-1);
$("lbNext").onclick = () => navLB(1);
lb.addEventListener("click", (e) => { if (e.target === lb) lb.classList.remove("open"); });
addEventListener("keydown", (e) => {
  if (!lb.classList.contains("open")) return;
  if (e.key === "Escape") lb.classList.remove("open");
  if (e.key === "ArrowLeft") navLB(-1);
  if (e.key === "ArrowRight") navLB(1);
});

/* ===========================================================
   BALLOON POP
   =========================================================== */
const field = $("balloonField"), popNotes = $("popNotes"), popCount = $("popCount");
const BCOL = ["#8f2c40", "#c9a45c", "#8fb0bd", "#6e1e2e", "#e9d6a7", "#5d7f8f", "#b04a5e", "#d8b56f"];
let popped = 0;
function buildBalloons() {
  field.querySelectorAll(".pop-balloon,.pop-msg").forEach((e) => e.remove());
  popNotes.innerHTML = ""; popped = 0; popCount.textContent = `0 / ${CONFIG.balloons.length} popped`;
  const n = CONFIG.balloons.length, cols = 4;
  CONFIG.balloons.forEach((msg, i) => {
    const b = document.createElement("button");
    b.className = "pop-balloon"; b.setAttribute("aria-label", "pop balloon");
    b.style.setProperty("--c", BCOL[i % BCOL.length]);
    const col = i % cols, row = Math.floor(i / cols);
    b.style.left = `calc(${(col + .5) * (100 / cols)}% - 37px + ${(Math.random() * 30 - 15) | 0}px)`;
    b.style.top = `${12 + row * 42 + Math.random() * 8}%`;
    b.style.animationDelay = (Math.random() * 2).toFixed(2) + "s";
    b.innerHTML = '<span class="skin"></span>';
    b.addEventListener("click", () => pop(b, msg));
    field.appendChild(b);
  });
}
function pop(b, msg) {
  if (b.classList.contains("popped")) return;
  b.classList.add("popped"); popSound();
  const fr = field.getBoundingClientRect(), br = b.getBoundingClientRect();
  const m = document.createElement("div"); m.className = "pop-msg"; m.textContent = msg;
  const x = Math.min(Math.max(br.left - fr.left + br.width / 2, 120), fr.width - 120);
  m.style.left = x + "px"; m.style.top = br.top - fr.top + br.height / 2 + "px";
  field.appendChild(m); setTimeout(() => m.remove(), 4000);
  burst(40, br.left + br.width / 2, br.top + br.height / 2);
  const li = document.createElement("li"); li.textContent = msg; popNotes.appendChild(li);
  popped++; popCount.textContent = `${popped} / ${CONFIG.balloons.length} popped`;
  if (popped === CONFIG.balloons.length) {
    setTimeout(() => { rain(160); chime(); popCount.innerHTML = 'every single word is true ♡ <button class="link-btn" id="reBalloon">again</button>'; $("reBalloon").onclick = buildBalloons; }, 600);
  }
}
buildBalloons();

/* ===========================================================
   GIFT + COUPONS
   =========================================================== */
const giftBox = $("giftBox"), couponsBox = $("coupons");
let redeemed = {}; try { redeemed = JSON.parse(localStorage.getItem("bday-coupons") || "{}"); } catch (e) {}
function openGift() {
  if (giftBox.classList.contains("opened")) return;
  giftBox.classList.add("opened"); burstAt(giftBox, 180); chime();
  CONFIG.coupons.forEach((c, i) => {
    const el = document.createElement("div");
    el.className = "coupon" + (redeemed[i] ? " redeemed" : "");
    el.innerHTML = `<div class="c-emoji">${c.e}</div><h4>${c.t}</h4><p>${c.d}</p><span class="c-tag">${redeemed[i] ? "redeemed ♡" : "tap to redeem"}</span>`;
    el.addEventListener("click", () => {
      redeemed[i] = !redeemed[i];
      el.classList.toggle("redeemed", redeemed[i]);
      el.querySelector(".c-tag").textContent = redeemed[i] ? "redeemed ♡" : "tap to redeem";
      try { localStorage.setItem("bday-coupons", JSON.stringify(redeemed)); } catch (e) {}
      if (redeemed[i]) burstAt(el, 50);
    });
    couponsBox.appendChild(el); setTimeout(() => el.classList.add("show"), 500 + i * 160);
  });
}
giftBox.addEventListener("click", openGift);
giftBox.addEventListener("keydown", (e) => (e.key === "Enter" || e.key === " ") && openGift());

/* ===========================================================
   SCRATCH CARD
   =========================================================== */
const finale = $("finale"), sc = $("scratch"), scard = $("scratchCard"), sHint = $("scratchHint");
const sctx = sc.getContext("2d");
let scratched = false, drawing = false, moves = 0, last = null;
finale.classList.add("locked-text");
function paintFoil() {
  const r = scard.getBoundingClientRect(); if (!r.width) return;
  sc.width = r.width * devicePixelRatio; sc.height = r.height * devicePixelRatio;
  sctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  sctx.globalCompositeOperation = "source-over";
  const g = sctx.createLinearGradient(0, 0, r.width, r.height);
  g.addColorStop(0, "#e9d6a7"); g.addColorStop(.35, "#c9a45c"); g.addColorStop(.55, "#f3e3b5"); g.addColorStop(1, "#b08d45");
  sctx.fillStyle = g; sctx.fillRect(0, 0, r.width, r.height);
  sctx.fillStyle = "rgba(255,255,255,.5)";
  for (let i = 0; i < 90; i++) { sctx.font = `${8 + Math.random() * 10}px serif`; sctx.fillText(Math.random() < .5 ? "✦" : "♡", Math.random() * r.width, Math.random() * r.height); }
  sctx.fillStyle = "rgba(110,30,46,.85)"; sctx.textAlign = "center";
  sctx.font = "44px 'Pinyon Script', cursive"; sctx.fillText("one last surprise", r.width / 2, r.height * .45);
}
function scratchAt(x, y) {
  sctx.globalCompositeOperation = "destination-out";
  sctx.lineWidth = 46; sctx.lineCap = "round"; sctx.lineJoin = "round";
  sctx.beginPath();
  if (last) sctx.moveTo(last.x, last.y); else sctx.moveTo(x - .1, y);
  sctx.lineTo(x, y); sctx.stroke(); last = { x, y };
  if (++moves % 12 === 0) checkScratch();
}
function checkScratch() {
  try {
    const d = sctx.getImageData(0, 0, sc.width, sc.height).data;
    let clear = 0, total = 0;
    for (let i = 3; i < d.length; i += 4 * 24) { total++; if (d[i] === 0) clear++; }
    if (clear / total > .5) revealScratch();
  } catch (e) { revealScratch(); }
}
function revealScratch() {
  if (scratched) return; scratched = true;
  sc.classList.add("done"); sHint.style.opacity = 0; finale.classList.remove("locked-text");
  burstAt(scard, 200); setTimeout(() => rain(140), 300); chime();
}
const pos = (e) => { const r = sc.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
sc.addEventListener("pointerdown", (e) => { drawing = true; last = null; sHint.style.opacity = 0; sc.setPointerCapture(e.pointerId); const p = pos(e); scratchAt(p.x, p.y); });
sc.addEventListener("pointermove", (e) => { if (!drawing) return; const p = pos(e); scratchAt(p.x, p.y); });
["pointerup", "pointercancel", "pointerleave"].forEach((ev) => sc.addEventListener(ev, () => { drawing = false; last = null; }));
// paint once fonts are ready & card is visible
(document.fonts ? document.fonts.ready : Promise.resolve()).then(paintFoil);
new IntersectionObserver((es, o) => es.forEach((en) => { if (en.isIntersecting && !scratched) { paintFoil(); o.disconnect(); } })).observe(scard);
addEventListener("resize", () => { if (!scratched && moves === 0) paintFoil(); });

/* ===========================================================
   FINALE
   =========================================================== */
$("celebrateBtn").addEventListener("click", () => {
  burst(200, innerWidth * .3, innerHeight * .5);
  setTimeout(() => burst(200, innerWidth * .7, innerHeight * .5), 300);
  setTimeout(() => rain(160), 600); chime();
});
