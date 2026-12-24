'use strict';
{
/* ---------- setup ---------- */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const N = 40000, TAU = Math.PI * 2, R = Math.random;
const root = document.documentElement, stage = $('#stage'), labels = $('#labels');
// links such as #case-floral (used in the CV) open that case over the list of cases
const caseIn = h => { const id = /^#case-(\w+)$/.exec(h)?.[1]; return id && $('#case-' + id) ? id : ''; }, deep = caseIn(location.hash); if (deep) history.replaceState(null, '', '#cases');
const atCase = id => { const s = $(root.classList.contains('std') ? '#s-cases' : '#cases'); scrollTo({ top: s.getBoundingClientRect().top + scrollY, behavior: 'instant' }); openCase(id); };
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const narrow = matchMedia('(max-width:899px)');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
CanvasRenderingContext2D.prototype.roundRect ||= function (x, y, w, h, r) { // iPhones before iOS 16 do not have it
  r = Math.min(r, w / 2, h / 2); this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath();
};

/* ---------- shapes: every shape fills pos (x,y,z) and look (tone, accent, size) ---------- */
const DOT = .0058, ACC = '#f00';
const shape = () => ({ p: new Float32Array(N * 3), c: new Float32Array(N * 3), n: 0 });
function put(s, x, y, z, tone = .8, acc = 0, size = DOT) {
  if (s.n >= N) return;
  const i = s.n++ * 3;
  s.p[i] = x; s.p[i + 1] = y; s.p[i + 2] = z;
  s.c[i] = tone; s.c[i + 1] = acc; s.c[i + 2] = size;
}
function dust(s, y = -.78) { // unused dots rest on the floor
  while (s.n < N) { const a = R() * TAU, r = .25 + 2.1 * Math.sqrt(R()); put(s, Math.cos(a) * r, y - R() * .02, Math.sin(a) * r * .8, .22, 0, .0042); }
}
function shuffle(s) { // so every dot travels, not just the last ones
  const o = Uint32Array.from({ length: N }, (_, i) => i);
  for (let i = N - 1; i > 0; i--) { const j = R() * (i + 1) | 0, t = o[i]; o[i] = o[j]; o[j] = t; }
  const q = shape(); q.n = N; if (s.id) q.id = s.id.map((_, i) => s.id[o[i]]);
  for (let i = 0; i < N; i++) for (let k = 0; k < 3; k++) { q.p[i * 3 + k] = s.p[o[i] * 3 + k]; q.c[i * 3 + k] = s.c[o[i] * 3 + k]; }
  return q;
}
// draw in 2D, get an extruded figure made of dots. White = white dots, red channel only = accent
function drawn(draw, { w = 800, h = 800, depth = .12, bend = 0, count = N, scale = 1.5 } = {}) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const g = cv.getContext('2d', { willReadFrequently: true });
  g.fillStyle = g.strokeStyle = '#fff'; g.lineJoin = g.lineCap = 'round'; draw(g, ACC);
  const d = g.getImageData(0, 0, w, h).data, fill = [], edge = [];
  const on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 40;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (on(x, y)) {
    const k = y * w + x, a = d[k * 4 + 3] / 255;
    if (R() < a) fill.push(k);
    if (!on(x - 1, y) || !on(x + 1, y) || !on(x, y - 1) || !on(x, y + 1)) edge.push(k);
  }
  const s = shape();
  for (let i = 0; i < count; i++) {
    const side = depth && R() < .34, list = side ? edge : fill, k = list[R() * list.length | 0];
    const px = k % w, py = k / w | 0, acc = d[k * 4 + 2] < 128 ? 1 : 0;
    const x = ((px + R()) / w - .5) * scale * w / h, y = (.5 - (py + R()) / h) * scale;
    const z = side ? (R() - .5) * depth : (R() < .7 ? .5 : -.5) * depth;
    put(s, x, y, z - bend * x * x, side ? .55 : z > 0 || !depth ? .95 : .4, acc);
  }
  return s;
}

/* small drawings: the same art is used as an icon and as a figure made of dots */
const line = (g, w, ...pts) => { g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
const disc = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const ring = (g, w, x, y, r, a = 0, b = TAU) => { g.lineWidth = w; g.beginPath(); g.arc(x, y, r, a, b); g.stroke(); };
const body = (g, x, y, k) => { disc(g, x, y - 62 * k, 46 * k); g.beginPath(); g.moveTo(x - 82 * k, y + 100 * k); g.bezierCurveTo(x - 82 * k, y - 20 * k, x + 82 * k, y - 20 * k, x + 82 * k, y + 100 * k); g.closePath(); g.fill(); };
const ART = {
  person: g => { disc(g, 200, 92, 66); g.beginPath(); g.moveTo(66, 372); g.lineTo(66, 300); g.bezierCurveTo(66, 215, 120, 184, 170, 184); g.lineTo(230, 184); g.bezierCurveTo(280, 184, 334, 215, 334, 300); g.lineTo(334, 372); g.closePath(); g.fill(); },
  mentor: g => { body(g, 140, 210, 1.15); body(g, 285, 245, .8); line(g, 20, [235, 92], [335, 92]); line(g, 20, [300, 58], [338, 92], [300, 126]); },
  list: g => { g.lineWidth = 24; g.beginPath(); g.roundRect(80, 50, 240, 300, 26); g.stroke(); for (const y of [130, 200, 270]) { line(g, 20, [118, y], [134, y + 16], [160, y - 16]); line(g, 20, [195, y], [282, y]); } },
  loupe: g => { ring(g, 30, 175, 170, 108); line(g, 42, [258, 255], [335, 335]); line(g, 26, [128, 172], [165, 210], [226, 138]); },
  trend: g => { line(g, 28, [50, 310], [150, 205], [225, 265], [345, 110]); line(g, 28, [250, 95], [352, 95], [352, 200]); },
  chart: g => { line(g, 22, [60, 60], [60, 335], [345, 335]); for (const [x, h] of [[125, 80], [200, 140], [275, 215]]) g.fillRect(x - 24, 312 - h, 48, h); },
  rose: (g, acc) => { // stem and leaves in the accent colour
    const ink = g.fillStyle; g.fillStyle = g.strokeStyle = acc;
    line(g, 26, [400, 430], [392, 560], [410, 740]);
    for (const m of [-1, 1]) { const y = m < 0 ? 600 : 660; g.beginPath(); g.moveTo(402, y); g.bezierCurveTo(402 + m * 60, y - 110, 402 + m * 170, y - 110, 402 + m * 215, y - 95); g.bezierCurveTo(402 + m * 190, y - 10, 402 + m * 100, y + 30, 402, y); g.fill(); }
    g.fillStyle = g.strokeStyle = ink; g.globalAlpha = .22; g.beginPath(); g.moveTo(400, 452); g.bezierCurveTo(200, 440, 175, 250, 235, 150); g.bezierCurveTo(300, 175, 350, 110, 400, 70); g.bezierCurveTo(450, 110, 500, 175, 565, 150); g.bezierCurveTo(625, 250, 600, 440, 400, 452); g.fill(); g.globalAlpha = 1; g.lineWidth = 24; g.stroke();
    g.beginPath(); g.moveTo(238, 155); g.bezierCurveTo(250, 330, 340, 400, 400, 450); g.moveTo(562, 155); g.bezierCurveTo(550, 330, 460, 400, 400, 450); g.stroke();
    g.beginPath(); g.moveTo(300, 235); g.bezierCurveTo(300, 130, 500, 130, 500, 235); g.bezierCurveTo(500, 330, 345, 330, 345, 245); g.bezierCurveTo(345, 180, 450, 180, 450, 240); g.bezierCurveTo(450, 280, 395, 280, 398, 245); g.stroke();
  },
  playset: (g, acc) => {
    line(g, 30, [130, 180], [560, 180]); line(g, 30, [165, 180], [85, 660]); line(g, 30, [165, 180], [245, 660]); line(g, 30, [525, 180], [445, 660]); line(g, 30, [525, 180], [560, 660]);
    line(g, 18, [116, 480], [214, 480]); line(g, 18, [138, 340], [194, 340]); line(g, 22, [455, 600], [553, 600]); line(g, 22, [475, 480], [545, 480]); line(g, 22, [498, 340], [535, 340]);
    g.strokeStyle = g.fillStyle = acc; line(g, 14, [300, 190], [292, 500]); line(g, 14, [395, 190], [403, 500]); g.fillRect(270, 494, 156, 32);
    g.lineWidth = 40; g.beginPath(); g.moveTo(545, 225); g.bezierCurveTo(610, 420, 640, 600, 745, 650); g.stroke();
  },
  knife: (g, acc) => {
    g.save(); g.translate(400, 400); g.rotate(-.62); g.translate(-400, -400);
    g.beginPath(); g.moveTo(330, 345); g.lineTo(640, 345); g.bezierCurveTo(720, 350, 765, 390, 790, 420); g.bezierCurveTo(690, 470, 520, 478, 330, 468); g.closePath(); g.globalAlpha = .4; g.fill(); g.globalAlpha = 1; g.lineWidth = 20; g.stroke(); line(g, 12, [350, 432], [690, 432]);
    line(g, 34, [318, 315], [318, 498]); g.strokeStyle = g.fillStyle = acc; g.lineWidth = 22; g.beginPath(); g.roundRect(20, 352, 280, 112, 44); g.stroke(); for (const x of [95, 160, 225]) disc(g, x, 408, 20); g.restore();
  },
  vehicle: (g, acc) => {
    g.lineWidth = 26; g.beginPath(); g.moveTo(60, 540); g.lineTo(60, 400); g.lineTo(215, 375); g.lineTo(300, 235); g.lineTo(690, 235); g.lineTo(735, 380); g.lineTo(745, 540); g.closePath(); g.globalAlpha = .16; g.fill(); g.globalAlpha = 1; g.stroke();
    g.lineWidth = 18; g.beginPath(); g.moveTo(275, 372); g.lineTo(334, 278); g.lineTo(450, 278); g.lineTo(450, 372); g.closePath(); g.stroke(); g.strokeRect(495, 278, 150, 94); line(g, 18, [472, 240], [472, 535]); line(g, 18, [500, 425], [545, 425]); line(g, 18, [330, 425], [375, 425]);
    for (const x of [205, 605]) { g.globalCompositeOperation = 'destination-out'; disc(g, x, 545, 96); g.globalCompositeOperation = 'source-over'; g.strokeStyle = g.fillStyle = acc; ring(g, 34, x, 545, 66); disc(g, x, 545, 20); }
  }
};
const ROLE = [ // the main work first, mentoring last
  { art: 'loupe', name: 'Audits', at: [-.62, .47, .1] }, { art: 'list', name: 'Strategy', at: [.62, .47, -.1] },
  { art: 'trend', name: 'Scaling', at: [.72, -.24, .16] }, { art: 'chart', name: 'Reports', at: [-.72, -.24, -.1] }, { art: 'mentor', name: 'Mentoring', at: [0, -.62, .1] }
];

const make = {
  portrait() {
    const raw = Uint8Array.from(atob(window.PORTRAIT), c => c.charCodeAt(0)), a = new Int16Array(raw.buffer), s = shape();
    for (let i = 0; i < N; i++) { const t = a[3 * N + i]; put(s, a[i] / 16000, a[N + i] / 16000, a[2 * N + i] / 16000, (t & 255) / 255, t >> 8, .0056); }
    return s;
  },
  face() { return get('portrait'); },
  feed() { // a wall of product cards
    const s = drawn(g => {
      const w = 1000, h = 1000, cols = 5, rows = 4, cw = w / cols, ch = h / rows, m = 14;
      const art = [
        (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); },
        (x, y, r) => { g.fillRect(x - r * .22, y - r, r * .44, r * .5); g.beginPath(); g.roundRect(x - r * .5, y - r * .45, r, r * 1.45, r * .22); g.fill(); },
        (x, y, r) => { g.beginPath(); g.lineWidth = r * .42; g.arc(x, y, r * .74, 0, TAU); g.stroke(); },
        (x, y, r) => { g.beginPath(); g.moveTo(x - r, y - r * .7); g.lineTo(x - r * .4, y - r); g.lineTo(x + r * .4, y - r); g.lineTo(x + r, y - r * .7); g.lineTo(x + r * .72, y - r * .2); g.lineTo(x + r * .52, y - r * .3); g.lineTo(x + r * .52, y + r); g.lineTo(x - r * .52, y + r); g.lineTo(x - r * .52, y - r * .3); g.lineTo(x - r * .72, y - r * .2); g.closePath(); g.fill(); },
        (x, y, r) => { g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r, y - r * .3); g.lineTo(x, y + r); g.lineTo(x - r, y - r * .3); g.closePath(); g.fill(); }];
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const x = c * cw + m, y = r * ch + m, W = cw - 2 * m, H = ch - 2 * m;
        g.globalAlpha = 1; g.lineWidth = 3; g.beginPath(); g.roundRect(x, y, W, H, 14); g.stroke();
        g.globalAlpha = .75; art[(c * 2 + r * 3) % 5](x + W / 2, y + H * .33, W * .21);
        g.globalAlpha = 1; g.fillRect(x + 14, y + H * .66, W - 28, 7); g.fillRect(x + 14, y + H * .74, (W - 28) * (.45 + .4 * ((c * 7 + r * 5) % 4) / 4), 7);
        g.fillStyle = ACC; g.beginPath(); g.roundRect(x + 14, y + H * .84, W * .36, 16, 8); g.fill(); g.fillStyle = '#fff';
      }
    }, { w: 1000, h: 1000, depth: 0, bend: -.3, scale: 1.75 });
    for (let i = 0; i < N; i++) s.c[i * 3 + 2] = .0052;
    return s;
  },
  funnel() { // people fall in at the top, dollars drop out at the bottom
    const s = shape(), M = 16, EACH = 760, L = M * EACH;
    const man = pose => (g) => { // simple pictogram, arms and legs differ per pose
      const [al, ar, ll, lr] = pose; g.beginPath(); g.arc(200, 78, 46, 0, TAU); g.fill(); g.lineWidth = 78; g.beginPath(); g.moveTo(200, 175); g.lineTo(200, 262); g.stroke();
      g.lineWidth = 34; for (const [x, y, a, d] of [[170, 160, al, 108], [230, 160, ar, 108], [182, 270, ll, 122], [218, 270, lr, 122]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(a) * d, y + Math.cos(a) * d); g.stroke(); }
    };
    const bill = g => { g.lineWidth = 15; g.beginPath(); g.roundRect(14, 100, 372, 200, 20); g.stroke(); g.font = '800 178px "Funnel Display",Arial,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', 200, 206); for (const x of [66, 334]) { g.beginPath(); g.arc(x, 200, 13, 0, TAU); g.fill(); } };
    const art = [man([-2.5, 2.5, -.35, .35]), man([-1.5, 2.6, -.7, .2]), man([-2.7, 1.3, -.15, .75]), bill].map(f => drawn(f, { w: 400, h: 400, depth: 0, count: EACH, scale: 1 }).p);
    const seed = Array.from({ length: M }, (_, k) => ({ a: (k >> 1) * 2.4 + R() * .3 + k % 2, r: .75 + .25 * R(), turn: (R() < .5 ? -1 : 1) * (.5 + R()), lag: R() * .02, kind: art[k % 2 ? 3 : k / 2 % 3] }));
    // even figures are people, odd ones are dollars
    s.live = { n: L, move(t, yaw) {
      const cy = Math.cos(-yaw), sy = Math.sin(-yaw);
      for (let k = 0; k < M; k++) {
        const q = seed[k], paid = k % 2, u = ((t * (paid ? .23 : .17) + (k >> 1) / (M / 2) + q.lag) % 1 + 1) % 1; let x, y, z, size, tone, tilt, flip = 1;
        if (!paid) { // drift down, then get pulled around the rim and into the neck
          const v = u * u * .35 + u * .65, pull = clamp((u - .42) / .58, 0, 1), a = q.a - yaw + pull * pull * 5, d = q.r * (.4 * (1 - pull * pull) + .02);
          x = Math.cos(a) * d; z = Math.sin(a) * d; y = 1.02 - 1 * v; size = .3 * (1 - .72 * pull * pull); tone = Math.min(1, u * 9) * clamp((1 - u) * 7, 0, 1); tilt = Math.sin(t * 1.3 + q.a) * .35 + pull * q.turn * 2.4;
        } else { // speed up while falling and flutter like paper
          const a = q.a - yaw, d = .02 + .42 * u * q.r; x = Math.cos(a) * d; z = Math.sin(a) * d * .6; y = -.3 - .3 * u - .42 * u * u; size = .1 + .19 * Math.min(1, u * 2.6); tone = Math.min(1, u * 12) * clamp((1 - u) * 6, 0, 1);
          tilt = Math.sin(t * 2.1 + q.a * 3) * .5; flip = .35 + .65 * Math.abs(Math.cos(t * 1.7 + q.a));
        }
        const ct = Math.cos(tilt) * size, st = Math.sin(tilt) * size;
        for (let i = k * EACH * 3, e = i + EACH * 3, m = 0; i < e; i += 3, m += 3) {
          const px = q.kind[m] * flip, py = q.kind[m + 1], X = px * ct - py * st;
          s.p[i] = x + X * cy; s.p[i + 1] = y + px * st + py * ct; s.p[i + 2] = z - X * sy; s.c[i] = tone; s.c[i + 1] = paid; s.c[i + 2] = .0062 * (.5 + size * 1.7);
        }
      }
    } };
    s.n = L; s.live.move(0, 0);
    const rad = v => v < .24 ? .085 : .085 + .47 * Math.pow((v - .24) / .76, 1.12), y = v => -.3 + .72 * v;
    for (const v of [1, .74, .48, .24, 0]) for (let i = 0; i < (v === 1 ? 2200 : 1100); i++) { const a = R() * TAU, w = rad(v) + (R() - .5) * .012; put(s, Math.cos(a) * w, y(v) + (R() - .5) * .012, Math.sin(a) * w, 1); }
    while (s.n < 39200) {
      const v = Math.pow(R(), .62), arm = (R() * 14 | 0) / 14 * TAU, a = arm + (1 - v) * 4.2 + (R() - .5) * (R() < .7 ? .13 : .5), w = rad(v) * (1 + (R() - .5) * .03);
      put(s, Math.cos(a) * w, y(v), Math.sin(a) * w, .35 + .45 * R());
    }
    dust(s, -.98); return s;
  },
  team() { // the lead in the middle, the five things the role covers around
    const s = shape(); s.id = new Uint8Array(N).fill(99);
    const lead = drawn(ART.person, { w: 400, h: 400, depth: .09, count: 7000, scale: .62 }).p;
    for (let i = 0; i < 7000; i++) put(s, lead[i * 3], lead[i * 3 + 1] + .1, lead[i * 3 + 2], .75 + .25 * R(), 1);
    ROLE.forEach((n, k) => {
      const from = s.n, [x, y, z] = n.at, pic = drawn(ART[n.art], { w: 400, h: 400, depth: .035, count: 3000, scale: .25 }).p;
      for (let i = 0; i < 3000; i++) put(s, x + pic[i * 3], y + pic[i * 3 + 1], z + .03 + pic[i * 3 + 2], .95);
      for (let i = 0; i < 1500; i++) { const a = R() * TAU, r = .185 + (R() - .5) * .012; put(s, x + Math.cos(a) * r, y + Math.sin(a) * r, z + (R() - .5) * .05, .8); }
      s.id.fill(k, from, s.n);
      const d = Math.hypot(x, y - .1), a = (x ? .33 : .44) / d, b = 1 - .2 / d;
      for (let i = 0; i < 420; i++) { const t = a + (b - a) * (i / 420); put(s, x * t, .1 + (y - .1) * t, z * t, .5, 0, .005); }
    });
    dust(s, -.95); return s;
  },
  tag() { // price tag with rewritten title lines
    return drawn((g) => {
      g.save(); g.translate(400, 400); g.rotate(-.32); g.translate(-400, -400);
      g.globalAlpha = .11; g.beginPath(); g.moveTo(250, 80); g.lineTo(550, 80); g.lineTo(660, 210); g.lineTo(660, 740); g.lineTo(140, 740); g.lineTo(140, 210); g.closePath(); g.fill();
      g.globalAlpha = 1; g.lineWidth = 16; g.stroke();
      g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(400, 185, 44, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over';
      g.lineWidth = 12; g.beginPath(); g.arc(400, 185, 46, 0, TAU); g.stroke();
      g.fillRect(205, 330, 390, 30); g.fillRect(205, 390, 390, 30); g.fillRect(205, 450, 250, 30);
      g.fillStyle = ACC; g.beginPath(); g.roundRect(205, 560, 250, 100, 26); g.fill(); g.restore();
    }, { depth: .16, scale: 1.65 });
  },
  prompt() { // a prompt window
    return drawn((g) => {
      g.globalAlpha = .08; g.beginPath(); g.roundRect(60, 150, 680, 500, 34); g.fill();
      g.globalAlpha = 1; g.lineWidth = 14; g.stroke();
      g.beginPath(); g.moveTo(60, 232); g.lineTo(740, 232); g.lineWidth = 8; g.stroke();
      for (const x of [112, 150, 188]) { g.beginPath(); g.arc(x, 192, 12, 0, TAU); g.fill(); }
      g.lineWidth = 34; g.beginPath(); g.moveTo(140, 330); g.lineTo(225, 400); g.lineTo(140, 470); g.stroke();
      g.fillRect(300, 315, 360, 22); g.fillRect(300, 365, 280, 22); g.fillRect(300, 415, 330, 22); g.fillRect(300, 465, 200, 22);
      g.fillStyle = ACC; g.fillRect(300, 530, 110, 62);
    }, { depth: .14, scale: 1.75 });
  },
  shield() {
    return drawn((g) => {
      g.beginPath(); g.moveTo(400, 70); g.bezierCurveTo(500, 150, 600, 170, 690, 170); g.bezierCurveTo(700, 430, 620, 630, 400, 740); g.bezierCurveTo(180, 630, 100, 430, 110, 170); g.bezierCurveTo(200, 170, 300, 150, 400, 70); g.closePath();
      g.globalAlpha = .15; g.fill(); g.globalAlpha = 1; g.lineWidth = 26; g.stroke();
      g.strokeStyle = ACC; g.lineWidth = 58; g.beginPath(); g.moveTo(265, 405); g.lineTo(365, 505); g.lineTo(550, 300); g.stroke();
    }, { depth: .2, scale: 1.6 });
  },
  wave() { // 200 x 200 = the same 40,000 dots
    const s = shape();
    for (let i = 0; i < 200; i++) for (let k = 0; k < 200; k++) put(s, (i / 199 - .5) * 7.4, 0, (k / 199 - .5) * 5.6, .62, 0, .0068);
    return s;
  }
};

/* cases: 1 dot = $100 (or 1 qualified lead) */
const BARS = {
  floral: { caps: ['May 2025', 'May-Jun 2026'], v: [[486, '$48.6K'], [2602, '$260K'], [329, '$32.9K'], [5126, '$513K']], unit: 'White: ad spend. Green: revenue. 1 dot = $100' },
  playset: { caps: ['H1 2024', 'H1 2026'], v: [[376, '$37.6K'], [5938, '$594K'], [1265, '$126.5K'], [21654, '$2.17M']], unit: 'White: ad spend. Green: revenue. 1 dot = $100' },
  knives: { caps: ['April 2026', 'Jun 1-16, 2026'], v: [[51, '$5.1K'], [176, '$17.6K'], [49, '$4.9K'], [409, '$40.9K']], unit: 'White: ad spend. Green: revenue. 1 dot = $100' },
  vehicles: { caps: ['Before', 'After'], v: [null, [123, '123'], null, [331, '331']], unit: 'Green: qualified leads. 1 dot = 1 lead' }
};
const FLOOR = -.62, SLOT = [-.72, -.36, .3, .66];
function bars(id) {
  const b = BARS[id], s = shape(), w = .29, max = Math.max(...b.v.map(v => v ? v[0] : 0)), n = Math.ceil(Math.cbrt(max * w / 1.3)), g = w / n;
  b.top = b.v.map((v, j) => {
    if (!v) return 0;
    for (let i = 0; i < v[0]; i++) {
      const a = i % n, c = (i / n | 0) % n, l = i / (n * n) | 0;
      put(s, SLOT[j] + (a - (n - 1) / 2) * g, FLOOR + (l + .5) * g, (c - (n - 1) / 2) * g, 1, j % 2, Math.min(g * .56, .024));
    }
    return FLOOR + Math.ceil(v[0] / (n * n)) * g;
  });
  dust(s, FLOOR - .02); return s;
}
const cache = {};
const get = k => cache[k] ||= k.startsWith('case-') ? shuffle(bars(k.slice(5))) : k === 'portrait' || k === 'face' || k === 'funnel' ? make[k]() : shuffle(make[k]());

/* where each figure sits: x,y in half-screens, s scale, base turn, spin per second, wave height */
const POSE = {
  portrait: { a: .42, x: 0, y: .405, s: 1.06, m: [0, .55, .68], ry: 0, rx: 0, spin: 0, sway: .26, turn: .32 },
  face: { a: .48, x: .46, y: .0, s: 2.3, m: [0, .5, 1.35], ry: -.12, rx: 0, spin: 0, sway: .26, turn: .32 },
  feed: { x: .46, y: .02, s: .86, m: [0, .49, .44], ry: -.42, rx: .06, spin: 0, sway: .25 },
  funnel: { x: .48, y: -.045, s: .8, m: [0, .47, .42], ry: 0, rx: .36, spin: -.55, sway: .1 },
  team: { x: .455, y: .04, s: .85, m: [0, .54, .43], ry: 0, rx: .04, spin: 0, sway: .42 },
  tag: { x: .48, y: .02, s: .92, ry: -.45, rx: .05, spin: 0, sway: .4 },
  prompt: { x: .48, y: .02, s: .92, ry: -.45, rx: .08, spin: 0, sway: .4 },
  shield: { x: .48, y: .02, s: .92, ry: -.45, rx: .05, spin: 0, sway: .4 },
  wave: { x: 0, y: -0.99, s: 1, m: [0, .5, .8], ry: 0, rx: .2, spin: 0, sway: .06, wave: 1 },
  case: { x: .5, y: .05, s: .92, m: [0, .53, .44], ry: -.2, rx: .16, spin: 0, sway: .22 }
};

/* ---------- WebGL ---------- */
const gl = stage.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' });
const VS = `attribute vec3 p;attribute vec3 c;uniform vec4 u;uniform vec4 r;uniform vec3 v;uniform float t,w;varying vec4 k;
void main(){vec3 q=p;q.y-=v.z;float h=sin(q.x*1.7+t*.9)*.5+sin(q.z*2.3-t*.7+q.x*.6)*.5;q.y+=h*.17*w;
float tone=c.x*mix(1.,.45+.55*h+.2,w);
q=vec3(q.x*r.y+q.z*r.x,q.y,q.z*r.y-q.x*r.x);q=vec3(q.x,q.y*r.w-q.z*r.z,q.y*r.z+q.z*r.w);
q*=u.z;float d=4.6-q.z;float s=4.6/d;gl_Position=vec4((q.x*s)/u.w+u.x,q.y*s+u.y,0.,1.);
if(d<.3)gl_Position=vec4(2.,2.,0.,1.);
float px=c.z*u.z*s*v.x;gl_PointSize=max(px,v.y);
float fade=clamp(px/v.y,.25,1.);
k=vec4(mix(vec3(.945,.94,.92),vec3(0.584,0.839,0.271),c.y),clamp(tone,.0,1.)*fade*clamp(1.+q.z*.35,.3,1.15));}`;
const FS = `precision mediump float;varying vec4 k;void main(){vec2 d=gl_PointCoord-.5;float a=smoothstep(.5,.36,length(d))*min(k.a,1.);gl_FragColor=vec4(k.rgb*a,a);}`;
let prog, U = {}, posBuf, colBuf;
function initGL() {
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; };
  prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
  gl.bindAttribLocation(prog, 0, 'p'); gl.bindAttribLocation(prog, 1, 'c'); gl.linkProgram(prog); gl.useProgram(prog);
  for (const n of 'urvtw') U[n] = gl.getUniformLocation(prog, n);
  const buf = (i, a) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, a, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 0, 0); return b; };
  posBuf = buf(0, P); colBuf = buf(1, C);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);
}

/* ---------- motion ---------- */
const P = new Float32Array(N * 3), V = new Float32Array(N * 3), C = new Float32Array(N * 3), K = new Float32Array(N);
for (let i = 0; i < N; i++) K[i] = 22 + 46 * R();       // each dot has its own spring
let target = null, scene = '', caseId = 'floral', tab = 'tag', awake = true, loose = 0, liveAge = 0, time = 0, spin = 0, W = 1, H = 1, dpr = 1;
const cam = { a: 0, x: 0, y: 0, s: 1, ry: 0, rx: 0, w: 0 }, ptr = { x: 0, y: 0, sx: 0, sy: 0 };

const poseOf = k => { const q = POSE[k.startsWith('case-') ? 'case' : k]; if (!narrow.matches) return { ...q, y: q.wave && (H < 760 || W < 1200) ? -1.13 : q.y, x: q.x * clamp(.72 + W / H * .16, .9, 1.04) + (W < 1200 && q === POSE.case ? .07 : 0), s: q.s * (q.x > .3 ? clamp(W / H / 1.6, .55, 1) : 1) * (W < 1200 && q === POSE.case ? .8 : 1) };
  const [x, y, m] = q.m || [0, .5, .52], fit = Math.min(1, W / H / .52); return { ...q, x, y, ry: k === 'face' ? 0 : q.ry, s: q.m ? m * (k === 'portrait' || k === 'wave' ? 1 : fit) : m * fit }; };

/* ---------- one figure pours into the next, driven by scrolling: first screen to Merchant Center ---------- */
const CHAIN = ['portrait', 'feed', 'funnel', 'team', 'tag'], link = k => CHAIN.indexOf(k === 'prompt' || k === 'shield' ? 'tag' : k);
const mixed = shape(), DRIFT = new Float32Array(N * 3), LUCK = new Float32Array(N);
for (let i = 0; i < N; i++) { LUCK[i] = R(); const w = R() < .7 ? .13 : .34; for (let k = 0; k < 3; k++) DRIFT[i * 3 + k] = (R() + R() + R() - 1.5) * w; }
let flow = null, plan = null; // plan: what the scroll position asks for. flow: what the dots are doing
const ease = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
const ranks = s => { // 0 = lowest dot of the figure, 1 = highest
  if (s.h) return s.h; const o = Uint32Array.from({ length: N }, (_, i) => i).sort((a, b) => s.p[a * 3 + 1] - s.p[b * 3 + 1]), h = s.h = new Float32Array(N);
  for (let i = 0; i < N; i++) h[o[i]] = .88 * i / N + .12 * R(); return h;
};
function arrive(k) { flow = null; scene = k; target = get(k); awake = true; liveAge = 0; spin %= TAU; labels.classList.toggle('on', k === 'team'); if (k === 'team') roleLabels(); }
function advance(dt) {
  if (!plan) return;
  const { a, b, g } = plan, near = g < .5 ? a : b;
  if (!flow) {
    if (scene === near && (g === 0 || g === 1)) return;
    const from = link(scene), to = link(near);
    if (calm.matches || from < 0 || to < 0) return show(near);
    if (g > 0 && g < 1 && (scene === a || scene === b)) flow = { a, b, v: scene === a ? 0 : 1 };
    else if (Math.abs(from - to) === 1) flow = to > from ? { a: scene, b: near, v: 0 } : { a: near, b: scene, v: 1 };
    else return show(near);
    if (spin > Math.PI || spin < -Math.PI) spin = Math.atan2(Math.sin(spin), Math.cos(spin));
    labels.classList.remove('on'); liveAge = 1; target = mixed;
  }
  let goal, hurry = 1;
  if (a === flow.a && b === flow.b) goal = g;
  else { // the page is already further on: finish this step, then take the next one
    const to = link(near), lo = link(flow.a), hi = link(flow.b); hurry = 1.7;
    if (near === flow.a) goal = 0; else if (near === flow.b) goal = 1;
    else if (to === hi + 1) goal = 1; else if (to >= 0 && to === lo - 1) goal = 0; else return show(near);
  }
  const step = dt * hurry / 1.5; flow.v += clamp(goal - flow.v, -step, step); awake = true;
  if (flow.v === goal && (goal === 0 || goal === 1)) return arrive(goal ? flow.b : flow.a);
  pour();
}
function pour() { // top of the old figure leaves first, circles around as a stream, builds the new one from the bottom
  const A = get(flow.a), B = get(flow.b), v = flow.v, hA = ranks(A), hB = ranks(B), T = mixed.p, Q = mixed.c, mid = cam.a, turn = time * .5;
  if (A.live) A.live.move(time, rot[0]); if (B.live) B.live.move(time, rot[0]);
  for (let n = 0, i = 0; n < N; n++, i += 3) {
    const go = .4 * (1 - hA[n]), end = .6 + .4 * hB[n], s = (v - go) / (end - go);
    if (s <= 0) { for (let k = i; k < i + 3; k++) { T[k] = A.p[k]; Q[k] = A.c[k]; } continue; }
    if (s >= 1) { for (let k = i; k < i + 3; k++) { T[k] = B.p[k]; Q[k] = B.c[k]; } continue; }
    const out = ease(s / .38), into = ease((s - .6) / .4), ang = 1.1 + s * 6.9 + turn, rad = .4 + .42 * Math.sin(s * Math.PI);
    const x = Math.cos(ang) * rad + DRIFT[i], y = mid + .78 - 1.56 * s + DRIFT[i + 1], z = Math.sin(ang) * rad + DRIFT[i + 2], f = out * (1 - into), wa = (1 - out) * (1 - into);
    T[i] = A.p[i] * wa + x * f + B.p[i] * into; T[i + 1] = A.p[i + 1] * wa + y * f + B.p[i + 1] * into; T[i + 2] = A.p[i + 2] * wa + z * f + B.p[i + 2] * into;
    Q[i] = A.c[i] * wa + (.3 + .6 * LUCK[n] * LUCK[n]) * f + B.c[i] * into; Q[i + 1] = A.c[i + 1] * wa + (LUCK[n] > .8 ? 1 : 0) * f + B.c[i + 1] * into; Q[i + 2] = A.c[i + 2] * wa + .0052 * f + B.c[i + 2] * into;
  }
}
const poseNow = () => { // while pouring, the camera is between the two figures as well
  if (!flow) return poseOf(scene); const p = poseOf(flow.a), q = poseOf(flow.b), u = ease(flow.v), o = {};
  for (const [k, d] of [['x', 0], ['y', 0], ['s', 1], ['ry', 0], ['rx', 0], ['a', 0], ['wave', 0], ['sway', 0], ['turn', 1.2]]) o[k] = (p[k] ?? d) + ((q[k] ?? d) - (p[k] ?? d)) * u;
  o.spin = flow.v < .15 ? p.spin : flow.v > .85 ? q.spin : 0; return o;
};

function show(k, instant) {
  if (scene === k && !flow && !instant) return;
  flow = null;
  const first = !scene; scene = k; target = get(k); awake = true; spin = spin % TAU; if (spin > Math.PI) spin -= TAU; if (spin < -Math.PI) spin += TAU;
  labels.classList.toggle('on', k.startsWith('case-') || k === 'team');
  if (k.startsWith('case-')) drawLabels(k.slice(5)); else if (k === 'team') roleLabels();
  liveAge = 0; target.live && target.live.move(time, rot[0]);
  if (calm.matches && !first) stage.animate([{ opacity: 0 }, { opacity: 1 }], 200);
  if (instant || calm.matches) { P.set(target.p); C.set(target.c); V.fill(0); Object.assign(cam, { w: 0 }, pick(poseOf(k))); return; }
  if (first) { // dots fly in from all around and settle into the portrait
    for (let i = 0; i < N; i++) { const a = R() * TAU, r = 1.4 + R() * 2.2, j = i * 3; P[j] = Math.cos(a) * r; P[j + 1] = (R() - .5) * 3.4; P[j + 2] = Math.sin(a) * r; C[j] = 0; C[j + 1] = target.c[j + 1]; C[j + 2] = target.c[j + 2]; }
    Object.assign(cam, pick(poseOf(k)));
  } else for (let i = 0; i < N * 3; i += 3) { const a = R() * TAU, f = .5 + R() * 1.1; V[i] += Math.cos(a) * f; V[i + 1] += (R() - .5) * f; V[i + 2] += Math.sin(a) * f; }
}
const pick = q => ({ x: q.x, y: q.y, s: q.s, ry: q.ry, rx: q.rx, w: q.wave || 0, a: q.a || 0 });

function shatter(cx, cy) { // cx, cy in -1..1 screen space
  if (!target || calm.matches) return;
  const asp = W / H, ox = (cx - cam.x) * asp / cam.s, oy = (cy - cam.y) / cam.s + cam.a;
  for (let i = 0; i < N * 3; i += 3) {
    const dx = P[i] - ox, dy = P[i + 1] - oy, d = Math.hypot(dx, dy) + .05, f = (1.1 + 3.6 * R()) * Math.exp(-d * .75), a = R() * TAU, u = R() * 2 - 1, q = Math.sqrt(1 - u * u), g = .5 + 1.1 * R();
    V[i] += dx / d * f + q * Math.cos(a) * g; V[i + 1] += dy / d * f + u * g; V[i + 2] += (R() * 2.6 - .6) * f + q * Math.sin(a) * g;
  }
  loose = 1.25; awake = true;
}

function step(dt) {
  const T = target.p, Q = target.c, held = loose > 0; loose -= dt; liveAge = held ? 0 : liveAge + dt;
  if (flow && !held) { // follow the stream closely
    const near = 1 - Math.exp(-dt * 15 * clamp(liveAge / .7, .06, 1)), slow = Math.exp(-dt * 7);
    for (let i = 0; i < N * 3; i++) { P[i] += (T[i] - P[i]) * near + V[i] * dt; V[i] *= slow; C[i] += (Q[i] - C[i]) * near; }
    return upload();
  }
  const L = target.live && !calm.matches ? target.live.n : 0, grip = clamp((liveAge - .5) / .9, 0, 1); if (L) target.live.move(time, rot[0]);
  const drag = Math.exp(-dt * (held ? 1.5 : 7.2)), mix = 1 - Math.exp(-dt * 5); let e = 0;
  for (let n = 0, i = 0; n < N; n++, i += 3) {
    const k = held ? .5 : K[n] * dt;
    const s = held ? k * dt : k;
    let vx = (V[i] + (T[i] - P[i]) * s) * drag, vy = (V[i + 1] + (T[i + 1] - P[i + 1]) * s) * drag, vz = (V[i + 2] + (T[i + 2] - P[i + 2]) * s) * drag;
    V[i] = vx; V[i + 1] = vy; V[i + 2] = vz;
    P[i] += vx * dt; P[i + 1] += vy * dt; P[i + 2] += vz * dt;
    C[i] += (Q[i] - C[i]) * mix; C[i + 1] += (Q[i + 1] - C[i + 1]) * mix; C[i + 2] += (Q[i + 2] - C[i + 2]) * mix;
    if (n < L) { // moving figures: the spring hands over to exact placement
      if (grip) { const g = grip * grip; for (let k = i; k < i + 3; k++) { P[k] += (T[k] - P[k]) * g; V[k] *= 1 - g; C[k] += (Q[k] - C[k]) * g; } }
    } else e += vx * vx + vy * vy + vz * vz;
  }
  if (!held && e / N < 1e-7 && (!L || grip === 1)) { P.set(T); C.set(Q); V.fill(0); awake = false; }
  upload();
}
function liveStep() { // everything else has settled: touch only the moving figures
  const k = target.live.n * 3; target.live.move(time, rot[0]); P.set(target.p.subarray(0, k)); C.set(target.c.subarray(0, k));
  gl.bindBuffer(gl.ARRAY_BUFFER, posBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, P.subarray(0, k)); gl.bindBuffer(gl.ARRAY_BUFFER, colBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, C.subarray(0, k));
}
function upload() { gl.bindBuffer(gl.ARRAY_BUFFER, posBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, P); gl.bindBuffer(gl.ARRAY_BUFFER, colBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, C); }

function view(dt) {
  const q = poseNow(), m = calm.matches ? 1 : 1 - Math.exp(-dt * 4.2);
  ptr.sx += (ptr.x - ptr.sx) * m; ptr.sy += (ptr.y - ptr.sy) * m;
  for (const k of ['x', 'y', 's', 'ry', 'rx']) cam[k] += (q[k] - cam[k]) * m;
  cam.w += ((q.wave || 0) - cam.w) * m; cam.a += ((q.a || 0) - cam.a) * m;
  if (!calm.matches) { time += dt; q.spin ? spin += q.spin * dt : spin += -spin * m; }
  const idle = calm.matches || drag.on ? 0 : touch && !q.turn ? Math.sin(time * .6) * .4 : Math.sin(time * .5) * .12;
  if (!drag.on && performance.now() > drag.hold) drag.x -= drag.x * Math.min(1, dt * 3); // faces front again
  drag.max = q.wave ? .15 : q.turn || 1.2;
  return [cam.ry + spin + drag.x + (ptr.sx + idle) * q.sway, cam.rx + ptr.sy * q.sway * .35];
}
let touch = matchMedia('(hover:none)').matches, rot = [0, 0];
const drag = { x: 0, on: false, hold: 0, max: .6, far: 0, px: 0, id: 0, raw: 0 }; // a finger turns the figure
function draw() {
  const [a, b] = rot;
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.uniform4f(U.u, cam.x, cam.y, cam.s, W / H); gl.uniform4f(U.r, Math.sin(a), Math.cos(a), Math.sin(b), Math.cos(b));
  gl.uniform3f(U.v, H * dpr * .5 * 1.12, 1.25 * Math.min(dpr, 1.6), cam.a); gl.uniform1f(U.t, time); gl.uniform1f(U.w, cam.w);
  gl.drawArrays(gl.POINTS, 0, N);
}
const project = (x, y, z) => {
  const sa = Math.sin(rot[0]), ca = Math.cos(rot[0]), sb = Math.sin(rot[1]), cb = Math.cos(rot[1]);
  let X = x * ca + z * sa, Z = z * ca - x * sa, Y = y * cb - Z * sb; Z = (y * sb + Z * cb) * cam.s;
  const s = 4.6 / (4.6 - Z); return [(X * cam.s * s / (W / H) + cam.x + 1) / 2 * W, (1 - (Y * cam.s * s + cam.y)) / 2 * H];
};
let counted = false;
function drawLabels(id) {
  get('case-' + id); const b = BARS[id];
  labels.replaceChildren(...b.v.map((v, j) => { if (!v) return null; const e = document.createElement('span'); e.textContent = v[1]; e.at = [SLOT[j], b.top[j] + .06, 0, 1]; if (j % 2) e.className = 'rev'; return e; }).filter(Boolean),
    ...b.caps.map((t, j) => { const e = document.createElement('span'); e.className = 'cap'; e.textContent = t; e.at = [(SLOT[j * 2] + SLOT[j * 2 + 1]) / 2, FLOOR - .1, .2, 0]; if (!b.v[0]) e.at[0] = SLOT[j * 2 + 1]; return e; }));
  $('#unit').textContent = b.unit; if (running && !counted) { counted = true; for (const e of labels.children) if (e.at[3]) count(e, 600); }
}
function roleLabels() {
  const tag = (t, c, at) => { const e = document.createElement('span'); e.textContent = t; e.className = c; e.at = [...at, 0]; return e; };
  labels.replaceChildren(tag('Senior PPC', 'rev', [0, -.23, 0]), ...ROLE.map(n => tag(n.name, 'role', [n.at[0], n.at[1] - .2, n.at[2]])));
}
function mark(k) { // hovering a line of text lights up its figure
  if (scene !== 'team' || flow) return; for (let i = 0; i < N; i++) if (target.id[i] < 99) target.c[i * 3 + 1] = target.id[i] === k ? 1 : 0; ROLE.forEach((_, n) => labels.children[n + 1]?.classList.toggle('hot', n === k)); awake = true;
}
/* numbers run up to their value; the final text is already in the page */
function count(el, ms = 1100) {
  const full = el.dataset.full ||= el.textContent, m = full.match(/^(.*?)([\d,]*\.?\d+)([^\d]*)$/); if (!m || calm.matches) return;
  const to = +m[2].replace(/,/g, ''), dec = (m[2].split('.')[1] || '').length, t0 = performance.now(), id = el.run = {};
  const tick = t => { if (el.run !== id) return; const u = clamp((t - t0) / ms, 0, 1), v = to * (1 - Math.pow(1 - u, 4)); el.textContent = u === 1 ? full : m[1] + v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + m[3]; if (u < 1) requestAnimationFrame(tick); };
  tick(t0); setTimeout(() => { if (el.run === id) { el.run = null; el.textContent = full; } }, ms + 400);
}
function placeLabels() { for (const e of labels.children) { const [x, y] = project(e.at[0], e.at[1], e.at[2]); e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,${e.at[3] ? '-100%' : '0'})`; } }

/* slow device: draw fewer pixels instead of dropping frames */
let paceAt = 0, paceN = 0, limit = 9;
function pace(now) {
  if (!paceAt || now - paceAt > 4000) { paceAt = now; paceN = 0; return; }
  if (++paceN === 60) { const ms = (now - paceAt) / 60; if (ms > 26 && dpr > 1) { limit = Math.max(1, dpr * .72); size(); } paceAt = 0; }
}
let last = 0, running = false;
function frame(now) {
  if (!running) return;
  const dt = Math.min(.033, (now - last) / 1000 || .016); last = now;
  try {
    advance(dt); if (awake) step(dt); else if (target.live && !calm.matches) liveStep();
    pace(now);
    rot = view(dt); draw(); if (labels.classList.contains('on')) placeLabels();
  } catch (err) { return flat(err); }
  requestAnimationFrame(frame);
}
const flat = err => { console.warn(err); setView(true, true); $('.view').hidden = true; }; // 3D cannot run here: show the Standard view
function run(on) { on = on && !root.classList.contains('std') && !document.hidden && !$('dialog[open]'); if (on && !running) { running = true; paceAt = 0; last = performance.now(); requestAnimationFrame(frame); } else if (!on) running = false; }
function size() {
  W = innerWidth; H = stage.clientHeight || innerHeight; dpr = Math.min(devicePixelRatio || 1, narrow.matches ? 2 : 1.75, limit);
  stage.width = W * dpr; stage.height = H * dpr; gl && gl.viewport(0, 0, stage.width, stage.height);
}

/* ---------- page ---------- */
const sections = $$('main>section'), links = $$('.rail a'), stops = links.map(a => $(a.hash)), fillBar = $('.rail i');
let at = 0;
function sync() {
  const y = scrollY, mid = y + innerHeight * (narrow.matches ? .45 : .5);
  let cur = sections[0]; for (const s of sections) if (s.offsetTop <= mid) cur = s;
  let i = 0; stops.forEach((s, n) => { if (s.offsetTop <= mid) i = n; }); at = i;
  const from = stops[i].offsetTop, to = stops[i + 1] ? stops[i + 1].offsetTop : 0, f = to ? clamp((y - from) / (to - from), 0, 1) : 0;
  fillBar.style.setProperty('--p', (i + f) / 5);
  links.forEach((a, n) => { a.classList.toggle('past', n < i); n === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
  if (!gl || root.classList.contains('std')) return;
  const key = s => s.dataset.scene === 'case' ? 'case-' + caseId : s.id === 'strengths' ? tab : s.dataset.scene, H = innerHeight, [lo, hi] = narrow.matches ? [.58, .99] : [.1, .9];
  plan = { a: key(cur), b: key(cur), g: 0 };
  for (let n = 1; n < sections.length; n++) { // is the next section of the chain coming in?
    const a = key(sections[n - 1]), b = key(sections[n]); if (link(a) < 0 || link(b) < 0) continue;
    const u = (y - sections[n].offsetTop + H) / H; if (u > 0 && u < 1) plan = { a, b, g: clamp((u - lo) / (hi - lo), 0, 1) };
  }
  if (!scene) show(plan.g < .5 ? plan.a : plan.b);
}

// next screen: smooth. Further away: jump, or every figure on the way would rebuild itself
$$('a[href^="#"]:not([data-view])').forEach(a => a.addEventListener('click', () => { const n = stops.indexOf($(a.hash)); if (n < 0 || Math.abs(n - at) < 2) return; root.style.scrollBehavior = 'auto'; setTimeout(() => root.style.scrollBehavior = '', 80); }));

const tabs = $$('[role=tab]');
function pickTab(b, focus) {
  tab = b.id.slice(4); tabs.forEach(t => { const on = t === b; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; $('#' + t.getAttribute('aria-controls')).hidden = !on; });
  if (focus) b.focus(); sync();
}
tabs.forEach((b, i) => { b.onclick = () => pickTab(b); b.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); pickTab(tabs[(i + d + 3) % 3], true); } }; });

const rows = $$('[data-case]');
function pickCase(id) { caseId = id; rows.forEach(r => r.classList.toggle('on', r.dataset.case === id)); sync(); }
/* the phone's Back button or swipe closes a case instead of leaving the site */
const depth = () => history.state?.sheet || 0, deeper = n => { if (depth() < n) try { history.pushState({ sheet: n }, ''); } catch { } };
addEventListener('popstate', () => { const n = depth(); if (n < 2 && $('#zoom').open) $('#zoom').close(); if (n < 1) $$('dialog[open]').forEach(d => d.close()); });
const openCase = id => { pickCase(id); const d = $('#case-' + id); d.showModal(); deeper(1); d.scrollTop = 0; run(false); figure($('canvas.fig', d), d); d.classList.remove('live'); void d.offsetWidth; d.classList.add('live'); };
/* icons and the turning figure at the top of a case, both from ART */
const plainArt = (cv, name) => { const g = cv.getContext('2d'); g.setTransform(cv.width / 800, 0, 0, cv.height / 800, 0, 0); g.clearRect(0, 0, 800, 800); g.fillStyle = g.strokeStyle = '#f0efeb'; g.lineJoin = g.lineCap = 'round'; ART[name](g, '#95d645'); };
$$('canvas.ico').forEach(c => plainArt(c, c.dataset.art));
const figs = {};
function figure(cv, d) {
  const n = 7000, name = cv.dataset.art, f = figs[name] ||= drawn(ART[name], { depth: .13, count: n, scale: 1.95 }), k = Math.min(devicePixelRatio || 1, 2), w = cv.width = cv.clientWidth * k, h = cv.height = cv.clientHeight * k, g = cv.getContext('2d');
  const from = Float32Array.from({ length: n * 3 }, () => (R() - .5) * 5), wait = Float32Array.from({ length: n }, () => R() * .5), t0 = performance.now(), dot = Math.max(1.6, h * .0058);
  let seen = true, going = true;
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !going) { going = true; requestAnimationFrame(paint); } }); io.observe(cv);
  const paint = t => {
    if (!d.open) return io.disconnect(); if (!seen) { going = false; return; } const T = (t - t0) / 1000, a = calm.matches ? -.35 : Math.sin(T * .7) * .75 - .1, sa = Math.sin(a), ca = Math.cos(a); g.clearRect(0, 0, w, h);
    for (const acc of [0, 1]) { g.fillStyle = acc ? '#95d645' : '#f0efeb';
      for (let i = 0; i < n; i++) { const j = i * 3; if ((f.c[j + 1] > .5) !== !!acc) continue; const u = calm.matches ? 1 : clamp((T - wait[i]) / .9, 0, 1), e = 1 - Math.pow(1 - u, 4), x = from[j] + (f.p[j] - from[j]) * e, y = from[j + 1] + (f.p[j + 1] - from[j + 1]) * e, z = from[j + 2] + (f.p[j + 2] - from[j + 2]) * e, Z = z * ca - x * sa, q = 3.4 / (3.4 - Z); g.globalAlpha = f.c[j] * clamp(.75 + Z * .5, .3, 1); g.fillRect(w / 2 + (x * ca + z * sa) * q * h * .5, h / 2 - y * q * h * .5, dot * q, dot * q); } }
    if (!calm.matches) requestAnimationFrame(paint);
  };
  requestAnimationFrame(paint);
}
$$('#senior .list li, #senior .also').forEach((li, k) => { li.onpointerenter = () => mark(k); li.onpointerleave = () => mark(-1); });
rows.forEach(r => { r.onpointerenter = e => e.pointerType === 'mouse' && pickCase(r.dataset.case); r.onfocus = () => pickCase(r.dataset.case); r.onclick = () => openCase(r.dataset.case); });
rows[0].classList.add('on');
$$('dialog').forEach(d => { d.addEventListener('close', () => { run(true); const n = d.id === 'zoom' ? 2 : 1; if (depth() >= n && (n > 1 || !$('dialog[open]'))) history.back(); }); d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); const n = e.target.closest('[data-next]'); if (n) { // same place, so no sliding
    const m = $('#case-' + n.dataset.next); d.classList.add('swap'); m.classList.add('swap'); d.close(); openCase(n.dataset.next); setTimeout(() => [d, m].forEach(x => x.classList.remove('swap')), 60); } }); });
$$('[data-zoom]').forEach(a => a.onclick = e => { e.preventDefault(); const z = $('#zoom'), im = $('img', z), src = $('img', a); im.src = src.src; im.alt = src.alt; z.showModal(); deeper(2); });

$('#copy').onclick = async e => { const b = $('span', e.currentTarget); try { await navigator.clipboard.writeText($('.mail').textContent); b.textContent = 'Copied'; } catch { getSelection().selectAllChildren($('.mail')); b.textContent = 'Selected, press copy'; } setTimeout(() => b.textContent = 'Copy email', 2000); };

// Standard view: a short white resume at #standard, for people who only want the facts
function setView(std, keep) {
  root.classList.toggle('std', std); $$('[data-view]').forEach(a => (a.dataset.view === 'std') === std ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  $('meta[name=theme-color]').content = std ? '#ffffff' : '#161616';
  if (std) return run(false), keep || scrollTo({ top: 0, behavior: 'instant' });
  size(); sync(); run(true); if (!keep) scrollTo({ top: $('main>' + (location.hash || '#intro'))?.offsetTop || 0, behavior: 'instant' });
}
addEventListener('hashchange', () => { const id = caseIn(location.hash); if (id) { history.replaceState(null, '', root.classList.contains('std') ? '#standard' : '#cases'); $$('dialog[open]').forEach(d => d.close()); return atCase(id); } const s = location.hash === '#standard'; if (s !== root.classList.contains('std')) setView(s); });
// Cases and Contact work in both views: in Standard view they lead to its own sections
$$('[data-go]').forEach(a => a.addEventListener('click', e => { if (!root.classList.contains('std')) return; e.preventDefault(); const s = $('#s-' + a.dataset.go); s.scrollIntoView(); s.focus({ preventScroll: true }); }));
$$('[data-open]').forEach(b => b.onclick = () => openCase(b.dataset.open));
addEventListener('click', e => { if (drag.far > 8 || root.classList.contains('std') || e.target.closest('a,button,dialog,.panel p,.panel li,.panel h2,.panel h3,.foot *')) return; if (String(getSelection())) return; shatter(e.clientX / W * 2 - 1, 1 - e.clientY / H * 2); });
addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || touch) return; ptr.x = e.clientX / W * 2 - 1; ptr.y = e.clientY / H * 2 - 1; }, { passive: true });
// sideways swipe on the picture turns it; up and down still scrolls the page (touch-action in the css)
addEventListener('pointerdown', e => { drag.far = 0; if (drag.on || e.pointerType === 'mouse' || root.classList.contains('std') || e.target.closest('.panel,.foot,.top,.rail,dialog')) return; drag.on = true; drag.id = e.pointerId; drag.px = e.clientX; drag.raw = drag.max * Math.atanh(clamp(drag.x / drag.max, -.98, .98)); });
addEventListener('pointermove', e => { if (!drag.on || e.pointerId !== drag.id) return; const d = e.clientX - drag.px; drag.px = e.clientX; drag.far += Math.abs(d); drag.raw += d / W * 2.4; drag.x = drag.max * Math.tanh(drag.raw / drag.max); /* stiffer the further it goes */ }, { passive: true });
for (const t of ['pointerup', 'pointercancel', 'blur']) addEventListener(t, e => { if (drag.on && (t === 'blur' || e.pointerId === drag.id)) { drag.on = false; drag.hold = performance.now() + 1500; } });
// iPhone: without a handler on the page itself a tap on the picture sends no click, and buttons show no pressed state
$('main').addEventListener('click', () => {}); document.addEventListener('touchstart', () => {}, { passive: true });
addEventListener('scroll', sync, { passive: true });
addEventListener('resize', () => { size(); sync(); if (gl) run(true); });
root.addEventListener('pointerleave', () => { ptr.x = ptr.y = 0; }); // the cursor left the page: face front
document.addEventListener('visibilitychange', () => run(true));
let was; addEventListener('beforeprint', () => { was = root.classList.contains('std'); setView(true, true); }); addEventListener('afterprint', () => was || setView(false, true));

try {
  if (!gl || !window.PORTRAIT) throw Error('no 3D');
  size(); initGL(); setView(root.classList.contains('std'), true);
  stage.addEventListener('webglcontextlost', e => { e.preventDefault(); run(false); });
  stage.addEventListener('webglcontextrestored', () => { initGL(); run(true); });
  // prepare the other figures while the page is idle, so scrolling never waits
  const queue = ['feed', 'funnel', 'team', 'tag', 'prompt', 'shield', 'wave', ...Object.keys(BARS).map(k => 'case-' + k)];
  const later = window.requestIdleCallback || (f => setTimeout(f, 60)), warm = () => { const k = queue.shift(); if (k) { cache[k] ? CHAIN.includes(k) && ranks(cache[k]) : get(k); later(warm); } };
  setTimeout(() => later(warm), 1200); for (const k of CHAIN) queue.push(k); // second pass: the order in which dots leave
} catch (err) { flat(err); }

if (deep) atCase(deep);

window.__site = { scene: () => scene, cpu() { advance(.001); step(.001); }, turn: () => rot[0], settle(k) { show(k || (plan ? plan.g < .5 ? plan.a : plan.b : scene), true); upload(); Object.assign(cam, pick(poseOf(scene))); rot = view(0); draw(); placeLabels(); }, stop() { running = false; }, flow: () => flow && { ...flow }, step(t, n) { for (let i = 0; i < n; i++) { advance(t); if (awake) step(t); else if (target.live) liveStep(); rot = view(t); } draw(); placeLabels(); }, shatter };
}
