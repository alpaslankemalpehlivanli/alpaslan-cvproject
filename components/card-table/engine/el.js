import { IM, tex, LITE } from "./lib.js";
import { SUITS } from "./data.js";
// Eldeki dört kart: her işaret, o bölümün içeriğine açılan bir pencere
const P = {
  kupa: ["#8f1b2c", "#3c0713", "#b4303f"],
  maca: ["#2c1c52", "#0e0820", "#4a3286"],
  sinek: ["#12543c", "#04211a", "#1d7a57"],
  karo: ["#21408f", "#081638", "#3559b8"]
};
const gold = (c, x, y, x2, y2) => {
  const g = c.createLinearGradient(x, y, x2, y2);
  [[0, "#fff0b8"], [.22, "#d9a441"], [.45, "#fbe39a"], [.62, "#a86f1f"], [.82, "#f0c768"], [1, "#8d5a17"]].forEach(([p, k]) => g.addColorStop(p, k));
  return g;
};
const box = (c, im, sx, sy, sw, sh, x, y, w, h) => {
  const W = im.width * sw,
    H = im.height * sh,
    k = Math.max(w / W, h / H),
    a = w / k,
    b = h / k;
  c.drawImage(im, im.width * sx + (W - a) / 2, im.height * sy + (H - b) / 2, a, b, x, y, w, h);
};
const poly = (c, p) => {
  c.beginPath();
  p.forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b));
  c.closePath();
};
const HS = LITE ? .75 : 1;
export const handTex = (k, suit) => tex(714 * HS, 1000 * HS, c0 => {
  const c = c0,
    W = 714,
    H = 1000;
  c.imageSmoothingQuality = "high";
  c.scale(HS, HS);
  const S = SUITS[k],
    [a, b, l] = P[k],
    X = W / 2,
    Y = k == "karo" ? 555 : 545,
    R = k == "karo" ? 325 : k == "sinek" ? 285 : 282;
  let g = c.createRadialGradient(X, Y, 40, X, Y, 760);
  g.addColorStop(0, l);
  g.addColorStop(.4, a);
  g.addColorStop(1, b);
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  // ışın ve ince oyma
  c.save();
  c.translate(X, Y);
  c.strokeStyle = "#ffe2a014";
  c.lineWidth = 2;
  for (let i = 0; i < 72; i++) {
    c.rotate(Math.PI / 36);
    c.beginPath();
    c.moveTo(0, 250);
    c.lineTo(0, i % 2 ? 900 : 620);
    c.stroke();
  }
  c.strokeStyle = "#ffe2a01c";
  for (let r = 330; r < 760; r += 44) {
    c.beginPath();
    for (let t = 0; t <= 360; t++) {
      const q = t * Math.PI / 180,
        d = r + 12 * Math.sin(q * 24);
      c[t ? "lineTo" : "moveTo"](Math.cos(q) * d, Math.sin(q) * d);
    }
    c.stroke();
  }
  c.restore();
  // yaldız çerçeve, köşeleri çentikli
  const fr = (m, n, w) => {
    c.beginPath();
    for (const [i, [x, y, sx, sy]] of [[m, m, 1, 1], [W - m, m, -1, 1], [W - m, H - m, -1, -1], [m, H - m, 1, -1]].entries()) {
      const p = [[x, y + sy * n], [x + sx * n, y + sy * n], [x + sx * n, y]];
      (i % 2 ? p.reverse() : p).forEach(([q, r], j) => c[i || j ? "lineTo" : "moveTo"](q, r));
    }
    c.closePath();
    c.lineWidth = w;
    c.strokeStyle = gold(c, 0, 0, W, H);
    c.stroke();
  };
  fr(24, 34, 9);
  fr(42, 34, 2.5);
  // ad
  c.textAlign = "left";
  let z = 122;
  do {
    c.font = `${z}px "Rozha One"`;
    z -= 2;
  } while (c.measureText(S.n).width > 468);
  c.shadowColor = "#0009";
  c.shadowBlur = 14;
  c.shadowOffsetY = 6;
  c.fillStyle = gold(c, 70, 80, 560, 200);
  c.fillText(S.n, 74, 178);
  c.shadowColor = "transparent";
  c.shadowBlur = c.shadowOffsetY = 0;
  // pencere
  const win = () => {
    suit(c, S.g, X, Y, R, "#0000");
  };
  c.save();
  c.shadowColor = "#000c";
  c.shadowBlur = 46;
  c.shadowOffsetY = 18;
  suit(c, S.g, X, Y, R, "#140a06");
  c.restore();
  c.save();
  win();
  c.clip();
  if (k == "maca") {
    const L = [["mag", .06, .34, .24, .62], ["ilkey", .3, .02, .4, .9], ["toa", .36, .2, .28, .62], ["demo2", .62, .42, .38, .58], ["tkey", .34, .22, .32, .74]],
      w = R * 2 / 5;
    L.forEach(([im, x, y, q, h], i) => {
      const x0 = X - R + i * w;
      c.save();
      poly(c, [[x0 + 26, Y - R], [x0 + w + 26, Y - R], [x0 + w - 26, Y + R], [x0 - 26, Y + R]]);
      c.clip();
      if (im == "demo2") c.filter = "brightness(2.6)";
      if (im == "tkey") c.filter = "brightness(1.9)";
      box(c, IM[im], x, y, q, h, x0 - 28, Y - R * .86, w + 56, R * 1.72);
      c.restore();
      if (i) {
        c.lineWidth = 7;
        c.strokeStyle = gold(c, x0, Y - R, x0, Y + R);
        c.beginPath();
        c.moveTo(x0 + 26, Y - R);
        c.lineTo(x0 - 26, Y + R);
        c.stroke();
      }
    });
  }
  if (k == "kupa") {
    const C = [X, Y + 4],
      F = [["#101a4a", [[X - R, Y - R * 1.1], [X, Y - R * 1.1], C, [X - R, Y + R * .55]]], ["#ff6a1a", [[X, Y - R * 1.1], [X + R, Y - R * 1.1], [X + R, Y + R * .55], C]], ["#f7b32b", [C, [X + R * 1.1, Y + R * .62], [X, Y + R * 1.1], [X - R * 1.1, Y + R * .62]]]];
    F.forEach(([f, p]) => {
      poly(c, p);
      c.fillStyle = f;
      c.fill();
    });
    c.strokeStyle = "#0c0b0d";
    c.lineWidth = 20;
    c.save();
    poly(c, F[1][1]);
    c.clip();
    for (let i = 0; i < 4; i++) {
      c.beginPath();
      c.moveTo(X + R * (.62 + i * .2), Y - R * 1.05);
      c.quadraticCurveTo(X + R * (.66 + i * .2), Y - R * .3, X + R * (.3 + i * .2), Y + R * .5);
      c.stroke();
    }
    c.restore();
    const lg = (im, x, y, w) => {
      const h = w * im.height / im.width;
      c.drawImage(im, x - w / 2, y - h / 2, w, h);
    };
    lg(IM["l-cwg"], X - R * .5, Y - R * .36, R * .72);
    c.fillStyle = "#fff3df";
    c.fillRect(X + 14, Y - R * .52, R, R * .32);
    lg(IM["l-t1"], X + R * .5, Y - R * .36, R * .8);
    c.fillStyle = "#1c1a17";
    c.textAlign = "center";
    c.font = '900 118px "Sofia Sans Extra Condensed"';
    c.fillText("OSE", X, Y + R * .52);
    c.setLineDash([14, 10]);
    c.lineWidth = 5;
    c.strokeStyle = "#1c1a17aa";
    c.beginPath();
    c.moveTo(X - R * .5, Y + R * .58);
    c.lineTo(X + R * .5, Y + R * .58);
    c.stroke();
    c.setLineDash([]);
    c.lineWidth = 11;
    c.strokeStyle = gold(c, X - R, Y, X + R, Y + R);
    for (const q of [[X, Y - R], [X - R, Y + R * .55], [X + R, Y + R * .55]]) {
      c.beginPath();
      c.moveTo(...C);
      c.lineTo(...q);
      c.stroke();
    }
  }
  if (k == "sinek") {
    c.fillStyle = "#0b2f23";
    c.fillRect(0, 0, W, H);
  }
  if (k == "karo") {
    let q = c.createRadialGradient(X, Y - 40, 20, X, Y, R);
    q.addColorStop(0, "#f3c25b");
    q.addColorStop(1, "#a3361f");
    c.fillStyle = q;
    c.fillRect(0, 0, W, H);
    c.save();
    c.translate(X, Y - 30);
    c.fillStyle = "#fff1b83a";
    for (let i = 0; i < 24; i++) {
      c.rotate(Math.PI / 12);
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(-24, -600);
      c.lineTo(24, -600);
      c.fill();
    }
    c.restore();
    const im = IM.va,
      w = 356;
    c.save();
    const m = w / 760,
      ox = X - 455 * m,
      oy = Y - 172 - 90 * m;
    c.drawImage(im, ox - 171.4 * m, oy + 85.7 * m, 1285.7 * m, 1428.6 * m);
    c.restore();
  }
  g = c.createLinearGradient(0, Y - R, 0, Y + R);
  g.addColorStop(0, "#ffffff2e");
  g.addColorStop(.3, "#ffffff00");
  g.addColorStop(.75, "#0000");
  g.addColorStop(1, "#0007");
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  c.restore();
  win();
  c.lineJoin = "round";
  if (k != "sinek") {
    c.lineWidth = 20;
    c.strokeStyle = "#170c06";
    c.stroke();
    c.lineWidth = 13;
    c.strokeStyle = gold(c, X - R, Y - R, X + R, Y + R);
    c.stroke();
  } else {
    // üç yonca yaprağı, üç madalya
    c.save();
    c.beginPath();
    c.moveTo(X - 34, Y);
    c.lineTo(X + 34, Y);
    c.quadraticCurveTo(X + 34, Y + R * .8, X + R * .38, Y + R);
    c.lineTo(X - R * .38, Y + R);
    c.quadraticCurveTo(X - 34, Y + R * .8, X - 34, Y);
    c.fillStyle = gold(c, X - 90, Y, X + 90, Y + R);
    c.fill();
    c.restore();
    for (const [q, r, n, t, A] of [[-.54, .24, "2.", "200 takım", ["#ffffff", "#aab4c2", "#5b6573"]], [.54, .24, "3.", "50 takım", ["#ffd9b0", "#c67a3e", "#6b3512"]], [0, -.5, "1.", "60 takım", ["#fff3bd", "#eab02f", "#8a5a0c"]]]) {
      const x = X + q * R,
        y = Y + r * R,
        d = R * .48;
      c.save();
      c.shadowColor = "#000b";
      c.shadowBlur = 26;
      c.shadowOffsetY = 10;
      let m = c.createRadialGradient(x - d * .35, y - d * .45, 8, x, y, d * 1.15);
      A.forEach((v, i) => m.addColorStop(i / 2, v));
      c.fillStyle = m;
      c.beginPath();
      c.arc(x, y, d, 0, 7);
      c.fill();
      c.restore();
      c.strokeStyle = A[2] + "cc";
      c.lineWidth = 3;
      c.beginPath();
      c.arc(x, y, d * .86, 0, 7);
      c.stroke();
      c.save();
      c.translate(x, y);
      for (let i = 0; i < 48; i++) {
        c.rotate(Math.PI / 24);
        c.beginPath();
        c.moveTo(0, d * .89);
        c.lineTo(0, d * .97);
        c.stroke();
      }
      c.restore();
      c.textAlign = "center";
      c.fillStyle = "#fff8";
      c.font = `${d * 1.02}px "Rozha One"`;
      c.fillText(n, x + 8, y + d * .27);
      c.fillStyle = "#2a1604";
      c.fillText(n, x + 5, y + d * .24);
      c.font = `900 ${d * .29}px "Sofia Sans Extra Condensed"`;
      c.fillText(t, x, y + d * .6);
    }
  }
  // alt işaretler
  for (const q of [-1, 0, 1]) {
    c.save();
    c.translate(X + q * 62, H - 84);
    suit(c, S.g, 0, 0, q ? 15 : 23, gold(c, -23, -23, 23, 23));
    c.restore();
  }
});
