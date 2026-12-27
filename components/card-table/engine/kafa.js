import { THREE, V, mat, phys, flat, mesh, tex, rng, deform } from "./lib.js";
// Baş: vesikalık fotoğrafın oranlarıyla yontulmuş yüz, ışığı sahneden alır. 1 birim = yarım baş boyu.
const {
    max,
    min,
    abs,
    sqrt,
    exp,
    hypot,
    sin,
    cos,
    atan2,
    PI,
    pow
  } = Math,
  cl = (x, a = 0, b = 1) => max(a, min(b, x)),
  ss = (a, b, x) => {
    x = cl((x - a) / (b - a));
    return x * x * (3 - 2 * x);
  },
  mix = (a, b, k) => a + (b - a) * k,
  G = (x, s) => exp(-(x * x) / (s * s));
const smin = (a, b, k) => {
    const h = max(k - abs(a - b), 0) / k;
    return min(a, b) - h * h * k * .25;
  },
  smax = (a, b, k) => -smin(-a, -b, k);
const ell = (x, y, z, cx, cy, cz, a, b, c) => {
  x -= cx;
  y -= cy;
  z -= cz;
  const k0 = hypot(x / a, y / b, z / c),
    k1 = hypot(x / (a * a), y / (b * b), z / (c * c));
  return k1 < 1e-6 ? -min(a, b, c) : k0 * (k0 - 1) / k1;
};
const cap = (x, y, z, ax, ay, az, bx, by, bz, r1, r2) => {
  const dx = bx - ax,
    dy = by - ay,
    dz = bz - az,
    h = cl(((x - ax) * dx + (y - ay) * dy + (z - az) * dz) / (dx * dx + dy * dy + dz * dz));
  return hypot(x - ax - dx * h, y - ay - dy * h, z - az - dz * h) - mix(r1, r2, h);
};
const nz = (x, y, z) => {
  const s = sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
};
const vn = (x, y, z) => {
  const i = Math.floor(x),
    j = Math.floor(y),
    k = Math.floor(z);
  let r = 0;
  const f = x - i,
    g = y - j,
    h = z - k,
    F = f * f * (3 - 2 * f),
    Q = g * g * (3 - 2 * g),
    H = h * h * (3 - 2 * h);
  for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) r += nz(i + a, j + b, k + c) * (a ? F : 1 - F) * (b ? Q : 1 - Q) * (c ? H : 1 - H);
  return r;
};
const MY = -.535,
  EX = .285,
  EY = .07,
  EZ = .555,
  ER = .158;
const lipY = (x, y) => y - .42 * x * x - .045 * x; // dudak çizgisi: hafif, biraz yana kaçan gülümseme
export function face(x0, y, z) {
  const x = abs(x0);
  let d = ell(x, y, z, 0, .2, -.1, .69, .80, .86);
  d = smin(d, ell(x, y, z, 0, -.20, .14, .575, .74, .575), .25);
  d = smin(d, ell(x, y, z, 0, -.60, .2, .44, .36, .43), .2);
  d = smin(d, cap(x, y, z, .505, -.36, -.05, .20, -.86, .42, .10, .10), .18);
  d = smin(d, ell(x, y, z, 0, -.875, .50, .17, .12, .135), .14);
  d = smin(d, ell(x, y, z, .355, -.155, .475, .19, .15, .165), .17); // elmacık
  d = smin(d, ell(x, y, z, .30, -.40, .46, .15, .16, .13), .16); // yanak dolgunluğu
  d = smin(d, cap(x, y, z, .07, .215, .69, .42, .235, .55, .050, .05), .14);
  d = smax(d, -ell(x, y, z, EX, .050, .83, .175, .115, .17), .11);
  d = smin(d, cap(x, y, z, 0, .13, .705, 0, -.17, .845, .050, .062), .095);
  d = smin(d, ell(x, y, z, 0, -.235, .848, .076, .064, .076), .07);
  d = smin(d, ell(x, y, z, .088, -.262, .765, .044, .046, .072), .055);
  d = smax(d, -ell(x, y, z, .044, -.318, .815, .021, .020, .034), .025);
  d = smin(d, ell(x, y, z, 0, -.50, .595, .22, .16, .145), .13);
  const q = lipY(x0, y);
  d = smax(d, -cap(x, y, z, .125, -.27, .83, .262, -.47, .735, .016, .022), .075); // gülme çizgisi
  d = smin(d, ell(x, q, z, .066, MY + .030, .690, .135, .024, .050), .032);
  d = smin(d, ell(x, q, z, 0, MY - .050, .690, .150, .034, .058), .04);
  d = smax(d, -ell(x, q, z, 0, MY - .004, .775, .215, .0085, .055), .016);
  d = smax(d, -ell(x, q, z, .252, MY - .002, .70, .024, .026, .030), .045); // dudak köşesi
  d = smax(d, -ell(x, y, z, 0, -.415, .785, .020, .055, .035), .035);
  d = smax(d, -ell(x, y, z, 0, -.680, .775, .13, .028, .070), .08);
  return d;
}
const onFace = (x, y) => {
  let z = 1.2;
  for (let s = 0; s < 60; s++) {
    const d = face(x, y, z);
    z -= d * .8;
    if (abs(d) < .0006) break;
  }
  return z;
};
const nrm = (x, y, z, e = .004) => V(face(x + e, y, z) - face(x - e, y, z), face(x, y + e, z) - face(x, y - e, z), face(x, y, z + e) - face(x, y, z - e)).normalize();
// ifade: köşeler ve yanaklar gerçekten yer değiştirir
const smileD = (x, y, z) => {
  const s = x < 0 ? -1 : 1,
    a = abs(x),
    f = ss(.1, .4, z),
    c = G(a - .25, .12) * G(y + .50, .13) * f,
    k = G(a - .37, .16) * G(y + .20, .17) * f;
  return [s * (c * .040 + k * .008), c * .045 + k * .030, c * -.016 + k * .020];
};
const browD = (x, y, z) => {
  const k = G(abs(x) - .27, .24) * G(y - .25, .10) * ss(.1, .4, z);
  return [0, k * .045, 0];
};
// ten rengi: alın sarımsı, yanak ve burun pembe, göz çevresi gölgeli
const H = q => new THREE.Color(q),
  sk = H("#d8a184"),
  lt = H("#e9ba9b"),
  red = H("#cf7a64"),
  dk = H("#a5674f"),
  lip = H("#b5655a"),
  ld = H("#8d4a43"),
  cool = H("#b08a7c"),
  C = new THREE.Color();
const beard = (x, y, z) => {
  const a = abs(x),
    q = lipY(x, y);
  if (z < -.12) return 0;
  const e = (vn(x * 26, y * 26, z * 26) - .5) * .07;
  const yc = mix(-.60, -.14, pow(cl((a - .30) / .30), 1.7)) + e,
    ch = ss(.235, .30, a) * ss(yc + .05, yc - .08, y),
    cn = ss(-.675, -.76, y + e * .5 - .10 * a) * ss(.34, .26, a),
    sp = ss(.055, .02, a) * ss(-.625, -.65, y) * ss(-.80, -.72, y) * .6;
  const mt = -.352 - .55 * a * a,
    mo = ss(.300, .262, a + e * .4) * ss(mt + .012, mt - .035, y) * ss(MY + .050, MY + .066, q) * (1 - .45 * G(a, .026)),
    co = G(a - .283, .034) * ss(-.44, -.50, y);
  return cl(max(ch * .92, cn, sp, mo, co * .8) * ss(-1.10, -.98, y));
};
function skinCol(x, y, z, n) {
  const a = abs(x),
    f = ss(0, .35, z),
    q = lipY(x, y),
    b1 = vn(x * 6 + 3, y * 6, z * 6) - .5;
  C.copy(sk);
  C.lerp(lt, f * cl(.55 * G(a, .32) * G(y - .45, .22) + .7 * G(a, .05) * G(y + .03, .17) + .45 * G(a - .35, .11) * G(y + .03, .07) + .3 * G(a, .1) * G(y + .88, .08)));
  C.lerp(red, f * cl(.42 * G(a - .38, .15) * G(y + .17, .13) + .40 * G(a, .10) * G(y + .25, .07) + .10));
  C.lerp(dk, f * cl(.50 * G(a - .185, .055) * G(y - .075, .10) + .34 * G(a - EX, .15) * G(y + .075, .035) + .28 * G(a - EX, .17) * G(y - .155, .035)));
  C.lerp(cool, .55 * cl(beard(x, y, z) * 1.2));
  const up = MY + .052 * sqrt(max(0, 1 - (a / .232) ** 2)) - .010 * G(a, .03),
    dn = MY - .088 * sqrt(max(0, 1 - (a / .205) ** 2)),
    il = f * ss(.238, .215, a) * ss(-.010, .008, up - q) * ss(-.010, .010, q - dn);
  C.lerp(q > MY ? ld : lip, il * .82);
  C.multiplyScalar(1 + b1 * .05);
  return C;
}
const AO = (p, n) => {
  let o = 0;
  for (const [h, w] of [[.03, 1.1], [.07, .8], [.14, .55], [.26, .32]]) o += w * max(0, h - face(p.x + n.x * h, p.y + n.y * h, p.z + n.z * h)) / h * .42;
  return cl(1 - o, .25, 1);
};
const AW = 2.0,
  Y0 = -1.12,
  Y1 = .92,
  CY = -.12;
const uvOf = (x, y, z) => [.5 + atan2(x, z) / (2 * AW), (y - Y0) / (Y1 - Y0)];
let headG, furG, mapT;
function headGeo() {
  const g = new THREE.SphereGeometry(1, 190, 176),
    p = g.attributes.position,
    U = g.attributes.uv,
    n = p.count,
    c = new Float32Array(n * 3),
    mS = new Float32Array(n * 3),
    mB = new Float32Array(n * 3),
    N = g.attributes.normal,
    P = V();
  for (let i = 0; i < n; i++) {
    const y0 = p.getY(i),
      k = sqrt(max(0, 1 - y0 * y0));
    let a = (U.getX(i) * 2 - 1) * PI;
    const w = abs(a) / PI;
    a *= .36 + .64 * pow(w, 1.35);
    const dx = sin(a) * k,
      dz = cos(a) * k;
    let t = 1.35;
    for (let s = 0; s < 46; s++) {
      const d = face(dx * t, CY + y0 * t, dz * t);
      t -= d * .72;
      if (abs(d) < .0005) break;
    }
    const x = dx * t,
      y = CY + y0 * t,
      z = dz * t,
      m = nrm(x, y, z);
    p.setXYZ(i, x, y, z);
    N.setXYZ(i, m.x, m.y, m.z);
    U.setXY(i, cl(.5 + a / (2 * AW), 0, 1), cl((y - Y0) / (Y1 - Y0)));
    const o = AO(P.set(x, y, z), m),
      q = skinCol(x, y, z, m);
    c.set([q.r * mix(1, o, .72), q.g * mix(1, o, .92), q.b * mix(1, o, .95)], i * 3);
    mS.set(smileD(x, y, z), i * 3);
    mB.set(browD(x, y, z), i * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(c, 3));
  g.morphAttributes.position = [new THREE.BufferAttribute(mS, 3), new THREE.BufferAttribute(mB, 3)];
  g.morphTargetsRelative = true;
  return g;
}
// ince ayrıntılar: kirli sakal, kaş altı, dudak arası, çiller. Beyaz zemin, renkle çarpılır
function faceMap() {
  return tex(1536, 1536, (c, W) => {
    c.fillStyle = "#fff";
    c.fillRect(0, 0, W, W);
    const r = rng(77),
      px = (x, y) => {
        const [u, v] = uvOf(x, y, onFace(x, y));
        return [u * W, (1 - v) * W];
      };
    c.lineCap = "round";
    const dab = (X, Y, R, col) => {
      const g = c.createRadialGradient(X, Y, 0, X, Y, R);
      g.addColorStop(0, col);
      g.addColorStop(1, col.replace(/[\d.]+\)$/, "0)"));
      c.fillStyle = g;
      c.fillRect(X - R, Y - R, 2 * R, 2 * R);
    };
    for (let i = 0; i < 13000; i++) {
      const x = (r() - .5) * 1.24,
        y = -1.04 + r() * .98,
        z = onFace(x, y);
      if (z < 0) continue;
      const b = beard(x, y, z);
      if (r() > b) continue;
      const [X, Y] = px(x, y);
      dab(X, Y, 9 + r() * 9, `rgba(78,52,44,${.17 + .13 * b})`);
    }
    for (let i = 0; i < 24000; i++) {
      const x = (r() - .5) * 1.24,
        y = -1.05 + r() * 1.0,
        z = onFace(x, y);
      if (z < 0) continue;
      const b = beard(x, y, z);
      if (r() > b * 1.1) continue;
      const [X, Y] = px(x, y),
        s = x < 0 ? -1 : 1,
        mo = y > MY + .02 && abs(x) < .31,
        l = 7 + r() * 13;
      c.strokeStyle = `rgba(${34 + r() * 34 | 0},${20 + r() * 18 | 0},${18 + r() * 14 | 0},${.42 + .45 * r() * b})`;
      c.lineWidth = 1.2 + r() * 1.3;
      const dx = mo ? s * (.35 + 2.2 * abs(x)) : s * .15 + (r() - .5) * .7,
        L = hypot(dx, 1);
      c.beginPath();
      c.moveTo(X, Y);
      c.quadraticCurveTo(X + dx / L * l * .4, Y + l * .5 / L, X + dx / L * l, Y + l / L * (mo ? .8 : 1));
      c.stroke();
    }
    // kaşların altı
    for (const s of [-1, 1]) for (let i = 0; i < 520; i++) {
      const u = r(),
        [x, y, th] = browAt(s, u);
      const [X, Y] = px(x, y + (r() - .5) * th * 1.5);
      dab(X, Y, 8 + r() * 5, "rgba(70,44,36,.13)");
    }
    // dudak arası ve köşeler
    const line = (f, w, col) => {
      c.strokeStyle = col;
      for (let i = 0; i < 60; i++) {
        const u = i / 60 * 2 - 1,
          v = (i + 1) / 60 * 2 - 1,
          A = px(u * .228, f(u)),
          B = px(v * .228, f(v));
        c.lineWidth = w * (1 - .55 * u * u);
        c.beginPath();
        c.moveTo(...A);
        c.lineTo(...B);
        c.stroke();
      }
    };
    const ly = u => {
      const x = u * .228;
      return MY - .004 + .42 * x * x + .045 * x + .007 * G(u, .16) - .005 * G(abs(u) - .35, .2);
    };
    line(ly, 11, "rgba(120,62,56,.28)");
    line(ly, 5, "rgba(72,28,28,.75)");
    for (const s of [-1, 1]) {
      const x = s * .236;
      const [X, Y] = px(x, ly(x / .228));
      dab(X, Y, 15, "rgba(96,46,42,.5)");
    }
    for (let i = 0; i < 150; i++) {
      const x = (r() - .5) * .36,
        y = MY + .42 * x * x + .045 * x + (r() < .35 ? .012 + r() * .03 : -.018 - r() * .055),
        [X, Y] = px(x, y);
      c.strokeStyle = `rgba(130,66,60,${.10 + r() * .14})`;
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(X, Y);
      c.lineTo(X + x * 18, Y + 7 + r() * 8);
      c.stroke();
    }
    for (let i = 0; i < 70; i++) {
      const x = (r() - .5) * 1,
        y = -.35 + r() * .85;
      const [X, Y] = px(x, y);
      c.fillStyle = `rgba(150,88,66,${.10 + r() * .2})`;
      c.beginPath();
      c.arc(X, Y, 1 + r() * 1.6, 0, 7);
      c.fill();
    }
  });
}
// kaş yolu: düz başlar, dışa doğru incelerek iner
const browAt = (s, u) => [s * (.090 + .385 * u), .182 + .042 * sin(min(u, .68) / .68 * 1.5708) - .070 * ss(.62, 1, u) + (s > 0 ? .008 : 0), .046 * (1 - .58 * u) * ss(-.10, .14, u)];
// tek parça kıl geometrisi: her kıl üç yüzlü ince koni, ifadeyle birlikte kayar
function hairs(L, w) {
  const P = [],
    N = [],
    K = [],
    mS = [],
    mB = [],
    I = [],
    a = V(),
    b = V(),
    q = V();
  for (const o of L) {
    const s = P.length / 3;
    a.crossVectors(o.d, abs(o.d.y) < .9 ? V(0, 1, 0) : V(1, 0, 0)).normalize();
    b.crossVectors(a, o.d);
    const S = smileD(o.p.x, o.p.y, o.p.z),
      B = browD(o.p.x, o.p.y, o.p.z),
      t = o.t || 1;
    for (let j = 0; j < 4; j++) {
      if (j < 3) {
        const f = j * 2.0944;
        q.copy(o.p).addScaledVector(a, cos(f) * w * o.w).addScaledVector(b, sin(f) * w * o.w);
      } else q.copy(o.p).addScaledVector(o.d, o.l);
      P.push(q.x, q.y, q.z);
      const m = o.n;
      N.push(m.x + a.x * (j < 3 ? cos(j * 2.09) * .5 : 0), m.y, m.z);
      K.push(t, t, t);
      mS.push(...S);
      mB.push(...B);
    }
    I.push(s, s + 1, s + 3, s + 1, s + 2, s + 3, s + 2, s, s + 3);
  }
  const g = new THREE.BufferGeometry(),
    f = (k, A, n) => g.setAttribute(k, new THREE.Float32BufferAttribute(A, n));
  f("position", P, 3);
  f("normal", N, 3);
  f("color", K, 3);
  g.setIndex(I);
  g.morphAttributes.position = [new THREE.Float32BufferAttribute(mS, 3), new THREE.Float32BufferAttribute(mB, 3)];
  g.morphTargetsRelative = true;
  return g;
}
function furGeo() {
  const r = rng(41),
    L = [];
  let t = 0;
  while (L.length < 5200 && t++ < 90000) {
    const x = (r() - .5) * 1.26,
      y = -1.06 + r() * 1.0,
      z = onFace(x, y);
    if (z < -.05) continue;
    const b = beard(x, y, z);
    if (r() > b * b) continue;
    const n = nrm(x, y, z),
      s = x < 0 ? -1 : 1,
      mo = y > MY + .02 && abs(x) < .31;
    L.push({
      p: V(x, y, z).addScaledVector(n, -.003),
      n,
      d: n.clone().multiplyScalar(mo ? .22 : .26).add(V(mo ? s * (.3 + 2 * abs(x)) : s * .12, -1 + r() * .3, .02)).add(V(r() - .5, r() - .5, r() - .5).multiplyScalar(.7)).normalize(),
      l: (mo ? .050 : .046) * (.55 + .8 * r()),
      w: .7 + .6 * r(),
      t: .7 + .7 * r()
    });
  }
  for (const s of [-1, 1]) for (let i = 0; i < 430; i++) {
    const u = pow(r(), .9),
      v = (r() - .5) * 2,
      [x, y0, th] = browAt(s, u),
      y = y0 + v * th,
      z = onFace(x, y),
      n = nrm(x, y, z);
    L.push({
      p: V(x, y, z).addScaledVector(n, -.002),
      n,
      d: V(s * mix(.45, 1, ss(0, .3, u)), mix(.95, -.30, ss(0, .6, u)) - v * .45, .12).addScaledVector(n, .16).normalize(),
      l: .062 * (.7 + .5 * r()) * (1 - .3 * u),
      w: .9 + .5 * r(),
      t: .55 + .6 * r()
    });
  }
  return hairs(L, .0030);
}
// saç: hacimli, dalgalı tutamlar
const SK = [.70, .80, .86],
  SC = [0, .2, -.1],
  onH = (u, h) => V(SC[0] + u.x * (SK[0] + h), SC[1] + u.y * (SK[1] + h), SC[2] + u.z * (SK[2] + h));
const line = (x, z) => {
  const a = abs(x + .02);
  return z > .3 ? .625 - .05 * ss(.12, .4, a) - .30 * ss(.40, .60, a) : mix(.05, .26, ss(.05, .3, z)) - .62 * ss(.0, -.35, z);
};
const vol = (x, y, z) => {
  const top = ss(.35, .95, y),
    fr = ss(-.1, .5, z);
  return .060 + .135 * top + .115 * top * fr + .02 * ss(.2, .5, x);
};
function lockMesh(D) {
  const P = [],
    N = [],
    U = [],
    K = [],
    I = [],
    R = 7,
    T = V(),
    a = V(),
    b = V(),
    q = V(),
    e = V();
  for (const {
    pts,
    nr,
    w,
    tone,
    f = .46,
    tip = .75
  } of D) {
    const base = P.length / 3,
      n = pts.length - 1;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      T.subVectors(pts[min(i + 1, n)], pts[max(i - 1, 0)]).normalize();
      a.crossVectors(T, nr[i]).normalize();
      b.crossVectors(a, T).normalize();
      const W = w * (.55 + .45 * ss(0, .3, t)) * pow(max(0, 1 - pow(t, 3.2)), tip) + .0008;
      for (let k = 0; k <= R; k++) {
        const h = k / R * 2 * PI,
          rd = 1 + .13 * cos(h * 4 + tone * 20) + .05 * cos(h * 7),
          x = cos(h) * W * rd,
          y = sin(h) * W * f * rd;
        q.copy(pts[i]).addScaledVector(a, x).addScaledVector(b, y);
        P.push(q.x, q.y, q.z);
        e.copy(a).multiplyScalar(cos(h) * f * (1 + .5 * cos(h * 4 + tone * 20))).addScaledVector(b, sin(h)).normalize();
        N.push(e.x, e.y, e.z);
        U.push(k / R * 2 + tone * 7, t * 1.2);
        const v = tone * (.42 + .58 * ss(0, .45, t)) * (sin(h) < -.2 ? .6 : 1);
        K.push(v, v, v);
      }
    }
    for (let i = 0; i < n; i++) for (let k = 0; k < R; k++) {
      const p = base + i * (R + 1) + k,
        s = p + R + 1;
      I.push(p, p + 1, s, p + 1, s + 1, s);
    }
  }
  const g = new THREE.BufferGeometry(),
    F = (k, A, m) => g.setAttribute(k, new THREE.Float32BufferAttribute(A, m));
  F("position", P, 3);
  F("normal", N, 3);
  F("uv", U, 2);
  F("color", K, 3);
  g.setIndex(I);
  return g;
}
function hairGeo() {
  const r = rng(2031),
    D = [],
    S = 11;
  const flow = (p, o) => {
    const top = ss(.42, .85, p.y),
      bk = ss(-.15, -.6, p.z),
      side = p.x > 0 ? 1 : -1;
    const up = V(.80, .35, -.30 + .25 * ss(.1, .6, p.z)),
      sd = V(.12 * side, -.62, -.62),
      b = V(.25 * side, -1, -.15);
    return up.multiplyScalar(top * (1 - bk * .8)).add(sd.multiplyScalar((1 - top) * (1 - bk))).add(b.multiplyScalar(bk)).add(o).normalize();
  };
  const grow = (u0, L, w, o) => {
    const pts = [],
      nr = [],
      {
        h0 = .5,
        h1 = 1,
        wave = .5,
        fq = 6,
        ph = 0,
        drop = 0,
        j = V()
      } = o;
    const u = u0.clone();
    for (let i = 0; i <= S; i++) {
      const t = i / S,
        b = onH(u, 0),
        h = vol(b.x, b.y, b.z) * mix(h0, h1, ss(0, .35, t)) * (1 + .16 * sin(ph + t * fq)) - drop * ss(.55, 1, t) - .05 * (1 - ss(0, .12, t));
      pts.push(onH(u, h));
      nr.push(u.clone().multiply(V(1 / SK[0], 1 / SK[1], 1 / SK[2])).normalize());
      const d = flow(b, j);
      d.addScaledVector(u, -d.dot(u)).normalize();
      const c = V().crossVectors(u, d);
      const an = wave * sin(ph + t * fq);
      u.addScaledVector(d.multiplyScalar(cos(an)).addScaledVector(c, sin(an)), L / S).normalize();
    }
    return {
      pts,
      nr,
      w,
      tone: .72 + .55 * r()
    };
  };
  const add = (M, layer, wK, seed) => {
    for (let i = 0; i < M; i++) {
      const y = 1 - 1.5 * (i + .5) / M,
        a = i * 2.39996 + seed,
        k = sqrt(max(0, 1 - y * y)),
        u = V(cos(a) * k, y, sin(a) * k),
        p = onH(u, 0),
        e = p.y - line(p.x, p.z);
      if (e < .0 || p.y < -.55) continue;
      const top = ss(.42, .85, p.y),
        fr = ss(.2, .6, p.z);
      const sh = mix(.34, .95, top) * (.85 + .3 * r());
      D.push(grow(u, sh * (layer == 2 ? 1.05 : .9), mix(.050, .105, top) * wK * (.75 + .5 * r()), {
        h0: [.10, .35, .6][layer],
        h1: [.55, .9, 1.18][layer] * (.88 + .26 * r()),
        wave: mix(.16, .42, top) * (r() < .3 ? -1 : 1),
        fq: mix(3.5, 5.5, r()),
        ph: r() * 1.6,
        drop: .04 * top + .07 * fr * r(),
        j: V(r() - .5, (r() - .5) * .6, r() - .5).multiplyScalar(mix(.30, .42, top))
      }));
    }
  };
  add(240, 0, 1.1, 0);
  add(230, 1, 1, 1.3);
  add(190, 2, .9, 2.1);
  add(170, 2, .34, .7);
  // alna düşen bukleler
  for (const [x, y, l, sx, cr, w] of [[-.30, .70, .30, .10, .055, .030], [-.20, .73, .36, .16, .065, .034], [-.10, .75, .30, -.06, .060, .026], [.02, .75, .25, .10, .045, .028], [-.38, .62, .24, .02, .04, .022], [.22, .70, .22, .14, .04, .026], [-.15, .74, .42, .02, .075, .014], [-.25, .72, .40, .20, .07, .013], [.10, .74, .30, .16, .05, .013]]) {
    const pts = [],
      nr = [],
      ph = r() * 1.2;
    for (let i = 0; i <= S; i++) {
      const t = i / S,
        X = x + sx * t + cr * sin(ph + t * 5.5) * t,
        Y = y - l * t + .02 * sin(t * 9),
        z = onFace(X, min(Y, .86)) + mix(.10, .030, ss(0, .8, t)) + .045 * sin(t * PI);
      pts.push(V(X, Y, z));
      nr.push(V(X * .5, .25, .9).normalize());
    }
    D.push({
      pts,
      nr,
      w,
      tone: .8 + .3 * r(),
      f: .55
    });
  }
  // ince uçuşan teller
  for (let i = 0; i < 170; i++) {
    const a = r() * 6.28,
      y = .25 + .75 * r(),
      k = sqrt(1 - y * y),
      u = V(cos(a) * k, y, sin(a) * k),
      p = onH(u, 0);
    if (p.y < line(p.x, p.z) + .05) continue;
    D.push({
      ...grow(u, .35 + .3 * r(), .0065, {
        h0: .7,
        h1: 1.25 + .3 * r(),
        wave: .8 * (r() - .5) * 2,
        fq: 5 + 3 * r(),
        ph: r() * 3,
        j: V(r() - .5, r() - .2, r() - .5)
      }),
      f: .8
    });
  }
  return lockMesh(D);
}
function scalpGeo() {
  const g = new THREE.SphereGeometry(1, 90, 70),
    p = g.attributes.position,
    u = V();
  for (let i = 0; i < p.count; i++) {
    u.fromBufferAttribute(p, i).normalize();
    const b = onH(u, 0),
      h = b.y - line(b.x, b.z),
      k = h > -.02 ? vol(b.x, b.y, b.z) * .52 * ss(-.02, .18, h) + .004 : -.08,
      q = onH(u, k);
    p.setXYZ(i, q.x, q.y, q.z);
  }
  g.computeVertexNormals();
  return g;
}
// kulak: kıvrımlı yüzey
function earGeo() {
  const nr = 26,
    nt = 60,
    P = [],
    K = [],
    I = [];
  for (let f = 0; f < 2; f++) for (let i = 0; i <= nr; i++) for (let j = 0; j <= nt; j++) {
    const r = i / nr,
      t = j / nt * 2 * PI,
      c = cos(t),
      s = sin(t); /* c>0 arka, s>0 üst */
    const ow = .110 * (1 + .10 * s) * (c < 0 ? .80 : 1),
      oh = s > 0 ? .185 : .205 * (1 - .06 * c);
    const hel = ss(-.9, -.3, s + .6 * c) * ss(-1.1, -.4, c + .35 * max(0, s)),
      x = c * ow * r,
      y = s * oh * r;
    let h = 0;
    if (!f) {
      h = .052 * G(r - .90, .10) * mix(.35, 1, hel) - .030 * G(r - .70, .11) * hel + .030 * G(r - .50, .10) * ss(-.2, .5, c) * ss(-.9, -.2, s) - .060 * G(hypot((x + .018) / .05, (y + .02) / .075), 1) + .030 * G(hypot((x + .088) / .022, (y + .03) / .035), 1);
      h *= 1 - pow(r, 14);
    } else h = -.030 * (1 - r * r);
    P.push(x, y, h + .35 * x + .0);
    const o = f ? .7 : cl(.78 + h * 7, .42, 1.12);
    K.push(.80 * o, .44 * o * o ** .2, .35 * o * o ** .2);
  }
  const w = nt + 1;
  for (let f = 0; f < 2; f++) for (let i = 0; i < nr; i++) for (let j = 0; j < nt; j++) {
    const p = f * (nr + 1) * w + i * w + j;
    f ? I.push(p, p + 1, p + w, p + 1, p + w + 1, p + w) : I.push(p, p + w, p + 1, p + 1, p + w, p + w + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(K, 3));
  g.setIndex(I);
  g.computeVertexNormals();
  return g;
}
// göz kapakları: kenarı küre üstünde, dışı yüzle kaynaşır; kırpma ve kısma şekil değişimiyle
function lidGeo(s, up) {
  const nx = 44,
    ny = 16;
  const pos = (cl_, sq) => {
    const P = [];
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
      const u = i / nx * 2 - 1,
        v = j / ny,
        a = u * 1.06,
        arc = pow(max(0, 1 - pow(abs(u), 2.3)), .72); /* u<0 burun tarafı */
      const tilt = .05 * u - .045 * (u < 0 ? u * u : 0);
      const open = up ? .285 * arc * (1 - .10 * u) + tilt : -(.300 - .085 * sq) * pow(max(0, 1 - u * u), .85) + tilt;
      const shut = -.235 * pow(max(0, 1 - u * u), .85) + tilt;
      const la = mix(open, up ? shut : open, cl_);
      const ed = V(sin(a) * cos(la), sin(la), cos(a) * cos(la)),
        R = ER * 1.075;
      const E = V(s * EX + s * ed.x * R, EY + ed.y * R, EZ + ed.z * R);
      const ox = u * .225,
        oy = up ? .155 * sqrt(max(0, 1 - u * u * .93)) + .01 : -.150 * sqrt(max(0, 1 - u * u * .93)) - .0,
        X = s * (EX + ox),
        Y = EY + oy;
      const O = V(X, Y, onFace(X, Y) - .002);
      // katlanma çizgisi
      const lc = up ? .60 * pow(arc, .8) + .10 + tilt : -.52 * pow(max(0, 1 - u * u), .7) - .12 + tilt,
        cd = V(sin(a * 1.03) * cos(lc), sin(lc), cos(a * 1.03) * cos(lc)),
        Q = V(s * EX + s * cd.x * ER * (up ? 1.035 : 1.06), EY + cd.y * ER * 1.05, EZ + cd.z * ER * (up ? 1.02 : 1.05));
      let p;
      if (v < .42) {
        const k = v / .42;
        const l2 = mix(la, lc, k),
          rr = ER * mix(1.075, up ? 1.035 : 1.06, k),
          aa = a * mix(1, 1.03, k);
        p = V(s * EX + s * sin(aa) * cos(l2) * rr, EY + sin(l2) * rr, EZ + cos(aa) * cos(l2) * rr);
        if (j == 0) p.z -= .012;
      } else {
        const k = (v - .42) / .58,
          b = sin(k * PI) * (up ? .030 : .012) * (1 - u * u * .7);
        p = Q.clone().lerp(O, k);
        const pr = onFace(p.x, p.y);
        p.z = mix(p.z, pr - .002, ss(.45, 1, k));
        p.z += b;
        if (up) p.y -= b * .55 * (1 - cl_ * .3);
      }
      P.push(p.x, p.y, p.z);
    }
    return P;
  };
  const base = pos(0, 0),
    K = [],
    I = [],
    n = new THREE.BufferGeometry();
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
    const q = (j * (nx + 1) + i) * 3,
      x = base[q],
      y = base[q + 1],
      z = base[q + 2],
      v = j / ny,
      u = i / nx * 2 - 1;
    skinCol(x, y, z);
    C.lerp(dk, (up ? .34 : .20) * (1 - ss(.3, 1, v)));
    if (up) C.lerp(H("#8a5140"), .6 * G(v - .42, .075) * (1 - u * u * .5));
    C.lerp(H(up ? "#3a1d18" : "#a4604f"), (1 - ss(0, up ? .10 : .09, v)) * (up ? .95 : .7));
    const pt = V(x, y, z),
      o = v > .55 ? mix(1, AO(pt, nrm(x, y, z)), ss(.5, 1, v)) : 1;
    K.push(C.r * mix(1, o, .72), C.g * mix(1, o, .92), C.b * mix(1, o, .95));
  }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const p = j * (nx + 1) + i,
      w = nx + 1;
    (up ? s > 0 : s < 0) ? I.push(p, p + 1, p + w, p + 1, p + w + 1, p + w) : I.push(p, p + w, p + 1, p + 1, p + w, p + w + 1);
  }
  const f = A => new THREE.Float32BufferAttribute(A, 3),
    nm = A => {
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", f(A));
      g.setIndex(I);
      g.computeVertexNormals();
      const N = g.attributes.normal,
        m = V();
      for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
        const q = j * (nx + 1) + i,
          k = ss(.72, 1, j / ny);
        if (k) {
          m.fromBufferAttribute(N, q).lerp(nrm(A[q * 3], A[q * 3 + 1], A[q * 3 + 2] + .002), k).normalize();
          N.setXYZ(q, m.x, m.y, m.z);
        }
      }
      return N;
    };
  const M = up ? [pos(1, 0), pos(0, 0).map((v, i) => i % 3 == 1 ? v + browD(base[i - 1], base[i], base[i + 1])[1] * .5 : v)] : [pos(0, 0), pos(0, 1)];
  n.setAttribute("position", f(base));
  n.setAttribute("color", f(K));
  n.setIndex(I);
  n.setAttribute("normal", nm(base));
  n.morphAttributes.position = M.map(f);
  n.morphAttributes.normal = M.map(nm);
  // kirpik çizgisi: kapağın kenarını izler
  const la = A => {
    const Q = [];
    for (let i = 0; i <= nx; i++) {
      const u = i / nx * 2 - 1,
        q = i * 3,
        t = (up ? .0085 : .0030) * pow(max(0, 1 - u * u * .96), .5) * (1 + .5 * max(0, u)),
        o = V(A[q] - s * EX, A[q + 1] - EY, A[q + 2] - EZ).normalize();
      const b = V(A[q], A[q + 1], A[q + 2]).addScaledVector(o, .006);
      Q.push(b.x, b.y - (up ? t * .6 : -t * .6), b.z + .004, b.x + s * (up ? .004 * max(0, u) : 0), b.y + (up ? t : -t), b.z + (up ? .012 : .004));
    }
    return Q;
  };
  const Lg = new THREE.BufferGeometry(),
    Li = [];
  for (let i = 0; i < nx; i++) {
    const p = i * 2;
    Li.push(p, p + 1, p + 2, p + 1, p + 3, p + 2);
  }
  Lg.setAttribute("position", f(la(base)));
  Lg.setIndex(Li);
  Lg.computeVertexNormals();
  Lg.morphAttributes.position = M.map(A => f(la(A)));
  return {
    g: n,
    l: Lg
  };
}
// yumuşak ten: ışık sınırında kızıl geçiş
export function skinify(m) {
  m.onBeforeCompile = s => {
    s.fragmentShader = s.fragmentShader.replace("#include <lights_physical_pars_fragment>", THREE.ShaderChunk.lights_physical_pars_fragment.replace("vec3 irradiance = dotNL * directLight.color;", "float rNL=dot(geometryNormal,directLight.direction);vec3 wr=vec3(.24,.10,.07);vec3 irradiance = mix(vec3(dotNL),clamp((vec3(rNL)+wr)/(1.+wr),0.,1.),.85) * directLight.color;"));
  };
  m.customProgramCacheKey = () => "ten";
  return m;
}
export const skinMat = (o = {}) => skinify(phys("#ffffff", {
  roughness: .56,
  sheen: .25,
  sheenRoughness: .5,
  sheenColor: new THREE.Color("#d8806a"),
  envMapIntensity: .7,
  ...o
}));
let hG, sG, eG, LG, iris, strk;
/* Şapkanın kafadaki yeri: kenar düzlemi alından geçer, hafif yana yatık */
const HAT = {
  at: [0.01, .70, -.035],
  rot: [-.13, 0, -.055],
  rx: .775,
  rz: .905,
  h: .66
};
const hatM = () => new THREE.Matrix4().compose(V(...HAT.at), new THREE.Quaternion().setFromEuler(new THREE.Euler(...HAT.rot)), V(1, 1, 1));
// saçın şapkanın içinde kalan kısmı kalıba sıkışır
function tuck(g0) {
  const g = g0.clone(),
    p = g.attributes.position,
    m = hatM(),
    i = m.clone().invert(),
    v = V();
  for (let q = 0; q < p.count; q++) {
    v.fromBufferAttribute(p, q).applyMatrix4(i);
    const k = ss(-.10, .02, v.y);
    if (k > 0) {
      const r = Math.hypot(v.x / HAT.rx, v.z / HAT.rz),
        f = r > .93 ? mix(1, .93 / r, k) : 1;
      v.x *= f;
      v.z *= f;
      v.y = Math.min(v.y, HAT.h * .6);
    }
    v.applyMatrix4(m);
    p.setXYZ(q, v.x, v.y, v.z);
  }
  return g;
}
function buildHat(head) {
  const g = new THREE.Group();
  g.position.set(...HAT.at);
  g.rotation.set(...HAT.rot);
  head.add(g);
  const silk = phys("#15141c", {
      roughness: .5,
      sheen: 1,
      sheenRoughness: .3,
      sheenColor: new THREE.Color("#5a62a8"),
      side: THREE.DoubleSide
    }),
    band = phys("#6a1024", {
      roughness: .38,
      sheen: 1,
      sheenColor: new THREE.Color("#ff6a80"),
      sheenRoughness: .3
    }),
    oval = (pr, n = 90) => deform(new THREE.LatheGeometry(pr.map(([r, y]) => new THREE.Vector2(r, y)), n), v => {
      const r = Math.hypot(v.x, v.z),
        a = Math.atan2(v.x, v.z),
        e = Math.max(0, r - 1);
      v.x = Math.sin(a) * (HAT.rx * Math.min(r, 1) + e);
      v.z = Math.cos(a) * (HAT.rz * Math.min(r, 1) + e);
      v.y += e * e * 1.9 * Math.pow(Math.abs(Math.sin(a)), 3) - e * .16 * Math.pow(Math.abs(Math.cos(a)), 2);
    });
  const H = HAT.h,
    side = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    side.push([1 - .055 * Math.sin(t * Math.PI * .8) + .012 * t, H * t]);
  }
  mesh(oval([[.985, -.03], [1.0, 0], [1.10, .004], [1.20, .008], [1.285, .014], [1.30, .026], [1.285, .038], [1.18, .030], [1.06, .028], [1.0, .034]]), silk, {
    to: g
  });
  mesh(oval([...side, [.985, H + .022], [.95, H + .034], [.6, H + .036], [0, H + .036]]), silk, {
    to: g
  });
  mesh(oval([[.995, .03], [1.012, .036], [.978, .20], [.965, .206]]), band, {
    to: g
  });
  return g;
}
export function buildHead({
  hat = false
} = {}) {
  headG ??= headGeo();
  mapT ??= faceMap();
  furG ??= furGeo();
  hG ??= hairGeo();
  sG ??= scalpGeo();
  eG ??= earGeo();
  LG ??= [-1, 1].map(s => [lidGeo(s, true), lidGeo(s, false)]);
  iris ??= tex(512, 512, (c, W) => {
    const o = W / 2;
    c.fillStyle = "#efe6df";
    c.fillRect(0, 0, W, W);
    let g = c.createRadialGradient(o, o, 110, o, o, 256);
    g.addColorStop(0, "rgba(200,120,100,0)");
    g.addColorStop(1, "rgba(170,90,80,.5)");
    c.fillStyle = g;
    c.fillRect(0, 0, W, W);
    const R = 106;
    g = c.createRadialGradient(o, o + 22, 8, o, o, R);
    g.addColorStop(0, "#8a5428");
    g.addColorStop(.55, "#5e3517");
    g.addColorStop(.86, "#33190b");
    g.addColorStop(1, "#1a0c07");
    c.fillStyle = g;
    c.beginPath();
    c.arc(o, o, R, 0, 7);
    c.fill();
    const r = rng(5);
    for (let i = 0; i < 220; i++) {
      const a = r() * 6.28,
        k = .5 + .5 * sin(a);
      c.strokeStyle = `rgba(${130 + r() * 90 | 0},${78 + r() * 60 | 0},${30 + r() * 24 | 0},${.12 + .3 * k * r()})`;
      c.lineWidth = 1 + r() * 2;
      c.beginPath();
      c.moveTo(o + cos(a) * 44, o + sin(a) * 44);
      c.lineTo(o + cos(a) * (66 + r() * 30), o + sin(a) * (66 + r() * 30));
      c.stroke();
    }
    c.fillStyle = "#060304";
    c.beginPath();
    c.arc(o, o, 46, 0, 7);
    c.fill();
    c.lineWidth = 7;
    c.strokeStyle = "rgba(28,14,10,.55)";
    c.beginPath();
    c.arc(o, o, R, 0, 7);
    c.stroke();
  });
  strk ??= (() => {
    const t = tex(256, 64, (c, W, H) => {
      const r = rng(3);
      c.fillStyle = "#b9b9b9";
      c.fillRect(0, 0, W, H);
      for (let i = 0; i < 260; i++) {
        const v = 90 + r() * 165 | 0;
        c.fillStyle = `rgba(${v},${v},${v},.55)`;
        c.fillRect(r() * W, 0, 1 + r() * 3, H);
      }
    });
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  })();
  const head = new THREE.Group(),
    M = [];
  const sm = skinMat({
      vertexColors: true,
      map: mapT
    }),
    lm = skinMat({
      vertexColors: true,
      side: THREE.DoubleSide
    }),
    add = (g, m, o = {}) => {
      const x = mesh(g, m, {
        to: head,
        ...o
      });
      if (g.morphAttributes.position) M.push(x);
      return x;
    };
  const F = add(headG, sm),
    fur = add(furG, mat("#38200f", {
      vertexColors: true,
      roughness: .85,
      side: THREE.DoubleSide
    }), {
      cast: false
    });
  const em = skinMat({
    vertexColors: true,
    side: THREE.DoubleSide
  });
  for (const s of [-1, 1]) mesh(eG, em, {
    to: head,
    at: [s * .700, -.045, .0],
    sc: [s * 1.06, 1.06, 1.06]
  }).rotation.set(0, s * (PI / 2 - .62), s * -.07, "YXZ");
  const eyes = [],
    ups = [],
    los = [],
    lash = mat("#1a0d0a", {
      roughness: .7,
      side: THREE.DoubleSide
    });
  [-1, 1].forEach((s, q) => {
    const b = new THREE.Group();
    b.position.set(s * EX, EY, EZ);
    head.add(b);
    const g = new THREE.SphereGeometry(ER, 48, 36),
      p = g.attributes.position,
      u = g.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      const z = p.getZ(i);
      u.setXY(i, z > 0 ? .5 + p.getX(i) / ER * .5 : .02, z > 0 ? .5 + p.getY(i) / ER * .5 : .02);
    }
    mesh(g, phys("#e9dfda", {
      map: iris,
      roughness: .28,
      clearcoat: 1,
      clearcoatRoughness: .04,
      envMapIntensity: .9
    }), {
      to: b,
      cast: false
    });
    eyes.push(b);
    // sabit parıltı ve kapağın göze düşürdüğü gölge
    const gl = mesh(new THREE.SphereGeometry(.0125, 12, 10), flat("#fff4e2"), {
      to: head,
      cast: false,
      recv: false,
      at: [s * EX - .032, EY + .040, EZ + ER * .965],
      sc: [1, 1, .4]
    });
    gl.raycast = () => {};
    const sg = new THREE.SphereGeometry(ER * 1.022, 36, 20, PI * .5 - 1.15, 2.3, PI / 2 - .62, 1.0),
      sp = sg.attributes.position,
      sc = new Float32Array(sp.count * 4);
    for (let i = 0; i < sp.count; i++) {
      const y = sp.getY(i) / ER,
        x = sp.getX(i) / ER;
      sc.set([.10, .03, .03, .72 * ss(.02, .36, y + .18 * x * x) + .35 * ss(.55, .85, abs(x))], i * 4);
    }
    sg.setAttribute("color", new THREE.BufferAttribute(sc, 4));
    mesh(sg, new THREE.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      depthWrite: false
    }), {
      to: head,
      cast: false,
      recv: false,
      at: [s * EX, EY, EZ]
    });
    const [U, L] = LG[q];
    ups.push(add(U.g, lm), add(U.l, lash, {
      cast: false
    }));
    los.push(add(L.g, lm), add(L.l, mat("#5a3329", {
      side: THREE.DoubleSide
    }), {
      cast: false
    }));
  });
  const hm = phys("#2f1b14", {
    vertexColors: true,
    map: strk,
    roughness: .58,
    bumpMap: strk,
    bumpScale: 1.2,
    sheen: .35,
    sheenRoughness: .45,
    sheenColor: new THREE.Color("#8a5232"),
    specularColor: new THREE.Color("#d9a27c"),
    specularIntensity: .45,
    envMapIntensity: .35
  });
  mesh(hat ? tuck(sG) : sG, mat("#140b08", {
    roughness: .9
  }), {
    to: head
  });
  mesh(hat ? tuck(hG) : hG, hm, {
    to: head,
    cast: false
  });
  if (hat) buildHat(head);
  head.scale.setScalar(.142);
  head.position.set(0, .185, .03);
  const st = {
    x: 0,
    y: 0,
    lid: 0,
    smile: .45,
    brow: .1
  };
  const put = () => {
    F.morphTargetInfluences[0] = fur.morphTargetInfluences[0] = st.smile;
    F.morphTargetInfluences[1] = fur.morphTargetInfluences[1] = st.brow;
    ups.forEach(m => {
      m.morphTargetInfluences[0] = cl(st.lid - st.y * .35 - st.brow * .10 + st.smile * .05, -.35, 1);
      m.morphTargetInfluences[1] = st.brow;
    });
    los.forEach(m => {
      m.morphTargetInfluences[0] = 0;
      m.morphTargetInfluences[1] = cl(st.smile * 1.1 + .15);
    });
    eyes.forEach((e, i) => e.rotation.set(-st.y * .8, st.x * .75 + (i ? -1 : 1) * .045, 0, "YXZ"));
  };
  put();
  return {
    head,
    mats: [sm, lm, em],
    look(x, y) {
      st.x = cl(x, -.6, .6);
      st.y = cl(y, -.5, .5);
      put();
    },
    lid(v) {
      st.lid = cl((v - .16) / .79, -.3, 1);
      put();
    },
    smile(v) {
      st.smile = v;
      put();
    },
    brow(v) {
      st.brow = v;
      put();
    }
  };
}
