// Yüz, sakal, kapaklar ve eller matematikle yontulur; hesabı saniyeler sürdüğü için ziyaretçiye
// hazır dosya gider (bkz. hazir.js). Buradaki bir şey değişirse geliştirme sunucusunda
// X.bake() çalıştırılıp çıkan iki dosya public/card-table altına konmalı.
import { THREE, V, tex, rng } from "./lib.js";
import { MY, EX, EY, EZ, ER, cl, ss, mix, G, smin, ell, cap, lipY, face, onFace } from "./kafa.js";
import { FG } from "./man.js";
import { pack } from "./hazir.js";
const { max, min, abs, sqrt, exp, hypot, sin, cos, atan2, PI, pow } = Math;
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
  return tex(1024, 1024, (c) => {
    const W = 1536;
    c.scale(1024 / W, 1024 / W);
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
// eller: alan fonksiyonundan yüzey, 5 parmağa kemik
function handSDF(x, y, z) {
  let d = ell(x, y, z, 0, .001, .046, .041, .0165, .052);
  d = smin(d, ell(x, y, z, -.026, -.004, .03, .018, .016, .03), .018);
  d = smin(d, cap(x, y, z, 0, 0, -.010, 0, 0, .02, .0262, .0265), .02);
  for (const [fx, fz, l, r] of FG) {
    d = smin(d, cap(x, y, z, fx * .86, .002, fz - .03, fx, .001, fz + l, r * 1.12, r), .011);
    d = smin(d, cap(x, y, z, fx, .001, fz + l, fx * 1.04, -.001, fz + l * 1.95, r, r * .84), .004);
    d = smin(d, ell(x, y, z, fx, .0035, fz, .0085, .0085, .009), .008);
  }
  d = smin(d, cap(x, y, z, -.026, -.004, .018, -.054, -.008, .052, .0145, .0112), .016);
  d = smin(d, cap(x, y, z, -.054, -.008, .052, -.066, -.009, .084, .0112, .0092), .004);
  return d;
}
function handGeo() {
  const h = .0034,
    x0 = -.084,
    y0 = -.034,
    z0 = -.042,
    nx = 42,
    ny = 20,
    nz1 = 66,
    F = new Float32Array(nx * ny * nz1),
    id = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz1; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) F[id(i, j, k)] = handSDF(x0 + i * h, y0 + j * h, z0 + k * h);
  const P = [],
    I = [],
    mp = new Int32Array(nx * ny * nz1).fill(-1);
  for (let k = 0; k < nz1 - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let sx = 0,
      sy = 0,
      sz = 0,
      n = 0;
    const v = (a, b, c) => F[id(i + a, j + b, k + c)];
    for (const [a, b] of [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]]) {
      const A = [a & 1, a >> 1 & 1, a >> 2],
        Q = [b & 1, b >> 1 & 1, b >> 2],
        f = v(...A),
        g = v(...Q);
      if (f < 0 != g < 0) {
        const t = f / (f - g);
        sx += A[0] + (Q[0] - A[0]) * t;
        sy += A[1] + (Q[1] - A[1]) * t;
        sz += A[2] + (Q[2] - A[2]) * t;
        n++;
      }
    }
    if (n) {
      mp[id(i, j, k)] = P.length / 3;
      P.push(x0 + (i + sx / n) * h, y0 + (j + sy / n) * h, z0 + (k + sz / n) * h);
    }
  }
  const q = (a, b, c, d, f) => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return;
    f ? I.push(a, b, c, a, c, d) : I.push(a, c, b, a, d, c);
  };
  for (let k = 1; k < nz1 - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const f = F[id(i, j, k)] < 0;
    if (f != F[id(i + 1, j, k)] < 0) q(mp[id(i, j - 1, k - 1)], mp[id(i, j, k - 1)], mp[id(i, j, k)], mp[id(i, j - 1, k)], f);
    if (f != F[id(i, j + 1, k)] < 0) q(mp[id(i - 1, j, k - 1)], mp[id(i - 1, j, k)], mp[id(i, j, k)], mp[id(i, j, k - 1)], f);
    if (f != F[id(i, j, k + 1)] < 0) q(mp[id(i - 1, j - 1, k)], mp[id(i, j - 1, k)], mp[id(i, j, k)], mp[id(i - 1, j, k)], f);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
  g.setIndex(I);
  g.computeVertexNormals();
  const n = P.length / 3,
    uv = [],
    si = [],
    sw = [],
    col = [];
  const sk = new THREE.Color("#cf987c"),
    rd = new THREE.Color("#b5685a"),
    nl = new THREE.Color("#e2b7a8"),
    C = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const x = P[i * 3],
      y = P[i * 3 + 1],
      z = P[i * 3 + 2];
    uv.push(x * 9, z * 9 + y * 6);
    let f = -1,
      bd = 1;
    FG.forEach(([fx], m) => {
      const d = abs(x - fx);
      if (d < bd) {
        bd = d;
        f = m;
      }
    });
    let b0 = 0,
      b1 = 0,
      w = 0;
    C.copy(sk);
    const th = x < -.038 && z < .098 && (x + .026) * -1.0 > (z - .06) * .2;
    if (th) {
      const k = ss(-.036, -.05, x);
      b1 = 9;
      w = k;
      C.lerp(rd, .3 * ss(.07, .09, z));
      if (y > -.002 && z > .082) C.lerp(nl, .8);
    } else {
      const [fx, fz, l] = FG[f];
      if (z > fz + l - .006) {
        b0 = 1 + f * 2;
        b1 = 2 + f * 2;
        w = ss(fz + l - .006, fz + l + .006, z);
      } else {
        b0 = 0;
        b1 = 1 + f * 2;
        w = ss(fz - .012, fz + .006, z);
      }
      for (const kz of [fz, fz + l]) C.lerp(rd, .35 * exp(-((z - kz) ** 2) / 5e-5) * (y > 0 ? 1 : .4));
      C.lerp(rd, .25 * ss(fz + l * 1.5, fz + l * 2.1, z));
      if (y > .0025 && z > fz + l * 1.62 && abs(x - fx * 1.04) < .006) C.lerp(nl, .85);
    }
    si.push(b0, b1, 0, 0);
    sw.push(1 - w, w, 0, 0);
    col.push(C.r, C.g, C.b);
  }
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(si, 4));
  g.setAttribute("skinWeight", new THREE.Float32BufferAttribute(sw, 4));
  return g;
}

export function carve() {
  const o = { head: headGeo(), fur: furGeo(), hand: handGeo() };
  [-1, 1].forEach((s, q) =>
    [true, false].forEach((up, j) => {
      const { g, l } = lidGeo(s, up);
      o[`lid${q}${j}`] = g;
      o[`lash${q}${j}`] = l;
    }),
  );
  return { ...o, skin: faceMap() };
}
export async function bake() {
  const { skin, ...geos } = carve();
  return {
    "adam.bin": await pack(geos),
    "ten.webp": await new Promise((r) => skin.image.toBlob(r, "image/webp", 0.92)),
  };
}
