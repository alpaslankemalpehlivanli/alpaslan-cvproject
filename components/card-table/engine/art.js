import { IM, cover, tex, loadImgs } from "./lib.js";
import { IMAGES } from "./images.js";
const two = (c, L, x, y, w, f, max, lh = 1) => {
  const z = Math.min(...L.map(t => fit(c, t, f, w, max)));
  c.font = f(z);
  L.forEach((t, i) => c.fillText(t, x, y + i * z * lh));
  return z;
};
// Her oyunun kapak çizimi: hem oyun kartında hem PC kutusunda kullanılır
const clip = (c, x, y, w, h, f) => {
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  f();
  c.restore();
};
const grad = (c, x, y, w, h, st) => {
  const g = c.createLinearGradient(0, y, 0, y + h);
  st.forEach(([p, k]) => g.addColorStop(p, k));
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
};
const part = (c, im, sx, sy, sw, sh, x, y, w, h) => {
  // kaynaktan oranlı parça, kutuyu doldurur
  const W = im.width * sw,
    H = im.height * sh,
    k = Math.max(w / W, h / H),
    a = w / k,
    b = h / k;
  c.drawImage(im, im.width * sx + (W - a) / 2, im.height * sy + (H - b) / 2, a, b, x, y, w, h);
};
const fit = (c, t, f, w, max) => {
  let s = max;
  do {
    c.font = f(s);
    s -= 2;
  } while (c.measureText(t).width > w && s > 10);
  return s;
};
// kart çizimlerinin kullandığı görseller; yalnız gerektiğinde yüklenir
const USES = {
  hand: ["mag", "ilkey", "toa", "demo2", "tkey", "l-cwg", "l-t1", "va"],
  mag: ["mago", "magb", "maglogo2"],
  tutsak: ["tkey2"],
  demo: ["demo", "demo3"],
  ilunia: ["ilkey"],
  trick: ["toa"],
  cwg: ["l-cwg"],
  // sayfasında altı oyunun kartları da görünür
  tiger: ["l-t1", "mago", "magb", "maglogo2", "tkey2", "ilkey", "toa"],
  ggj: ["toa"],
  loreal: ["arc"],
  ayaz: ["ayz3"],
  vale: ["va", "vb"]
};
export const need = ids => loadImgs(Object.fromEntries(ids.flatMap(id => USES[id] || []).map(k => [k, IMAGES[k]])));
export const needAll = () => need(Object.keys(USES));
export const ART = {
  trick(c, x, y, w, h) {
    clip(c, x, y, w, h, () => {
      c.filter = "brightness(1.12) contrast(1.08) saturate(1.1)";
      part(c, IM.toa, .29, .2, .42, .8, x, y + h * .1, w, h * .9);
      c.filter = "none";
      grad(c, x, y, w, h * .36, [[0, "#1c0503"], [.55, "#1c0503e0"], [1, "#1c050300"]]);
      c.textAlign = "center";
      c.fillStyle = "#f9a94b";
      c.strokeStyle = "#3a0b04";
      c.lineJoin = "round";
      for (const [t, q, s] of [["Trick", .125, .19], ["or Admit", .235, .155]]) {
        c.font = `700 ${w * s}px Almendra`;
        c.lineWidth = w * .02;
        c.strokeText(t, x + w / 2, y + h * q);
        c.fillText(t, x + w / 2, y + h * q);
      }
    });
  },
  mag(c, x, y, w, h) {
    clip(c, x, y, w, h, () => {
      const m = y + h / 2,
        s = h * .07;
      for (let i = 0; i < 2; i++) {
        c.save();
        if (i) {
          c.translate(2 * x + w, 2 * y + h);
          c.rotate(Math.PI);
        }
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + w, y);
        c.lineTo(x + w, m - s);
        c.lineTo(x, m + s);
        c.clip();
        const cy = y + h * .27,
          g = c.createRadialGradient(x + w / 2, cy, 10, x + w / 2, cy, h * .55);
        g.addColorStop(0, i ? "#8be6df" : "#ffb066");
        g.addColorStop(1, i ? "#1f8f96" : "#d9481a");
        c.fillStyle = g;
        c.fillRect(x, y, w, h);
        c.fillStyle = i ? "#ffffff2b" : "#fff1c830";
        for (let a = 0; a < 24; a += 2) {
          c.beginPath();
          c.moveTo(x + w / 2, cy);
          c.arc(x + w / 2, cy, h, a * .2618, (a + 1) * .2618);
          c.fill();
        }
        const im = i ? IM.magb : IM.mago,
          H = h * (i ? .42 : .455),
          W = H * im.width / im.height;
        c.shadowColor = "#0007";
        c.shadowBlur = 26;
        c.shadowOffsetY = i ? -12 : 12;
        c.drawImage(im, x + w / 2 - W / 2, y + h * .045, W, H);
        c.restore();
      }
      c.save();
      c.translate(x + w / 2, m);
      c.rotate(-Math.atan2(2 * s, w));
      c.shadowColor = "#0009";
      c.shadowBlur = 24;
      c.fillStyle = "#07060a";
      c.fillRect(-w, -h * .092, 2 * w, h * .184);
      c.shadowColor = "transparent";
      c.fillStyle = "#fff";
      c.fillRect(-w, -h * .092, 2 * w, h * .006);
      c.fillRect(-w, h * .086, 2 * w, h * .006);
      c.globalCompositeOperation = "lighten";
      const l = IM.maglogo2,
        k = w * .98 / l.width;
      c.drawImage(l, -w * .49, -l.height * k / 2, w * .98, l.height * k);
      c.restore();
    });
  },
  tutsak(c, x, y, w, h) {
    clip(c, x, y, w, h, () => {
      c.filter = "brightness(1.55) contrast(1.12) saturate(1.15)";
      part(c, IM.tkey2, 0, .17, 1, .83, x, y + h * .1, w, h * .9);
      c.filter = "none";
      grad(c, x, y, w, h * .36, [[0, "#0b3540"], [.68, "#0d4450"], [1, "#0d445000"]]);
      const g = c.createRadialGradient(x + w / 2, y + h * .05, 4, x + w / 2, y + h * .12, w * .9);
      g.addColorStop(0, "#b6f4f58c");
      g.addColorStop(1, "#9be3ea00");
      c.fillStyle = g;
      c.fillRect(x, y, w, h);
      grad(c, x, y + h * .7, w, h * .3, [[0, "#02090b00"], [1, "#02090bd9"]]);
      c.fillStyle = "#f1fbfa";
      c.textAlign = "center";
      c.shadowColor = "#021014";
      c.shadowBlur = 18;
      c.font = `${w * .2}px Anton`;
      [..."TUTSAK"].forEach((q, i) => c.fillText(q, x + w * (.13 + i * .148), y + h * .345));
      c.shadowBlur = 0;
      c.save();
      c.translate(x + w * .42, y + h * .885);
      c.rotate(-.05);
      c.shadowColor = "#000a";
      c.shadowBlur = 18;
      c.shadowOffsetY = 8;
      c.fillStyle = "#f3ecd9";
      c.fillRect(-w * .31, -h * .048, w * .62, h * .086);
      c.shadowColor = "transparent";
      c.fillStyle = "#17262a";
      c.font = `${w * .112}px "Caveat Brush"`;
      c.fillText("11 / 11 / 2003", 0, h * .018);
      c.restore();
    });
  },
  demo(c, x, y, w, h) {
    clip(c, x, y, w, h, () => {
      c.fillStyle = "#060708";
      c.fillRect(x, y, w, h);
      c.filter = "brightness(2.1) contrast(1.12) sepia(.18)";
      part(c, IM.demo3, 0, .06, .86, .94, x, y + h * .40, w, h * .6);
      c.filter = "brightness(1.75) contrast(1.1)";
      const im = IM.demo,
        H = h * .50,
        k = H / im.height;
      c.save();
      c.beginPath();
      c.rect(x, y, w, H);
      c.clip();
      part(c, im, 0, 0, 1, 1, x, y + h * .06, w, w * im.height / im.width);
      c.restore();
      c.filter = "none";
      const q = y + h * .06,
        b = w * im.height / im.width;
      grad(c, x, y, w, h * .12, [[0, "#060708"], [.5, "#060708"], [1, "#06070800"]]);
      grad(c, x, q + b * .62, w, b * .76, [[0, "#06070800"], [.42, "#060708f5"], [.56, "#060708e0"], [1, "#06070800"]]);
      grad(c, x, y + h * .72, w, h * .28, [[0, "#1a030300"], [1, "#2a0505f0"]]);
      const g = c.createRadialGradient(x + w / 2, y + h * .5, w * .35, x + w / 2, y + h * .5, h * .62);
      g.addColorStop(0, "#0000");
      g.addColorStop(1, "#000a");
      c.fillStyle = g;
      c.fillRect(x, y, w, h);
      c.fillStyle = "#f3e3d6";
      c.textAlign = "center";
      c.shadowColor = "#000";
      c.shadowBlur = 12;
      c.font = `${w * .1}px "Pirata One"`;
      c.fillText("Yalnız girme", x + w * .44, y + h * .935);
      c.shadowBlur = 0;
    });
  },
  ilunia(c, x, y, w, h) {
    clip(c, x, y, w, h, () => {
      c.fillStyle = "#0d2417";
      c.fillRect(x, y, w, h);
      c.filter = "brightness(1.22) saturate(1.25) contrast(1.06)";
      part(c, IM.ilkey, .24, .02, .52, .9, x, y + h * .02, w, h * .86);
      c.filter = "none";
      grad(c, x, y + h * .76, w, h * .14, [[0, "#0d241700"], [.8, "#0d2417"]]);
      c.fillStyle = "#0d2417";
      c.fillRect(x, y + h * .87, w, h * .13);
      c.strokeStyle = "#cfa24a";
      c.lineWidth = w * .012;
      c.strokeRect(x + w * .03, y + w * .03, w * .94, h - w * .06);
    });
  }
};
// PC oyunu kutusu kapağı: üst şeritte sağda PC
const ST = {
  demo: "Clock Wizard Games"
};
export const coverTex = (id, n) => tex(684, 864, (c, W, H) => {
  const B = 84;
  c.fillStyle = "#0c0c10";
  c.fillRect(0, 0, W, H);
  ART[id](c, 0, B, W, H - B);
  const g = c.createLinearGradient(0, 0, W, 0);
  g.addColorStop(0, "#101116");
  g.addColorStop(1, "#2a2d38");
  c.fillStyle = g;
  c.fillRect(0, 0, W, B);
  c.fillStyle = "#d9dce6";
  c.textAlign = "left";
  c.font = '800 30px "Sofia Sans"';
  c.fillText(ST[id] || "TigerOne Studios", 26, 53);
  c.fillStyle = "#f4f5f8";
  c.fillRect(W - 150, 0, 150, B);
  c.fillStyle = "#0c0c10";
  c.textAlign = "center";
  c.font = '900 92px "Sofia Sans Extra Condensed"';
  c.fillText("PC", W - 75, 72);
});
export const spineTex = n => tex(72, 864, (c, W, H) => {
  c.fillStyle = "#14151b";
  c.fillRect(0, 0, W, H);
  c.fillStyle = "#f4f5f8";
  c.fillRect(0, 0, W, 84);
  c.fillStyle = "#0c0c10";
  c.textAlign = "center";
  c.font = '900 50px "Sofia Sans Extra Condensed"';
  c.fillText("PC", W / 2, 58);
  c.save();
  c.translate(W / 2, H / 2 + 30);
  c.rotate(Math.PI / 2);
  c.fillStyle = "#fff";
  c.font = '900 58px "Sofia Sans Extra Condensed"';
  c.fillText(n, 0, 18);
  c.restore();
});
export const backCover = k => tex(684, 864, (c, W, H) => {
  c.fillStyle = "#14151b";
  c.fillRect(0, 0, W, H);
  cover(c, IM[k], 40, 60, W - 80, 360);
  c.fillStyle = "#3a3d49";
  for (let i = 0; i < 7; i++) c.fillRect(40, 470 + i * 40, (W - 80) * (i % 3 == 2 ? .6 : 1), 14);
  c.fillStyle = "#f4f5f8";
  c.fillRect(W - 210, H - 130, 170, 90);
  c.fillStyle = "#111";
  for (let i = 0; i < 26; i++) c.fillRect(W - 200 + i * 6, H - 122, 1 + i * 7 % 4, 74);
});
export { fit };
const AU = {};
export const artURL = id => AU[id] ??= (() => {
  const c = document.createElement("canvas");
  c.width = 500;
  c.height = 700;
  ART[id](c.getContext("2d"), 0, 0, 500, 700);
  return c.toDataURL("image/jpeg", .9);
})();
Object.assign(ART, {
  cwg(c, x, y, w, h) {
    clip(c, x, y, w, h, () => {
      const g = c.createRadialGradient(x + w / 2, y + h * .42, 20, x + w / 2, y + h * .42, h * .7);
      g.addColorStop(0, "#343b85");
      g.addColorStop(1, "#080a1e");
      c.fillStyle = g;
      c.fillRect(x, y, w, h);
      const X = x + w / 2,
        Y = y + h * .42,
        r = w * .41;
      c.strokeStyle = "#d6ad5a";
      c.lineWidth = 9;
      c.beginPath();
      c.arc(X, Y, r, 0, 7);
      c.stroke();
      c.lineWidth = 2;
      c.beginPath();
      c.arc(X, Y, r * .93, 0, 7);
      c.stroke();
      c.textAlign = "center";
      c.fillStyle = "#e7c477";
      c.font = w * .066 + 'px Philosopher';
      ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"].forEach((t, i) => {
        c.save();
        c.translate(X, Y);
        c.rotate(i * Math.PI / 6);
        c.fillText(t, 0, -r * .76);
        c.restore();
      });
      const q = r * 1.16;
      c.drawImage(IM["l-cwg"], X - q / 2, Y - q / 2, q, q);
      two(c, ["Clock Wizard", "Games"], X, y + h * .845, w * .66, z => "700 " + z + "px Philosopher", 96, .95);
    });
  },
  tiger(c, x, y, w, h) {
    clip(c, x, y, w, h, () => {
      c.fillStyle = "#ff6a1a";
      c.fillRect(x, y, w, h);
      c.fillStyle = "#0c0b0d";
      for (let i = 0; i < 3; i++) {
        const a = x + w * (.30 + i * .25);
        c.beginPath();
        c.moveTo(a + w * .13, y - 10);
        c.quadraticCurveTo(a + w * .10, y + h * .5, a - w * .26, y + h + 10);
        c.quadraticCurveTo(a - w * .02, y + h * .5, a + w * .02, y - 10);
        c.fill();
      }
      c.save();
      c.translate(x + w / 2, y + h * .45);
      c.rotate(-.07);
      c.fillStyle = "#fff3df";
      c.fillRect(-w, -h * .135, 2 * w, h * .27);
      const l = IM["l-t1"],
        k = w * .98 / l.width;
      c.drawImage(l, -w * .49, -l.height * k / 2, w * .98, l.height * k);
      c.restore();
      c.fillStyle = "#0c0b0d";
      c.fillRect(x + w * .19, y + h * .80, w * .62, h * .1);
      c.fillStyle = "#fff";
      c.textAlign = "center";
      c.font = '900 ' + w * .115 + 'px "Sofia Sans Extra Condensed"';
      c.fillText("6 ayda 6 prototip", x + w / 2, y + h * .873);
    });
  },
  ose(c, x, y, w, h) {
    clip(c, x, y, w, h, () => {
      c.fillStyle = "#f7a823";
      c.fillRect(x, y, w, h);
      const T = (px, py, r, s, f, d) => {
        c.save();
        c.translate(px, py);
        c.rotate(r);
        c.scale(s, s);
        c.fillStyle = "#7a4a0055";
        c.fillRect(-w * .33 + 8, -h * .12 + 12, w * .66, h * .24);
        c.fillStyle = f;
        c.fillRect(-w * .33, -h * .12, w * .66, h * .24);
        c.fillStyle = "#f7a823";
        for (const q of [-1, 1]) {
          c.beginPath();
          c.arc(w * .16, q * h * .12, 16, 0, 7);
          c.fill();
        }
        c.setLineDash([12, 10]);
        c.strokeStyle = "#1c1a1788";
        c.lineWidth = 4;
        c.beginPath();
        c.moveTo(w * .16, -h * .1);
        c.lineTo(w * .16, h * .1);
        c.stroke();
        c.setLineDash([]);
        d && d();
        c.restore();
      };
      T(x + w * .56, y + h * .27, .16, .95, "#ffd98f");
      T(x + w * .45, y + h * .36, -.13, 1, "#ffe9c2");
      T(x + w * .5, y + h * .46, .03, 1.14, "#fff8ea", () => {
        c.fillStyle = "#1c1a17";
        c.textAlign = "center";
        c.font = w * .24 + 'px "Rozha One"';
        c.fillText("OSE", -w * .085, h * .06);
        c.save();
        c.translate(w * .245, 0);
        c.fillRect(-28, -28, 56, 56);
        c.fillStyle = "#fff8ea";
        c.fillRect(-18, -18, 14, 14);
        c.fillRect(6, -18, 12, 12);
        c.fillRect(-18, 6, 12, 12);
        c.fillRect(4, 4, 8, 8);
        c.restore();
      });
      c.fillStyle = "#1c1a17";
      c.textAlign = "center";
      two(c, ["Oyun Sektörü", "Etkinlikleri"], x + w / 2, y + h * .75, w * .74, z => z + 'px "Rozha One"', 92, 1.02);
    });
  },
  ggj(c, x, y, w, h) {
    clip(c, x, y, w, h, () => {
      part(c, IM.toa, .30, .24, .40, .76, x, y, w, h);
      c.fillStyle = "#35157aa8";
      c.fillRect(x, y, w, h);
      grad(c, x, y, w, h, [[0, "#2b126600"], [.55, "#2b126690"], [1, "#14082f"]]);
      c.fillStyle = "#f6c445";
      c.textAlign = "center";
      c.font = w * .98 + 'px "Rozha One"';
      c.fillText("1.", x + w * .55, y + h * .56);
      c.fillStyle = "#ff6b5a";
      c.font = '500 ' + w * .16 + 'px "IBM Plex Mono"';
      c.fillText("48:00", x + w / 2, y + h * .68);
      c.fillStyle = "#fff";
      two(c, ["Global", "Game Jam"], x + w / 2, y + h * .80, w * .62, z => '900 ' + z + 'px "Sofia Sans Extra Condensed"', 150, .8);
    });
  },
  loreal(c, x, y, w, h) {
    clip(c, x, y, w, h, () => {
      c.fillStyle = "#14062c";
      c.fillRect(x, y, w, h);
      cover(c, IM.arc, x, y, w, h * .7, .5, .1);
      grad(c, x, y + h * .5, w, h * .21, [[0, "#14062c00"], [.8, "#14062c"]]);
      c.fillStyle = "#14062c";
      c.fillRect(x, y + h * .695, w, h * .305);
      c.save();
      c.shadowColor = "#c46bff";
      c.shadowBlur = 46;
      c.strokeStyle = "#f0d8ff";
      c.lineWidth = 9;
      c.beginPath();
      c.arc(x + w * .5, y + h * .34, w * .47, 2.5, 6.9);
      c.stroke();
      c.restore();
      c.textAlign = "center";
      c.fillStyle = "#fff";
      c.font = w * .24 + 'px "Rozha One"';
      c.fillText("2.", x + w * .5, y + h * .795);
      two(c, ["L'Oréal", "Brandstorm"], x + w / 2, y + h * .875, w * .6, z => z + 'px "Rozha One"', 94, .98);
    });
  },
  ayaz(c, x, y, w, h) {
    clip(c, x, y, w, h, () => {
      c.filter = "brightness(1.12) contrast(1.05) saturate(.75)";
      part(c, IM.ayz3, 0, .13, 1, .74, x, y, w, h * .56);
      c.filter = "none";
      c.fillStyle = "#9fd8f240";
      c.fillRect(x, y, w, h);
      grad(c, x, y + h * .34, w, h * .66, [[0, "#e2f5fd00"], [.3, "#e2f5fd"], [1, "#a9d8ef"]]);
      c.strokeStyle = "#fff";
      c.lineWidth = 6;
      c.lineJoin = "round";
      c.shadowColor = "#2f7ea8";
      c.shadowOffsetX = 3;
      c.shadowOffsetY = 3;
      const X = x + w * .55,
        Y = y + h * .3;
      for (const P of [[[-90, -80], [-60, -190], [-170, -330]], [[110, -60], [150, -190], [330, -260]], [[130, 90], [260, 70], [360, 150]], [[-110, 70], [-250, 40], [-360, 120]], [[20, 130], [-40, 230], [30, 330]]]) {
        c.beginPath();
        c.moveTo(X, Y);
        P.forEach(([a, b]) => c.lineTo(X + a, Y + b));
        c.stroke();
      }
      c.shadowColor = "transparent";
      c.shadowOffsetX = c.shadowOffsetY = 0;
      c.fillStyle = "#0d3a5c";
      c.textAlign = "center";
      c.font = w * .46 + 'px "Rozha One"';
      c.fillText("3.", x + w * .5, y + h * .765);
      two(c, ["AyazJam 2025"], x + w / 2, y + h * .87, w * .62, z => '900 ' + z + 'px "Sofia Sans Extra Condensed"', 130);
    });
  },
  vale(c, x, y, w, h) {
    clip(c, x, y, w, h, () => {
      const X = x + w / 2,
        m = y + h / 2,
        s = h * .055,
        an = Math.atan2(2 * s, w),
        gold = (a, b, q, r) => {
          const g = c.createLinearGradient(a, b, q, r);
          [[0, "#fff0b8"], [.3, "#d9a441"], [.55, "#fbe39a"], [.8, "#a86f1f"], [1, "#f0c768"]].forEach(([p, k]) => g.addColorStop(p, k));
          return g;
        },
        dia = (a, b, r) => {
          c.beginPath();
          c.moveTo(a, b - r);
          c.quadraticCurveTo(a + r * .3, b - r * .4, a + r * .76, b);
          c.quadraticCurveTo(a + r * .3, b + r * .4, a, b + r);
          c.quadraticCurveTo(a - r * .3, b + r * .4, a - r * .76, b);
          c.quadraticCurveTo(a - r * .3, b - r * .4, a, b - r);
        };
      for (let i = 0; i < 2; i++) {
        c.save();
        if (i) {
          c.translate(2 * x + w, 2 * y + h);
          c.rotate(Math.PI);
        }
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + w, y);
        c.lineTo(x + w, m - s);
        c.lineTo(x, m + s);
        c.clip();
        const cy = y + h * .255,
          R = w * .335;
        let g = c.createRadialGradient(X, cy, R * .6, X, cy, h * .55);
        g.addColorStop(0, i ? "#2c5aa8" : "#cf2f42");
        g.addColorStop(.5, i ? "#17346f" : "#8f1626");
        g.addColorStop(1, i ? "#091736" : "#430812");
        c.fillStyle = g;
        c.fillRect(x, y, w, h);
        c.save();
        c.translate(X, cy);
        if (!i) {
          for (let a = 0; a < 48; a++) {
            c.rotate(Math.PI / 24);
            c.fillStyle = a % 2 ? "#ffd98a20" : "#ffd98a0a";
            c.beginPath();
            c.moveTo(0, 0);
            c.lineTo(-30, -h);
            c.lineTo(30, -h);
            c.fill();
          }
        } else {
          c.strokeStyle = "#bcdcff26";
          c.lineWidth = 1.5;
          for (let a = -14; a < 15; a++) {
            c.beginPath();
            c.moveTo(a * 34, -h);
            c.lineTo(a * 34, h);
            c.moveTo(-w, a * 34);
            c.lineTo(w, a * 34);
            c.stroke();
          }
          // seviye planı
          c.strokeStyle = "#d9ecff9c";
          c.lineWidth = 3;
          c.lineJoin = "miter";
          const box = (a, b, q, r) => c.strokeRect(a * 34, b * 34, q * 34, r * 34);
          box(-9, 1, 3, 3);
          box(6, -6, 3, 3);
          box(6, 1, 3, 4);
          box(-9, 6, 2, 3);
          c.setLineDash([9, 8]);
          c.beginPath();
          c.moveTo(-7.5 * 34, 34 * 4);
          c.lineTo(-7.5 * 34, 34 * 6);
          c.moveTo(7.5 * 34, -3 * 34);
          c.lineTo(7.5 * 34, 34);
          c.stroke();
          c.setLineDash([]);
          c.fillStyle = "#ffcf6b";
          for (const [a, b] of [[-7.5, 2.5], [7.5, -4.5], [7.5, 3]]) {
            dia(a * 34, b * 34, 13);
            c.fill();
          }
        }
        c.restore();
        // hale
        g = c.createRadialGradient(X - R * .25, cy - R * .35, R * .1, X, cy, R);
        (i ? ["#f2f8ff", "#b9d4f1", "#7ba6d8"] : ["#ffeeb0", "#f3c155", "#d38f2a"]).forEach((k, q) => g.addColorStop(q / 2, k));
        c.save();
        c.shadowColor = "#0008";
        c.shadowBlur = 30;
        c.fillStyle = g;
        c.beginPath();
        c.arc(X, cy, R, 0, 7);
        c.fill();
        c.restore();
        c.strokeStyle = gold(X - R, cy - R, X + R, cy + R);
        for (const [r, l] of [[R, 7], [R + 15, 2.5]]) {
          c.lineWidth = l;
          c.beginPath();
          c.arc(X, cy, r, 0, 7);
          c.stroke();
        }
        c.fillStyle = c.strokeStyle;
        for (let a = 0; a < 40; a++) {
          const t = a * Math.PI / 20;
          dia(X + Math.cos(t) * (R + 29), cy + Math.sin(t) * (R + 29), a % 5 ? 5 : 10);
          c.fill();
        }
        // portre: koyu kesim çizgisi ve gölgeyle
        const im = i ? IM.vb : IM.va,
          k = (i ? .585 : .507) * w / 662,
          px = X - (i ? 537 : 437) * k,
          py = y + h * .058 - (i ? 28 : 12) * k,
          W = im.width * k,
          H = im.height * k,
          o = document.createElement("canvas"),
          q = 1.5;
        o.width = (W + 20) * q;
        o.height = (H + 20) * q;
        const d = o.getContext("2d");
        d.scale(q, q);
        d.imageSmoothingQuality = "high";
        for (let a = 0; a < 16; a++) d.drawImage(im, 10 + Math.cos(a * .3927) * 3.2, 10 + Math.sin(a * .3927) * 3.2, W, H);
        d.globalCompositeOperation = "source-in";
        d.fillStyle = i ? "#0a1024" : "#2a0a10";
        d.fillRect(0, 0, W + 20, H + 20);
        c.save();
        c.shadowColor = "#000a";
        c.shadowBlur = 30;
        c.shadowOffsetY = 10;
        c.drawImage(o, px - 10, py - 10, W + 20, H + 20);
        c.restore();
        c.drawImage(im, px, py, W, H);
        g = c.createLinearGradient(0, m - 150, 0, m + 60);
        g.addColorStop(0, "#0000");
        g.addColorStop(1, i ? "#050a1ad0" : "#24050bd0");
        c.fillStyle = g;
        c.fillRect(x, m - 150, w, 260);
        c.restore();
      }
      // kuşak: iki yönden okunur
      c.save();
      c.translate(X, m);
      c.rotate(-an);
      c.shadowColor = "#000b";
      c.shadowBlur = 26;
      c.fillStyle = "#15101a";
      c.fillRect(-w, -33, 2 * w, 66);
      c.shadowColor = "transparent";
      c.fillStyle = gold(-w / 2, 0, w / 2, 0);
      for (const [a, b] of [[-33, 5], [28, 5], [-23, 1.6], [21.4, 1.6]]) c.fillRect(-w, a, 2 * w, b);
      for (let i = 0; i < 2; i++) {
        c.save();
        if (i) c.rotate(Math.PI);
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.fillStyle = "#fbe7b4";
        const t = i ? "Endüstri mühendisliği" : "Oyun tasarımcısı",
          z = fit(c, t, z => '900 ' + z + 'px "Sofia Sans Extra Condensed"', w * .365, 45);
        c.font = '900 ' + z + 'px "Sofia Sans Extra Condensed"';
        c.fillText(t, -w * .275, 2);
        c.restore();
      }
      c.fillStyle = "#15101a";
      c.beginPath();
      c.arc(0, 0, 54, 0, 7);
      c.fill();
      c.lineWidth = 6;
      c.strokeStyle = gold(-50, -50, 50, 50);
      c.stroke();
      c.lineWidth = 1.8;
      c.beginPath();
      c.arc(0, 0, 44, 0, 7);
      c.stroke();
      dia(0, 0, 33);
      c.fillStyle = "#d3293c";
      c.fill();
      c.lineWidth = 3;
      c.stroke();
      c.restore();
    });
  }
});
