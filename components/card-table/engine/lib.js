import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
export { THREE };
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
// zayıf cihaz: telefonlar ve az bellekli bilgisayarlar daha küçük dokularla açılır
export const LITE = (navigator.deviceMemory || 8) <= 4 || matchMedia("(pointer:coarse)").matches;
export const RM = matchMedia("(prefers-reduced-motion:reduce)").matches;
export const renderer = new THREE.WebGLRenderer({
  antialias: false,
  depth: false,
  powerPreference: "high-performance"
});
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.NoToneMapping;
renderer.info.autoReset = false;
// ---- malzeme: fiziksel tabanlı
export const mat = (color, o = {}) => new THREE.MeshStandardMaterial({
  color,
  roughness: .72,
  metalness: 0,
  ...o
});
export const toon = mat;
export const phys = (color, o = {}) => new THREE.MeshPhysicalMaterial({
  color,
  roughness: .6,
  ...o
});
export const flat = (color, o = {}) => new THREE.MeshBasicMaterial({
  color,
  ...o
});
export function mesh(g, m, {
  cast = true,
  recv = true,
  at,
  rot,
  sc,
  to
} = {}) {
  const o = new THREE.Mesh(g, m);
  o.castShadow = cast;
  o.receiveShadow = recv;
  if (at) o.position.set(...at);
  if (rot) o.rotation.set(...rot);
  if (sc) Array.isArray(sc) ? o.scale.set(...sc) : o.scale.setScalar(sc);
  to && to.add(o);
  return o;
}
export const rbox = (w, h, d, r = .01) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
export const cyl = (a, b, h, s = 32, open = false) => new THREE.CylinderGeometry(a, b, h, s, 1, open);
export const lathe = (p, s = 48) => new THREE.LatheGeometry(p.map(q => new THREE.Vector2(q[0], q[1])), s);
export function deform(g, f) {
  const p = g.attributes.position,
    v = V();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    f(v);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}
// ekran kartına giden tuvalin bellekteki kopyası bırakılır; yeniden boyanacak olanlar t.onUpdate = null yapar
const free = t => {
  t.image.width = t.image.height = 0;
};
export function tex(w, h, draw, srgb = true, ro) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.onUpdate = free;
  if (ro) t.userData.rough = 1;
  return t;
}
// fırça efektinin gücü alfa kanalında taşınır: .5 = net kalsın, 1 = tam boya
export const sharp = m => m;
export const rough = t => (t.userData.rough = 1, t);
export const sharpen = () => {};
export const rng = (s = 7) => () => (s = s * 16807 % 2147483647) / 2147483647;
// kabartma dokuları
const rep = (t, x, y) => {
  t = t.clone();
  t.onUpdate = null; // aynı tuvali birkaç doku paylaşır
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(x, y);
  t.needsUpdate = true;
  return t;
};
const B = {};
function noiseC(c, W, H, sz, a, b) {
  const r = rng(sz * 97 + 3),
    d = c.getImageData(0, 0, W, H),
    p = new Uint32Array(d.data.buffer);
  for (let i = 0; i < W * H / (sz * sz) * 1.6; i++) {
    const v = a + r() * (b - a) | 0,
      x = r() * W | 0,
      y = r() * H | 0,
      X = Math.min(W, x + Math.round(sz * (.6 + r()))),
      Y = Math.min(H, y + Math.round(sz * (.6 + r())));
    for (let j = y; j < Y; j++) p.fill(0xff000000 | v * 0x10101, j * W + x, j * W + X);
  }
  c.putImageData(d, 0, 0);
}
export function bump(kind, x = 1, y = 1) {
  B[kind] ??= tex(512, 512, (c, W, H) => {
    c.fillStyle = "#808080";
    c.fillRect(0, 0, W, H);
    const r = rng(11);
    if (kind == "felt") noiseC(c, W, H, 2, 70, 190);
    if (kind == "leather") {
      for (let i = 0; i < 5200; i++) {
        const x = r() * W,
          y = r() * H,
          s = 5 + r() * 8,
          v = 90 + r() * 90 | 0;
        c.fillStyle = `rgb(${v},${v},${v})`;
        c.beginPath();
        c.ellipse(x, y, s, s * .7, r() * 3, 0, 7);
        c.fill();
        c.strokeStyle = "#4a4a4a";
        c.lineWidth = 1.2;
        c.stroke();
      }
    }
    if (kind == "wool") {
      for (let y = 0; y < H; y += 4) for (let x = 0; x < W; x += 4) {
        const t = ((x + y) / 4 | 0) % 4 < 2;
        const v = (t ? 165 : 95) + r() * 40 - 20 | 0;
        c.fillStyle = `rgb(${v},${v},${v})`;
        c.fillRect(x, y, 4, 4);
      }
    }
    if (kind == "knit") {
      const s = 16;
      for (let y = 0; y < H; y += s) for (let x = 0; x < W + s; x += s) {
        const o = y / s % 2 * s / 2,
          X = x - o;
        const g = c.createRadialGradient(X + s / 2, y + s / 2, 1, X + s / 2, y + s / 2, s * .62);
        g.addColorStop(0, "#eee");
        g.addColorStop(1, "#2a2a2a");
        c.fillStyle = g;
        c.fillRect(X, y, s, s);
      }
    }
    if (kind == "wood") {
      for (let y = 0; y < H; y++) {
        const v = 128 + 50 * Math.sin(y * .21 + 3 * Math.sin(y * .031)) + r() * 40 - 20 | 0;
        c.fillStyle = `rgba(${v},${v},${v},.7)`;
        c.fillRect(0, y, W, 1);
      }
      for (let i = 0; i < 900; i++) {
        c.fillStyle = `rgba(40,40,40,${r() * .6})`;
        c.fillRect(r() * W, r() * H, 20 + r() * 90, 1);
      }
    }
    if (kind == "paint") noiseC(c, W, H, 3, 112, 144);
    if (kind == "asphalt") noiseC(c, W, H, 3, 40, 210);
  }, false);
  return rep(B[kind], x, y);
}
// ahşap: renk dokusu
export function woodTex(a, b, planks = 1, w = 1024, h = 512) {
  return tex(w, h, (c, W, H) => {
    const r = rng(planks * 31 + 5),
      ca = new THREE.Color(a),
      cb = new THREE.Color(b),
      ph = H / planks;
    for (let p = 0; p < planks; p++) {
      const o = r() * 40,
        sh = .82 + r() * .32,
        x0 = r() * W;
      for (let y = 0; y < ph; y++) {
        const k = .5 + .5 * Math.sin((y + o) * .16 + 2.4 * Math.sin((y + o) * .034) + p * 2),
          q = ca.clone().lerp(cb, k * .8 + r() * .2).multiplyScalar(sh);
        c.fillStyle = "#" + q.getHexString();
        c.fillRect(0, p * ph + y, W, 1);
      }
      for (let i = 0; i < 70; i++) {
        c.fillStyle = `rgba(20,8,2,${.06 + r() * .16})`;
        c.fillRect(r() * W, p * ph + r() * ph, 60 + r() * 300, 1 + r() * 1.4);
      }
      if (planks > 1) {
        c.fillStyle = "rgba(8,3,1,.85)";
        c.fillRect(0, p * ph, W, 3);
        c.fillRect(x0, p * ph, 3, ph);
        c.fillStyle = "rgba(255,220,170,.12)";
        c.fillRect(0, p * ph + 3, W, 2);
        for (const d of [-14, 14]) {
          c.fillStyle = "#1a1410";
          c.beginPath();
          c.arc(x0 + d, p * ph + ph / 2, 3.4, 0, 7);
          c.fill();
        }
      }
    }
  }, true, 1);
}
export const IM = {};
const got = {};
export const loadImgs = src => Promise.all(Object.entries(src).map(([k, u]) => got[k] ??= new Promise(r => {
  const i = new Image();
  i.onload = i.onerror = r;
  i.src = u;
  IM[k] = i;
})));
export function cover(c, im, x, y, w, h, fx = .5, fy = .5, z = 1) {
  const k = Math.max(w / im.width, h / im.height) * z,
    sw = w / k,
    sh = h / k;
  c.drawImage(im, (im.width - sw) * fx, (im.height - sh) * fy, sw, sh, x, y, w, h);
}
export const imgTex = (k, w = 512, h = 512) => tex(w, h, c => cover(c, IM[k], 0, 0, w, h));
// ---- yansıma ortamı: karanlık oda, birkaç sıcak ve soğuk panel
export function roomEnv(list) {
  const s = new THREE.Scene();
  s.background = new THREE.Color("#0a0910");
  for (const [x, y, z, w, h, col, k] of list) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({
      color: new THREE.Color(col).multiplyScalar(k),
      side: THREE.DoubleSide
    }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    s.add(m);
  }
  const p = new THREE.PMREMGenerator(renderer),
    t = p.fromScene(s, .03).texture;
  p.dispose();
  return t;
}
// ---- canlandırma
const run = new Set();
export const E = {
  io: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
  out: t => 1 - Math.pow(1 - t, 3),
  in: t => t * t * t,
  back: t => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2),
  lin: t => t
};
export const anim = (d, f, e = E.io) => new Promise(r => {
  if (RM && d > .05) d = .05;
  run.add({
    t: 0,
    d,
    f,
    e,
    r
  });
});
export const wait = s => anim(s, () => {}, E.lin);
export function stepAnims(dt) {
  for (const a of [...run]) {
    a.t += dt;
    const k = Math.min(1, a.t / a.d);
    a.f(a.e(k), k);
    if (k == 1) {
      run.delete(a);
      a.r();
    }
  }
}
// ---- son geçiş: ışık taşması, film eğrisi, kenar kararması, ince gren
const RT = (o = {}) => new THREE.WebGLRenderTarget(4, 4, {
  type: THREE.HalfFloatType,
  ...o
});
// 11+11+10 bit renk, 16+16+16+16'nın yarısı kadar yer tutar
const rt = RT({
    samples: 4,
    resolveDepthBuffer: false,
    ...(renderer.extensions.has("EXT_color_buffer_float") && {
      format: THREE.RGBFormat,
      type: THREE.UnsignedInt101111Type
    })
  }),
  b1 = RT({
    depthBuffer: false
  }),
  b2 = RT({
    depthBuffer: false
  });
const VS = "varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}";
const c8 = new THREE.WebGLRenderTarget(4, 4, {
  depthBuffer: false
});
const blur = new THREE.ShaderMaterial({
  depthTest: false,
  uniforms: {
    t: {
      value: null
    },
    d: {
      value: new THREE.Vector2()
    },
    th: {
      value: 0
    }
  },
  vertexShader: VS,
  fragmentShader: `uniform sampler2D t;uniform vec2 d;uniform float th;varying vec2 u;vec3 g(vec2 p){vec3 c=min(texture2D(t,p).rgb,vec3(6.));if(th>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(th,th*2.2,l);}return c;}
void main(){vec3 c=g(u)*.16;for(int i=1;i<7;i++){float f=float(i);float w=.16*exp(-f*f*.075);c+=(g(u+d*f)+g(u-d*f))*w;}gl_FragColor=vec4(c*.72,1.);}`
});
const toneM = new THREE.ShaderMaterial({
  depthTest: false,
  uniforms: {
    t: {
      value: rt.texture
    },
    ex: {
      value: 1.15
    }
  },
  vertexShader: VS,
  fragmentShader: `uniform sampler2D t;uniform float ex;varying vec2 u;vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}void main(){vec4 q=texture2D(t,u);gl_FragColor=vec4(pow(aces(min(q.rgb,vec3(8.))*ex*.82),vec3(1./2.2)),q.a);}`
});
export const post = new THREE.ShaderMaterial({
  depthTest: false,
  uniforms: {
    t: {
      value: c8.texture
    },
    b: {
      value: b1.texture
    },
    s: {
      value: 0
    },
    ex: {
      value: 1.15
    },
    glow: {
      value: .45
    },
    px: {
      value: new THREE.Vector2()
    },
    paint: {
      value: 0
    },
    rad: {
      value: 1
    }
  },
  vertexShader: VS,
  fragmentShader: `uniform sampler2D t,b;uniform float s,ex,glow,paint,rad;uniform vec2 px;varying vec2 u;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
vec3 tm(vec2 p){return texture2D(t,p).rgb;}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 g=gl_FragCoord.xy/rad;vec2 jt=(vec2(n2(g*.16),n2(g*.16+37.))-.5)*1.7+(vec2(n2(g*.55+9.),n2(g*.55+71.))-.5)*.5;vec2 uu=u+jt*px*rad*paint;
 float pk=paint*smoothstep(.5,1.,texture2D(t,u).a);uu=mix(u,uu,pk);vec3 c0=tm(u),c=c0;if(pk>.02){vec3 best=vec3(0.);float W=0.;for(int k=0;k<4;k++){vec2 q=vec2(k==0||k==3?-1.:1.,k<2?-1.:1.);vec3 m=vec3(0.),v=vec3(0.);for(int i=0;i<4;i++)for(int j=0;j<4;j++){vec3 e=tm(uu+q*vec2(float(i),float(j))*px*rad*.95*pk);m+=e;v+=e*e;}m/=16.;v=abs(v/16.-m*m);float w=1./(1e-4+pow(dot(v,vec3(1.))*60.,3.));best+=m*w;W+=w;}c=best/W;}
 c+=texture2D(b,u).rgb*glow*(1.-c*.7);
 float l=dot(c,vec3(.3,.59,.11));c=mix(c,c*vec3(.86,.84,1.16)+vec3(.018,.008,.04),(1.-smoothstep(.0,.42,l))*.8);c=mix(c,c*vec3(1.05,1.,.93),smoothstep(.45,.9,l));c=mix(vec3(l),c,1.12);
 c*=1.+(n2(g*vec2(.35,.09)+n2(g*.05)*6.)-.5)*.07*pk;vec2 q=u-.5;c*=1.-smoothstep(.36,.92,length(q*vec2(1.05,1.)))*.5;c+=(h(gl_FragCoord.xy+s)-.5)*.022;gl_FragColor=vec4(c,1.);}`
});
const qs = new THREE.Scene(),
  qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1),
  qm = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post);
qs.add(qm);
let cap = LITE ? 1.5 : 2,
  hi = false;
export const hiRes = v => {
  if (v != hi) {
    hi = v;
    resize();
  }
};
export const setLow = () => cap = cap > 1 ? 1 : .8;
export function resize() {
  if (!innerWidth) return;
  const w = innerWidth,
    h = innerHeight,
    p = Math.min(Math.max(devicePixelRatio || 1, hi && cap > 1 ? 1.6 : 1), cap, Math.sqrt((LITE ? 1.5e6 : hi ? 2.9e6 : 2.1e6) / (w * h))),
    n = p > 1.45 ? 2 : 4;
  if (n != rt.samples) {
    rt.samples = n;
    rt.dispose();
  }
  renderer.setPixelRatio(p);
  renderer.setSize(w, h);
  rt.setSize(w * p, h * p);
  c8.setSize(w * p, h * p);
  b1.setSize(w * p / 5 | 0, h * p / 5 | 0);
  b2.setSize(w * p / 5 | 0, h * p / 5 | 0);
  post.uniforms.px.value.set(1 / (w * p), 1 / (h * p));
  post.uniforms.rad.value = Math.max(1, p * Math.min(1.25, h / 820));
}
/** Bütün malzemeleri sayfayı kilitlemeden derler. */
export async function compile(scene, cam) {
  renderer.setRenderTarget(rt);
  const all = renderer.compileAsync(scene, cam);
  renderer.setRenderTarget(null);
  await all;
}
/** Ekran kartına giden büyük geometrinin bellekteki kopyasını bırakır; tıklama hesabına girenler hariç tutulmalı. */
export function slim(root) {
  const drop = function () {
    this.array = null;
  };
  root.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || o.geometry.attributes.position.count < 1500) return;
    o.geometry.computeBoundingSphere();
    for (const a of [o.geometry.index, ...Object.values(o.geometry.attributes)]) a?.onUpload(drop);
  });
}
let odd = 0;
renderer.shadowMap.autoUpdate = false;
const pass = (m, to) => {
  qm.material = m;
  renderer.setRenderTarget(to);
  renderer.render(qs, qc);
};
export function render(scene, cam, t) {
  renderer.info.reset();
  post.uniforms.s.value = (t * 12 | 0) % 97;
  renderer.shadowMap.needsUpdate = !(odd++ & 1);
  renderer.setRenderTarget(rt);
  renderer.render(scene, cam);
  const U = blur.uniforms;
  U.t.value = rt.texture;
  U.th.value = .85;
  U.d.value.set(1.5 / b1.width, 0);
  pass(blur, b2);
  U.t.value = b2.texture;
  U.th.value = 0;
  U.d.value.set(0, 1.5 / b1.height);
  pass(blur, b1);
  toneM.uniforms.ex.value = post.uniforms.ex.value;
  pass(toneM, c8);
  pass(post, null);
}
// ---- ses
let ac,
  snd = true;
export const setSound = v => snd = v;
addEventListener("pointerdown", () => {
  ac ??= new (window.AudioContext || window.webkitAudioContext)();
}, {
  once: true
});
function noise(d, f, q, g, type = "lowpass", at = 0) {
  if (!ac || !snd) return;
  const n = ac.sampleRate * d,
    b = ac.createBuffer(1, n, ac.sampleRate),
    a = b.getChannelData(0);
  for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.4);
  const s = ac.createBufferSource();
  s.buffer = b;
  const l = ac.createBiquadFilter();
  l.type = type;
  l.frequency.value = f;
  l.Q.value = q;
  const v = ac.createGain();
  v.gain.value = g;
  s.connect(l).connect(v).connect(ac.destination);
  s.start(ac.currentTime + at);
}
function tone(f, f2, d, g, type = "sine", at = 0) {
  if (!ac || !snd) return;
  const o = ac.createOscillator(),
    v = ac.createGain(),
    t = ac.currentTime + at;
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  o.frequency.exponentialRampToValueAtTime(f2, t + d);
  v.gain.setValueAtTime(g, t);
  v.gain.exponentialRampToValueAtTime(.001, t + d);
  o.connect(v).connect(ac.destination);
  o.start(t);
  o.stop(t + d);
}
export const sfx = {
  slam() {
    noise(.22, 900, 1, 1);
    tone(120, 46, .22, .7);
  },
  flick() {
    noise(.09, 3200, 1, .25, "highpass");
  },
  knock() {
    for (let i = 0; i < 3; i++) {
      noise(.09, 420, 3, 1.1, "lowpass", i * .21);
      tone(170, 90, .09, .5, "triangle", i * .21);
    }
  },
  door() {
    noise(.5, 500, 1, .7);
    tone(90, 50, .4, .25, "sawtooth");
  },
  magic() {
    [784, 988, 1175, 1568, 1976].forEach((f, i) => tone(f, f * 1.004, .7 - i * .05, .045, "sine", i * .07));
    noise(.7, 6500, 2, .05, "highpass", .05);
  },
  pick() {
    noise(.12, 1400, 1, .3);
  },
  car() {
    noise(2.4, 260, 1, .8);
  },
  click() {
    noise(.03, 4200, 2, .3, "highpass");
  },
  tick() {
    noise(.02, 2400, 5, .4, "bandpass");
    tone(1900, 1500, .03, .05, "square");
  },
  bell() {
    tone(1240, 1236, .9, .12);
    tone(1865, 1860, .7, .06);
  }
};
