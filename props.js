/* ===========================================================
   PHOTOBOOTH PROPS ♡ ears, masks, glasses, blush…
   Face tracking runs in the browser with MediaPipe Face Landmarker.
   It only downloads the first time someone picks a prop.
   In live mode each side tracks its own face and sends the face
   points + chosen props to the other side, so you both see (and
   both strips get) each other's props.
   =========================================================== */
const Props = (() => {
  const MP = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14";
  const MODEL = "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";

  // face-mesh landmark ids → the few points the props need
  // "A" = the side that's on the left of the raw (un-mirrored) camera image
  const KEYS = {
    eA: [33, 133, 159, 145], eB: [263, 362, 386, 374],   // eye centers
    oA: [33], oB: [263],                                   // outer eye corners
    sA: [234], sB: [454],                                  // sides of the face
    top: [10], chin: [152], nose: [4], lip: [2, 0], mouth: [13, 14],
  };

  // which props exist, by slot (one prop per slot)
  const SLOTS = {
    head: ["cat", "bunny", "bear", "puppy", "crown", "flowers", "halo", "devil"],
    eyes: ["mask", "hearts", "round", "shades"],
    face: ["blush", "kitty", "stache", "clown"],
  };

  let mine = {};                 // { head: "cat", eyes: "mask", ... }
  let localFaces = [], localSeen = 0;
  let remoteFaces = [], remoteProps = {}, remoteAt = 0;
  let landmarker = null, loading = null, lastVT = -1, lastSend = 0, sentEmpty = true;
  let vision = null, fileset = null, delegate = "GPU", triedCpu = false, switching = false;
  let detectErrors = 0, emptySince = 0, lastDetect = 0;
  let opts = null, canvas = null, ctx = null, statusEl = null, drewLast = false;

  /* ---------------- face points ---------------- */
  function extract(lm) {
    const f = {};
    for (const k in KEYS) {
      let x = 0, y = 0; const ids = KEYS[k];
      for (const i of ids) { x += lm[i].x; y += lm[i].y; }
      f[k] = [x / ids.length, y / ids.length];
    }
    return f;
  }
  // light smoothing so props don't jitter
  function smooth(next, prev, a = .55) {
    if (!prev) return next;
    const out = {};
    for (const k in next) out[k] = [prev[k][0] + (next[k][0] - prev[k][0]) * a, prev[k][1] + (next[k][1] - prev[k][1]) * a];
    return out;
  }
  const round4 = (f) => { const o = {}; for (const k in f) o[k] = [+f[k][0].toFixed(4), +f[k][1].toFixed(4)]; return o; };

  /* map normalized video coords → canvas coords, same "cover" crop as the booth */
  function makeMap(srcW, srcH, dx, dy, dw, dh, mirror, yBias = .5) {
    const r = dw / dh; let sw = srcW, sh = srcW / r;
    if (sh > srcH) { sh = srcH; sw = srcH * r; }
    const sx = (srcW - sw) / 2, sy = (srcH - sh) * yBias, k = dw / sw;
    const f = (nx, ny) => { const px = (nx * srcW - sx) * k; return { x: mirror ? dx + dw - px : dx + px, y: dy + (ny * srcH - sy) * k }; };
    f.mirror = mirror; f.box = [dx, dy, dw, dh];
    return f;
  }

  /* turn a face into a little local coordinate system:
     origin between the eyes, x along the eyes (screen left → right), u = face width */
  function faceFrame(f, map) {
    const P = (k) => map(f[k][0], f[k][1]);
    const pair = (a, b) => (map.mirror ? [P(b), P(a)] : [P(a), P(b)]);
    const [eL, eR] = pair("eA", "eB"), [oL, oR] = pair("oA", "oB"), [sL, sR] = pair("sA", "sB");
    const cx = (eL.x + eR.x) / 2, cy = (eL.y + eR.y) / 2, ang = Math.atan2(eR.y - eL.y, eR.x - eL.x);
    const co = Math.cos(-ang), si = Math.sin(-ang);
    const loc = (p) => ({ x: (p.x - cx) * co - (p.y - cy) * si, y: (p.x - cx) * si + (p.y - cy) * co });
    const u = Math.max(8, Math.hypot(sR.x - sL.x, sR.y - sL.y));
    return {
      cx, cy, ang, u,
      eL: loc(eL), eR: loc(eR), oL: loc(oL), oR: loc(oR), sL: loc(sL), sR: loc(sR),
      top: loc(P("top")), chin: loc(P("chin")), nose: loc(P("nose")), lip: loc(P("lip")), mouth: loc(P("mouth")),
    };
  }

  /* ---------------- little drawing helpers ---------------- */
  function heart(x, cx, cy, s) {           // heart centered on (cx, cy), size s
    x.beginPath();
    x.moveTo(cx, cy + s * .42);
    x.bezierCurveTo(cx - s * .65, cy - s * .05, cx - s * .38, cy - s * .62, cx, cy - s * .25);
    x.bezierCurveTo(cx + s * .38, cy - s * .62, cx + s * .65, cy - s * .05, cx, cy + s * .42);
    x.closePath();
  }
  function lin(x, x0, y0, x1, y1, stops) {
    const g = x.createLinearGradient(x0, y0, x1, y1);
    stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c));
    return g;
  }
  function both(x, fn) { fn(1); x.save(); x.scale(-1, 1); fn(-1); x.restore(); }   // draw a shape + its mirror

  /* ---------------- HEAD ---------------- */
  function earShape(x, w, h) {
    x.beginPath();
    x.moveTo(-w / 2, 0);
    x.quadraticCurveTo(-w * .4, -h * .62, -w * .06, -h * .98);
    x.quadraticCurveTo(0, -h * 1.05, w * .06, -h * .98);
    x.quadraticCurveTo(w * .4, -h * .62, w / 2, 0);
    x.quadraticCurveTo(0, h * .14, -w / 2, 0);
    x.closePath();
  }
  const HEAD = {
    cat(x, F) {
      const u = F.u, by = F.top.y - .03 * u;
      [-1, 1].forEach((s) => {
        x.save(); x.translate(F.top.x + s * .3 * u, by); x.rotate(s * .3);
        earShape(x, .36 * u, .42 * u); x.fillStyle = "#33241e"; x.fill();
        x.lineWidth = .012 * u; x.strokeStyle = "rgba(255,255,255,.18)"; x.stroke();
        x.translate(0, -.04 * u); earShape(x, .2 * u, .28 * u); x.fillStyle = "#f2aeb0"; x.fill();
        x.restore();
      });
    },
    bunny(x, F) {
      const u = F.u, by = F.top.y + .02 * u;
      [-1, 1].forEach((s) => {
        x.save(); x.translate(F.top.x + s * .17 * u, by); x.rotate(s * (s < 0 ? .22 : .1));
        const w = .22 * u, h = .82 * u;
        x.beginPath(); x.moveTo(-w / 2, 0);
        x.bezierCurveTo(-w * .8, -h * .5, -w * .55, -h, 0, -h);
        x.bezierCurveTo(w * .55, -h, w * .8, -h * .5, w / 2, 0); x.closePath();
        x.fillStyle = "#fffdf8"; x.fill(); x.lineWidth = .014 * u; x.strokeStyle = "#e6d3c6"; x.stroke();
        x.beginPath(); x.ellipse(0, -h * .5, w * .22, h * .36, 0, 0, Math.PI * 2);
        x.fillStyle = "#f4b9bb"; x.fill();
        x.restore();
      });
    },
    bear(x, F) {
      const u = F.u, by = F.top.y + .06 * u;
      [-1, 1].forEach((s) => {
        const ex = F.top.x + s * .37 * u, ey = by - .04 * u;
        x.beginPath(); x.arc(ex, ey, .15 * u, 0, Math.PI * 2); x.fillStyle = "#8a5a3c"; x.fill();
        x.beginPath(); x.arc(ex + s * .01 * u, ey + .015 * u, .085 * u, 0, Math.PI * 2); x.fillStyle = "#e0ab86"; x.fill();
      });
    },
    puppy(x, F) {
      const u = F.u;
      [-1, 1].forEach((s) => {
        x.save(); x.translate(F.top.x + s * .38 * u, F.top.y + .1 * u); x.scale(s, 1); x.rotate(-.12);
        x.beginPath();
        x.moveTo(-.07 * u, 0);
        x.bezierCurveTo(.1 * u, -.06 * u, .22 * u, .2 * u, .17 * u, .46 * u);
        x.bezierCurveTo(.14 * u, .62 * u, -.01 * u, .62 * u, -.03 * u, .46 * u);
        x.bezierCurveTo(-.05 * u, .3 * u, -.12 * u, .12 * u, -.07 * u, 0);
        x.closePath();
        x.fillStyle = "#7a4e34"; x.fill();
        x.beginPath(); x.ellipse(.08 * u, .44 * u, .05 * u, .08 * u, .3, 0, Math.PI * 2);
        x.fillStyle = "#5c3a27"; x.fill();
        x.restore();
      });
      // nose
      const nx = F.nose.x, ny = F.nose.y - .01 * u;
      x.beginPath(); x.ellipse(nx, ny, .085 * u, .058 * u, 0, 0, Math.PI * 2); x.fillStyle = "#1f1714"; x.fill();
      x.beginPath(); x.ellipse(nx - .025 * u, ny - .02 * u, .026 * u, .013 * u, -.3, 0, Math.PI * 2); x.fillStyle = "rgba(255,255,255,.65)"; x.fill();
      // tongue
      const mx = F.mouth.x, my = F.mouth.y;
      x.beginPath(); x.moveTo(mx - .065 * u, my);
      x.lineTo(mx - .065 * u, my + .1 * u); x.arc(mx, my + .1 * u, .065 * u, Math.PI, 0, true); x.lineTo(mx + .065 * u, my); x.closePath();
      x.fillStyle = "#ef7f8f"; x.fill();
      x.beginPath(); x.moveTo(mx, my + .02 * u); x.lineTo(mx, my + .11 * u);
      x.strokeStyle = "#c95d6e"; x.lineWidth = .012 * u; x.lineCap = "round"; x.stroke();
    },
    crown(x, F) {
      const u = F.u, w = .62 * u, h = .3 * u, cx = F.top.x, by = F.top.y + .02 * u;
      x.save(); x.translate(cx, by);
      x.beginPath(); x.moveTo(-w / 2, 0);
      const pts = 5;
      for (let i = 0; i <= pts * 2; i++) {
        const px = -w / 2 + (w * i) / (pts * 2), py = i % 2 === 0 ? -h : -h * .45;
        x.lineTo(px, i === 0 || i === pts * 2 ? -h * .85 : py);
      }
      x.lineTo(w / 2, 0); x.closePath();
      x.fillStyle = lin(x, 0, -h, 0, 0, ["#fbe7a1", "#f2c75c", "#d49b2a"]); x.fill();
      x.lineJoin = "round"; x.lineWidth = .015 * u; x.strokeStyle = "#a8761a"; x.stroke();
      x.fillStyle = "#d49b2a"; x.fillRect(-w / 2, -h * .18, w, h * .18);
      const gems = ["#d9455f", "#4f8fd9", "#d9455f"];
      [-w * .3, 0, w * .3].forEach((gx, i) => { x.beginPath(); x.arc(gx, -h * .32, .035 * u, 0, Math.PI * 2); x.fillStyle = gems[i]; x.fill(); });
      for (let i = 0; i <= pts; i++) { x.beginPath(); x.arc(-w / 2 + (w * i) / pts, -h - .005 * u, .025 * u, 0, Math.PI * 2); x.fillStyle = "#fff6d6"; x.fill(); }
      x.restore();
    },
    flowers(x, F) {
      const u = F.u, cx = F.top.x, ty = F.top.y;
      const P0 = [cx - .5 * u, ty + .26 * u], P1 = [cx, ty - .12 * u], P2 = [cx + .5 * u, ty + .26 * u];
      const at = (t) => [(1 - t) ** 2 * P0[0] + 2 * (1 - t) * t * P1[0] + t * t * P2[0], (1 - t) ** 2 * P0[1] + 2 * (1 - t) * t * P1[1] + t * t * P2[1]];
      // leaves
      for (let i = 0; i < 10; i++) {
        const [lx, ly] = at((i + .5) / 10);
        x.save(); x.translate(lx, ly); x.rotate(i * 1.3);
        x.beginPath(); x.ellipse(0, -.06 * u, .028 * u, .065 * u, 0, 0, Math.PI * 2); x.fillStyle = i % 2 ? "#7d9a5c" : "#94b06f"; x.fill();
        x.restore();
      }
      const cols = ["#e7b7b2", "#fffdf8", "#f6c26b", "#c9b6e4", "#e7b7b2", "#f3d9d5", "#f6c26b", "#c9b6e4", "#fffdf8"];
      cols.forEach((c, i) => {
        const [fx, fy] = at(i / (cols.length - 1)), r = (i % 2 ? .07 : .088) * u;
        x.save(); x.translate(fx, fy); x.rotate(i);
        x.fillStyle = c;
        for (let p = 0; p < 5; p++) { x.rotate((Math.PI * 2) / 5); x.beginPath(); x.ellipse(0, -r * .62, r * .42, r * .58, 0, 0, Math.PI * 2); x.fill(); }
        x.beginPath(); x.arc(0, 0, r * .3, 0, Math.PI * 2); x.fillStyle = c === "#f6c26b" ? "#c9776f" : "#f2b84b"; x.fill();
        x.restore();
      });
    },
    halo(x, F) {
      const u = F.u, cx = F.top.x, cy = F.top.y - .2 * u;
      x.save();
      x.shadowColor = "rgba(255,226,140,.9)"; x.shadowBlur = .08 * u;
      x.beginPath(); x.ellipse(cx, cy, .3 * u, .075 * u, 0, 0, Math.PI * 2);
      x.lineWidth = .045 * u; x.strokeStyle = "#f6d66b"; x.stroke();
      x.shadowBlur = 0;
      x.beginPath(); x.ellipse(cx, cy - .006 * u, .3 * u, .075 * u, 0, Math.PI * 1.1, Math.PI * 1.6);
      x.lineWidth = .014 * u; x.strokeStyle = "#fff8dc"; x.lineCap = "round"; x.stroke();
      x.restore();
    },
    devil(x, F) {
      const u = F.u;
      [-1, 1].forEach((s) => {
        x.save(); x.translate(F.top.x + s * .24 * u, F.top.y + .04 * u); x.scale(s, 1);
        x.beginPath();
        x.moveTo(-.07 * u, 0);
        x.bezierCurveTo(-.08 * u, -.14 * u, .02 * u, -.22 * u, .13 * u, -.3 * u);
        x.bezierCurveTo(.06 * u, -.2 * u, .08 * u, -.1 * u, .07 * u, 0);
        x.quadraticCurveTo(0, .03 * u, -.07 * u, 0);
        x.closePath();
        x.fillStyle = lin(x, 0, 0, .1 * u, -.3 * u, ["#a8262f", "#e0414b", "#ff7b7b"]); x.fill();
        x.restore();
      });
    },
  };

  /* ---------------- EYES ---------------- */
  const EYES = {
    mask(x, F) {
      const u = F.u, e = (F.oR.x - F.oL.x) / 2, mx = (F.eL.x + F.eR.x) / 2, ex = (F.eR.x - F.eL.x) / 2;
      x.save(); x.translate(mx, (F.eL.y + F.eR.y) / 2);
      const half = (s) => {
        x.moveTo(0, -e * .3);
        x.bezierCurveTo(s * e * .45, -e * .62, s * e * 1.05, -e * .6, s * e * 1.45, -e * .78);
        x.bezierCurveTo(s * e * 1.38, -e * .3, s * e * 1.4, e * .15, s * e * 1.12, e * .38);
        x.bezierCurveTo(s * e * .8, e * .6, s * e * .35, e * .42, s * e * .14, e * .3);
        x.quadraticCurveTo(0, e * .14, 0, e * .14);
      };
      x.beginPath(); half(1); x.closePath(); half(-1); x.closePath();
      // eye holes
      [-1, 1].forEach((s) => { x.moveTo(s * ex + e * .42, 0); x.ellipse(s * ex, 0, e * .42, e * .23, 0, 0, Math.PI * 2, s > 0); });
      x.fillStyle = lin(x, -e * 1.4, -e, e * 1.4, e, ["#a5384b", "#c9776f", "#7d2a3d"]);
      x.fill("evenodd");
      x.lineWidth = .014 * u; x.strokeStyle = "#e8c26a"; x.stroke();
      // gold dots + feather
      x.fillStyle = "#f2d27a";
      [-1, 1].forEach((s) => { for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(s * e * (.95 + i * .16), -e * (.48 + i * .08), .012 * u, 0, Math.PI * 2); x.fill(); } });
      x.save(); x.translate(e * 1.3, -e * .62); x.rotate(.45);
      x.beginPath(); x.moveTo(0, 0);
      x.bezierCurveTo(e * .38, -e * .4, e * .3, -e * 1.2, 0, -e * 1.55);
      x.bezierCurveTo(-e * .3, -e * 1.2, -e * .38, -e * .4, 0, 0);
      x.fillStyle = lin(x, 0, 0, 0, -e * 1.55, ["#c9776f", "#e7b7b2", "#f8e1dc"]); x.fill();
      x.beginPath(); x.moveTo(0, e * .15); x.quadraticCurveTo(e * .05, -e * .7, 0, -e * 1.45);
      x.lineWidth = .009 * u; x.strokeStyle = "#a5384b"; x.stroke();
      x.restore();
      x.restore();
    },
    hearts(x, F) {
      const u = F.u, s = (F.oR.x - F.oL.x) * .62;
      [F.eL, F.eR].forEach((p) => {
        heart(x, p.x, p.y + s * .05, s);
        x.fillStyle = "rgba(255,105,140,.42)"; x.fill();
        x.lineWidth = .028 * u; x.strokeStyle = "#e04a72"; x.lineJoin = "round"; x.stroke();
        x.beginPath(); x.ellipse(p.x - s * .16, p.y - s * .12, s * .08, s * .04, -.6, 0, Math.PI * 2); x.fillStyle = "rgba(255,255,255,.7)"; x.fill();
      });
      x.beginPath(); x.moveTo(F.eL.x + s * .3, F.eL.y - s * .08);
      x.quadraticCurveTo((F.eL.x + F.eR.x) / 2, F.eL.y - s * .25, F.eR.x - s * .3, F.eR.y - s * .08);
      x.lineWidth = .022 * u; x.strokeStyle = "#e04a72"; x.lineCap = "round"; x.stroke();
    },
    round(x, F) {
      const u = F.u, r = (F.eR.x - F.eL.x) * .36;
      x.lineWidth = .02 * u; x.strokeStyle = "#4b3027";
      [F.eL, F.eR].forEach((p) => {
        x.beginPath(); x.arc(p.x, p.y, r, 0, Math.PI * 2); x.fillStyle = "rgba(255,253,248,.12)"; x.fill(); x.stroke();
        x.beginPath(); x.arc(p.x, p.y, r * .72, Math.PI * 1.1, Math.PI * 1.45); x.save(); x.lineWidth = .012 * u; x.strokeStyle = "rgba(255,255,255,.75)"; x.lineCap = "round"; x.stroke(); x.restore();
      });
      x.beginPath(); x.moveTo(F.eL.x + r, F.eL.y - r * .15); x.quadraticCurveTo((F.eL.x + F.eR.x) / 2, F.eL.y - r * .45, F.eR.x - r, F.eR.y - r * .15); x.stroke();
      x.beginPath(); x.moveTo(F.eL.x - r, F.eL.y - r * .2); x.lineTo(F.sL.x + .02 * u, F.eL.y - r * .3);
      x.moveTo(F.eR.x + r, F.eR.y - r * .2); x.lineTo(F.sR.x - .02 * u, F.eR.y - r * .3); x.stroke();
    },
    shades(x, F) {
      const u = F.u, w = (F.eR.x - F.eL.x) * .82, h = w * .62;
      const lens = (p) => {
        x.beginPath();
        x.moveTo(p.x - w / 2, p.y - h * .45);
        x.lineTo(p.x + w / 2, p.y - h * .45);
        x.quadraticCurveTo(p.x + w * .52, p.y + h * .25, p.x + w * .2, p.y + h * .55);
        x.quadraticCurveTo(p.x, p.y + h * .62, p.x - w * .2, p.y + h * .55);
        x.quadraticCurveTo(p.x - w * .52, p.y + h * .25, p.x - w / 2, p.y - h * .45);
        x.closePath();
      };
      [F.eL, F.eR].forEach((p) => {
        lens(p); x.fillStyle = lin(x, p.x, p.y - h / 2, p.x, p.y + h / 2, ["#3a2c35", "#120d10"]); x.fill();
        x.lineWidth = .02 * u; x.strokeStyle = "#0b0809"; x.stroke();
        x.beginPath(); x.moveTo(p.x - w * .3, p.y - h * .25); x.lineTo(p.x - w * .05, p.y - h * .25);
        x.moveTo(p.x - w * .32, p.y - h * .08); x.lineTo(p.x - w * .2, p.y - h * .08);
        x.save(); x.lineWidth = .014 * u; x.strokeStyle = "rgba(255,255,255,.55)"; x.lineCap = "round"; x.stroke(); x.restore();
      });
      x.beginPath(); x.moveTo(F.eL.x + w / 2, F.eL.y - h * .4); x.lineTo(F.eR.x - w / 2, F.eR.y - h * .4);
      x.moveTo(F.eL.x - w / 2, F.eL.y - h * .4); x.lineTo(F.sL.x + .02 * u, F.eL.y - h * .45);
      x.moveTo(F.eR.x + w / 2, F.eR.y - h * .4); x.lineTo(F.sR.x - .02 * u, F.eR.y - h * .45);
      x.lineWidth = .03 * u; x.strokeStyle = "#0b0809"; x.stroke();
    },
  };

  /* ---------------- FACE ---------------- */
  const FACE = {
    blush(x, F) {
      const u = F.u, cy = F.nose.y * .72;
      [F.eL.x - .02 * u, F.eR.x + .02 * u].forEach((cx) => {
        const g = x.createRadialGradient(cx, cy, 0, cx, cy, .15 * u);
        g.addColorStop(0, "rgba(240,105,120,.7)"); g.addColorStop(.6, "rgba(240,105,120,.35)"); g.addColorStop(1, "rgba(240,105,120,0)");
        x.fillStyle = g; x.beginPath(); x.ellipse(cx, cy, .15 * u, .1 * u, 0, 0, Math.PI * 2); x.fill();
        x.strokeStyle = "rgba(255,255,255,.65)"; x.lineWidth = .009 * u; x.lineCap = "round";
        for (let i = -1; i <= 1; i++) { x.beginPath(); x.moveTo(cx + i * .03 * u + .012 * u, cy - .02 * u); x.lineTo(cx + i * .03 * u - .012 * u, cy + .02 * u); x.stroke(); }
      });
    },
    kitty(x, F) {
      const u = F.u, nx = F.nose.x, ny = F.nose.y;
      x.beginPath();
      x.moveTo(nx - .045 * u, ny - .022 * u); x.lineTo(nx + .045 * u, ny - .022 * u);
      x.quadraticCurveTo(nx + .045 * u, ny - .005 * u, nx, ny + .03 * u);
      x.quadraticCurveTo(nx - .045 * u, ny - .005 * u, nx - .045 * u, ny - .022 * u);
      x.closePath(); x.fillStyle = "#f08a9a"; x.fill();
      x.strokeStyle = "rgba(51,36,30,.85)"; x.lineWidth = .009 * u; x.lineCap = "round";
      const wy = ny + .05 * u;
      x.lineWidth = .011 * u;
      both(x, () => {
        [-.16, 0, .16].forEach((a) => {
          x.beginPath(); x.moveTo(nx + .1 * u, wy + a * .15 * u);
          x.quadraticCurveTo(nx + .26 * u, wy + a * .3 * u - .015 * u, nx + .42 * u, wy + a * .6 * u);
          x.stroke();
        });
      });
    },
    stache(x, F) {
      const u = F.u;
      x.save(); x.translate(F.lip.x, F.lip.y);
      x.fillStyle = "#33241e";
      both(x, () => {
        x.beginPath();
        x.moveTo(0, -.02 * u);
        x.bezierCurveTo(.05 * u, -.065 * u, .14 * u, -.06 * u, .17 * u, -.005 * u);
        x.bezierCurveTo(.19 * u, .03 * u, .225 * u, .03 * u, .235 * u, -.012 * u);
        x.bezierCurveTo(.245 * u, .05 * u, .19 * u, .075 * u, .15 * u, .045 * u);
        x.bezierCurveTo(.1 * u, .015 * u, .05 * u, .04 * u, 0, .03 * u);
        x.closePath(); x.fill();
      });
      x.restore();
    },
    clown(x, F) {
      const u = F.u, nx = F.nose.x, ny = F.nose.y, r = .095 * u;
      const g = x.createRadialGradient(nx - r * .35, ny - r * .35, r * .1, nx, ny, r);
      g.addColorStop(0, "#ff8a8a"); g.addColorStop(.55, "#e0303a"); g.addColorStop(1, "#a3141d");
      x.beginPath(); x.arc(nx, ny, r, 0, Math.PI * 2); x.fillStyle = g; x.fill();
      x.beginPath(); x.ellipse(nx - r * .35, ny - r * .4, r * .25, r * .14, -.6, 0, Math.PI * 2); x.fillStyle = "rgba(255,255,255,.7)"; x.fill();
    },
  };

  /* draw every face's props into ctx x. map comes from makeMap */
  function drawFaces(x, faces, props, map, cssFilter) {
    if (!faces || !faces.length || !props || !Object.keys(props).length) return false;
    x.save();
    const [bx, by, bw, bh] = map.box;
    x.beginPath(); x.rect(bx, by, bw, bh); x.clip();
    if (cssFilter && cssFilter !== "none") x.filter = cssFilter;
    for (const f of faces) {
      const F = faceFrame(f, map);
      x.save(); x.translate(F.cx, F.cy); x.rotate(F.ang);
      // face → eyes → head, so glasses sit on blush and ears sit on top
      [["face", FACE], ["eyes", EYES], ["head", HEAD]].forEach(([slot, set]) => {
        const fn = set[props[slot]];
        if (fn) { x.save(); try { fn(x, F); } catch (e) {} x.restore(); }
      });
      x.restore();
    }
    x.restore();
    return true;
  }

  /* ---------------- face tracker ---------------- */
  function status(t) { if (!statusEl) return; statusEl.textContent = t || ""; statusEl.classList.toggle("show", !!t); }
  const why = (e) => String((e && (e.message || e)) || "").slice(0, 60);
  async function make(d) {
    if (!vision) vision = await import(MP + "/vision_bundle.mjs");
    if (!fileset) fileset = await vision.FilesetResolver.forVisionTasks(MP + "/wasm");
    return vision.FaceLandmarker.createFromOptions(fileset, {
      baseOptions: { modelAssetPath: MODEL, delegate: d }, runningMode: "VIDEO", numFaces: 2,
    });
  }
  async function ensureModel() {
    if (landmarker) return landmarker;
    if (!loading) {
      loading = (async () => {
        status("loading props… ♡");
        try { landmarker = await make("GPU"); delegate = "GPU"; }
        catch (e) { landmarker = await make("CPU"); delegate = "CPU"; triedCpu = true; }
        detectErrors = 0; emptySince = 0; lastVT = -1;
        status("");
        return landmarker;
      })();
      loading.catch((e) => { loading = null; status("couldn't load the props 🥺 " + why(e)); setTimeout(() => status(""), 6000); });
    }
    return loading;
  }
  /* some phones (lots of iPhones, some Androids) "load" the GPU version fine
     but then it errors or never finds a face → switch to the slower CPU version */
  async function fallbackToCpu(err) {
    if (switching) return;
    if (triedCpu) {
      if (err) { status("props can't run in this browser 🥺 try Chrome or Safari (not inside Messenger)"); setTimeout(() => status(""), 6000); }
      return;
    }
    triedCpu = true; switching = true;
    status("loading props (safe mode)… ♡");
    try {
      const old = landmarker;
      landmarker = await make("CPU"); delegate = "CPU";
      try { old && old.close(); } catch (e) {}
      detectErrors = 0; emptySince = 0; lastVT = -1;
      status("");
    } catch (e) { status("couldn't start the props 🥺 " + why(e)); setTimeout(() => status(""), 6000); }
    switching = false;
  }
  const hasMine = () => Object.keys(mine).length > 0;

  function detect() {
    const v = opts.video;
    if (!landmarker || switching || !hasMine() || v.readyState < 2 || !v.videoWidth || v.paused) return;
    const now = performance.now();
    if (delegate === "CPU" && now - lastDetect < 66) return;     // ~15 fps is plenty on the CPU
    if (v.currentTime === lastVT && now - lastDetect < 250) return;
    lastVT = v.currentTime; lastDetect = now;
    let res;
    try { res = landmarker.detectForVideo(v, now); detectErrors = 0; }
    catch (e) { if (++detectErrors >= 3) fallbackToCpu(e); return; }
    const lms = (res && res.faceLandmarks) || [];
    if (lms.length) {
      // keep faces in a stable left→right order so smoothing doesn't swap them
      const found = lms.map(extract).sort((a, b) => a.top[0] - b.top[0]);
      localFaces = found.map((f, i) => smooth(f, localFaces.length === found.length ? localFaces[i] : null));
      localSeen = now; emptySince = 0;
    } else {
      if (!emptySince) emptySince = now;
      if (delegate === "GPU" && !triedCpu && now - emptySince > 3500) fallbackToCpu();
      if (now - localSeen > 300) localFaces = [];
    }
  }

  function rectIn(el, ref) {
    const a = el.getBoundingClientRect();
    return [a.left - ref.left, a.top - ref.top, a.width, a.height];
  }
  function drawPreview() {
    const scr = opts.screen, dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = Math.round(scr.clientWidth * dpr), H = Math.round(scr.clientHeight * dpr);
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    const ref = canvas.getBoundingClientRect(), k = W / (ref.width || 1);
    const remoteLive = opts.getMode() === "live" && opts.remoteVideo.classList.contains("has") && performance.now() - remoteAt < 1200;
    const anything = (hasMine() && localFaces.length) || (remoteLive && remoteFaces.length);
    if (!anything) { if (drewLast) { ctx.clearRect(0, 0, W, H); drewLast = false; } return; }
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H);
    ctx.setTransform(k, 0, 0, k, 0, 0);
    const v = opts.video;
    if (hasMine() && v.videoWidth) {
      const [dx, dy, dw, dh] = rectIn(v, ref);
      drawFaces(ctx, localFaces, mine, makeMap(v.videoWidth, v.videoHeight, dx, dy, dw, dh, true));
    }
    const rv = opts.remoteVideo;
    if (remoteLive && rv.videoWidth) {
      const [dx, dy, dw, dh] = rectIn(rv, ref);
      drawFaces(ctx, remoteFaces, remoteProps, makeMap(rv.videoWidth, rv.videoHeight, dx, dy, dw, dh, true));
    }
    drewLast = true;
  }
  function share() {
    const now = performance.now();
    if (now - lastSend < 80) return;
    lastSend = now;
    if (hasMine()) { opts.send({ type: "face", f: localFaces.map(round4), p: mine }); sentEmpty = false; }
    else if (!sentEmpty) { opts.send({ type: "face", f: [], p: {} }); sentEmpty = true; }
  }
  function loop() {
    requestAnimationFrame(loop);
    detect();
    drawPreview();
    share();
  }

  /* ---------------- chips ---------------- */
  function bindChips() {
    document.querySelectorAll("[data-prop-slot]").forEach((group) => {
      const slot = group.dataset.propSlot;
      group.querySelectorAll(".chip").forEach((b) => b.addEventListener("click", () => {
        group.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
        b.classList.add("active");
        const p = b.dataset.p;
        if (p && p !== "none") { mine[slot] = p; emptySince = 0; ensureModel().catch(() => {}); }
        else delete mine[slot];
        if (!hasMine()) localFaces = [];
      }));
    });
    const clear = document.getElementById("propsClear");
    if (clear) clear.addEventListener("click", () => {
      mine = {}; localFaces = [];
      document.querySelectorAll("[data-prop-slot]").forEach((g) => g.querySelectorAll(".chip").forEach((c) => c.classList.toggle("active", c.dataset.p === "none")));
    });
  }

  return {
    SLOTS,
    /* opts: { video, remoteVideo, screen, getMode(), send(msg) } */
    init(o) {
      opts = o;
      canvas = document.createElement("canvas"); canvas.className = "props-layer";
      ctx = canvas.getContext("2d");
      statusEl = document.createElement("div"); statusEl.className = "props-status";
      const before = o.screen.querySelector(".ldr-heart");
      o.screen.insertBefore(canvas, before); o.screen.insertBefore(statusEl, before);
      bindChips();
      requestAnimationFrame(loop);
    },
    setFilter(css) { if (canvas) canvas.style.filter = css && css !== "none" ? css : ""; },
    /* face data from the other screen (live mode) */
    onRemote(d) {
      const f = Array.isArray(d.f) ? d.f : [];
      remoteFaces = f.map((ff, i) => smooth(ff, remoteFaces.length === f.length ? remoteFaces[i] : null, .7));
      remoteProps = d.p && typeof d.p === "object" ? d.p : {};
      remoteAt = performance.now();
    },
    clearRemote() { remoteFaces = []; remoteProps = {}; },
    /* bake props into a captured frame. who = "local" | "remote" */
    drawOn(x, who, srcW, srcH, dx, dy, dw, dh, mirror, yBias, cssFilter) {
      const local = who === "local";
      if (!local && performance.now() - remoteAt > 1200) return;
      drawFaces(x, local ? localFaces : remoteFaces, local ? mine : remoteProps,
        makeMap(srcW, srcH, dx, dy, dw, dh, mirror, yBias), cssFilter);
    },
    // exposed for testing
    _drawFaces: drawFaces, _makeMap: makeMap,
  };
})();