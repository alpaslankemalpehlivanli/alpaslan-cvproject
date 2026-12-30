// Önceden hesaplanmış geometri: her sayı dizisi 16 bite indirgenir, farkları alınır, gzip'lenir
import { THREE } from "./lib.js";

export const BAKED = {};
const BITS = { position: 16, uv: 15, morph: 13, skinWeight: 11 };

const arrays = (g) => [
  ...Object.entries(g.attributes),
  ...(g.morphAttributes.position || []).map((a, i) => ["morph/position/" + i, a]),
  ...(g.morphAttributes.normal || []).map((a, i) => ["morph/normal/" + i, a]),
  ["index", g.index],
];

export async function pack(geos) {
  const head = [];
  const body = [];
  for (const [geo, g] of Object.entries(geos))
    for (const [name, a] of arrays(g)) {
      const n = a.itemSize;
      const whole = name === "index" || name === "skinIndex";
      const top = 2 ** (BITS[name.split("/")[0]] || 11) - 1;
      const range = [];
      for (let c = 0; c < n; c++) {
        let lo = Infinity;
        let hi = -Infinity;
        for (let i = 0; i < a.count; i++) {
          const v = a.array[i * n + c];
          lo = Math.min(lo, v);
          hi = Math.max(hi, v);
        }
        const step = whole ? 1 : (hi - lo) / top || 1;
        if (whole) lo = 0;
        range.push(lo, step);
        const q = new Uint16Array(a.count);
        let prev = 0;
        for (let i = 0; i < a.count; i++) {
          const v = Math.round((a.array[i * n + c] - lo) / step);
          const d = ((v - prev) << 16) >> 16;
          q[i] = (d << 1) ^ (d >> 31);
          prev = v;
        }
        body.push(Uint8Array.from(q, (v) => v & 255), Uint8Array.from(q, (v) => v >> 8));
      }
      if (whole && a.array.some((v) => v > 65535)) throw Error(geo + ": 65535'ten büyük sıra numarası");
      head.push([geo, name, n, a.count, range]);
    }
  const h = new TextEncoder().encode(JSON.stringify(head));
  const raw = new Blob([new Uint32Array([h.length]), h, ...body]);
  return new Response(raw.stream().pipeThrough(new CompressionStream("gzip"))).blob();
}

function unpack(buf) {
  const len = new Uint32Array(buf.slice(0, 4))[0];
  const src = new Uint8Array(buf);
  let at = 4 + len;
  for (const [geo, name, n, count, range] of JSON.parse(new TextDecoder().decode(src.subarray(4, at)))) {
    const whole = name === "index" || name === "skinIndex";
    const out = whole ? new Uint16Array(n * count) : new Float32Array(n * count);
    for (let c = 0; c < n; c++) {
      const lo = range[c * 2];
      const step = range[c * 2 + 1];
      let v = 0;
      for (let i = 0; i < count; i++) {
        const z = src[at + i] | (src[at + count + i] << 8);
        v = (v + ((z >> 1) ^ -(z & 1))) & 65535;
        out[i * n + c] = whole ? v : lo + v * step;
      }
      at += 2 * count;
    }
    const g = (BAKED[geo] ??= new THREE.BufferGeometry());
    const a = new THREE.BufferAttribute(out, n);
    const [kind, sub] = name.split("/");
    if (name === "index") g.setIndex(a);
    else if (kind === "morph") (g.morphAttributes[sub] ??= []).push(a);
    else g.setAttribute(name, a);
  }
  // sakal ve yüz ifadeleri fark olarak, kapaklar tam konum olarak saklı
  BAKED.head.morphTargetsRelative = BAKED.fur.morphTargetsRelative = true;
}

async function load() {
  const [bin, skin] = await Promise.all([
    fetch("/card-table/adam.bin").then((r) => {
      if (!r.ok) throw Error("adam.bin " + r.status);
      return new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
    }),
    new THREE.TextureLoader().loadAsync("/card-table/ten.webp"),
  ]);
  unpack(bin);
  skin.colorSpace = THREE.SRGBColorSpace;
  skin.anisotropy = 8;
  BAKED.skin = skin;
}

/** Hazır dosyaları yükler; tarayıcı açamazsa aynı yüzeyleri yerinde hesaplar. */
export const loadBaked = () =>
  load().catch(async (e) => {
    console.warn(e);
    Object.assign(BAKED, (await import("./yont.js")).carve());
  });
