import { THREE, V, sharp, mat, phys, flat, mesh, rbox, cyl, lathe, deform, tex, bump, rng } from "./lib.js";
import { buildHead, skinMat as skin0 } from "./kafa.js";
// Alpaslan'ın yüzü: oranlar vesikalık fotoğraftan ölçüldü (yarım baş boyu = 1 birim).
const {
    max,
    min,
    abs,
    sqrt,
    exp,
    hypot,
    sin,
    cos
  } = Math,
  cl = (x, a, b) => max(a, min(b, x)),
  ss = (a, b, x) => {
    x = cl((x - a) / (b - a), 0, 1);
    return x * x * (3 - 2 * x);
  },
  mix = (a, b, k) => a + (b - a) * k;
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
    h = cl(((x - ax) * dx + (y - ay) * dy + (z - az) * dz) / (dx * dx + dy * dy + dz * dz), 0, 1);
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
    G = g * g * (3 - 2 * g),
    H = h * h * (3 - 2 * h);
  for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) r += nz(i + a, j + b, k + c) * (a ? F : 1 - F) * (b ? G : 1 - G) * (c ? H : 1 - H);
  return r;
};
// yüzeye tüy: küçük koniler
function furMesh(pts, color, w) {
  const c = new THREE.ConeGeometry(1, 1, 4, 1, true);
  c.translate(0, .5, 0);
  const m = new THREE.InstancedMesh(c, mat(color, {
      roughness: .55
    }), pts.length),
    M = new THREE.Matrix4(),
    q = new THREE.Quaternion(),
    up = V(0, 1, 0),
    S = V(),
    K = new THREE.Color();
  pts.forEach((o, i) => {
    q.setFromUnitVectors(up, o.d);
    S.set(w * o.w, o.l, w * o.w);
    M.compose(o.p, q, S);
    m.setMatrixAt(i, M);
    K.setScalar(.7 + .7 * o.r);
    m.setColorAt(i, K);
  });
  m.castShadow = false;
  m.receiveShadow = true;
  m.raycast = () => {};
  return m;
}
// eller: alan fonksiyonundan yüzey, 5 parmağa kemik
let handG;
const FG = [[-.031, .088, .034, .0092], [-.0105, .092, .040, .0098], [.0105, .090, .038, .0096], [.030, .082, .030, .0084]];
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
  if (handG) return handG;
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
  return handG = g;
}
// parmaklar +z, avuç -y; sağ el için x ters çevrilir
function hand(s, m) {
  const g = new THREE.Group(),
    in_ = new THREE.Group();
  in_.scale.x = s < 0 ? 1 : -1;
  in_.scale.x *= -1;
  g.add(in_);
  const Q = [new THREE.Bone()];
  for (const [fx, fz, l] of FG) {
    const a = new THREE.Bone();
    a.position.set(fx, .001, fz);
    Q[0].add(a);
    const b = new THREE.Bone();
    b.position.set(0, 0, l);
    a.add(b);
    Q.push(a, b);
  }
  const t = new THREE.Bone();
  t.position.set(-.03, -.004, .022);
  Q[0].add(t);
  Q.push(t);
  const k = new THREE.SkinnedMesh(handGeo(), m);
  k.add(Q[0]);
  k.updateMatrixWorld(true);
  k.bind(new THREE.Skeleton(Q));
  k.castShadow = k.receiveShadow = true;
  k.frustumCulled = false;
  in_.add(k);
  return {
    g,
    curl(v, sp = 0, th = 0) {
      for (let i = 0; i < 4; i++) {
        Q[1 + i * 2].rotation.set(v * (1 + .06 * i), (i - 1.5) * sp, 0);
        Q[2 + i * 2].rotation.x = v * 1.15;
      }
      t.rotation.set(v * .35, th + v * .25, 0);
    },
    thumb(x, y, z) {
      t.rotation.set(x, y, z);
    }
  };
}
export const SKIN = "#cf987c";
export function buildMan({
  look = "magician"
} = {}) {
  const SK = [],
    skinMat = o => {
      const m = skin0(o);
      SK.push(m);
      return m;
    };
  const seller = look == "seller",
    mag = look == "magician";
  const root = new THREE.Group(),
    body = new THREE.Group();
  root.add(body);
  const H = buildHead({
      hat: mag
    }),
    head = H.head;
  body.add(head);
  // boyun
  {
    const g = new THREE.CylinderGeometry(.066, .084, .215, 64, 26, true),
      K = [],
      n = g.attributes.position;
    deform(g, v => {
      v.y += .022;
      const a = Math.atan2(v.x, v.z),
        f = Math.max(0, cos(a)),
        t = (v.y + .085) / .215;
      v.x *= 1 + .10 * exp(-((t - 0) ** 2) / .05);
      v.z *= .95;
      v.z += .004 - (.13 - v.y) * .10;
      v.z += .0055 * exp(-((v.y - .055) ** 2) / .00028) * Math.pow(f, 14);
      const st = .0035 * exp(-((abs(a) - .62 + .45 * (1 - t)) ** 2) / .012) * ss(1, .1, t);
      v.x += sin(a) * st;
      v.z += cos(a) * st;
    });
    for (let q = 0; q < n.count; q++) {
      const y = n.getY(q),
        z = n.getZ(q),
        o = mix(.55, 1, ss(.10, .0, y + (z < 0 ? -.03 : 0)));
      K.push(.69 * o, .345 * o * Math.pow(o, .25), .225 * o * Math.pow(o, .3));
    }
    g.setAttribute("color", new THREE.Float32BufferAttribute(K, 3));
    mesh(g, skinMat({
      vertexColors: true
    }), {
      to: body
    });
  }
  // gövde
  const K = seller ? 1 : .9;
  const prof = [[.282 * K, -.95], [.262 * K, -.72], [.232 * K, -.45], [.236 * K, -.27], [.232 * K, -.155], [.205 * K, -.085], [.15 * K, -.038], [.088, -.004], [.07, .012]];
  const rad = y => {
    for (let i = 1; i < prof.length; i++) if (y <= prof[i][1]) {
      const [a, b] = prof[i - 1],
        [c, d] = prof[i];
      return mix(a, c, ss(0, 1, (y - b) / (d - b)) * .5 + (y - b) / (d - b) * .5);
    }
    return .07;
  };
  const fold = (x, y) => .011 * (vn(x * 9 + 4, y * 13 + x * 11, 3) - .5) + .004 * (vn(x * 24, y * 20, 7) - .5);
  const ZK = .66,
    sx = y => 1 + .13 * max(0, 1 - abs(y + .12) / .2),
    fz = (x, y, o = 0) => {
      const R = rad(y) * sx(y);
      return sqrt(max(0, R * R - x * x)) / sx(y) * ZK + o;
    };
  const pts = [];
  for (let i = 0; i <= 70; i++) {
    const y = -.95 + .962 * i / 70;
    pts.push([rad(y), y]);
  }
  const tors = deform(lathe(pts, 110), v => {
    v.x *= sx(v.y);
    v.z *= ZK;
    const f = fold(v.x, v.y) * (v.y < -.12 ? 1 : .3);
    v.z += v.z > 0 ? f : -f;
    v.x *= 1 + f * 2;
  });
  // yüzeye oturan parça (yaka, yelek, düğme şeridi)
  const patch = (pl, o, m, th = .006, st = .018) => {
    const s = new THREE.Shape(pl.map(p => new THREE.Vector2(p[0], p[1])));
    const P = [],
      I = [],
      mp = {},
      U = [];
    const g0 = new THREE.ShapeGeometry(s, 8);
    let tri = [];
    const p = g0.attributes.position,
      ix = g0.index;
    for (let i = 0; i < ix.count; i += 3) tri.push([0, 1, 2].map(k => [p.getX(ix.getX(i + k)), p.getY(ix.getX(i + k))]));
    for (let n = 0; n < 20; n++) {
      const o2 = [];
      for (const t of tri) {
        const L = [0, 1, 2].map(k => hypot(t[k][0] - t[(k + 1) % 3][0], t[k][1] - t[(k + 1) % 3][1])),
          k = L.indexOf(max(...L));
        if (L[k] < st * 1.6) {
          o2.push(t);
          continue;
        }
        const A = t[k],
          Q = t[(k + 1) % 3],
          D = t[(k + 2) % 3],
          M = [(A[0] + Q[0]) / 2, (A[1] + Q[1]) / 2];
        o2.push([A, M, D], [M, Q, D]);
      }
      tri = o2;
    }
    const edge = (x, y) => {
      let d = 9;
      for (let i = 0, j = pl.length - 1; i < pl.length; j = i++) {
        const [a, b] = pl[i],
          [c, e] = pl[j],
          dx = c - a,
          dy = e - b,
          h = cl(((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        d = min(d, hypot(x - a - dx * h, y - b - dy * h));
      }
      return d;
    };
    const id = (x, y) => {
      const k = x.toFixed(5) + "," + y.toFixed(5);
      if (k in mp) return mp[k];
      const e = ss(0, st < .018 ? st * 2.6 : .006, edge(x, y));
      P.push(x, y, fz(x, y, o - .004 + th * e + fold(x, y) * (y < -.12 ? .8 : .2)));
      U.push(x * 4 + .5, y * 4);
      return mp[k] = P.length / 3 - 1;
    };
    for (const t of tri) I.push(...t.map(q => id(...q)));
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2));
    g.setIndex(I);
    g.computeVertexNormals();
    m = m.clone();
    m.side = THREE.DoubleSide;
    return mesh(g, m, {
      to: body
    });
  };
  const mir = a => a.map(([x, y]) => [-x, y]).reverse();
  // katlanmış gömlek yakası
  function buildCollar(m) {
    m = m.clone();
    m.side = THREE.DoubleSide;
      const nu = 96,
        nv = 18,
        P = [],
        I = [];
      for (let a = 0; a <= nu; a++) for (let b = 0; b <= nv; b++) {
        const u = a / nu * 2 - 1,
          v = b / nv,
          ph = u * (Math.PI - .42),
          fr = ss(.55, 1, abs(u)),
          bk = 1 - fr,
          sg = u < 0 ? -1 : 1; /* ph=0 ense */
        const R0 = .0815,
          top = .050 - .030 * fr;
        let r, y, x, z;
        const dir = [Math.sin(ph), -Math.cos(ph)];
        if (v < .35) {
          const t = v / .35;
          r = R0 + .004 * (1 - t);
          y = mix(-.012, top, t);
        } else {
          const t = (v - .35) / .65,
            L = mix(.052, .098, Math.pow(fr, 1.6));
          r = R0 + .010 * Math.sin(Math.min(1, t * 3) * 1.57) + mix(.020, .036, fr) * t;
          y = top + .006 * Math.sin(Math.min(1, t * 4) * 3.14) - L * t;
        }
        x = dir[0] * r * 1.02;
        z = dir[1] * r * .98 + .004;
        if (v >= .35) {
          const t = (v - .35) / .65;
          x += sg * .034 * Math.pow(fr, 3) * t;
          z += .018 * Math.pow(fr, 2) * t;
        }
        y -= z * .20;
        const fzz = abs(x) < rad(Math.min(y, .0)) ? fz(x, Math.min(y, -.002), .016) : -9;
        if (v > .6 && z > 0) z = Math.max(z, fzz);
        P.push(x, y, z);
      }
      for (let a = 0; a < nu; a++) for (let b = 0; b < nv; b++) {
        const p = a * (nv + 1) + b;
        I.push(p, p + nv + 1, p + 1, p + 1, p + nv + 1, p + nv + 2);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
      g.setIndex(I);
      g.computeVertexNormals();
      mesh(g, m, {
        to: body
      });
  }
  let sleeve, slHi, handM, cuffM, linkM;
  if (seller) {
    const coat = mat("#4b3023", {
        roughness: .86,
        bumpMap: bump("wool", 9, 8),
        bumpScale: .8
      }),
      coat2 = mat("#3c2519", {
        roughness: .86,
        bumpMap: bump("wool", 2, 2),
        bumpScale: .8
      });
    sleeve = mat("#4b3023", {
      roughness: .86,
      bumpMap: bump("wool", 3, 3),
      bumpScale: .8
    });
    slHi = coat2;
    mesh(tors, coat, {
      to: body
    });
    const knit = mat("#94826a", {
      roughness: .95,
      bumpMap: bump("knit", 1.2, 1.2),
      bumpScale: 3
    });
    patch([[-.10, 0], [.10, 0], [.088, -.10], [0, -.42], [-.088, -.10]], .004, knit, .006);
    mesh(new THREE.TorusGeometry(.079, .0115, 12, 60), mat("#85745d", {
      roughness: .95,
      bumpMap: bump("knit", 16, 1),
      bumpScale: 2
    }), {
      at: [0, -.008, .008],
      rot: [Math.PI / 2 - .16, 0, 0],
      sc: [1, .86, 1.2],
      to: body
    });
    const lap = [[.074, .012], [.135, -.03], [.156, -.135], [.108, -.158], [.128, -.19], [.012, -.46], [-.004, -.44], [.05, -.2]];
    patch(lap, .013, coat2, .010);
    patch(mir(lap), .013, coat2, .010);
    patch([[-.006, -.46], [.020, -.46], [.030, -.94], [.004, -.94]], .009, coat2, .005);
    for (const y of [-.52, -.66, -.80]) mesh(cyl(.0135, .0135, .006, 24), phys("#20120c", {
      roughness: .3,
      clearcoat: .6
    }), {
      at: [.05, y, fz(.05, y, .014)],
      rot: [Math.PI / 2, 0, 0],
      to: body
    });
    for (const s of [-1, 1]) patch([[s * .075, -.60], [s * .165, -.59], [s * .168, -.625], [s * .078, -.638]], .013, coat2, .008);
    // kalkık yaka
    const cg = deform(new THREE.CylinderGeometry(.156, .104, .135, 90, 10, true, .52, Math.PI * 2 - 1.04), v => {
      const f = max(0, v.z / .15),
        b = max(0, -v.z / .15);
      v.z *= .94;
      v.y += -.042 * f + .012 * b;
      const h = (v.y + .067) / .135;
      v.x *= 1 + .05 * h * f;
    });
    mesh(cg, mat("#3c2519", {
      roughness: .86,
      bumpMap: bump("wool", 6, 1),
      bumpScale: .8,
      side: THREE.DoubleSide
    }), {
      at: [0, .052, -.004],
      rot: [-.05, 0, 0],
      to: body
    });
    handM = phys("#17120f", {
      roughness: .42,
      bumpMap: bump("leather", 1, 1),
      bumpScale: 1.4,
      clearcoat: .25,
      clearcoatRoughness: .4
    });
  } else if (mag) {
    const coat = phys("#171622", {
        roughness: .74,
        bumpMap: bump("wool", 9, 8),
        bumpScale: .5,
        sheen: .5,
        sheenRoughness: .5,
        sheenColor: new THREE.Color("#4a55a0")
      }),
      satin = phys("#0c0b12", {
        roughness: .42,
        sheen: .6,
        sheenColor: new THREE.Color("#7a86d8"),
        sheenRoughness: .3
      }),
      shirt = mat("#b9b0a8", {
        roughness: .85,
        bumpMap: bump("wool", 5, 5),
        bumpScale: .25
      }),
      vest = phys("#54101f", {
        roughness: .5,
        bumpMap: bump("knit", 1.6, 1.6),
        bumpScale: .5,
        sheen: 1,
        sheenColor: new THREE.Color("#e2465c"),
        sheenRoughness: .35
      }),
      gd = phys("#c9973f", {
        metalness: 1,
        roughness: .28
      });
    sleeve = coat;
    slHi = coat;
    cuffM = shirt;
    linkM = gd;
    mesh(tors, coat, {
      to: body
    });
    patch([[-.105, .004], [.105, .004], [.118, -.10], [.02, -.34], [-.02, -.34], [-.118, -.10]], .005, shirt, .006);
    for (const y of [-.105, -.17]) mesh(cyl(.0056, .0056, .004, 18), phys("#0c0b12", {
      roughness: .2,
      clearcoat: 1
    }), {
      at: [0, y, fz(0, y, .013)],
      rot: [Math.PI / 2, 0, 0],
      to: body
    });
    const v = [[.122, -.115], [.118, -.24], [.030, -.43], [-.004, -.46], [-.004, -.275]];
    patch(v, .009, vest, .006, .009);
    patch(mir(v), .011, vest, .006, .009);
    for (const y of [-.31, -.36]) mesh(cyl(.0085, .0085, .006, 20), gd, {
      at: [0, y, fz(0, y, .024)],
      rot: [Math.PI / 2, 0, 0],
      to: body
    });
    // sivri uçlu saten yaka
    const lp = [[.080, .012], [.128, -.022], [.150, -.098], [.196, -.078], [.186, -.150], [.030, -.440], [.004, -.440], [.104, -.235], [.108, -.10]];
    patch(lp, .019, satin, .008, .005);
    patch(mir(lp), .019, satin, .008, .005);
    // cep mendili
    patch([[.150, -.232], [.194, -.226], [.190, -.200], [.178, -.182], [.168, -.200], [.156, -.190]], .012, shirt, .007, .006);
    buildCollar(shirt);
    // papyon
    {
      const b = new THREE.Group();
      b.position.set(0, -.020, .122);
      b.rotation.x = -.18;
      body.add(b);
      const bow = satin.clone();
      bow.side = THREE.DoubleSide;
      for (const s of [-1, 1]) mesh(deform(new THREE.BoxGeometry(.062, .046, .018, 22, 14, 6), q => {
        const t = (q.x + .031) / .062;
        q.y *= mix(.34, 1.06, Math.pow(t, .75)) * (1 - .10 * Math.pow(max(0, t - .85) / .15, 2));
        q.z = q.z * mix(.7, 1, sin(t * 3.0)) + .004 * sin(t * 3.1) + .0016 * sin(q.y * 330) * (1 - t);
        q.z *= 1 - Math.pow(abs(q.y) / .026, 4) * .35;
        q.x = s * (q.x + .031 + .005);
      }), bow, {
        to: b
      });
      mesh(rbox(.017, .021, .022, .006), satin, {
        at: [0, 0, .002],
        to: b
      });
    }
    handM = skinMat({
      vertexColors: true
    });
  } else {
    const vest = mat("#1d1c24", {
        roughness: .7,
        bumpMap: bump("wool", 2, 2),
        bumpScale: .7
      }),
      satin = phys("#5a101b", {
        roughness: .55,
        sheen: 1,
        sheenColor: new THREE.Color("#ff5060"),
        sheenRoughness: .4
      }),
      lapM = mat("#121118", {
        roughness: .45,
        bumpMap: bump("wool", 2, 2),
        bumpScale: .3
      });
    sleeve = mat("#a99a92", {
      roughness: .88,
      bumpMap: bump("wool", 3, 3),
      bumpScale: .35
    });
    slHi = sleeve;
    const shirt = mat("#a99a92", {
        roughness: .88,
        bumpMap: bump("wool", 5, 5),
        bumpScale: .35
      }),
      col = mat("#b4a59c", {
        roughness: .88,
        side: THREE.DoubleSide
      });
    mesh(tors, shirt, {
      to: body
    });
    const v = [[.150, -.036], [.186, -.062], [.186, -.16], [.200, -.3], [.200, -.94], [0, -.94], [0, -.375], [.085, -.25]];
    patch(v, .011, vest, .009);
    patch(mir(v), .013, vest, .009);
    const lp = [[.150, -.036], [.170, -.050], [.160, -.17], [.026, -.362], [.006, -.372], [.088, -.25]];
    patch(lp, .019, lapM, .007);
    patch(mir(lp), .019, lapM, .007);
    for (const y of [-.41, -.5, -.59, -.68]) mesh(cyl(.0085, .0085, .006, 20), phys("#b08a3c", {
      metalness: .9,
      roughness: .3
    }), {
      at: [-.014, y, fz(-.014, y, .024)],
      rot: [Math.PI / 2, 0, 0],
      to: body
    });
    // açık yaka: ten üçgeni, düğme şeridi, katlanmış yaka
    const sk = skinMat({
      color: new THREE.Color("#a97a62")
    });
    patch([[-.078, .004], [.078, .004], [.054, -.070], [.004, -.182], [-.048, -.070]], .008, sk, .004);
    patch([[.006, -.175], [.050, -.074], [.074, .0], [.092, -.004], [.074, -.085], [.024, -.19], [.022, -.40], [-.012, -.40], [-.010, -.18]], .014, shirt, .007);
    patch([[-.044, -.074], [-.072, .0], [-.090, -.004], [-.068, -.085], [-.012, -.20], [.0, -.175]], .012, shirt, .006);
    for (const y of [-.225, -.30]) mesh(cyl(.0052, .0052, .004, 16), phys("#efe9dd", {
      roughness: .3
    }), {
      at: [.006, y, fz(.006, y, .023)],
      rot: [Math.PI / 2, 0, 0],
      to: body
    });
    buildCollar(col);
    handM = skinMat({
      vertexColors: true
    });
  }
  // kollar: iki kemik
  const wr = (g, a) => deform(g, v => {
    const q = vn(v.x * 30 + 9, v.y * 26 + v.x * 20, v.z * 30 + 5) - .5,
      f = (.013 * q + .0012 * sin(v.y * 90 + v.x * 70)) * a;
    const r = hypot(v.x, v.z) || 1;
    v.x += v.x / r * f;
    v.z += v.z / r * f;
  });
  const arms = {},
    skA = skinMat({
      color: new THREE.Color("#cf987c")
    });
  for (const s of [-1, 1]) {
    const a = {
        s,
        sh: V(s * .205 * (seller ? 1 : mag ? .99 : .96), -.108, 0),
        L1: .33,
        L2: .33
      },
      k = seller ? 1 : mag ? .93 : .88;
    a.up = mesh(wr(new THREE.CylinderGeometry(.056 * k, .076 * k, .33, 40, 40), 1), sleeve, {
      to: body
    });
    a.up.geometry.rotateX(Math.PI);
    a.sp = mesh(new THREE.SphereGeometry(.0775 * k, 30, 22), sleeve, {
      at: a.sh.toArray(),
      sc: [1, .98, 1],
      to: body
    });
    a.el = mesh(new THREE.SphereGeometry(.0585 * k, 26, 18), sleeve, {
      to: body
    });
    if (seller) {
      a.lo = mesh(wr(new THREE.CylinderGeometry(.0585, .049, .30, 40, 40), 1), sleeve, {
        to: body
      });
      a.cuff = mesh(cyl(.0545, .0535, .05, 36), slHi, {
        to: body
      });
    } else if (mag) {
      a.lo = mesh(wr(new THREE.CylinderGeometry(.0535, .0425, .29, 40, 40), .8), sleeve, {
        to: body
      });
      a.cuff = mesh(cyl(.0445, .0435, .03, 40), slHi, {
        to: body
      });
      mesh(cyl(.0385, .0375, .034, 40), cuffM, {
        at: [0, -.026, 0],
        to: a.cuff
      });
      mesh(new THREE.SphereGeometry(.0062, 16, 12), linkM, {
        at: [s * .034, -.030, .018],
        to: a.cuff
      });
    } else {
      a.lo = mesh(deform(new THREE.CylinderGeometry(.045, .0285, .32, 36, 16), v => {
        v.x *= 1.08;
      }), skA, {
        to: body
      });
      a.cuff = mesh(wr(new THREE.CylinderGeometry(.055, .0535, .06, 36, 8), .6), slHi, {
        to: body
      });
      a.roll = true;
    }
    a.hand = hand(s, handM);
    body.add(a.hand.g);
    arms[s < 0 ? "L" : "R"] = a;
  }
  const up = V(0, 1, 0),
    q = new THREE.Quaternion();
  function limb(m, a, b) {
    m.position.copy(a).add(b).multiplyScalar(.5);
    q.setFromUnitVectors(up, V().subVectors(a, b).normalize());
    m.quaternion.copy(q);
  }
  function setArm(k, t, rot, elbow = V(k == "L" ? -1 : 1, -.8, -.2)) {
    const a = arms[k],
      d = V().subVectors(t, a.sh),
      L = min(d.length(), a.L1 + a.L2 - .004);
    d.normalize();
    const c = L / 2,
      h = sqrt(max(0, a.L1 ** 2 - c * c)),
      p = elbow.clone().addScaledVector(d, -elbow.dot(d)).normalize(),
      e = a.sh.clone().addScaledVector(d, c).addScaledVector(p, h),
      w = a.sh.clone().addScaledVector(d, L);
    limb(a.up, a.sh, e);
    limb(a.lo, e, w);
    a.el.position.copy(e);
    const f = V().subVectors(e, w).normalize();
    a.cuff.position.copy(a.roll ? e : w).addScaledVector(f, a.roll ? -.05 : .022);
    a.cuff.quaternion.setFromUnitVectors(up, f);
    a.hand.g.position.copy(w);
    a.hand.g.rotation.set(...rot);
    a.t = t.clone();
    a.r = rot;
  }
  return {
    root,
    body,
    head,
    arms,
    setArm,
    look: H.look,
    lid: H.lid,
    smile: H.smile,
    brow: H.brow,
    mats: [...H.mats, ...SK]
  };
}
