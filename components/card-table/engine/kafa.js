import { THREE, V, mat, phys, flat, mesh, tex, rng, deform } from "./lib.js";
import { BAKED } from "./hazir.js";
// Baş: vesikalık fotoğrafın oranlarıyla yontulmuş yüz, ışığı sahneden alır. 1 birim = yarım baş boyu.
export const {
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
export const smin = (a, b, k) => {
    const h = max(k - abs(a - b), 0) / k;
    return min(a, b) - h * h * k * .25;
  },
  smax = (a, b, k) => -smin(-a, -b, k);
export const ell = (x, y, z, cx, cy, cz, a, b, c) => {
  x -= cx;
  y -= cy;
  z -= cz;
  const k0 = hypot(x / a, y / b, z / c),
    k1 = hypot(x / (a * a), y / (b * b), z / (c * c));
  return k1 < 1e-6 ? -min(a, b, c) : k0 * (k0 - 1) / k1;
};
export const cap = (x, y, z, ax, ay, az, bx, by, bz, r1, r2) => {
  const dx = bx - ax,
    dy = by - ay,
    dz = bz - az,
    h = cl(((x - ax) * dx + (y - ay) * dy + (z - az) * dz) / (dx * dx + dy * dy + dz * dz));
  return hypot(x - ax - dx * h, y - ay - dy * h, z - az - dz * h) - mix(r1, r2, h);
};
export const MY = -.535,
  EX = .285,
  EY = .07,
  EZ = .555,
  ER = .158;
export const lipY = (x, y) => y - .42 * x * x - .045 * x; // dudak çizgisi: hafif, biraz yana kaçan gülümseme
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
export const onFace = (x, y) => {
  let z = 1.2;
  for (let s = 0; s < 60; s++) {
    const d = face(x, y, z);
    z -= d * .8;
    if (abs(d) < .0006) break;
  }
  return z;
};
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
let iris, strk;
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
  const eG = earGeo();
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
      map: BAKED.skin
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
  const F = add(BAKED.head, sm),
    fur = add(BAKED.fur, mat("#38200f", {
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
    const [U, L] = [0, 1].map(j => ({
      g: BAKED[`lid${q}${j}`],
      l: BAKED[`lash${q}${j}`]
    }));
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
  const sG = scalpGeo(),
    hG = hairGeo();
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
