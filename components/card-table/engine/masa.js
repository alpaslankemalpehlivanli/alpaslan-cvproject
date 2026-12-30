import { THREE, V, toon, phys, roomEnv, sharp, sharpen, flat, mesh, rbox, tex, anim, wait, E, sfx, RM, post, hiRes, LITE } from "./lib.js";
import { buildMan } from "./man.js";
import { buildStage, buildSparks, starPath, moonPath } from "./sahne.js";
import { handTex } from "./el.js";
import { ART, need } from "./art.js";
import { SUITS, CARDS, VALE } from "./data.js";
const CW = .17,
  CH = .238;
export function suitPath(c, g, x, y, s, f) {
  c.fillStyle = f;
  c.beginPath();
  const p = (a, b) => [x + a * s, y + b * s];
  if (g == "♦") {
    c.moveTo(...p(0, -1));
    c.quadraticCurveTo(...p(.3, -.4), ...p(.76, 0));
    c.quadraticCurveTo(...p(.3, .4), ...p(0, 1));
    c.quadraticCurveTo(...p(-.3, .4), ...p(-.76, 0));
    c.quadraticCurveTo(...p(-.3, -.4), ...p(0, -1));
  }
  if (g == "♥") {
    c.moveTo(...p(0, 1));
    c.bezierCurveTo(...p(-.35, .45), ...p(-1, .15), ...p(-1, -.4));
    c.bezierCurveTo(...p(-1, -1.05), ...p(-.15, -1.05), ...p(0, -.42));
    c.bezierCurveTo(...p(.15, -1.05), ...p(1, -1.05), ...p(1, -.4));
    c.bezierCurveTo(...p(1, .15), ...p(.35, .45), ...p(0, 1));
  }
  if (g == "♠") {
    c.moveTo(...p(0, -1));
    c.bezierCurveTo(...p(.35, -.45), ...p(1, -.2), ...p(1, .32));
    c.bezierCurveTo(...p(1, .85), ...p(.3, .85), ...p(.1, .42));
    c.quadraticCurveTo(...p(.14, .85), ...p(.38, 1));
    c.lineTo(...p(-.38, 1));
    c.quadraticCurveTo(...p(-.14, .85), ...p(-.1, .42));
    c.bezierCurveTo(...p(-.3, .85), ...p(-1, .85), ...p(-1, .32));
    c.bezierCurveTo(...p(-1, -.2), ...p(-.35, -.45), ...p(0, -1));
  }
  if (g == "♣") {
    for (const [a, b] of [[0, -.52], [-.52, .22], [.52, .22]]) {
      c.moveTo(x + (a + .46) * s, y + b * s);
      c.arc(x + a * s, y + b * s, .46 * s, 0, 7);
    }
    c.moveTo(...p(-.12, 0));
    c.lineTo(...p(.12, 0));
    c.quadraticCurveTo(...p(.12, .8), ...p(.38, 1));
    c.lineTo(...p(-.38, 1));
    c.quadraticCurveTo(...p(-.12, .8), ...p(-.12, 0));
  }
  c.fill();
}
const PAP = "#f8f0dc",
  // kart dokusu ekranda kaplayacağı yer kadar ayrıntılı
  KS = LITE ? 1 : Math.min(1.5, Math.max(1, Math.min(innerWidth, innerHeight) * devicePixelRatio / 900));
const kart = f => {
  const t = tex(714 * KS, 1000 * KS, c => {
    c.imageSmoothingQuality = "high";
    c.scale(KS, KS);
    f(c, 714, 1000);
  });
  t.anisotropy = 16;
  return t;
};
const paper0 = (c, W, H) => {
  c.fillStyle = PAP;
  c.fillRect(0, 0, W, H);
  const r = (() => {
    let s = 9;
    return () => (s = s * 16807 % 2147483647) / 2147483647;
  })();
  for (let i = 0; i < 2600; i++) {
    c.fillStyle = `rgba(120,90,50,${r() * .05})`;
    c.fillRect(r() * W, r() * H, 1 + r() * 7, .8);
  }
};
const nPath = (c, W, H, m, nw, nh, r) => {
  const a = m,
    b = m,
    x = W - m,
    y = H - m;
  c.beginPath();
  c.moveTo((a + nw + x) / 2, b);
  for (const [p, q, u, v] of [[x, b, x, y], [x, y - nh, x - nw, y - nh], [x - nw, y - nh, x - nw, y], [x - nw, y, a, y], [a, y, a, b], [a, b + nh, a + nw, b + nh], [a + nw, b + nh, a + nw, b], [a + nw, b, x, b]]) c.arcTo(p, q, u, v, r);
  c.closePath();
};
export function cardTex(cd) {
  return kart((c, W, H) => {
    const S = SUITS[cd.s],
      nw = 88,
      nh = 146;
    paper0(c, W, H);
    c.save();
    nPath(c, W, H, 28, nw, nh, 20);
    c.clip();
    ART[cd.id](c, 26, 26, W - 52, H - 52);
    const g = c.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "#ffffff1f");
    g.addColorStop(.35, "#fff0");
    g.addColorStop(.8, "#0000");
    g.addColorStop(1, "#00000038");
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    c.restore();
    nPath(c, W, H, 28, nw, nh, 20);
    c.lineWidth = 5;
    c.strokeStyle = "#17121c";
    c.stroke();
    nPath(c, W, H, 38, nw, nh, 13);
    c.lineWidth = 2.5;
    c.strokeStyle = "#f8e9c4b0";
    c.stroke();
    c.lineWidth = 2;
    c.strokeStyle = S.c + "66";
    c.beginPath();
    c.roundRect(12, 12, W - 24, H - 24, 26);
    c.stroke();
    for (let i = 0; i < 2; i++) {
      c.save();
      if (i) {
        c.translate(W, H);
        c.rotate(Math.PI);
      }
      c.textAlign = "center";
      c.fillStyle = S.c;
      c.font = (cd.v.length > 1 ? 72 : 86) + 'px "Rozha One"';
      c.fillText(cd.v, 66, 96);
      suitPath(c, S.g, 66, 139, 26, S.c);
      c.restore();
    }
  });
}
// arka yüz: bordo, ince altın örgü, ortada madalyon
const backTex = () => kart((c, W, H) => {
  paper0(c, W, H);
  const G = "#e3bb67";
  c.save();
  c.beginPath();
  c.roundRect(28, 28, W - 56, H - 56, 22);
  c.clip();
  let g = c.createRadialGradient(W / 2, H / 2, 60, W / 2, H / 2, 620);
  g.addColorStop(0, "#a31f31");
  g.addColorStop(.6, "#7c1424");
  g.addColorStop(1, "#4e0a16");
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  c.strokeStyle = G;
  c.lineWidth = 2.2;
  c.globalAlpha = .75;
  for (let k = -1; k < 2; k += 2) for (let i = -10; i < 34; i++) {
    c.beginPath();
    for (let y = 0; y <= H; y += 8) c.lineTo(i * 52 + k * y * .6 + (k < 0 ? 0 : -300) + 7 * Math.sin(y * .0605 * 2), y);
    c.stroke();
  }
  c.globalAlpha = 1;
  c.restore();
  for (const [m, w, r] of [[28, 5, 22], [44, 3, 14], [54, 9, 9]]) {
    c.lineWidth = w;
    c.strokeStyle = m == 28 ? "#17121c" : G;
    c.beginPath();
    c.roundRect(m, m, W - 2 * m, H - 2 * m, r);
    c.stroke();
  }
  const X = W / 2,
    Y = H / 2;
  for (const [q, f] of [[186, G], [178, "#5a0d1b"], [164, G], [160, "#7c1424"]]) {
    c.beginPath();
    for (let a = 0; a <= 360; a++) {
      const t = a * Math.PI / 180,
        r = q + 7 * Math.cos(t * 16);
      c.lineTo(X + Math.cos(t) * r, Y + Math.sin(t) * r);
    }
    c.fillStyle = f;
    c.fill();
  }
  for (let i = 0; i < 4; i++) {
    c.save();
    c.translate(X, Y);
    c.rotate(i * Math.PI / 2);
    c.fillStyle = G;
    c.translate(0, -96);
    if (i % 2) {
      c.rotate(-Math.PI / 2);
      moonPath(c, 0, 0, 34);
    } else starPath(c, 0, 0, 36, 5, .42);
    c.fill();
    c.restore();
  }
  c.save();
  c.translate(X, Y);
  c.fillStyle = G;
  starPath(c, 0, 0, 46, 8, .4);
  c.fill();
  c.fillStyle = "#7c1424";
  c.beginPath();
  c.arc(0, 0, 9, 0, 7);
  c.fill();
  c.restore();
  for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    c.save();
    c.translate(a > 0 ? 62 : W - 62, b > 0 ? 62 : H - 62);
    c.scale(a, b);
    c.fillStyle = "#7c1424";
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(104, 0);
    c.quadraticCurveTo(34, 34, 0, 104);
    c.fill();
    c.strokeStyle = G;
    c.lineWidth = 4;
    c.stroke();
    c.fillStyle = G;
    starPath(c, 29, 29, 18, 4, .34);
    c.fill();
    c.restore();
  }
});
// tepeden bakışta kart, sahnenin ışığıyla solmadan kendi renginde görünür
const tk = {
    value: 0
  },
  crisp = m => {
    m.onBeforeCompile = s => {
      s.uniforms.tk = tk;
      s.fragmentShader = "uniform float tk;\n" + s.fragmentShader.replace("#include <opaque_fragment>", `if(tk>0.){vec3 y=min(texture2D(map,vMapUv,-.75).rgb,vec3(.92)),a=2.51-2.43*y,b=.03-.59*y;vec3 q=(-b+sqrt(max(b*b+.56*a*y,vec3(0.))))/(2.*a)/.984;outgoingLight=mix(outgoingLight,q,tk);}
#include <opaque_fragment>`);
    };
    m.customProgramCacheKey = () => "kart";
    return m;
  };
let bt;
const rr = (() => {
  const s = new THREE.Shape(),
    w = CW / 2,
    h = CH / 2,
    r = .011;
  s.moveTo(-w + r, -h);
  s.lineTo(w - r, -h);
  s.quadraticCurveTo(w, -h, w, -h + r);
  s.lineTo(w, h - r);
  s.quadraticCurveTo(w, h, w - r, h);
  s.lineTo(-w + r, h);
  s.quadraticCurveTo(-w, h, -w, h - r);
  s.lineTo(-w, -h + r);
  s.quadraticCurveTo(-w, -h, -w + r, -h);
  const g = new THREE.ShapeGeometry(s, 6),
    p = g.attributes.position,
    u = g.attributes.uv;
  for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / CW + .5, p.getY(i) / CH + .5);
  return g;
})();
const edgeG = (() => {
    const g = new THREE.ExtrudeGeometry(rr.parameters.shapes, {
      depth: .0021,
      bevelEnabled: false,
      curveSegments: 6
    });
    g.translate(0, 0, -.00105);
    return g;
  })(),
  edgeM = toon("#cbbd9c", {
    roughness: .8
  });
function card3d(t) {
  bt ??= backTex();
  const g = new THREE.Group();
  const f = new THREE.Mesh(rr, crisp(toon("#fff", {
    map: t,
    roughness: .95,
    envMapIntensity: .15
  })));
  f.castShadow = true;
  f.receiveShadow = true;
  f.position.z = .0012;
  const b = new THREE.Mesh(rr, crisp(toon("#fff", {
    map: bt,
    roughness: .95,
    envMapIntensity: .15
  })));
  b.rotation.y = Math.PI;
  b.castShadow = true;
  b.position.z = -.0012;
  const o = new THREE.Mesh(edgeG, edgeM);
  o.raycast = () => {};
  o.castShadow = true;
  sharp(f.material);
  g.add(f, b, o);
  g.f = f;
  return g;
}
export const telWall = () => {
  const c = document.createElement("canvas");
  c.width = 440;
  c.height = 920;
  telDraw(c.getContext("2d"), 440, 920, true, true);
  return c.toDataURL("image/jpeg", .9);
};
function telDraw(c, W0, H0, on, bare) {
  c.save();
  c.scale(W0 / 440, H0 / 920);
  const W = 440,
    H = 920,
    d = new Date();
  let g = c.createLinearGradient(0, 0, W * .4, H);
  [[0, "#0b1330"], [.4, "#27306f"], [.7, "#7b3b7c"], [1, "#f08a5d"]].forEach(([p, k]) => g.addColorStop(p, k));
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  // duvar kâğıdı: üst üste kıvrımlar
  [["#f7b267", "#c8553d", 560], ["#e05a6d", "#5c1f55", 650], ["#7a3b9a", "#241250", 745], ["#2a2a72", "#0a0d26", 835]].forEach(([a, b, y], i) => {
    c.save();
    c.shadowColor = "#0009";
    c.shadowBlur = 34;
    c.shadowOffsetY = -6;
    g = c.createLinearGradient(i % 2 ? W : 0, y - 150, W / 2, y + 240);
    g.addColorStop(0, a);
    g.addColorStop(1, b);
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(-40, H + 50);
    c.lineTo(-40, y + (i % 2 ? 70 : -70));
    c.bezierCurveTo(W * .3, y + (i % 2 ? -150 : 110), W * .62, y + (i % 2 ? 150 : -170), W + 40, y + (i % 2 ? -70 : 60));
    c.lineTo(W + 40, H + 50);
    c.fill();
    c.restore();
  });
  if (bare) return c.restore();
  c.fillStyle = "#000";
  c.beginPath();
  c.roundRect(W / 2 - 64, 20, 128, 37, 19);
  c.fill();
  c.fillStyle = "#fff";
  for (let i = 0; i < 4; i++) {
    c.beginPath();
    c.roundRect(318 + i * 8, 45 - 6 - i * 4, 5.5, 6 + i * 4, 1.6);
    c.fill();
  }
  c.lineWidth = 2;
  c.strokeStyle = "#fffb";
  c.beginPath();
  c.roundRect(364, 28, 34, 18, 5.5);
  c.stroke();
  c.beginPath();
  c.roundRect(367, 31, 23, 12, 3);
  c.fill();
  c.font = '700 21px "Sofia Sans"';
  c.textAlign = "left";
  c.fillText("Sahne", 44, 46);
  c.textAlign = "center";
  c.fillStyle = "#fffffff0";
  c.font = '700 31px "Sofia Sans"';
  c.fillText(d.toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    weekday: "long"
  }), W / 2, 128);
  c.font = '800 138px "Sofia Sans"';
  c.fillText(String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"), W / 2, 250);
  const row = (y, a, b, t, u, ic) => {
    c.fillStyle = "#10122ab0";
    c.beginPath();
    c.roundRect(18, y, W - 36, 150, 38);
    c.fill();
    c.strokeStyle = "#ffffff30";
    c.lineWidth = 1.5;
    c.stroke();
    g = c.createLinearGradient(0, y + 25, 0, y + 125);
    g.addColorStop(0, a);
    g.addColorStop(1, b);
    c.fillStyle = g;
    c.beginPath();
    c.roundRect(38, y + 25, 100, 100, 25);
    c.fill();
    c.save();
    c.translate(88, y + 75);
    c.fillStyle = c.strokeStyle = "#fff";
    c.lineWidth = 7.5;
    c.lineJoin = c.lineCap = "round";
    ic();
    c.restore();
    c.textAlign = "left";
    c.fillStyle = "#fff";
    c.font = '800 47px "Sofia Sans"';
    c.fillText(t, 158, y + 72);
    c.fillStyle = "#ffffffc8";
    c.font = '700 27px "Sofia Sans"';
    c.fillText(u, 158, y + 110);
  };
  row(330, "#5fd0ff", "#1673f0", "İletişim", "E-posta, LinkedIn, CV", () => {
    c.beginPath();
    c.roundRect(-33, -23, 66, 46, 7);
    c.stroke();
    c.beginPath();
    c.moveTo(-31, -19);
    c.lineTo(0, 6);
    c.lineTo(31, -19);
    c.stroke();
  });
  row(496, on ? "#ffb340" : "#8d8d99", on ? "#ff7a1a" : "#55555f", on ? "Ses açık" : "Ses kapalı", on ? "Kapatmak için dokun" : "Açmak için dokun", () => {
    c.beginPath();
    c.moveTo(-34, -10);
    c.lineTo(-20, -10);
    c.lineTo(-2, -26);
    c.lineTo(-2, 26);
    c.lineTo(-20, 10);
    c.lineTo(-34, 10);
    c.closePath();
    c.fill();
    c.beginPath();
    if (on) {
      c.arc(0, 0, 17, -.8, .8);
      c.moveTo(32 * Math.cos(.8), -32 * Math.sin(.8));
      c.arc(0, 0, 32, -.8, .8);
    } else {
      c.moveTo(12, -12);
      c.lineTo(34, 12);
      c.moveTo(34, -12);
      c.lineTo(12, 12);
    }
    c.stroke();
  });
  for (const s of [-1, 1]) {
    c.save();
    c.translate(W / 2 + s * 142, 820);
    c.fillStyle = "#0000006e";
    c.beginPath();
    c.arc(0, 0, 38, 0, 7);
    c.fill();
    c.fillStyle = c.strokeStyle = "#fff";
    c.lineWidth = 3.5;
    c.lineJoin = "round";
    if (s < 0) {
      c.beginPath();
      c.moveTo(-9, -19);
      c.lineTo(9, -19);
      c.lineTo(9, -11);
      c.lineTo(5, -4);
      c.lineTo(5, 19);
      c.lineTo(-5, 19);
      c.lineTo(-5, -4);
      c.lineTo(-9, -11);
      c.fill();
    } else {
      c.beginPath();
      c.roundRect(-19, -11, 38, 26, 6);
      c.stroke();
      c.beginPath();
      c.arc(0, 2, 7.5, 0, 7);
      c.stroke();
      c.fillRect(-7, -16, 14, 5);
    }
    c.restore();
  }
  c.fillStyle = "#fff";
  c.beginPath();
  c.roundRect(W / 2 - 72, H - 18, 144, 6, 3);
  c.fill();
  c.restore();
}
export function buildMasa(ui) {
  const sc = new THREE.Scene();
  sc.background = new THREE.Color("#07050d");
  sc.fog = new THREE.Fog("#07050d", 2.6, 6.4);
  sc.environment = roomEnv([[0, 3, 0, 1.6, 1.6, "#ffd9a0", 9], [-4, 1.5, -1, 1.5, 3, "#6f86ff", 1.6], [4, 1.2, 1, 1.2, 2.4, "#ff9d5c", 1.8], [0, 1, 4, 3, 1, "#ffe6c0", .8]]);
  sc.environmentIntensity = .24;
  const cam = new THREE.PerspectiveCamera(40, 1, .02, 20);
  sc.add(cam);
  const TY = .76;
  const stage = buildStage(sc, TY),
    sparks = buildSparks(sc);
  // adam
  const BR = .20,
    HP = -.21;
  const man = buildMan({
    look: "magician"
  });
  man.root.position.set(0, 1.17, -1.0);
  man.body.rotation.x = BR;
  sc.add(man.root);
  const fan = new THREE.Group();
  for (let i = 0; i < 5; i++) {
    const c = card3d(bt ??= backTex());
    c.scale.setScalar(.62);
    {
      const a = (i - 2) * .19;
      c.rotation.set(0, Math.PI, a);
      c.position.set(Math.sin(a) * .12, Math.cos(a) * .12 - .12, i * .003);
    }
    fan.add(c);
  }
  man.body.add(fan);
  fan.position.set(-.115, -.032, .445);
  fan.rotation.set(-.30, .18, .02);
  // sağ el yelpazeyi alttan kavrar: parmaklar sırtta, başparmak öbür yüzde
  function grip() {
    fan.updateMatrix();
    const a = 1.18,
      f = V(Math.sin(a), Math.cos(a), 0),
      n = V(0, 0, 1),
      m = new THREE.Matrix4().makeBasis(V().crossVectors(n, f), n, f);
    m.premultiply(new THREE.Matrix4().makeRotationFromEuler(fan.rotation));
    const e = new THREE.Euler().setFromRotationMatrix(m);
    return [V(-.104, -.116, .040).applyMatrix4(fan.matrix), [e.x, e.y, e.z], V(-1, -.75, 0)];
  }
  const rest = {
    L: grip(),
    R: [V(.25, -.268, .585), [.04, -.5, 0]]
  };
  const pose = () => {
    man.setArm("L", ...rest.L);
    man.setArm("R", ...rest.R);
  };
  pose();
  man.arms.L.hand.curl(.17, .04);
  man.arms.L.hand.thumb(.85, .0, 0);
  for (const k of ["L", "R"]) {
    man.arms[k].hand.g.traverse(o => {
      if (o.isMesh) o.material.color.setRGB(.47, .40, .385);
    });
  }
  man.arms.R.hand.curl(.32, .05);
  // sahne spotu
  const lamp = new THREE.Group();
  lamp.position.set(0, 2.55, -.12);
  sc.add(lamp);
  const LY = -.86;
  const spot = new THREE.SpotLight("#ffc68a", 7.5, 5, .92, .75, 1.3);
  spot.position.set(0, LY + .02, 0);
  spot.target.position.set(0, LY - 1.5, 0);
  spot.castShadow = true;
  spot.shadow.mapSize.set(1024, 1024);
  spot.shadow.bias = -.0008;
  spot.shadow.normalBias = .008;
  spot.shadow.camera.near = .12;
  lamp.add(spot, spot.target);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(1.15, 1.5, 56, 1, true), new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    vertexShader: "varying float y;void main(){y=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: "varying float y;void main(){gl_FragColor=vec4(vec3(1.,.72,.36)*pow(y,3.)*.018,1.);}"
  }));
  cone.position.y = LY - .72;
  lamp.add(cone);
  sc.add(new THREE.HemisphereLight("#6f6aa8", "#2a1626", .55));
  const fc = new THREE.SpotLight("#ffc896", 4.6, 3, .30, .9, 1);
  fc.position.set(-.72, 1.30, .28);
  fc.target = man.head;
  sc.add(fc);
  // perdede, adamın ardında loş bir hale: siyah takım karanlıkta kaybolmaz
  const back = new THREE.PointLight("#a8a0b4", 1.5, 2.2, 1.3);
  back.position.set(0, 1.30, -1.95);
  sc.add(back);
  // arkadan gelen kenar ışığı yalnız adama düşer; masayı ve zemini boyamaz
  const rim = new THREE.SpotLight("#c4c2d4", 2.4, 4, .26, .6, 1);
  rim.position.set(-1.25, 2.15, -1.7);
  rim.target = man.head;
  sc.add(rim);
  const fr = new THREE.PointLight("#ffb978", 1.0, 2.4, 1.4);
  fr.position.set(.15, 1.0, .1);
  sc.add(fr);
  const face = new THREE.SpotLight("#ffe2b0", 0, 3, .42, .6, 1);
  face.position.set(.35, 1.12, .35);
  face.target = man.head;
  sc.add(face);
  // telefon: iletişim ve ses
  const tel = new THREE.Group(),
    pw = .116,
    ph = .240;
  sc.add(tel);
  const rs = (w, h, r) => {
    const s = new THREE.Shape(),
      x = -w / 2,
      y = -h / 2,
      q = Math.PI / 2;
    s.absarc(-x - r, y + r, r, -q, 0);
    s.absarc(-x - r, -y - r, r, 0, q);
    s.absarc(x + r, -y - r, r, q, 2 * q);
    s.absarc(x + r, y + r, r, 2 * q, 3 * q);
    return s;
  };
  {
    const ti = phys("#a39e97", {
        metalness: 1,
        roughness: .27,
        envMapIntensity: 2.6
      }),
      B = .0021,
      g = new THREE.ExtrudeGeometry(rs(pw - 2 * B, ph - 2 * B, .0175), {
        depth: .0062,
        bevelEnabled: true,
        bevelSize: B,
        bevelThickness: .0018,
        bevelSegments: 6,
        curveSegments: 20
      });
    g.translate(0, 0, -.0049);
    mesh(g, ti, {
      to: tel
    });
    for (const [x, y, h] of [[1, .036, .030], [-1, .050, .017], [-1, .026, .017], [-1, .074, .010]]) mesh(rbox(.0022, h, .0032, .001), ti, {
      at: [x * (pw / 2 + .0002), y, -.0012],
      to: tel
    });
    const dk = flat("#4b4845");
    for (const s of [-1, 1]) for (const y of [-.088, .092]) mesh(rbox(.0004, .0011, .0066, .0001), dk, {
      at: [s * pw / 2, y, -.0012],
      to: tel
    });
    const gl = new THREE.Mesh(new THREE.ShapeGeometry(rs(pw - .0034, ph - .0034, .0172), 20), phys("#040406", {
      roughness: .08,
      clearcoat: 1,
      clearcoatRoughness: .03,
      envMapIntensity: 1.4
    }));
    gl.position.z = .0032;
    gl.receiveShadow = true;
    tel.add(gl);
    const hz = tex(128, 128, (c, W) => {
        const g = c.createRadialGradient(64, 64, 8, 64, 64, 64);
        g.addColorStop(0, "#8f7fd0");
        g.addColorStop(1, "#000");
        c.fillStyle = g;
        c.fillRect(0, 0, W, W);
      }),
      h = new THREE.Mesh(new THREE.PlaneGeometry(pw * 2.1, ph * 1.55), new THREE.MeshBasicMaterial({
        map: hz,
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false,
        opacity: .16
      }));
    h.position.z = -.0046;
    h.name = "hz";
    tel.add(h);
    tel.hz = h;
  }
  const TW = 440,
    TH = 920;
  let sesOn = true;
  const telT = tex(TW, TH, c => telDraw(c, TW, TH, true));
  const rr = (w, h, r) => {
    const g = new THREE.ShapeGeometry(rs(w, h, r), 20),
      P = g.attributes.position,
      U = g.attributes.uv;
    for (let i = 0; i < P.count; i++) U.setXY(i, P.getX(i) / w + .5, P.getY(i) / h + .5);
    return g;
  };
  const telS = new THREE.Mesh(rr(pw - .0092, ph - .0092, .0148), flat("#c9c9d0", {
    map: telT
  }));
  telT.anisotropy = 16;
  telT.onUpdate = null;
  telS.position.z = .0034;
  tel.add(telS);
  {
    const g = new THREE.Mesh(rr(pw - .0036, ph - .0036, .017), phys("#000", {
      transparent: true,
      opacity: .10,
      roughness: .06,
      clearcoat: 1,
      clearcoatRoughness: .02,
      envMapIntensity: 3,
      depthWrite: false
    }));
    g.position.z = .0037;
    tel.add(g);
  }
  const telH = new THREE.Mesh(new THREE.PlaneGeometry(pw * 1.25, ph * 1.12), new THREE.MeshBasicMaterial({
    visible: false
  }));
  telH.position.z = .006;
  telH.userData.tel = true;
  tel.add(telH);
  const tq0 = new THREE.Quaternion(),
    tl = {
      k: 0,
      h: 0,
      p: V()
    };
  let telAt = -1;
  function telPaint() {
    const c = telT.image.getContext("2d");
    c.setTransform(1, 0, 0, 1, 0, 0);
    telDraw(c, TW, TH, sesOn);
    telT.needsUpdate = true;
  }
  const deck = new THREE.Group();
  deck.position.set(.52, TY, -.1);
  deck.rotation.y = -.35;
  sc.add(deck);
  for (let i = 0; i < 9; i++) {
    const c = card3d(bt);
    c.rotation.set(Math.PI / 2, 0, (i % 3 - 1) * .03);
    c.position.y = .004 + i * .0052;
    deck.add(c);
  }
  // eldeki dört kart
  const hand = new THREE.Group();
  cam.add(hand);
  const hl = new THREE.PointLight("#ffdca8", .16, 1.2, 1);
  hl.position.set(0, .2, -.15);
  cam.add(hl);
  const hs = Object.keys(SUITS).map((k, i) => {
    const c = card3d(handTex(k, suitPath));
    c.k = k;
    c.i = i;
    c.f.userData.hand = c;
    c.lift = 0;
    c.traverse(o => {
      o.castShadow = false;
      o.receiveShadow = false;
    });
    c.children.forEach(m => {
      if (m.material.map && m != c.children[1]) m.material = sharp(flat("#d8cfc2", {
        map: m.material.map
      }));
    });
    hand.add(c);
    return c;
  });
  let gl = 0,
    happy = 0,
    sm = .4,
    bw = .1;
  let spread = null,
    slamming = false,
    H = 1.8;
  let port = false,
    hover = null,
    busy = true,
    state = "table",
    mx = 0,
    my = 0,
    cur = null;
  // kutudan ara ara kaçan kıvılcımlar
  const BOX = V(.36, TY + .07, -.40);
  let leak = 0;
  const onTable = [];
  const base = {
    p: V(),
    t: V()
  };
  let telX = -.5;
  function layout(w, h) {
    cam.aspect = w / h;
    const was = port;
    port = w < h;
    if (was != port && !busy && state == "table") tell();
    sparks.size(h * 1.1);
    stage.portrait(port);
    cam.fov = port ? 58 : 40;
    cam.updateProjectionMatrix();
    if (spread) {
      const P = slots(spread.length);
      spread.forEach((c, i) => {
        c.to = P[i];
        if (!busy) c.position.copy(P[i]);
      });
    }
    base.p.set(0, port ? 1.52 : 1.43, port ? 1.42 : 1.4);
    base.t.set(0, port ? .95 : 1.05, -.35);
    {
      const d = V().subVectors(base.t, base.p).normalize(),
        q = V(0, TY, port ? .03 : 0).sub(base.p).dot(d);
      telX = -Math.min(.60, q * Math.tan(cam.fov * Math.PI / 360) * cam.aspect - (port ? .092 : .12));
    }
    const hh = Math.tan(cam.fov * Math.PI / 360) * .6,
      hw = hh * cam.aspect;
    const s = port ? Math.min(.72, hw * 2 / .62) : .56;
    hs.forEach((c, i) => {
      const o = i - 1.5;
      c.b = {
        x: o * CW * s * (port ? .72 : .84),
        y: -hh + CH * s * (port ? .36 : .33) - Math.abs(o) ** 2 * .006,
        r: -o * .085,
        s,
        z: -.6 + i * .003
      };
    });
  }
  const cq = new THREE.Quaternion(),
    cp = V(),
    dive = {
      k: 0,
      p: V(),
      q: new THREE.Quaternion()
    };
  function put(cd) {
    const c = card3d(cardTex(cd));
    c.cd = cd;
    c.f.userData.table = c;
    c.f.material.color.setScalar({
      ose: .4,
      ayaz: .36,
      tiger: .52,
      ggj: .6
    }[cd.id] || .66);
    return c;
  }
  const scrap = c => {
    c.f.material.map.dispose();
    c.f.material.dispose();
    c.children[1].material.dispose();
  };
  const spots = [[0, -.2], [-.2, -.16], [.2, -.18], [-.1, -.1], [.1, -.12]];
  // kartı çarpmaz, masaya bırakır ve parlatır
  async function reveal(cd) {
    busy = slamming = true;
    ui.hint("");
    const c = put(cd);
    const a = man.arms.R;
    const grp = new THREE.Group();
    grp.add(c);
    c.rotation.set(Math.PI / 2, 0, 0);
    c.position.set(-.03, -.03, .13);
    a.hand.g.add(grp);
    a.hand.curl(.18, 0);
    const h0 = rest.R[0],
      up = V(.2, .2, .50),
      dn = V(.05, -.235, .62),
      p = V();
    const [sx, sz] = cd.id == "vale" ? [-.19, -.15] : spots[onTable.length % 5];
    man.look(.1, -.1);
    await anim(.42, k => {
      p.lerpVectors(h0, up, k);
      man.setArm("R", p, [.04 - .92 * k, -.5 + .3 * k, 0]);
      man.head.rotation.x = HP - .06 * k;
    });
    sfx.magic();
    await wait(.25);
    await anim(.34, k => {
      p.lerpVectors(up, dn, k);
      man.setArm("R", p, [-.88 + 1.1 * k, -.2, 0]);
      man.body.rotation.x = BR + .10 * k;
      man.head.rotation.x = HP - .06 + .16 * k;
    });
    sfx.flick();
    grp.remove(c);
    c.scale.setScalar(1.12);
    const y = TY + .006 + onTable.length * .004,
      rz = (Math.random() - .5) * .24;
    c.rotation.set(-Math.PI / 2, 0, rz);
    c.position.set(sx, y, sz);
    sc.add(c);
    onTable.push(c);
    sparks.burst(c.position, 60, .11, .42);
    await wait(.2);
    anim(.5, k => {
      p.lerpVectors(dn, h0, k);
      man.setArm("R", p, [.22 - .18 * k, -.2 - .3 * k, 0]);
      man.body.rotation.x = BR + .10 * (1 - k);
      man.head.rotation.x = HP + .1 - .1 * k;
      a.hand.curl(.18 + .14 * k, .05 * k);
    });
    if (cd.id == "vale") {
      anim(1, k => {
        face.intensity = 2.6 * k;
        man.look(0, 0);
      });
      happy = 1;
      ui.say("Seçtiğin kart bu muydu?");
      await wait(1.5);
    } else await wait(.45);
    slamming = false;
    await open(c);
  }
  async function open(c) {
    busy = true;
    state = "page";
    cur = c;
    c.updateMatrixWorld();
    const n = V(0, 0, 1).applyQuaternion(c.quaternion),
      d = port ? .36 : .3;
    dive.p.copy(c.position).addScaledVector(n, d / (port ? 1 : 1));
    dive.q.copy(c.quaternion);
    await anim(.85, k => {
      dive.k = k;
    });
    ui.page(c.cd, () => close());
    ui.nav(false);
    busy = false;
  }
  async function close() {
    if (busy || state != "page") return;
    busy = true;
    ui.page(null);
    if (face.intensity) anim(.6, k => face.intensity = 2.6 * (1 - k));
    await anim(.75, k => {
      dive.k = 1 - k;
    });
    state = spread ? "spread" : "table";
    if (cur.cd == VALE) await toss(cur);
    ui.nav(true);
    busy = false;
    tell();
  }
  async function toss(c) {
    const a = onTable.indexOf(c);
    if (a < 0) return;
    const f = c.position.clone(),
      qf = c.quaternion.clone(),
      to = V(.52, TY + .004 + 9 * .0052, -.1),
      qt = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, .35)),
      h0 = rest.R[0],
      p = V(),
      rc = V(-.02, -.255, .70),
      ed = V(.32, -.22, .60);
    await anim(.28, k => {
      p.lerpVectors(h0, rc, k);
      man.setArm("R", p, rest.R[1]);
    });
    sfx.flick();
    anim(.5, k => {
      k < .55 ? p.lerpVectors(rc, ed, k / .55) : p.lerpVectors(ed, h0, (k - .55) / .45);
      man.setArm("R", p, rest.R[1]);
    });
    const qs = new THREE.Quaternion();
    await anim(.55, k => {
      c.position.lerpVectors(f, to, k);
      c.position.y += Math.sin(k * Math.PI) * .13;
      c.quaternion.slerpQuaternions(qf, qt, k);
      c.quaternion.premultiply(qs.setFromAxisAngle(Y, (1 - k) * k * 2.2));
      c.scale.setScalar(1.12 - .12 * k);
    });
    sfx.slam();
    onTable.splice(a, 1);
    sc.remove(c);
    scrap(c);
  }
  let told = false;
  function tell() {
    if (spread) {
      if (told) return ui.hint("");
      told = true;
      ui.hint("Açmak için bir karta dokun.");
      wait(4).then(() => spread && ui.hint(""));
      return;
    }
    ui.hint(port ? "Bir kart seç ya da telefona dokun." : "Bir kart seç.\nİletişim ve ses için telefona dokun.");
  }
  const V0 = V(),
    V1 = V(),
    q0 = new THREE.Quaternion(),
    q1 = new THREE.Quaternion();
  function telPose(dt) {
    const m = new Date().getMinutes();
    if (m != telAt) {
      telAt = m;
      telPaint();
    }
    const on = hover == tel ? 1 : 0;
    tl.h += (on - tl.h) * Math.min(1, dt * 12);
    const A = V0.set(telX, TY + .0055, port ? .03 : .0);
    if (top.k && !port) {
      const h = (H - TY) * Math.tan(cam.fov * Math.PI / 360);
      const z = Math.min(1, h * .5 / ph);
      tl.s = 1 + (z - 1) * top.k;
      V1.set(-h * cam.aspect + ph * z * .36, TY + .0055, h - ph * z * .60);
      A.lerp(V1, top.k);
    } else tl.s = 1;
    A.y += tl.h * .012;
    q0.setFromEuler(ey.set(-Math.PI / 2, 0, (port ? .16 : .42) * (1 - top.k)));
    tel.visible = tl.k < 1 && !(top.k > .5 && (port || cam.aspect < 1.45));
    if (tl.k) {
      V1.set(0, 0, -.56).applyQuaternion(cam.quaternion).add(cam.position);
      q1.copy(cam.quaternion);
      A.lerp(V1, tl.k);
      A.y += Math.sin(tl.k * Math.PI) * .05;
      q0.slerp(q1, tl.k);
    }
    tel.hz.visible = tl.k < .02 && top.k < .5;
    tel.scale.setScalar(tl.s + (1 - tl.s) * tl.k);
    tel.position.copy(A);
    tel.quaternion.copy(q0);
  }
  async function phone() {
    if (busy || state != "table" && state != "spread") return;
    busy = true;
    hover = null;
    ui.hint("");
    sfx.click();
    await anim(.45, k => tl.k = k, E.out);
    ui.phone(async () => {
      sfx.flick();
      await anim(.4, k => tl.k = 1 - k);
      busy = false;
      tell();
    });
  }
  const SAY = {
    maca: "Tek karttan beş oyun.",
    kupa: "Bir karttan üç iş çıktı.",
    sinek: "Bunlarda hile yok."
  };
  async function drop(k) {
    const c = hs.find(c => c.k == k);
    sfx.flick();
    await anim(.26, q => {
      c.fl = q;
    });
    return () => anim(.4, q => {
      c.fl = 1 - q;
    });
  }
  let next = null;
  async function play(k) {
    if (busy) {
      if (state == "spread") {
        next = k;
        ui.tab(k);
      }
      return;
    }
    if (spread) await gather(k);
    if (state != "table") return;
    busy = true;
    const [up] = await Promise.all([drop(k), need(k == "karo" ? [VALE.id] : CARDS.filter(c => c.s == k).map(c => c.id))]);
    if (k == "karo") {
      await vale();
      up();
      return;
    }
    await deal(k);
    up();
    if (next) {
      const n = next;
      next = null;
      if (n == "topla") gather();else if (n != k) play(n);else ui.tab(k);
    }
  }
  async function vale() {
    const v = onTable.find(c => c.cd == VALE);
    if (v) return open(v);
    return reveal(VALE);
  }
  let dz = 0;
  function slots(n) {
    const W = innerWidth,
      Hh = innerHeight,
      sm = port || W <= 760,
      T = sm ? 48 : 78,
      B = sm ? 70 : 74,
      g = CW * 1.075,
      h = CH * 1.055,
      t = Math.tan(cam.fov * Math.PI / 360),
      L = [[n], ...(n > 3 ? [[3, n - 3], [2, 1, n - 3]] : n == 3 ? [[2, 1], [1, 1, 1]] : [])];
    let best;
    L.forEach((R, i) => {
      const m = Math.max(...R),
        u = Math.max(m * g / (W - (sm ? 20 : 120)), R.length * h / (Hh - T - B), .00052 * (900 / Hh)) * (1 + i * .04);
      if (!best || u < best.u) best = {
        u,
        R
      };
    });
    const {
      u,
      R
    } = best;
    H = TY + u * Hh / 2 / t;
    dz = (T - B) / 2 * u;
    return R.flatMap((m, r) => Array.from({
      length: m
    }, (_, i) => V((i - (m - 1) / 2) * g, TY + .006, (r - (R.length - 1) / 2) * h + dz)));
  }
  const qa = new THREE.Quaternion(),
    qb = new THREE.Quaternion(),
    ey = new THREE.Euler(),
    Y = V(0, 1, 0);
  const lay = (c, f) => {
    qa.setFromEuler(ey.set(-Math.PI / 2, 0, c.rz));
    c.quaternion.copy(qa.multiply(qb.setFromAxisAngle(Y, Math.PI * f)));
  };
  async function deal(k) {
    busy = true;
    state = "spread";
    ui.hint("");
    happy = 1;
    ui.say(SAY[k], 2.2);
    onTable.forEach(c => c.visible = false);
    const L = CARDS.filter(c => c.s == k),
      P = slots(L.length);
    spread = L.map((cd, i) => {
      const c = put(cd);
      c.rz = Math.sin(i * 7.3 + 2) * .028;
      c.to = P[i];
      c.position.set(.62, TY + .06, -.12);
      lay(c, 1);
      c.visible = false;
      sc.add(c);
      return c;
    });
    ui.cards(spread.map(c => c.cd));
    const a = man.arms.R,
      p = V(),
      fr = rest.R[0],
      to = V(.3, -.24, .62);
    anim(1, k => top.k = k);
    await wait(.45);
    // önce kapalı dağıtılır, sonra hepsi aynı anda açılır
    for (const c of spread) {
      c.visible = true;
      const f = c.position.clone();
      sfx.flick();
      anim(.42, k => {
        c.position.lerpVectors(f, c.to, k);
        c.position.y += Math.sin(k * Math.PI) * .07;
        c.spin = (1 - k) * 2.4;
        lay(c, 1);
        c.rotateZ(c.spin);
      }, E.out);
      anim(.2, k => {
        p.lerpVectors(fr, to, Math.sin(k * Math.PI));
        man.setArm("R", p, rest.R[1]);
      });
      await wait(.2);
    }
    await wait(.4);
    const flip = c => {
      sfx.flick();
      return anim(.42, k => {
        lay(c, 1 - k);
        c.position.y = c.to.y + Math.sin(k * Math.PI) * .1;
      });
    };
    const bk = V(.36, -.2, .2);
    anim(.5, k => {
      p.lerpVectors(fr, bk, k);
      man.setArm("R", p, rest.R[1]);
    });
    sfx.magic();
    spread.forEach(c => sparks.burst(c.to, 34, .12, .30));
    await Promise.all(spread.map(flip));
    busy = false;
    tell();
  }
  async function gather(k) {
    if (busy) {
      if (state == "spread") next = "topla";
      return;
    }
    if (!spread) return;
    if (k) ui.tab(k);
    busy = true;
    ui.hint("");
    const s = spread,
      f = s.map(c => c.position.clone());
    spread = null;
    sfx.flick();
    const p = V(),
      bk = V(.36, -.2, .2);
    await anim(.55, k => {
      p.lerpVectors(bk, rest.R[0], k);
      man.setArm("R", p, rest.R[1]);
      s.forEach((c, i) => {
        c.position.lerpVectors(f[i], V(.62, TY + .05, -.12), k);
        lay(c, k);
      });
      top.k = 1 - k;
    });
    s.forEach(c => {
      sc.remove(c);
      scrap(c);
    });
    onTable.forEach(c => c.visible = true);
    state = "table";
    busy = false;
    if (!k || k == "karo") ui.cards(null);
    tell();
  }
  const top = {
    k: 0
  };
  const ray = new THREE.Raycaster();
  function hit(nx, ny) {
    ray.setFromCamera({
      x: nx,
      y: ny
    }, cam);
    const tt0 = (state == "table" || state == "spread") && tel.visible && ray.intersectObject(telH)[0];
    if (state == "table") {
      const r = ray.intersectObjects(hs.map(c => c.f))[0];
      if (r) return r.object.userData.hand;
      const t = ray.intersectObjects(onTable.map(c => c.f))[0];
      return t && !(tt0 && tt0.distance < t.distance) ? t.object.userData.table : tt0 ? tel : null;
    }
    if (state == "spread") {
      const r = ray.intersectObjects(spread.map(c => c.f))[0];
      return r ? r.object.userData.table : tt0 ? tel : null;
    }
    return null;
  }
  const m4 = new THREE.Matrix4(),
    tq = new THREE.Quaternion(),
    tp = V(),
    tt = V();
  let T = 0;
  sharpen(sc);
  return {
    sc,
    cam,
    layout,
    phone,
    ses(v) {
      sesOn = v;
      telPaint();
    },
    play,
    gather,
    close,
    openCard(id) {
      const c = !busy && spread && spread.find(c => c.cd.id == id);
      if (c) open(c);
    },
    vale: () => play("karo"),
    state: () => state,
    async enter() {
      post.uniforms.ex.value = 1.2;
      ui.nav(true);
      ui.cards(spread && spread.map(c => c.cd));
      if (this.seen) {
        busy = false;
        tell();
        return;
      }
      this.seen = 1;
      busy = true;
      base.in = 1;
      happy = 1;
      ui.say("Hoş geldin. Bir kart seç.", 2.6);
      await anim(1.7, k => base.in = 1 - k, E.out);
      busy = false;
      tell();
    },
    move(nx, ny) {
      mx = nx;
      my = ny;
      const h = busy ? null : hit(nx, ny);
      if (h != hover && h && hs.includes(h)) sfx.click();
      hover = h;
      return !!h;
    },
    down(nx, ny) {
      if (busy) return;
      const h = hit(nx, ny);
      if (!h) return;
      if (h == tel) phone();else if (hs.includes(h)) play(h.k);else open(h);
    },
    tick(dt) {
      T += dt;
      cone.visible = top.k < .35;
      stage.tick(T);
      sparks.tick(dt);
      man.root.visible = !(port && top.k > .97 && !busy);
      stage.props.forEach(o => o.visible = top.k < .5);
      spot.intensity = 7.5 - 1.6 * top.k;
      stage.light(1 - top.k);
      if (!RM && !busy && state == "table" && T > leak) {
        leak = T + .5 + Math.random() * .9;
        sparks.burst(BOX, 2, .035, .10);
      }
      hiRes(top.k > .985);
      post.uniforms.glow.value = .45 - .42 * top.k;
      tk.value = top.k > .5 ? Math.min(1, top.k * 2 - 1) : 0;
      deck.position.x = .52 + .35 * top.k;
      lamp.rotation.z = RM ? 0 : Math.sin(T * .7) * .012;
      man.root.position.y = 1.17 + Math.sin(T * 1.3) * .0025;
      if (!busy || state == "table") {
        const bl = T % 4.3 < .12;
        man.lid(bl ? .95 : .16);
        if (!busy) man.look(gl ? gl * .3 : mx * .35, gl ? -.42 : -.04 + my * .14);
        man.head.rotation.y = Math.sin(T * .4) * .05 + mx * .14;
        man.head.rotation.z = .045 + Math.sin(T * .27) * .025;
        if (!busy) man.head.rotation.x = HP + (gl ? .07 : 0) + Math.sin(T * .6) * .012 - my * .05;
      }
      {
        const t = T % 11;
        gl += ((t > 7 && t < 8.6 && !hover ? -1 : 0) - gl) * Math.min(1, dt * 7);
        if (Math.abs(gl) < .02) gl = 0;
        happy = Math.max(0, happy - dt * .35);
        const s = Math.min(1, .38 + .16 * Math.sin(T * .5) + (hover ? .38 : 0) + happy * .6),
          b = (hover ? .75 : .12) + .1 * Math.sin(T * .33 + 1);
        sm += (s - sm) * Math.min(1, dt * 4);
        bw += (b - bw) * Math.min(1, dt * 6);
        man.smile(sm);
        man.brow(bw);
      }
      telPose(dt);
      hs.forEach(c => {
        const b = c.b,
          on = hover == c ? 1 : 0;
        c.h = (c.h || 0) + (on - (c.h || 0)) * Math.min(1, dt * 13);
        const f = c.fl || 0,
          hide = state == "table" && !(busy && slamming) ? 0 : 1;
        c.hd = (c.hd || 0) + (hide - (c.hd || 0)) * Math.min(1, dt * 9);
        c.position.set(b.x * (1 - f * .7), b.y + c.h * .032 + f * .26 - c.hd * .24, b.z + c.h * .006 - f * .5);
        c.rotation.set(-f * 1.1, 0, b.r * (1 - c.h * .6) * (1 - f));
        const z = b.s * (1 + c.h * .05) * (1 - f * f * f);
        c.scale.setScalar(Math.max(z, .001));
        c.visible = z > .02 && top.k < .35;
      });
      if (spread && !busy) spread.forEach(c => {
        const on = hover == c ? 1 : 0;
        c.h = (c.h || 0) + (on - (c.h || 0)) * Math.min(1, dt * 12);
        if (!busy) c.position.y = c.to.y + c.h * .035;
      });
      tp.copy(base.p);
      tt.copy(base.t);
      if (!port) {
        tp.x += mx * .05;
        tp.y += my * .03;
      }
      tp.z += (base.in || 0) * .7;
      tp.y += (base.in || 0) * .35;
      cam.position.copy(tp);
      cam.lookAt(tt);
      if (top.k) {
        tp.lerp(V(0, H, .001), top.k);
        cam.position.copy(tp);
        tq.copy(cam.quaternion);
        cq.setFromEuler(new THREE.Euler(-Math.PI / 2 + .01, 0, 0));
        cam.quaternion.copy(tq.slerp(cq, top.k));
      }
      if (dive.k) {
        cam.position.lerp(dive.p, dive.k);
        cam.quaternion.slerp(dive.q, dive.k);
      }
    }
  };
}
