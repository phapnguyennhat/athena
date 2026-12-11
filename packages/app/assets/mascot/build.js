// Source of the mascot clips. Edit here, then run `node build.js` to regenerate the .json files.
// Coordinates are the drawing's own grid (owl centre x=615, soles y=1180); `root` maps it onto the canvas.
const fs = require('fs');

const C = {
  body: '#FF4D3D', wing: '#D9331F', face: '#FFE6D6', beak: '#FFA21F', feet: '#FF9E1B',
  eye: '#1A0C10', white: '#FFFFFF', mouth: '#C24A05', tongue: '#A30F0B',
  wood: '#F2C14E', woodDark: '#8A5A1E',
  pink: '#D3043F', teal: '#0A9BAA', yellow: '#FDCB17',
};

// ---- shapes ----
const val = (k) => ({ a: 0, k });
const rgb = (h) => [1, 3, 5].map((i) => +(parseInt(h.slice(i, i + 2), 16) / 255).toFixed(4)).concat(1);
const sub = (a, b) => [+(a[0] - b[0]).toFixed(2), +(a[1] - b[1]).toFixed(2)];

// SVG path with absolute M, L, C, Q, Z only.
function paths(d) {
  const out = [];
  let p = null;
  const to = (c1, c2, end) => {
    p.o[p.o.length - 1] = sub(c1, p.v.at(-1));
    p.v.push(end); p.i.push(sub(c2, end)); p.o.push([0, 0]);
  };
  for (const [, cmd, args] of d.matchAll(/([MLCQZ])([^MLCQZ]*)/g)) {
    const n = args.trim().split(/[\s,]+/).filter(Boolean).map(Number);
    const pts = [];
    for (let k = 0; k < n.length; k += 2) pts.push([n[k], n[k + 1]]);
    if (cmd === 'M') { p = { v: [pts[0]], i: [[0, 0]], o: [[0, 0]], c: false }; out.push(p); }
    if (cmd === 'L') pts.forEach((end) => to(p.v.at(-1), end, end));
    if (cmd === 'C') for (let k = 0; k < pts.length; k += 3) to(pts[k], pts[k + 1], pts[k + 2]);
    if (cmd === 'Q') for (let k = 0; k < pts.length; k += 2) {
      const [q, end] = [pts[k], pts[k + 1]], s = p.v.at(-1);
      const mix = (a) => [a[0] + (2 / 3) * (q[0] - a[0]), a[1] + (2 / 3) * (q[1] - a[1])];
      to(mix(s), mix(end), end);
    }
    if (cmd === 'Z') {
      p.c = true;
      const last = p.v.length - 1;
      if (sub(p.v[last], p.v[0]).every((x) => x === 0)) { p.i[0] = p.i[last]; p.v.pop(); p.i.pop(); p.o.pop(); }
    }
  }
  return out.map((k) => ({ ty: 'sh', ks: val(k) }));
}

const tr = () => ({ ty: 'tr', a: val([0, 0]), p: val([0, 0]), s: val([100, 100]), r: val(0), o: val(100) });
const paint = (shapes, fill, stroke, width) => ({ ty: 'gr', it: [
  ...shapes,
  ...(stroke ? [{ ty: 'st', c: val(rgb(stroke)), o: val(100), w: val(width), lc: 2, lj: 2 }] : []),
  ...(fill ? [{ ty: 'fl', c: val(rgb(fill)), o: val(100) }] : []),
  tr(),
] });
const fill = (d, color) => paint(paths(d), color);
const line = (d, color, width) => paint(paths(d), null, color, width);
const solid = (d, color, width) => paint(paths(d), color, color, width);
const oval = (x, y, rx, ry, color) => paint([{ ty: 'el', p: val([x, y]), s: val([rx * 2, ry * 2]) }], color);

// ---- parts of the owl; within a part, later shapes draw on top ----
const parts = {
  body: [fill('M615 408C785 408 895 580 895 765C895 955 780 1072 615 1072C450 1072 338 955 338 765C338 580 445 408 615 408Z', C.body)],
  tufts: [solid('M420 505L398 355L535 425Z M810 505L832 355L695 425Z', C.body, 34)],
  face: [fill('M598 548C560 500 478 492 428 540C372 592 366 696 428 752C478 798 540 806 615 806C700 806 772 790 808 734C850 668 842 576 790 522C732 466 640 486 598 548Z', C.face)],
  belly: [fill('M450 850L505 890L560 842L615 890L670 842L725 890L780 850C780 960 715 1040 615 1040C515 1040 450 960 450 850Z', C.face)],
  eyes: [500, 715].flatMap((x) => [oval(x, 632, 62, 68, C.white), oval(x, 640, 40, 40, C.eye), oval(x + 14, 622, 13, 13, C.white)]),
  happyEyes: [line('M420 660C440 585 525 585 550 668 M662 645C690 560 765 562 790 612', C.eye, 20)],
  beak: [solid('M574 690Q610 668 652 690Q640 728 612 745Q584 728 574 690Z', C.beak, 10)],
  openBeak: [
    fill('M574 682C566 748 600 768 625 752Q646 738 648 712Z', C.mouth),
    oval(605, 735, 22, 15, C.tongue),
    solid('M576 682Q612 660 656 668Q668 702 640 720Q615 735 576 682Z', C.beak, 8),
  ],
  wingRestLeft: [fill('M360 660C300 740 270 860 300 920C320 935 330 915 335 905C335 945 365 955 380 925C390 955 425 945 425 910C440 850 430 740 400 670Z', C.wing)],
  wingRestRight: [fill('M870 660C930 740 960 860 930 920C910 935 900 915 895 905C895 945 865 955 850 925C840 955 805 945 805 910C790 850 800 740 830 670Z', C.wing)],
  wingUpLeft: [fill('M372 640C340 500 330 380 290 376C225 385 165 500 202 668C150 660 118 700 140 738C165 775 205 770 235 762C210 810 240 852 290 842C335 832 370 800 390 770Z', C.wing)],
  wingUpRight: [fill('M862 640C860 470 862 330 897 318C975 330 1030 470 1004 608C1058 578 1100 610 1078 660C1065 690 1035 700 1008 705C1040 735 1012 790 965 782C925 778 885 760 860 735Z', C.wing)],
  // Wing brought up over the eye, for password typing.
  wingCoverLeft: [fill('M350 770C335 650 385 548 485 545C545 542 600 565 612 600C632 610 630 640 606 645C634 660 625 695 595 692C602 722 575 738 548 722C500 740 445 745 405 800C380 820 352 800 350 770Z', C.wing)],
  wingCoverRight: [fill('M880 770C895 650 845 548 745 545C685 542 630 565 618 600C598 610 600 640 624 645C596 660 605 695 635 692C628 722 655 738 682 722C730 740 785 745 825 800C850 820 878 800 880 770Z', C.wing)],
  legs: [line('M545 1050L540 1150 M540 1150L480 1172 M540 1150L545 1180 M540 1150L598 1170 M695 1050L700 1150 M700 1150L642 1170 M700 1150L695 1180 M700 1150L760 1172', C.feet, 26)],
  jumpLegs: [line('M545 1050L515 1150 M515 1150L440 1105 M515 1150L438 1142 M515 1150L535 1178 M740 1045L800 1140 M800 1140L878 1090 M800 1140L890 1135 M800 1140L798 1175', C.feet, 26)],
};

// ---- animation helpers; frames are [[frame, value], ...] ----
const tween = (frames) => ({ a: 1, k: frames.map(([t, s], n) => n === frames.length - 1
  ? { t, s: [].concat(s) }
  : { t, s: [].concat(s), i: { x: [0.6], y: [1] }, o: { x: [0.4], y: [0] } }) });
const hold = (frames) => ({ a: 1, k: frames.map(([t, s]) => ({ t, s: [s], h: 1 })) });
const showBetween = (a, b) => hold([[0, 0], [a, 100], [b, 0]]);
const hideBetween = (a, b) => hold([[0, 100], [a, 0], [b, 100]]);

function clip(name, end, layers) {
  const doc = { v: '5.7.4', nm: name, fr: 60, ip: 0, op: end, w: 512, h: 512, assets: [], layers: [] };
  // `lean` tips everything but the `planted` legs, so the one-piece body never comes apart.
  const upper = layers.lean ? 101 : 1, hips = [615, 1050];
  // layers: [name, part, { a: pivot, p, s, r, o, head, free, planted }], listed top first
  const root = layers.root;
  layers.list.forEach(([nm, part, k = {}], n) => {
    const pivot = k.a || [0, 0];
    doc.layers.push({ ddd: 0, ind: n + 2, ty: 4, nm, ...(k.free ? {} : { parent: k.planted ? 1 : k.head ? 100 : upper }), ip: 0, op: end, st: 0,
      ks: { a: val(pivot), p: k.p || val(pivot), s: k.s || val([100, 100]), r: k.r || val(0), o: k.o || val(100) },
      // Lottie draws the first group on top, so reverse the drawing order.
      shapes: [...part].reverse() });
  });
  if (layers.lean) doc.layers.push({ ddd: 0, ind: 101, ty: 3, nm: 'lean', parent: 1, ip: 0, op: end, st: 0,
    ks: { a: val(hips), p: val(hips), s: val([100, 100]), r: layers.lean.r, o: val(100) } });
  // `head` slides the face to nod or lift it.
  const neck = [615, 760];
  if (layers.head) doc.layers.push({ ddd: 0, ind: 100, ty: 3, nm: 'head', parent: upper, ip: 0, op: end, st: 0,
    ks: { a: val(neck), p: layers.head.p, s: val([100, 100]), r: val(0), o: val(100) } });
  doc.layers.push({ ddd: 0, ind: 1, ty: 3, nm: 'root', ip: 0, op: end, st: 0,
    ks: { a: val([615, 1180]), p: root.p || val([256, 480]), s: root.s || val([40, 40]), r: val(0), o: val(100) } });
  fs.writeFileSync(`${__dirname}/${name}.json`, JSON.stringify(doc) + '\n');
}

// ---- idle: slow breathing, one blink, 3 s loop ----
clip('idle', 180, {
  root: { s: tween([[0, [40, 40]], [90, [40.6, 39.2]], [180, [40, 40]]]) },
  list: [
    ['belly', parts.belly],
    ['beak', parts.beak],
    ['eyes', parts.eyes, { a: [607, 632], s: tween([[0, [100, 100]], [112, [100, 100]], [118, [100, 8]], [126, [100, 100]]]) }],
    ['face', parts.face],
    ['wing-left', parts.wingRestLeft, { a: [385, 680] }],
    ['wing-right', parts.wingRestRight, { a: [845, 680] }],
    ['body', parts.body],
    ['tufts', parts.tufts],
    ['legs', parts.legs],
  ],
});

// ---- cheer: squash, hop, smaller hop, confetti, back to rest, 2 s once ----
const UP = 14, DOWN = 100; // frames where the happy pose replaces the rest pose, and back
const restWing = (d) => tween([[0, 0], [8, -8 * d], [UP, 70 * d], [DOWN, 55 * d], [112, 0]]);
const upWing = (d) => tween([[UP, -20 * d], [26, 8 * d], [36, -8 * d], [48, 6 * d], [60, -6 * d], [74, 0], [90, 0], [DOWN, -20 * d]]);

// [x, y, width, height, angle, colour]: where each piece is at the top of the burst
const confetti = [
  [549, 80, 40, 82, 0, C.pink], [360, 139, 95, 42, 12, C.teal], [765, 108, 78, 36, 40, C.yellow],
  [621, 198, 82, 36, -55, C.teal], [878, 208, 92, 40, -24, C.pink], [241, 264, 86, 38, -45, C.yellow],
  [451, 255, 82, 34, -45, C.pink], [351, 353, 92, 36, 38, C.teal], [760, 328, 96, 40, 16, C.yellow],
].map(([x, y, w, h, angle, color], n) => {
  // free layers live in canvas pixels, not under root
  const at = [(x - 615) * 0.4 + 256, (y - 1180) * 0.4 + 480];
  const [hw, hh] = [w * 0.2, h * 0.2];
  const piece = [fill(`M${-hw} ${-hh}L${hw} ${-hh}L${hw} ${hh}L${-hw} ${hh}Z`, color)];
  const start = 16 + (n % 3) * 2;
  return [`confetti-${n + 1}`, piece, {
    free: true,
    p: tween([[start, [256, 170]], [start + 18, at], [84, [at[0] + (n % 2 ? 10 : -10), at[1] + 40]]]),
    r: tween([[start, angle - 90], [start + 18, angle], [84, angle + (n % 2 ? 120 : -120)]]),
    o: tween([[0, 0], [start - 1, 0], [start + 3, 100], [62, 100], [82, 0]]),
  }];
});

clip('cheer', 120, {
  root: {
    s: tween([[0, [40, 40]], [10, [42.4, 37.2]], [24, [38.4, 42.4]], [34, [40, 40]], [46, [42.4, 37.2]],
      [56, [39, 41.4]], [70, [41.4, 38.6]], [84, [39.6, 40.4]], [96, [40, 40]]]),
    p: tween([[0, [256, 480]], [10, [256, 480]], [28, [256, 430]], [46, [256, 480]], [58, [256, 458]], [70, [256, 480]]]),
  },
  list: [
    ...confetti,
    ['belly', parts.belly],
    ['beak', parts.beak, { o: hideBetween(UP, DOWN) }],
    ['beak-open', parts.openBeak, { o: showBetween(UP, DOWN) }],
    ['eyes', parts.eyes, { a: [607, 632], o: hideBetween(UP, DOWN),
      s: tween([[0, [100, 100]], [8, [100, 100]], [UP, [100, 15]], [DOWN, [100, 15]], [106, [100, 100]]]) }],
    ['eyes-happy', parts.happyEyes, { o: showBetween(UP, DOWN) }],
    ['face', parts.face],
    ['wing-left', parts.wingRestLeft, { a: [385, 680], r: restWing(1), o: hideBetween(UP, DOWN) }],
    ['wing-right', parts.wingRestRight, { a: [845, 680], r: restWing(-1), o: hideBetween(UP, DOWN) }],
    ['body', parts.body],
    ['tufts', parts.tufts],
    ['wing-up-left', parts.wingUpLeft, { a: [380, 710], r: upWing(1), o: showBetween(UP, DOWN) }],
    ['wing-up-right', parts.wingUpRight, { a: [850, 710], r: upWing(-1), o: showBetween(UP, DOWN) }],
    ['legs', parts.legs, { o: hideBetween(UP, 66) }],
    ['legs-jump', parts.jumpLegs, { o: showBetween(UP, 66) }],
  ],
});

// ---- encourage: head tilt, two gentle nods, one-wing wave, 2 s once ----
const HI = 32, BYE = 92; // frames where the right wing is swapped for the raised one, and back
clip('encourage', 120, {
  root: { s: tween([[0, [40, 40]], [14, [40.8, 39]], [28, [40, 40]]]) },
  lean: { r: tween([[0, 0], [18, -6], [92, -6], [110, 0]]) },
  head: {
    p: tween([[0, [615, 760]], [22, [615, 760]], [30, [615, 786]], [40, [615, 760]], [48, [615, 786]], [58, [615, 760]]]),
  },
  list: [
    ['belly', parts.belly],
    ['beak', parts.beak, { head: true }],
    ['eyes', parts.eyes, { head: true, a: [607, 632], o: hideBetween(60, BYE),
      s: tween([[0, [100, 100]], [52, [100, 100]], [60, [100, 15]], [BYE, [100, 15]], [98, [100, 100]]]) }],
    ['eyes-happy', parts.happyEyes, { head: true, o: showBetween(60, BYE) }],
    ['face', parts.face, { head: true }],
    ['wing-left', parts.wingRestLeft, { a: [385, 680] }],
    ['wing-right', parts.wingRestRight, { a: [845, 680], o: hideBetween(HI, BYE),
      r: tween([[0, 0], [20, 0], [HI, -70], [BYE, -70], [106, 0]]) }],
    ['body', parts.body],
    ['tufts', parts.tufts],
    ['wing-up-right', parts.wingUpRight, { a: [850, 710], o: showBetween(HI, BYE),
      r: tween([[HI, 40], [42, 4], [52, 24], [62, 4], [72, 24], [82, 4], [BYE, 40]]) }],
    ['legs', parts.legs, { planted: true }],
  ],
});

// ---- streak: proud puff-up with a flame beside the owl, 2 s once ----
// Canvas pixels, base of the flame at the origin.
const flame = [fill('M2 -108C8 -84 38 -70 38 -38C38 -14 21 0 0 0C-21 0 -38 -14 -38 -38C-38 -54 -30 -64 -22 -72C-20 -60 -14 -54 -8 -52C-14 -74 -8 -94 2 -108Z', C.body)];
const proudWing = (d) => tween([[0, 0], [10, -6 * d], [24, 28 * d], [90, 22 * d], [108, 0]]);

clip('streak', 120, {
  root: {
    s: tween([[0, [40, 40]], [10, [42, 37.6]], [24, [42.8, 43.2]], [34, [42, 41.6]], [90, [42, 41.6]], [102, [39.4, 40.6]], [112, [40, 40]]]),
  },
  head: { p: tween([[0, [615, 760]], [10, [615, 760]], [26, [615, 736]], [90, [615, 736]], [108, [615, 760]]]) },
  list: [
    ['flame', flame, { free: true, p: val([448, 304]),
      // pops in, flickers, leaves
      s: tween([[16, [0, 0]], [28, [118, 118]], [36, [100, 100]], [46, [94, 108]], [56, [104, 96]], [66, [96, 106]], [76, [102, 98]], [88, [100, 100]], [102, [0, 0]]]),
      o: tween([[0, 0], [15, 0], [20, 100], [92, 100], [102, 0]]) }],
    ['belly', parts.belly],
    ['beak', parts.beak, { head: true }],
    ['eyes', parts.eyes, { head: true, a: [607, 632], o: hideBetween(22, 92),
      s: tween([[0, [100, 100]], [16, [100, 100]], [22, [100, 15]], [92, [100, 15]], [100, [100, 100]]]) }],
    ['eyes-happy', parts.happyEyes, { head: true, o: showBetween(22, 92) }],
    ['face', parts.face, { head: true }],
    ['wing-left', parts.wingRestLeft, { a: [385, 680], r: proudWing(1) }],
    ['wing-right', parts.wingRestRight, { a: [845, 680], r: proudWing(-1) }],
    ['body', parts.body],
    ['tufts', parts.tufts],
    ['legs', parts.legs],
  ],
});

// ---- teach: the owl as a teacher, pointing up-left with a wooden ruler, 3 s loop (onboarding) ----
// The ruler is drawn where the raised wing holds it; both swing about the same shoulder so they stay together.
const shoulder = [385, 680];
const ruler = [
  solid('M182 668L214 652L60 262L28 278Z', C.wood, 14),
  line('M170 600L190 591 M150 549L162 544 M130 498L150 490 M110 448L122 443 M90 397L110 389 M70 346L82 341', C.woodDark, 9),
];
const tap = [[0, 0], [30, 0], [40, 9], [50, 0], [60, 9], [70, 0], [180, 0]];
const talk = [[0, 0], [30, 100], [40, 0], [50, 100], [60, 0], [70, 100], [84, 0]];

clip('teach', 180, {
  root: { s: tween([[0, [40, 40]], [90, [40.6, 39.2]], [180, [40, 40]]]) },
  list: [
    ['belly', parts.belly],
    ['beak', parts.beak, { o: hold(talk.map(([t, on]) => [t, 100 - on])) }],
    ['beak-open', parts.openBeak, { o: hold(talk) }],
    ['eyes', parts.eyes, { a: [607, 632], s: tween([[0, [100, 100]], [112, [100, 100]], [118, [100, 8]], [126, [100, 100]]]) }],
    ['face', parts.face],
    ['wing-point', parts.wingRestLeft, { a: shoulder, r: tween(tap.map(([t, d]) => [t, 95 + d])) }],
    ['ruler', ruler, { a: shoulder, r: tween(tap) }],
    ['wing-right', parts.wingRestRight, { a: [845, 680] }],
    ['body', parts.body],
    ['tufts', parts.tufts],
    ['legs', parts.legs],
  ],
});

// ---- cover / uncover: wings over the eyes while a password is typed, 0.6 s once; `cover` holds its last frame ----
const PEEK = 36;
for (const [name, back] of [['cover', false], ['uncover', true]]) {
  // `uncover` is the same motion played backwards.
  const play = (frames) => tween(back ? frames.map(([t, v]) => [PEEK - t, v]).reverse() : frames);
  const rest = back ? showBetween(PEEK - 10, PEEK) : showBetween(0, 10);
  const up = back ? showBetween(0, PEEK - 10) : showBetween(10, PEEK);
  const lift = (d) => play([[0, 0], [10, 60 * d], [PEEK, 60 * d]]);
  const over = (d) => play([[0, 45 * d], [10, 45 * d], [22, -5 * d], [30, 0], [PEEK, 0]]);

  clip(name, PEEK, {
    root: { s: play([[0, [40, 40]], [12, [41.2, 38.8]], [24, [39.6, 40.4]], [PEEK, [40, 40]]]) },
    list: [
      ['belly', parts.belly],
      ['beak', parts.beak],
      ['wing-cover-left', parts.wingCoverLeft, { a: [385, 740], r: over(1), o: up }],
      ['wing-cover-right', parts.wingCoverRight, { a: [845, 740], r: over(-1), o: up }],
      ['eyes', parts.eyes],
      ['face', parts.face],
      ['wing-left', parts.wingRestLeft, { a: [385, 680], r: lift(1), o: rest }],
      ['wing-right', parts.wingRestRight, { a: [845, 680], r: lift(-1), o: rest }],
      ['body', parts.body],
      ['tufts', parts.tufts],
      ['legs', parts.legs],
    ],
  });
}

// ---- chat: the owl while the learner creates a course. `note` writes the question down, `talk` answers, `wait` waits ----
const eyeWhites = [500, 715].map((x) => oval(x, 632, 62, 68, C.white));
const pupils = [500, 715].flatMap((x) => [oval(x, 640, 40, 40, C.eye), oval(x + 14, 622, 13, 13, C.white)]);
// Eyelids can't be tweened over two layers, so a blink squashes whites and pupils together.
const blink = (...at) => tween([[0, [100, 100]], ...at.flatMap((t) => [[t, [100, 100]], [t + 6, [100, 8]], [t + 14, [100, 100]]])]);
const eyeLayers = (look, shut, k = {}) => [
  ['pupils', pupils, { ...k, a: [607, 632], p: look, s: shut }],
  ['eye-whites', eyeWhites, { ...k, a: [607, 632], s: shut }],
];

const pad = [
  solid('M455 840L745 840L745 1055L455 1055Z', C.white, 22),
  line('M455 840L745 840', C.woodDark, 32),
  line('M495 900L705 900 M495 955L705 955 M495 1010L600 1010', C.woodDark, 16),
];
const pencil = [solid('M650 1000L670 958L820 840L852 880L702 998Z', C.wood, 10), fill('M650 1000L670 958L702 998Z', C.eye)];
const scribble = (dx, dy) => tween(Array.from({ length: 13 }, (_, n) => [n * 10, [dx + (n % 2 ? -28 : 0), dy + (n % 4 === 3 ? 14 : 0)]]));

clip('note', 120, {
  root: { s: tween([[0, [40, 40]], [60, [40.5, 39.4]], [120, [40, 40]]]) },
  list: [
    ['wing-left', parts.wingRestLeft, { a: [385, 680], r: val(-22) }],
    ['pencil', pencil, { p: scribble(0, 0) }],
    // follows the pencil
    ['wing-right', parts.wingRestRight, { a: [845, 680], r: tween(Array.from({ length: 13 }, (_, n) => [n * 10, n % 2 ? 28 : 20])) }],
    ['pad', pad],
    ['belly', parts.belly],
    ['beak', parts.beak],
    ...eyeLayers(val([607, 654]), blink(86)),
    ['face', parts.face],
    ['body', parts.body],
    ['tufts', parts.tufts],
    ['legs', parts.legs],
  ],
});

// Beak open on these spans, drawn bigger than in `cheer` so it reads at avatar size.
const words = [[6, 16], [24, 36], [42, 50], [58, 72], [84, 94], [100, 112], [120, 128]];
const mouth = (open) => hold([[0, open ? 0 : 100], ...words.flatMap(([a, b]) => [[a, open ? 100 : 0], [b, open ? 0 : 100]])]);

clip('talk', 150, {
  root: { s: tween([[0, [40, 40]], [14, [40.8, 39.2]], [28, [40, 40]]]) },
  head: { p: tween([[0, [615, 760]], [12, [615, 746]], [30, [615, 764]], [48, [615, 748]], [66, [615, 764]], [92, [615, 746]], [112, [615, 762]], [134, [615, 760]]]) },
  list: [
    ['belly', parts.belly],
    ['beak', parts.beak, { head: true, o: mouth(false) }],
    ['beak-open', parts.openBeak, { head: true, a: [615, 685], s: val([140, 140]), o: mouth(true) }],
    ['eyes', parts.eyes, { head: true, a: [607, 632], s: blink(74) }],
    ['face', parts.face, { head: true }],
    ['wing-left', parts.wingRestLeft, { a: [385, 680], r: tween([[0, 0], [20, 26], [44, 8], [66, 30], [96, 10], [118, 22], [140, 0]]) }],
    ['wing-right', parts.wingRestRight, { a: [845, 680], r: tween([[0, 0], [30, -8], [60, -24], [90, -6], [120, 0]]) }],
    ['body', parts.body],
    ['tufts', parts.tufts],
    ['legs', parts.legs],
  ],
});

const LOOK = [607, 632], ASIDE = [628, 626], DOWNWARD = [607, 650];
clip('wait', 300, {
  root: { s: tween([[0, [40, 40]], [75, [40.6, 39.2]], [150, [40, 40]], [225, [40.6, 39.2]], [300, [40, 40]]]) },
  // curious head tilts, one each way
  lean: { r: tween([[0, 0], [40, 0], [62, 7], [130, 7], [152, 0], [180, 0], [202, -6], [255, -6], [278, 0]]) },
  list: [
    ['belly', parts.belly],
    ['beak', parts.beak],
    ...eyeLayers(tween([[0, LOOK], [46, LOOK], [58, ASIDE], [126, ASIDE], [140, LOOK], [190, LOOK], [202, DOWNWARD], [250, DOWNWARD], [262, LOOK]]), blink(20, 156, 168)),
    ['face', parts.face],
    ['wing-left', parts.wingRestLeft, { a: [385, 680] }],
    ['wing-right', parts.wingRestRight, { a: [845, 680] }],
    ['body', parts.body],
    ['tufts', parts.tufts],
    ['legs', parts.legs, { planted: true }],
  ],
});

// ---- oops: a wrong answer. Head shake with eyes shut, then a sympathetic tilt; never sad. 1.5 s once ----
clip('oops', 90, {
  root: {},
  // The whole body sways; the face only slides a little with it, or it comes off the one-piece body.
  lean: { r: tween([[0, 0], [8, -6], [18, 6], [28, -5], [38, 4], [46, 0], [56, 6], [74, 6], [88, 0]]) },
  head: { p: tween([[0, [615, 760]], [8, [601, 760]], [18, [629, 760]], [28, [603, 760]], [38, [625, 760]], [46, [615, 760]]]) },
  list: [
    ['belly', parts.belly],
    ['beak', parts.beak, { head: true }],
    ['eyes', parts.eyes, { head: true, a: [607, 632], s: tween([[0, [100, 100]], [4, [100, 100]], [10, [100, 10]], [44, [100, 10]], [52, [100, 100]]]) }],
    ['face', parts.face, { head: true }],
    ['wing-left', parts.wingRestLeft, { a: [385, 680], r: tween([[0, 0], [44, 0], [58, 22], [72, 22], [88, 0]]) }],
    ['wing-right', parts.wingRestRight, { a: [845, 680], r: tween([[0, 0], [44, 0], [58, -22], [72, -22], [88, 0]]) }],
    ['body', parts.body],
    ['tufts', parts.tufts],
    ['legs', parts.legs, { planted: true }],
  ],
});

// Self-check of the brief's limits.
const assert = require('assert');
for (const [name, length] of [['idle', 180], ['cheer', 120], ['encourage', 120], ['streak', 120], ['teach', 180], ['cover', PEEK], ['uncover', PEEK], ['note', 120], ['talk', 150], ['wait', 300], ['oops', 90]]) {
  const file = `${__dirname}/${name}.json`;
  assert(fs.statSync(file).size < 50 * 1024, `${name}.json is over 50 KB`);
  assert.strictEqual(JSON.parse(fs.readFileSync(file)).op, length, `${name}.json has the wrong length`);
}
