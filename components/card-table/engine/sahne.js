import { THREE, V, phys, mat, flat, bump, mesh, rbox, cyl, deform, tex, woodTex, rng, RM, LITE } from "./lib.js";
import { ART } from "./art.js";

const GOLD = "#e0b458";
const { sin, cos, PI, max, min, abs, exp } = Math;
const mix = (a, b, k) => a + (b - a) * k;
const ss = (a, b, x) => {
  x = max(0, min(1, (x - a) / (b - a)));
  return x * x * (3 - 2 * x);
};

/** Yıldız yolu: n kollu, iç yarıçapı q oranında */
export function starPath(c, x, y, r, n = 5, q = .42, a0 = 0) {
  c.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const a = a0 - PI / 2 + i * PI / n,
      d = i % 2 ? r * q : r;
    c.lineTo(x + cos(a) * d, y + sin(a) * d);
  }
  c.closePath();
}
export function moonPath(c, x, y, r) {
  c.beginPath();
  c.arc(x, y, r, .65, 2 * PI - .65);
  c.arc(x + r * .52, y, r * .67, 2 * PI - 1.13, 1.13, true);
  c.closePath();
}

const velvet = (color, sheen, o = {}) => phys(color, {
  roughness: .92,
  bumpMap: bump("felt", 6, 6),
  bumpScale: .3,
  sheen: 1,
  sheenRoughness: .38,
  sheenColor: new THREE.Color(sheen),
  envMapIntensity: .35,
  ...o
});
const starShape = (r, n = 5, q = .44) => {
  const s = new THREE.Shape();
  for (let i = 0; i < n * 2; i++) {
    const a = PI / 2 + i * PI / n,
      d = i % 2 ? r * q : r;
    s[i ? "lineTo" : "moveTo"](cos(a) * d, sin(a) * d);
  }
  s.closePath();
  return s;
};

function clothTex() {
  const S = LITE ? 1024 : 1536;
  return tex(S, S, c => {
    const W = 1024,
      r = rng(41),
      X = W / 2;
    // dokuma: küçük bir parça çizilip bütün örtüye döşenir
    const w = document.createElement("canvas"),
      q = w.getContext("2d");
    w.width = w.height = 384;
    q.fillStyle = "#080b32";
    q.fillRect(0, 0, 384, 384);
    for (let i = 0; i < 9000; i++) {
      q.fillStyle = ["#0b0f3a", "#070a28", "#0d1240", "#080b2d"][i % 4];
      const a = i & 4;
      q.fillRect(r() * 384, r() * 384, a ? 2.4 : .8, a ? .8 : 2.4);
    }
    c.fillStyle = c.createPattern(w, "repeat");
    c.fillRect(0, 0, S, S);
    c.scale(S / W, S / W);
    // ince serpme yıldızlar
    for (let i = 0; i < 90; i++) {
      const a = r() * 7,
        d = Math.sqrt(r()) * W * .33;
      c.fillStyle = `rgba(224,180,88,${.16 + r() * .3})`;
      starPath(c, X + cos(a) * d, X + sin(a) * d, 1.6 + r() * 3.2, 4, .3);
      c.fill();
    }
    // sırma işleme
    c.strokeStyle = c.fillStyle = GOLD;
    for (const [q, w] of [[.452, 6], [.436, 2], [.352, 2]]) {
      c.lineWidth = w;
      c.beginPath();
      c.arc(X, X, W * q, 0, 7);
      c.stroke();
    }
    for (let i = 0; i < 24; i++) {
      c.save();
      c.translate(X, X);
      c.rotate(i * PI / 12);
      c.translate(0, -W * .394);
      if (i % 6 == 3) {
        c.rotate(-.5);
        moonPath(c, 0, 0, 25);
        c.fill();
      } else if (i % 3 == 0) {
        starPath(c, 0, 0, 27, 8, .42);
        c.fill();
        c.fillStyle = "#080b32";
        c.beginPath();
        c.arc(0, 0, 5, 0, 7);
        c.fill();
        c.fillStyle = GOLD;
      } else {
        starPath(c, 0, 0, 11, 4, .32);
        c.fill();
      }
      c.restore();
    }
  }, true, 1);
}

const threads = (n, m, place, r = .0022, h = .06) => {
  const s = new THREE.InstancedMesh(new THREE.CylinderGeometry(r, r * 1.25, h, 4, 1, true), m, n),
    o = new THREE.Object3D();
  for (let i = 0; i < n; i++) {
    place(i, o);
    o.updateMatrix();
    s.setMatrixAt(i, o.matrix);
  }
  return s;
};

const NOISE = "float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}";
// kameraya dönük, ekleyerek boyayan küçük ışık yüzeyi
const glowPlane = (w, h, frag, u = {}) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  uniforms: {
    T: {
      value: 0
    },
    ...u
  },
  vertexShader: "varying vec2 u;void main(){u=uv;vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);c.xy+=position.xy;gl_Position=projectionMatrix*c;}",
  fragmentShader: "uniform float T;varying vec2 u;" + NOISE + frag
}));
const flame = () => glowPlane(.030, .062, "void main(){vec2 p=vec2(u.x*2.-1.,u.y);p.x+=(n(vec2(T*2.4,p.y*1.8-T*1.6))-.5)*.85*p.y*p.y;float w=.62*pow(max(p.y,0.),.42)*pow(max(1.-p.y,0.),.85)*1.55;float d=1.-smoothstep(w*.35,w,abs(p.x));float b=smoothstep(0.,.10,p.y);vec3 c=mix(vec3(1.,.34,.05),vec3(1.,.86,.52),d*(1.-p.y*.55));c=mix(vec3(.12,.22,.9),c,smoothstep(.02,.26,p.y));gl_FragColor=vec4(c*d*b*2.6,1.);}");
function halo(to, color, size, k) {
  const m = glowPlane(size, size, "uniform vec3 c;uniform float k;void main(){float d=max(0.,1.-length(u*2.-1.));float w=.93+.07*sin(T*9.)*sin(T*5.3);gl_FragColor=vec4(c*d*d*d*k*w,1.);}", {
    c: {
      value: new THREE.Color(color)
    },
    k: {
      value: k
    }
  });
  to.add(m);
  return m;
}

/** Sahne, masa ve aksesuarlar. props: kartlar tepeden bakışta açılınca saklanır. */
export function buildStage(sc, TY) {
  const gold = phys("#c9973f", {
      metalness: .95,
      roughness: .34
    }),
    braid = phys("#c08d38", {
      metalness: .7,
      roughness: .5,
      bumpMap: bump("wool", 60, 1),
      bumpScale: 3
    }),
    props = [],
    lights = [],
    stands = [];
  let lit = 1;

  // ---- masa: gece mavisi kadife, sırma kenar
  const top = new THREE.Mesh(new THREE.CircleGeometry(.80, 96), velvet("#fff", "#5d63d8", {
    map: clothTex(),
    specularIntensity: .12,
    sheen: .05
  }));
  top.rotation.x = -PI / 2;
  top.position.y = TY;
  top.receiveShadow = true;
  sc.add(top);
  const cloth = velvet("#0f1138", "#4a50b8");
  mesh(new THREE.TorusGeometry(.822, .05, 24, 160), cloth, {
    at: [0, TY - .049, 0],
    rot: [PI / 2, 0, 0],
    to: sc
  });
  mesh(new THREE.TorusGeometry(.800, .0075, 10, 220), braid, {
    at: [0, TY + .003, 0],
    rot: [PI / 2, 0, 0],
    to: sc
  });
  mesh(deform(new THREE.CylinderGeometry(.868, .93, .70, 220, 4, true), v => {
    const a = Math.atan2(v.x, v.z),
      k = 1 + .035 * sin(a * 34 + sin(a * 5)) * ss(.35, -.2, v.y);
    v.x *= k;
    v.z *= k;
  }), velvet("#0f1138", "#4a50b8", {
    side: THREE.DoubleSide
  }), {
    at: [0, TY - .40, 0],
    to: sc
  });
  sc.add(threads(420, gold, (i, o) => {
    const a = i / 420 * 2 * PI;
    o.position.set(cos(a) * .876, TY - .085, sin(a) * .876);
  }));

  // ---- perde: ortada kapalı fon, iki yanda toplanmış kanat, üstte saçaklı kuşak
  // ekranın çoğunu kaplar: parlama ve dokusuz, hafif malzeme
  const drape = c => mat(c, {
      roughness: 1,
      envMapIntensity: .3,
      side: THREE.DoubleSide
    }),
    red = drape("#5c0d1c"),
    fon = drape("#4e0f22");
  const pli = x => {
    const s = sin(x * 21 + 1.4 * sin(x * 3.1) + .8 * sin(x * 7.7));
    return Math.sign(s) * Math.pow(abs(s), .7);
  };
  mesh(deform(new THREE.PlaneGeometry(6.4, 3.4, 640, 4), v => {
    v.z = .062 * pli(v.x) * mix(1.15, .8, v.y / 3.4 + .5);
  }), fon, {
    at: [0, 1.5, -2.35],
    to: sc
  });
  for (const s of [-1, 1]) {
    const YT = 1.02;
    mesh(deform(new THREE.PlaneGeometry(1, 3.4, 150, 44), v => {
      const u = v.x + .5,
        y = v.y + 1.5,
        up = ss(YT, 2.7, y),
        dn = ss(YT, 0, y),
        inn = y > YT ? mix(1.98, 1.12, Math.pow(up, .8)) : mix(1.98, 1.72, dn),
        out = 2.75,
        w = (out - inn) / 1.63;
      v.x = s * mix(inn, out, u);
      v.z = -1.98 + .075 * sin(u * 46 + .7 * sin(u * 9) + (y - YT) * .9) * mix(.55, 1.1, w) + .10 * exp(-((y - YT) ** 2) / .02);
      v.y = y - .10 * (1 - u) * exp(-((y - YT) ** 2) / .5);
    }), red, {
      to: sc
    });
    const rope = mesh(new THREE.TorusGeometry(.43, .022, 12, 60), braid, {
      at: [s * 2.36, YT - .02, -1.93],
      rot: [PI / 2 - .1, s * .16, 0],
      sc: [1, .36, 1],
      to: sc
    });
    rope.castShadow = false;
    // püskül
    mesh(cyl(.012, .034, .16, 20), braid, {
      at: [s * 1.97, YT - .16, -1.83],
      to: sc
    });
    mesh(new THREE.SphereGeometry(.026, 16, 12), gold, {
      at: [s * 1.97, YT - .07, -1.83],
      to: sc
    });
  }
  {
    const N = 5,
      SW = 1.12,
      Y0 = 2.62,
      dip = u => .50 + .36 * sin(PI * u);
    for (let i = 0; i < N; i++) {
      const x0 = (i - N / 2) * SW,
        z0 = -1.86 + (i % 2 ? .03 : 0);
      mesh(deform(new THREE.PlaneGeometry(1, 1, 30, 48), v => {
        const u = v.x + .5,
          t = .5 - v.y,
          e = sin(PI * u);
        v.x = x0 + (u * 1.04 - .02) * SW;
        v.y = Y0 - t * dip(u);
        v.z = z0 + .05 * e * t + .022 * sin(t * 30 + e * 1.5) * (.35 + .65 * e);
      }), red, {
        to: sc
      });
      sc.add(threads(96, gold, (k, o) => {
        const u = (k + .5) / 96;
        o.position.set(x0 + (u * 1.04 - .02) * SW, Y0 - dip(u) - .035, z0 + .05 * sin(PI * u) + .012);
      }, .0036, .08));
    }
  }
  // zemin
  const fl = woodTex("#5b341e", "#2c170c", 8);
  fl.wrapS = fl.wrapT = THREE.RepeatWrapping;
  fl.repeat.set(2, 2);
  mesh(new THREE.PlaneGeometry(7, 5), mat("#4a3426", {
    envMapIntensity: .2,
    map: fl,
    roughness: .5
  }), {
    rot: [-PI / 2, 0, 0],
    to: sc
  });

  // ---- şövalede gösteri afişleri
  const wood = phys("#4a2814", {
    roughness: .5,
    clearcoat: .3
  });
  for (const [x, k, w, h] of [[-1.30, "trick", .46, .62], [1.30, "ilunia", .46, .62]]) {
    const g = new THREE.Group();
    g.position.set(x, 1.27, -1.92);
    g.rotation.set(-.07, -x * .16, 0);
    sc.add(g);
    for (const [fw, fh, a, b] of [[w + .07, .035, 0, h / 2 + .017], [w + .07, .035, 0, -h / 2 - .017], [.035, h + .07, w / 2 + .017, 0], [.035, h + .07, -w / 2 - .017, 0]]) mesh(rbox(fw, fh, .035, .012), gold, {
      at: [a, b, 0],
      to: g
    });
    const pic = tex(518, 698, (c, W, H) => {
        c.imageSmoothingQuality = "high";
        c.scale(W / 690, H / 930);
        ART[k](c, 0, 0, 690, 930);
      }),
      p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat("#fff", {
        map: pic,
        emissive: "#ffe2bc",
        emissiveMap: pic,
        emissiveIntensity: .30,
        roughness: .6
      }));
    p.position.z = .004;
    p.receiveShadow = true;
    g.add(p);
    for (const s of [-1, 1]) mesh(cyl(.014, .016, 1.75, 14), wood, {
      at: [s * .16, -.42, -.045],
      rot: [0, 0, s * .10],
      to: g
    });
    mesh(rbox(w + .1, .028, .07, .008), wood, {
      at: [0, -h / 2 - .05, .012],
      to: g
    });
  }

  // ---- tavandan sarkan yaldızlı yıldızlar ve ay
  const hang = [];
  {
    const st = phys("#e8b84f", {
      metalness: .75,
      roughness: .32,
      emissive: "#6a4208"
    });
    const ex = {
      depth: .008,
      bevelEnabled: true,
      bevelSize: .004,
      bevelThickness: .004,
      bevelSegments: 2
    };
    const moon = new THREE.Shape();
    moon.absarc(0, 0, .095, .65, 2 * PI - .65, false);
    moon.absarc(.0494, 0, .0637, 2 * PI - 1.13, 1.13, true);
    for (const [x, y, z, r] of [[-.62, 1.66, -1.9, .058], [.60, 1.80, -1.95, .046], [-.86, 1.92, -2.0, .038], [.80, 1.50, -1.9, .036], [-.40, 1.98, -1.8, .034], [.45, 1.56, -2.0, 0]]) {
      const g = new THREE.Group();
      g.position.set(x, 2.8, z);
      sc.add(g);
      mesh(cyl(.0012, .0012, 2.8 - y, 5), flat("#8a6a34"), {
        at: [0, (y - 2.8) / 2, 0],
        cast: false,
        to: g
      });
      const o = mesh(new THREE.ExtrudeGeometry(r ? starShape(r) : moon, ex), st, {
        at: [0, y - 2.8 - (r || .095), 0],
        to: g
      });
      hang.push([g, o, x * 9]);
    }
  }

  // ---- masadaki aksesuarlar
  const chrome = phys("#dfe3ea", {
    metalness: 1,
    roughness: .12,
    envMapIntensity: 3.2
  });
  for (const [x, z, a, b] of [[-.40, -.33, .05, 0], [-.335, -.285, -.06, .05], [-.43, -.25, .03, -.07]]) props.push(mesh(new THREE.TorusGeometry(.056, .0032, 14, 90), chrome, {
    at: [x, TY + .008, z],
    rot: [PI / 2 + a, b, 0],
    to: sc
  }));
  // değnek
  {
    const w = new THREE.Group(),
      iv = phys("#e9e0cc", {
        roughness: .3,
        clearcoat: .6
      });
    w.position.set(.40, TY + .0075, .16);
    w.rotation.set(0, .62, PI / 2);
    mesh(cyl(.0068, .0068, .26, 24), phys("#0c0b10", {
      roughness: .22,
      clearcoat: 1
    }), {
      to: w
    });
    for (const s of [-1, 1]) {
      mesh(cyl(.0072, .0072, .045, 24), iv, {
        at: [0, s * .15, 0],
        to: w
      });
      mesh(cyl(.0076, .0076, .004, 24), gold, {
        at: [0, s * .127, 0],
        to: w
      });
    }
    sc.add(w);
    props.push(w);
  }
  // sır kutusu ve içinden taşan ipek
  {
    const g = new THREE.Group(),
      lac = phys("#3a1050", {
        roughness: .25,
        clearcoat: 1,
        clearcoatRoughness: .1
      });
    g.position.set(.37, TY, -.40);
    g.rotation.y = -.42;
    sc.add(g);
    props.push(g);
    mesh(rbox(.13, .07, .095, .005), lac, {
      at: [0, .036, 0],
      to: g
    });
    const lid = new THREE.Group();
    lid.position.set(0, .069, -.047);
    lid.rotation.x = -.62;
    g.add(lid);
    mesh(rbox(.136, .018, .10, .005), lac, {
      at: [0, .008, .048],
      to: lid
    });
    for (const y of [.006, .066]) mesh(rbox(.134, .006, .099, .002), gold, {
      at: [0, y, 0],
      to: g
    });
    mesh(new THREE.ShapeGeometry(starShape(.021, 8, .45)), gold, {
      at: [0, .036, .0485],
      to: g
    });
    const silk = (col, sh, x0, dir, L) => mesh(deform(new THREE.PlaneGeometry(1, 1, 26, 90), v => {
      const u = v.x,
        t = v.y + .5,
        a = t * L,
        w = mix(.060, .118, ss(.0, .7, t)) * (1 - .35 * ss(.8, 1, t));
      const fall = ss(.06, .46, t),
        y = mix(.071, .005, fall) + .005 * exp(-((t - .03) ** 2) / .002),
        z = .006 + a * .70;
      v.x = x0 + dir * a * a * 1.5 + u * w + .018 * sin(a * 26 + dir) * t;
      v.y = y + .0042 * (1 + sin(u * 13 + a * 22)) * (.35 + .65 * fall) + .0026 * (1 + sin(a * 44 + u * 5)) * fall;
      v.z = z + .012 * sin(u * 5 + a * 12);
    }), phys(col, {
      roughness: .38,
      sheen: 1,
      sheenColor: new THREE.Color(sh),
      sheenRoughness: .3,
      side: THREE.DoubleSide
    }), {
      to: g
    });
    silk("#c8452c", "#ffb27a", -.024, -1, .23);
    silk("#1f8a86", "#8ff0e4", .028, .5, .19);
  }

  // kutunun içinden sızan ışık
  const glow = halo(sc, "#8a4dff", .34, .5);
  glow.position.set(.365, TY + .085, -.40);
  props.push(glow);

  // ---- mumlar: sahnenin asıl ışığı
  const wax = phys("#d8c6a4", {
      roughness: .55,
      emissive: "#ff8a30",
      emissiveIntensity: .10
    }),
    fires = [];
  for (const [x, z, list] of [[-.50, -.46, [[0, 0, .135], [.052, .026, .085], [-.044, .034, .058]]], [.565, -.45, [[0, 0, .105], [-.046, .034, .062]]]]) {
    // ışık ayrı durur: mumlarla birlikte gizlenirse ışık sayısı değişir ve bütün malzemeler yeniden derlenir
    const stand = new THREE.Group(),
      g = new THREE.Group();
    stand.position.set(x, TY, z);
    stand.add(g);
    sc.add(stand);
    props.push(g);
    mesh(cyl(.088, .080, .007, 48), gold, {
      at: [0, .0045, .012],
      to: g
    });
    for (const [a, b, h] of list) {
      mesh(deform(cyl(.0165, .0185, h, 28), v => {
        // eriyip akmış ağız
        if (v.y > h * .3) v.y += .004 * sin(Math.atan2(v.x, v.z) * 2 + a * 90);
      }), wax, {
        at: [a, .008 + h / 2, b],
        to: g
      });
      mesh(cyl(.0011, .0011, .012, 6), flat("#1a0d06"), {
        at: [a, .013 + h, b],
        cast: false,
        to: g
      });
      const f = flame();
      f.position.set(a, .030 + h, b);
      const hl = halo(g, "#ff8a2c", .20, .42);
      hl.position.copy(f.position);
      g.add(f);
      fires.push(f, hl);
    }
    const l = new THREE.PointLight("#ff9a45", 1, 2.6, 1.5);
    l.position.set(0, .22, .03);
    stand.add(l);
    lights.push(l);
    stands.push(stand);
  }

  // ---- perdenin önünde ağır ağır süzülen sis
  const mist = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 2.3), new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      T: {
        value: 0
      }
    },
    vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: "uniform float T;varying vec2 u;" + NOISE + "void main(){vec2 p=u*vec2(6.,2.6);float a=n(p+vec2(T*.05,-T*.015));a=a*.55+n(p*2.1+vec2(-T*.07,a*1.6))*.30+n(p*4.3+vec2(T*.09,0.))*.15;float e=smoothstep(.0,.16,u.x)*smoothstep(1.,.84,u.x)*smoothstep(1.,.25,u.y)*smoothstep(0.,.12,u.y);gl_FragColor=vec4(mix(vec3(.15,.13,.26),vec3(.27,.20,.27),a)*smoothstep(.36,.86,a)*e*.22,1.);}"
  }));
  mist.position.set(0, 1.15, -1.55);
  sc.add(mist);

  return {
    props,
    /** Dik ekranda soldaki mumlar kadraja girsin diye içeri alınır */
    portrait(p) {
      stands[0].position.set(p ? -.415 : -.50, TY, p ? -.52 : -.46);
    },
    /** Mumların aydınlattığı pay: tepeden bakışta söner, kartlar kendi ışığıyla okunur */
    light(k) {
      lit = k;
    },
    tick(T) {
      lights.forEach((l, i) => {
        const w = RM ? 1 : .90 + .07 * sin(T * 7.3 + i * 2) + .05 * sin(T * 12.7 + i * 5) + .04 * sin(T * 23.1 + i);
        l.intensity = 1.25 * w * lit;
      });
      mist.visible = lit > .5;
      if (RM) return;
      mist.material.uniforms.T.value = T;
      fires.forEach((f, i) => f.material.uniforms.T.value = T + (i >> 1) * 3.7);
      hang.forEach(([g, o, p]) => {
        g.rotation.z = sin(T * .5 + p) * .012;
        o.rotation.y = sin(T * .37 + p) * .55;
      });
    }
  };
}

/** Kartların çıkışında ve dönüşünde uçuşan parıltı */
export function buildSparks(sc, N = 260) {
  const P = new Float32Array(N * 3).fill(-9),
    A = new Float32Array(N * 2),
    L = Array.from({
      length: N
    }, () => null),
    g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(P, 3));
  g.setAttribute("a", new THREE.BufferAttribute(A, 2));
  const m = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      h: {
        value: 800
      }
    },
    vertexShader: "attribute vec2 a;uniform float h;varying float k;void main(){k=a.y;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=max(1.,a.x*h/-p.z);gl_Position=projectionMatrix*p;}",
    fragmentShader: "varying float k;void main(){vec2 p=abs(gl_PointCoord-.5)*2.;float s=max(0.,1.-length(p));float c=pow(max(0.,1.-p.x),14.)*(1.-p.y)+pow(max(0.,1.-p.y),14.)*(1.-p.x);gl_FragColor=vec4(vec3(1.,.78,.36)*(c*1.5+pow(s,5.)*2.2)*k,1.);}"
  });
  const o = new THREE.Points(g, m);
  o.frustumCulled = false;
  o.visible = false;
  sc.add(o);
  let j = 0;
  return {
    size(px) {
      m.uniforms.h.value = px;
    },
    burst(p, n = 26, w = .09, v = .32) {
      if (RM) return;
      for (let i = 0; i < n; i++) {
        const a = Math.random() * 2 * PI,
          q = Math.random();
        L[j++ % N] = {
          p: V(p.x + cos(a) * w * q, p.y + .01, p.z + sin(a) * w * 1.3 * q),
          v: V(cos(a) * v * q, v * (.35 + Math.random() * .8), sin(a) * v * q),
          t: 0,
          d: .55 + Math.random() * .75,
          s: .012 + Math.random() * .022
        };
      }
    },
    tick(dt) {
      let on = false;
      L.forEach((e, i) => {
        if (!e) return;
        e.t += dt;
        if (e.t > e.d) {
          L[i] = null;
          A[i * 2 + 1] = 0;
          return;
        }
        on = true;
        e.v.y -= dt * .55;
        e.v.multiplyScalar(1 - dt * 1.3);
        e.p.addScaledVector(e.v, dt);
        P.set([e.p.x, e.p.y, e.p.z], i * 3);
        const k = e.t / e.d;
        A[i * 2] = e.s;
        A[i * 2 + 1] = Math.min(1, k * 8) * (1 - k) * (.65 + .35 * sin(e.t * 34 + i));
      });
      o.visible = on;
      if (on) g.attributes.position.needsUpdate = g.attributes.a.needsUpdate = true;
    }
  };
}
