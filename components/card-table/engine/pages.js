import { sfx, RM } from "./lib.js";
// Beş oyunun her birine özel, kart temalı sayfa
const $ = (e, s) => e.querySelector(s),
  $$ = (e, s) => [...e.querySelectorAll(s)];
const pause = s => new Promise(r => setTimeout(r, RM ? 0 : s * 1000));
let sv;
export const setSv = f => sv = f;
export const kc = (v, inner, cls = "", g = "♠", col = "#17121c", tag = "div", at = "") => {
  const i = `<b class="ci" style="color:${col}">${v}${sv(g, col)}</b>`;
  return `<${tag} class="kc ${cls}" ${at}>${inner}${i}${i.replace("ci", "ci r")}</${tag}>`;
};
const back = `<button class="gback">Masaya dön</button>`;
// Demonologist kartları: oyunun kendi görüntüleri, gotik oyma çerçeve
const ray = (n, r1, r2, f = 0) => Array.from({
  length: n
}, (_, i) => `<path d="M0-${r1}V-${i % 2 && f ? f : r2}" transform="rotate(${i * 360 / n})"/>`).join("");
const cnr = (q, x, y, s = "", n = 4) => [[x, y, 1, 1], [200 - x, y, -1, 1], [x, 310 - y, 1, -1], [200 - x, 310 - y, -1, -1]].slice(0, n).map(([a, b, c, d]) => `<g transform="translate(${a} ${b}) scale(${c} ${d})" ${s}>${q}</g>`).join("");
const WN = ["M32 214V98C32 62 66 44 100 24 134 44 168 62 168 98V214Z", "M100 26a50 50 0 0 1 30 90l24 98H46l24-98a50 50 0 0 1 30-90Z", "M32 214V98C32 62 66 44 100 24 134 44 168 62 168 98V214Z"];
const RITE = `<g transform="translate(100 190) scale(1 .34)" fill="none" stroke="#ff4a2e" stroke-width="2"><circle r="62" stroke-width="3.4"/><circle r="54"/><circle r="26"/><path d="M0-54 47 27H-47ZM0 54 47-27H-47Z"/>${ray(24, 62, 56)}</g>${[[44, 196], [70, 206], [130, 206], [156, 196], [62, 177], [138, 177]].map(([x, y], i) => `<circle cx="${x}" cy="${y - 17}" r="13" fill="url(#tfl)"/><path d="M${x - 3} ${y}V${y - 12 + i % 2 * 3}h6V${y}Z" fill="#e8d3b0"/><path d="M${x} ${y - 22 + i % 2 * 3}q4 6 0 9-4-3 0-9Z" fill="#ffd27a"/>`).join("")}`;
const WAVE = `<g fill="none" stroke="#ff5a3a" stroke-linecap="round">${[20, 31, 42, 53].map((r, i) => `<path d="M${100 - r * .8} ${128 - r * .35}A${r} ${r} 0 0 1 ${100 + r * .8} ${128 - r * .35}" stroke-width="${3 - i * .5}" opacity="${1 - i * .2}"/>`).join("")}</g>`;
const TART = (I, k) => {
  const im = [[I.demo2, -262, -60, 480, 270], [I["s-demo2"], -162, -56, 524, 295], [I.demo, -126, -14, 474, 271]][k];
  return `<svg viewBox="0 0 200 310" aria-hidden="true"><defs><clipPath id="tw${k}"><path d="${WN[k]}"/></clipPath><radialGradient id="tfl"><stop stop-color="#ffb45aa8"/><stop offset="1" stop-color="#ffb45a00"/></radialGradient><linearGradient id="tg${k}" x2="0" y2="1"><stop offset=".45" stop-color="#12030300"/><stop offset="1" stop-color="#120303"/></linearGradient><linearGradient id="tf${k}" x2=".5" y2="1"><stop stop-color="#fbe3b6"/><stop offset=".5" stop-color="#bf8347"/><stop offset="1" stop-color="#7a2a18"/></linearGradient><radialGradient id="tp${k}" cy=".38" r=".8"><stop stop-color="#3b0d0a"/><stop offset="1" stop-color="#0d0202"/></radialGradient></defs><rect width="200" height="310" fill="url(#tp${k})"/><g clip-path="url(#tw${k})"><rect width="200" height="230" fill="#0a0303"/><image href="${im[0]}" x="${im[1]}" y="${im[2]}" width="${im[3]}" height="${im[4]}" preserveAspectRatio="xMidYMid slice" style="filter:brightness(${[2.7, 2.2, 2.4][k]}) sepia(.55) saturate(1.5) hue-rotate(-18deg)"/>${k == 2 ? '<path d="M20 70H180V220H20Z" fill="url(#tgx)"/><ellipse cx="100" cy="182" rx="92" ry="62" fill="url(#tgr)"/><radialGradient id="tgr"><stop stop-color="#d4301c" stop-opacity=".62"/><stop offset="1" stop-color="#d4301c" stop-opacity="0"/></radialGradient><linearGradient id="tgx" x2="0" y2="1"><stop stop-color="#14030300"/><stop offset=".3" stop-color="#140303"/></linearGradient>' : ""}<rect width="200" height="230" fill="url(#tg${k})" opacity="${k == 2 ? 0 : 1}"/>${k == 0 ? WAVE : k == 2 ? RITE : ""}</g><g fill="none" stroke="url(#tf${k})"><path d="${WN[k]}" stroke-width="5"/><path d="${WN[k]}" stroke-width="1.1" transform="translate(100 124) scale(1.09 1.06) translate(-100 -124)"/><rect x="6" y="6" width="188" height="298" rx="5" stroke-width="2.4"/><rect x="11" y="11" width="178" height="288" rx="2" stroke-width=".9"/>${cnr('<path d="M0 40C2 18 18 2 40 0M0 26C12 24 24 12 26 0M9 9c9 1 13 5 14 14M9 9c1 9 5 13 14 14"/><circle cx="9" cy="9" r="2.4" fill="#fbe3b6"/>', 15, 15, 'stroke-width="1.4"', 2)}<path d="M24 222H176" stroke-width="1.6"/><path d="M100 215l8 7-8 7-8-7Z" fill="#c3261a" stroke-width="1.4"/></g></svg>`;
};
const TAROT = I => [["I", "Mekanikler", "Oyuna yeni oynanış mekanikleri ekledim."], ["II", "Bulmacalar", "Haritaların bulmacalarını tasarladım."], ["III", "Şeytan çıkarma", "Şeytan çıkarma sistemlerini kurdum."]].map(([r, n, t], k) => `<button class="tc" aria-pressed="false" aria-label="Kapalı kart ${r}"><span class="tin"><span class="bk"><img src="${I.tback}" alt=""></span><span class="ft">${TART(I, k)}<span class="tl"><strong>${n}</strong><em>${t}</em></span></span></span></button>`).join("");
export const PAGES = {
  // ---------------------------------------------------------------- Trick or Admit
  trick: {
    html: (I, cd) => `<div class="g g-trick"><div class="cur l"></div><div class="cur r"></div><div class="gx"><div class="gt"><h1 lang="en">Trick<br>or Admit</h1><p class="lead">${cd.k}.</p><p>${cd.d}</p><p>${cd.r}</p>${back}</div>
<div class="door"><p class="line" aria-live="polite"></p><div class="deck"></div><div class="vote"><button class="no">Ret</button><button class="ok">Kabul</button></div></div></div></div>`,
    init(e, I) {
      const G = [["g2", "Yüzüme değil, biletime bak.", "J", "50%"], ["g1", "Aslında o bir VIP biletiydi.", "9", "50%"], ["g3", "Listedeyim. Yemin ederim.", "Q", "47%"], ["g4", "Bu gece herkes maske takıyor.", "7", "46%"]];
      let i = 0,
        inn = 0,
        busy = false;
      const D = $(e, ".deck"),
        L = $(e, ".line");
      const fill = () => {
        i = inn = 0;
        D.innerHTML = G.map(([k,, v, x], j) => kc(v, `<img src="${I[k]}" alt="Kapıdaki misafir" style="object-position:${x} 50%"><span class="st"></span>`, "guest", j % 2 ? "♦" : "♣", j % 2 ? "#b3202a" : "#17121c", "div", `style="--j:${j};--r:${[-2, 3, -4, 2][j]}deg"`)).reverse().join("");
        show();
      };
      const show = () => {
        L.textContent = i < 4 ? `“${G[i][1]}”` : `${inn} kişi içeride, ${4 - inn} kişi dışarıda. Doğru mu yaptın? Oyunda bunu gecenin sonunda öğrenirsin.`;
        e.querySelector(".door").classList.toggle("end", i >= 4);
        $(e, ".no").textContent = i < 4 ? "Ret" : "Yeniden";
        $(e, ".ok").hidden = i >= 4;
      };
      const vote = async y => {
        if (busy) return;
        if (i >= 4) return fill();
        busy = true;
        const c = D.children[3 - i];
        $(c, ".st").textContent = y ? "KABUL" : "RET";
        c.classList.add(y ? "y" : "n");
        sfx.slam();
        await pause(.5);
        c.classList.add("go");
        sfx.flick();
        if (y) inn++;
        i++;
        show();
        await pause(.35);
        busy = false;
      };
      $(e, ".ok").onclick = () => vote(true);
      $(e, ".no").onclick = () => vote(false);
      fill();
      requestAnimationFrame(() => requestAnimationFrame(() => $(e, ".g").classList.add("open")));
    }
  },
  // ---------------------------------------------------------------- MagTwin
  mag: {
    html: (I, cd) => `<div class="g g-mag"><div class="gt"><p class="lead">${cd.k}</p><p>${cd.d}</p><p>${cd.r}</p></div>
<div class="half a"><i class="ry"></i><img src="${I.mago}" alt="Turuncu ikiz"><b class="ci" style="color:#17121c">J${sv("♠", "#17121c")}</b></div><div class="half b"><i class="ry"></i><img src="${I.magb}" alt="Mavi ikiz"><b class="ci r" style="color:#17121c">J${sv("♠", "#17121c")}</b></div>
<h1 lang="en"><span>MAG</span><span>TWIN</span></h1><svg class="bolt" viewBox="0 0 600 300" aria-hidden="true"><path/><path/><path/></svg><div class="pole"><button class="pull">Çek</button><button class="push">İt</button></div>${back}</div>`,
    init(e) {
      const g = $(e, ".g"),
        P = $$(e, ".bolt path");
      let t;
      const arc = () => P.forEach((p, k) => {
        let d = "",
          y = 60 + k * 90;
        for (let x = 0; x <= 600; x += 40) d += (x ? "L" : "M") + x + " " + (y + (Math.random() - .5) * 110 | 0);
        p.setAttribute("d", d);
      });
      const set = on => {
        g.classList.toggle("on", on);
        $(e, ".pull").setAttribute("aria-pressed", on);
        $(e, ".push").setAttribute("aria-pressed", !on);
        clearInterval(t);
        if (!RM) {
          g.classList.add("zap");
          let n = 0;
          arc();
          t = setInterval(() => {
            arc();
            if (++n > 7 || !g.isConnected) {
              clearInterval(t);
              g.classList.remove("zap");
            }
          }, 70);
        }
        on ? setTimeout(sfx.slam, RM ? 0 : 260) : sfx.door();
      };
      $(e, ".pull").onclick = () => set(true);
      $(e, ".push").onclick = () => set(false);
      g.classList.add("on");
      setTimeout(() => g.isConnected && set(false), RM ? 0 : 1100);
    }
  },
  // ---------------------------------------------------------------- TUTSAK
  tutsak: {
    html: (I, cd) => `<div class="g g-tut"><div class="lamp"></div><div class="gx"><div class="gt"><h1 lang="en">TUTSAK</h1><p class="lead">${cd.k}.</p><p>${cd.d}</p><p>${cd.r}</p>${back}</div>
<div class="desk"><p class="how">Kanıta dokun, değiştir.</p><div class="ev">${[["tp2", "Saat 19:12", "Saat 21:12", "2", "l"], ["tp3", "Kavga 22:41", "Kavga 20:41", "3", "m"], ["tp4", "Elinde dosya var", "Dosya yok", "4", "n"]].map(([k, a, b, v, c]) => kc(v, `<span class="ph"><img src="${I[k]}" alt="Kanıt fotoğrafı ${v}"><i class="fx ${c}"></i></span><span class="nt" data-a="${a}" data-b="${b}">${a}</span>`, "evc", "♠", "#17262a", "button", 'aria-pressed="false"')).join("")}</div>
<div class="ver" aria-live="polite"><span>Karar</span><strong></strong></div></div></div></div>`,
    init(e) {
      const C = $$(e, ".evc"),
        V = $(e, ".ver"),
        S = $(e, ".ver strong"),
        R = ["Suçlu", "Delil yetersiz", "Beraat", "Oynadığın anlaşıldı"];
      const upd = () => {
        const n = C.filter(c => c.getAttribute("aria-pressed") == "true").length;
        S.textContent = R[n];
        V.dataset.n = n;
        V.classList.remove("hit");
        void V.offsetWidth;
        V.classList.add("hit");
      };
      C.forEach(c => c.onclick = async () => {
        if (c.classList.contains("tn")) return;
        sfx.flick();
        c.classList.add("tn");
        await pause(.16);
        const on = c.getAttribute("aria-pressed") != "true";
        c.setAttribute("aria-pressed", on);
        const n = $(c, ".nt");
        n.textContent = on ? n.dataset.b : n.dataset.a;
        c.classList.remove("tn");
        await pause(.25);
        sfx.slam();
        upd();
      });
      upd();
    }
  },
  // ---------------------------------------------------------------- Demonologist
  demo: {
    html: (I, cd) => `<div class="g g-demo"><img class="cls" src="${I.demo2}" alt=""><img class="face" src="${I.demo}" alt=""><div class="dark"></div><div class="gx"><div class="gt"><h1 lang="en">Demonologist</h1><p class="lead">${cd.k}.</p><p>${cd.d}</p>${back}</div>
<div class="tar"><p class="how" aria-live="polite">Kartları çevir. Işık azalır.</p><div class="tr">${TAROT(I)}</div><p class="td" aria-hidden="true"></div></div></div></div>`,
    init(e) {
      const g = $(e, ".g"),
        C = $$(e, ".tc");
      let n = 0;
      g.onpointermove = v => {
        const r = g.getBoundingClientRect();
        g.style.setProperty("--x", (v.clientX - r.left) / r.width * 100 + "%");
        g.style.setProperty("--y", (v.clientY - r.top) / r.height * 100 + "%");
      };
      C.forEach((c, i) => c.onclick = () => {
        const on = c.getAttribute("aria-pressed") != "true";
        c.setAttribute("aria-pressed", on);
        c.setAttribute("aria-label", on ? $(c, "strong").textContent : "Kapalı kart");
        n += on ? 1 : -1;
        g.dataset.n = n;
        $(e, ".td").textContent = on ? $(c, "em").textContent : "";
        sfx.flick();
        if (n == 3) {
          setTimeout(sfx.knock, RM ? 0 : 700);
        }
        $(e, ".how").textContent = ["Kartları çevir. Işık azalır.", "Biri seni duydu.", "Arkana bakma.", "Artık yalnız değilsin."][n];
      });
    }
  },
  // ---------------------------------------------------------------- Project Ilunia
  ilunia: {
    html: (I, cd) => `<div class="g g-ilu"><div class="gx"><div class="gt"><h1 lang="en">Project Ilunia</h1><p class="lead">${cd.k}.</p><p>${cd.d}</p><p>${cd.r}</p>${back}</div>
<div class="room"><div class="role" role="group" aria-label="Rolün"><button data-r="op" aria-pressed="true">Odadaki</button><button data-r="ho" aria-pressed="false">Kılavuzu tutan</button></div><p class="how" aria-live="polite"></p>
<div class="seven">${["envy", "lust", "greed", "wrath", "sloth", "pride", "gluttony"].map((m, i) => `<button class="mc" data-m="${m}" style="--i:${i - 3}" aria-label="Maske ${i + 1}"><img src="${I["m-" + m]}" alt=""></button>`).join("")}</div>
<div class="man"><img src="${I.ilseal}" alt="Ilunia mührü"><ol><li>Önce ejderha taşıyan maske.</li><li>Sonra başına yılan dolanan.</li><li>En son, tepesi sivri ve sakin duran.</li></ol></div></div></div></div>`,
    init(e) {
      const g = $(e, ".g"),
        H = $(e, ".how"),
        K = ["wrath", "lust", "pride"];
      let s = 0,
        done = false;
      const msg = t => H.textContent = t;
      const role = r => {
        g.classList.toggle("ho", r == "ho");
        $$(e, ".role button").forEach(b => b.setAttribute("aria-pressed", b.dataset.r == r));
        msg(done ? "Kapı açık. İkiniz birden çözdünüz." : r == "ho" ? "Maskeleri göremezsin. Bunu karşındakine oku." : s ? `${s} maske uyandı. Sıradakini kılavuza sor.` : "Yedi maske uyuyor. Doğru sırayı sadece kılavuz biliyor.");
      };
      $$(e, ".role button").forEach(b => b.onclick = () => {
        sfx.flick();
        role(b.dataset.r);
      });
      $$(e, ".mc").forEach(b => b.onclick = () => {
        if (done || b.classList.contains("on")) return;
        if (b.dataset.m == K[s]) {
          b.classList.add("on");
          s++;
          sfx.pick();
          if (s == 3) {
            done = true;
            g.classList.add("done");
            sfx.door();
          }
          role("op");
        } else {
          s = 0;
          $$(e, ".mc").forEach(x => x.classList.remove("on"));
          b.classList.remove("no");
          void b.offsetWidth;
          b.classList.add("no");
          sfx.click();
          msg("Yanlış maske. Hepsi yeniden uyudu.");
        }
      });
      role("op");
    }
  }
};
export const CSS = `
#page.gm{background:#000;overflow:auto}#page .g{--sp:clamp(20px,5vw,84px);position:relative;min-height:100%;overflow:hidden;font-size:19px}#page .g p{font-size:inherit;margin:0 0 .75em;max-width:42ch}#page .g h1{margin:0 0 .35em;text-wrap:balance}#page .g .lead{font-weight:800;font-size:1.18em}
#page .gx{position:relative;min-height:100vh;min-height:100dvh;display:grid;grid-template-columns:minmax(300px,1fr) minmax(0,1.35fr);gap:clamp(24px,4vw,70px);align-items:center;padding:84px var(--sp) 48px}
.gback{padding:12px 20px;margin-top:14px;font-weight:800;border-radius:6px}
.kc{position:relative;display:block;aspect-ratio:5/7;background:#f7f0e0;border-radius:4.5%/3.2%;box-shadow:0 1px 0 #fff8 inset,0 18px 40px #0009;color:#17121c;padding:0;text-align:center}.kc>img{position:absolute;inset:3.4%;width:93.2%;height:93.2%;object-fit:cover;border-radius:2%}
.ci{position:absolute;left:0;top:0;width:17%;padding:3% 0 4%;background:#f7f0e0;border-radius:18% 0 30% 0;font:400 clamp(20px,2.3vw,34px)/1 "Rozha One",serif;text-align:center}.ci svg{display:block;width:52%;margin:3px auto 0}.ci.r{left:auto;top:auto;right:0;bottom:0;transform:rotate(180deg)}
.door,.desk,.tar,.room{grid-template-columns:minmax(0,1fr)}.tc,.mc,.evc{min-width:0}
/* Trick or Admit */
.g-trick{background:radial-gradient(90% 80% at 68% 60%,#8a2413,#3c0c07 55%,#160705);color:#f0ddbb;font-family:"Alegreya Sans",sans-serif}#page .g-trick h1{font:700 clamp(58px,8vw,128px)/.86 Almendra,serif;color:#f5a63b;text-shadow:0 3px 0 #4a1207,0 0 44px #e8651f80}
.cur{position:absolute;z-index:3;top:0;bottom:0;width:51%;background:repeating-linear-gradient(90deg,#4d0a0c 0,#8f1a18 26px,#6a1012 44px,#3a0608 62px);transition:transform 1.5s cubic-bezier(.7,0,.2,1) .15s;pointer-events:none}.cur.l{left:0}.cur.r{right:0}.open .cur.l{transform:translateX(-93%)}.open .cur.r{transform:translateX(93%)}
.door{display:grid;justify-items:center;gap:20px}#page .door .line{font:700 clamp(23px,2.2vw,34px)/1.15 Almendra,serif;color:#ffe2a6;min-height:2.3em;display:flex;align-items:flex-end;text-align:center;max-width:24ch;margin:0}#page .door.end .line{max-width:30ch;min-height:5em;align-items:center}
.deck{position:relative;width:min(330px,34vh);width:min(330px,37dvh);aspect-ratio:5/7}.guest{position:absolute;inset:0;transform:translateY(calc(var(--j)*-3px)) rotate(var(--r));transition:transform .5s cubic-bezier(.4,0,.8,.5),opacity .4s .1s}.guest>img{filter:saturate(1.15) brightness(1.12)}
.st{position:absolute;left:50%;top:44%;font:900 clamp(58px,6vw,86px)/1 "Sofia Sans Extra Condensed",sans-serif;padding:4px 18px 0;border:7px solid;border-radius:8px;opacity:0;transform:translate(-50%,-50%) rotate(-12deg) scale(1.7)}.guest.y .st,.guest.n .st{opacity:1;transform:translate(-50%,-50%) rotate(-12deg);transition:transform .12s ease-in}.y .st{color:#7dff8a;background:#06280ad0}.n .st{color:#ff6a55;background:#2c0503d0}.guest.go{opacity:0}.guest.y.go{transform:translate(120%,-10%) rotate(24deg)}.guest.n.go{transform:translate(-120%,-10%) rotate(-24deg)}
.vote{display:flex;gap:22px}.vote button{min-width:138px;padding:15px 20px;font:900 34px/1 "Sofia Sans Extra Condensed",sans-serif;color:#fff;border-radius:9px;box-shadow:0 8px 0 var(--k),0 14px 22px #0008;transition:transform .08s,box-shadow .08s}.vote button:active{transform:translateY(6px);box-shadow:0 2px 0 var(--k)}.vote .no{background:#c5281d;--k:#6b0f0a}.vote .ok{background:#2c9a35;--k:#12541a}.g-trick .gback{background:#f5a63b;color:#2a0905}.g-trick .gback:hover{background:#ffd38a}
/* MagTwin */
.g-mag{height:100vh;height:100dvh;background:linear-gradient(100deg,#d9531f 49.9%,#2f9d9e 50.1%);color:#fff;font-family:"Sofia Sans",sans-serif;text-align:center}.g-mag .half{--w:min(22vw,35vh);position:absolute;top:50%;height:calc(var(--w)*2.16);width:var(--w);margin-top:calc(var(--w)*-1.13);overflow:hidden;transition:transform .42s cubic-bezier(.6,-.25,.3,1.25)}
.half.a{right:50%;border-radius:18px 0 0 18px;background:#ee6c3b;border:10px solid #f7f0e0;border-right:0;transform:translateX(calc(-1*var(--gap)))}.half.b{left:50%;border-radius:0 18px 18px 0;background:#5cc4c2;border:10px solid #f7f0e0;border-left:0;transform:translateX(var(--gap))}.g-mag{--gap:min(20vw,320px)}.g-mag.on{--gap:0px}
.ry{position:absolute;inset:-60%;background:repeating-conic-gradient(#fff2 0 9deg,#fff0 9deg 18deg)}.half img{position:absolute;bottom:4%;width:94%;left:3%;filter:drop-shadow(0 10px 14px #0005)}.half.b img{width:132%;left:-14%}.half .ci{width:27%;font-size:clamp(22px,2.8vw,42px);border-radius:0 0 40% 0}
.g-mag .gt{position:absolute;z-index:2;left:50%;top:46%;width:min(34vw,540px);transform:translate(-50%,-50%) scale(1);transition:opacity .25s .2s,transform .3s .15s;text-shadow:0 2px 10px #0006}#page .g-mag .gt p{margin-inline:auto;font-size:clamp(17px,1.5vw,22px);line-height:1.35}#page .g-mag .gt .lead{font:900 clamp(38px,4.6vw,76px)/.92 "Sofia Sans Extra Condensed",sans-serif}.g-mag.on .gt{opacity:0;transform:translate(-50%,-50%) scale(.5);transition-delay:0s}
#page .g-mag h1{position:absolute;z-index:4;left:50%;top:22%;margin:0;transform:translate(-50%,-50%) scale(.4);opacity:0;display:flex;gap:.18em;font:400 clamp(54px,9.4vw,150px)/.9 "Bowlby One",sans-serif;padding:.1em .22em;background:#0b0a0f;border:8px solid #fff;border-radius:16px;transition:opacity .1s,transform .22s}.g-mag h1 span{color:#ff7a45}.g-mag h1 span+span{color:#6fe0dc}#page .g-mag.on h1{opacity:1;transform:translate(-50%,-50%) rotate(-3deg);transition:opacity .1s .26s,transform .3s .26s cubic-bezier(.2,1.8,.4,1)}
.bolt{position:absolute;z-index:3;left:50%;top:50%;width:min(80vw,1000px);transform:translate(-50%,-50%);opacity:0}.zap .bolt{opacity:1}.bolt path{fill:none;stroke:#fffbe0;stroke-width:5;filter:drop-shadow(0 0 8px #8ff)}
.pole{position:absolute;z-index:5;left:50%;bottom:5vh;transform:translateX(-50%);display:flex;gap:14px}.pole button{width:112px;height:112px;clip-path:polygon(25% 4%,75% 4%,100% 50%,75% 96%,25% 96%,0 50%);font:900 40px/1 "Sofia Sans Extra Condensed",sans-serif;background:#0b0a0f;color:#fff}.pole [aria-pressed=true]{background:#fff;color:#0b0a0f}.pole button:hover{background:#ffe14a;color:#0b0a0f}.g-mag .gback{position:absolute;z-index:5;left:var(--sp);bottom:5vh;background:#0b0a0f}
/* TUTSAK */
.g-tut{background:#06181d;color:#dcebea;font-family:"IBM Plex Mono",monospace}#page .g-tut{font-size:17px}.lamp{position:absolute;inset:0;background:radial-gradient(60% 75% at 68% 42%,#2f7a80,#12434a 45%,#06181d00 75%),linear-gradient(#06181d,#030c0f)}#page .g-tut h1{font:400 clamp(56px,7.4vw,118px)/1 Anton,sans-serif;letter-spacing:.09em}
.desk{display:grid;gap:18px}#page .desk .how,#page .tar .how{margin:0;font-size:19px;justify-self:center}.ev{display:flex;justify-content:center}.evc{flex:0 1 270px;margin-inline:-6px;transform:rotate(var(--t));transition:transform .16s ease-in;cursor:pointer}.evc:nth-child(1){--t:-6deg}.evc:nth-child(2){--t:1.5deg;margin-top:-14px;z-index:1}.evc:nth-child(3){--t:7deg}.evc:hover{z-index:2;transform:rotate(var(--t)) translateY(-10px)}.evc.tn{transform:rotate(var(--t)) scaleX(.02)}
.ph{position:absolute;left:4%;right:4%;top:26%;aspect-ratio:9/6.1;overflow:hidden;background:#0a2329}.ph img{width:100%;height:100%;object-fit:cover}.nt{position:absolute;left:6%;right:6%;top:74%;font:400 clamp(17px,1.75vw,27px)/1.05 "Caveat Brush",cursive;color:#17262a}[aria-pressed=true]>.nt{color:#b3202a}
.fx{position:absolute;opacity:0;font:400 clamp(12px,1.25vw,19px)/1 "Caveat Brush",cursive;font-style:normal;background:#ece6d6;color:#b3202a;display:grid;place-items:center}[aria-pressed=true] .fx{opacity:1}.fx.l::after{content:"21:12"}.fx.l{right:1%;top:2%;width:32%;height:20%;rotate:4deg}.fx.m::after{content:"20:41"}.fx.m{right:4%;top:2%;width:33%;height:20%;rotate:-4deg}.fx.n{left:17%;top:22%;width:24%;height:36%;background:#0b1114}
.ver{justify-self:center;display:flex;align-items:baseline;gap:18px;background:#ece6d6;color:#17262a;padding:12px 26px 10px;font-size:18px;min-width:min(440px,100%);justify-content:center}.ver strong{font:400 clamp(28px,3vw,44px)/1.1 Anton,sans-serif}.ver[data-n="0"] strong,.ver[data-n="3"] strong{color:#b3202a}.ver.hit strong{animation:hit .22s ease-in}@keyframes hit{from{transform:scale(1.8);opacity:0}}.g-tut .gback{background:#dcebea;color:#06181d}.g-tut .gback:hover{background:#fff}
/* Demonologist */
.g-demo{--x:62%;--y:36%;--l:.62;background:#050505;color:#ddd2cb;font-family:"Alegreya Sans",sans-serif}.face{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 30%;opacity:0;transform:scale(1.15);transition:transform 2.4s,opacity .9s}.cls{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:brightness(2.1);transition:filter 1.2s}.dark{position:absolute;inset:0;background:radial-gradient(circle min(46vw,520px) at var(--x) var(--y),#05050500,#05050590 50%,#050505ee)}
.g-demo[data-n="1"] .cls{filter:brightness(1.5)}.g-demo[data-n="2"] .cls{filter:brightness(.9)}.g-demo[data-n="3"] .cls{filter:brightness(.3)}.g-demo[data-n="3"] .face{opacity:1;transform:scale(1.4);filter:brightness(1.8)}.g-demo[data-n="3"] .gt,.g-demo[data-n="3"] .tar{text-shadow:0 2px 12px #000}
#page .g-demo h1{font:400 clamp(52px,6.6vw,108px)/.95 "Pirata One",serif;color:#c22a22}.bt2{display:flex;flex-wrap:wrap;gap:12px;margin-top:18px}.bt2 .gback{margin:0;border:2px solid #ddd2cb80}.bt2 a{padding:14px 22px;background:#a3201a;color:#fff;font-weight:800;border-radius:6px}.bt2 a:hover{background:#c92b23}.bt2 .gback:hover{border-color:#fff}
.tar{display:grid;gap:22px;justify-items:center}#page .tar .how{font:400 30px/1.1 "Pirata One",serif;color:#efe2d6}.tr{display:grid;grid-template-columns:repeat(3,minmax(0,min(252px,40vh)));gap:clamp(10px,1.4vw,22px);perspective:1400px;width:100%;justify-content:center}.tc{width:100%;aspect-ratio:2/3.1;padding:0}.tc .tin{position:relative;display:block;width:100%;height:100%;transform-style:preserve-3d;transition:transform .6s cubic-bezier(.5,0,.2,1)}.tc:hover .tin{transform:translateY(-8px)}.tc[aria-pressed=true] .tin{transform:rotateY(180deg)}.bk,.ft{position:absolute;inset:0;border-radius:10px;backface-visibility:hidden;box-shadow:0 16px 40px #000c}.bk{background:#0b0d10}.bk img{display:block;width:100%;height:100%;object-fit:cover}
.td{display:none}.bk,.ft{overflow:hidden}.ft{transform:rotateY(180deg);background:#120303;color:#f0dcc0}.ft svg{position:absolute;inset:0;width:100%;height:100%}.tl{position:absolute;left:8%;right:8%;top:74%;bottom:5%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}.tl strong{font:400 clamp(24px,2.3vw,36px)/1 "Pirata One",serif;color:#ffe6bd}.tl em{font-style:normal;font-size:clamp(14px,1.2vw,18px);line-height:1.2;margin-top:6px;font-weight:500}.tc{perspective:1100px}.tc[aria-pressed=true] .ft{box-shadow:0 0 34px #c3261a77,0 16px 40px #000c}
/* Ilunia */
.g-ilu{background:radial-gradient(70% 80% at 66% 48%,#24573a,#12321f 60%,#0a1f13);color:#e9dcb4;font-family:"Alegreya Sans",sans-serif}#page .g-ilu h1{font:600 clamp(42px,5vw,82px)/1.02 Cinzel,serif;color:#d9b25c}.room{display:grid;gap:18px;justify-items:center}.role{display:flex;border:2px solid #d9b25c;border-radius:8px;padding:4px}.role button{padding:10px 18px;font-weight:800;border-radius:5px}.role [aria-pressed=true]{background:#d9b25c;color:#0f2a1a}#page .room .how{margin:0;font-weight:800;text-align:center;min-height:2.8em;max-width:34ch}
.seven{display:grid;grid-template-columns:repeat(7,minmax(0,118px));justify-content:center;width:100%;padding:0 3%}.mc{aspect-ratio:5/7.6;margin-inline:-7px;padding:12px 8px;background:linear-gradient(#0e2a1a,#081a10);border:2px solid #b18a3d;border-radius:10px;box-shadow:0 14px 26px #0009;transform:translateY(calc(var(--i)*var(--i)*5px)) rotate(calc(var(--i)*4.5deg));transition:transform .2s,opacity .3s}.mc img{width:100%;height:100%;object-fit:contain;filter:brightness(.62) saturate(.7);transition:filter .3s}.mc:hover{z-index:3;transform:translateY(calc(var(--i)*var(--i)*5px - 16px)) rotate(calc(var(--i)*4.5deg))}.mc:hover img{filter:brightness(.95)}.mc.on{background:linear-gradient(#e9d9a6,#c9a85a)}.mc.on img{filter:brightness(1.15) drop-shadow(0 0 8px #fff6)}.mc.no{animation:no .3s}@keyframes no{25%{translate:-8px}75%{translate:8px}}
.man{display:none;grid-template-columns:120px 1fr;gap:22px;align-items:center;background:#dcc899;color:#2b2110;padding:26px 30px;border-radius:4px;rotate:-1deg;box-shadow:0 18px 36px #0008;max-width:560px}.man img{width:120px;border-radius:50%}.man ol{padding-left:1.2em;font-size:1.12em;font-weight:500;line-height:1.5}.ho .seven{display:none}.ho .man{display:grid}.g-ilu.done{background:radial-gradient(70% 80% at 66% 48%,#e7c878,#4a6a35 45%,#12321f)}#page .g-ilu.done .how{color:#132c1c}.done .role{border-color:#132c1c;color:#132c1c}.done .role [aria-pressed=true]{background:#132c1c;color:#f3d68c}.g-ilu .gback{background:#d9b25c;color:#0f2a1a}.g-ilu .gback:hover{background:#f3d68c}
@media(max-width:760px),(max-aspect-ratio:1/1){#page .g{font-size:18px}#page .gx{display:flex;flex-direction:column;align-items:stretch;justify-content:flex-start;gap:26px;padding:76px 22px 34px}#page .gx .gt{order:2}#page .gx h1{margin-bottom:.25em}.deck{width:min(56vw,30vh)}.cur{width:52%}.open .cur.l{transform:translateX(-97%)}.open .cur.r{transform:translateX(97%)}#page .door .line{min-height:2.4em}
.g-mag{background:linear-gradient(176deg,#d9531f 49.9%,#2f9d9e 50.1%)}.g-mag .half{--w:min(76vw,44vh);width:var(--w);height:calc(var(--w)*.62);left:50%;right:auto;margin:0 0 0 calc(var(--w)/-2)}.half.a{top:auto;bottom:54%;border:8px solid #f7f0e0;border-bottom:0;border-radius:16px 16px 0 0;transform:translateY(calc(-1*var(--gap)))}.half.b{top:46%;border:8px solid #f7f0e0;border-top:0;border-radius:0 0 16px 16px;transform:translateY(var(--gap))}.g-mag{--gap:15vh}.half img{width:62%;left:19%;bottom:-38%}.half.b img{width:66%;left:17%;bottom:-6%}.half .ci{width:17%}.g-mag .gt{width:86vw;top:46%}#page .g-mag .gt .lead{font-size:34px}#page .g-mag .gt p{font-size:16px;margin-bottom:.4em}#page .g-mag h1{top:46%;font-size:13.5vw;border-width:5px}.pole{bottom:22px;left:auto;right:20px;transform:none;gap:6px}.pole button{width:84px;height:84px;font-size:30px}.g-mag .gback{bottom:38px;left:20px}
.evc{margin-inline:-4px}.nt{font-size:15px;top:73%}.fx{font-size:11px}.ci{font-size:17px}#page .desk .how,#page .tar .how{text-align:center}.ver{gap:12px}.tl{top:73%;left:6%;right:6%}.tl strong{font-size:17px}.tl em{display:none}#page .tar .td{display:block;margin:0;min-height:1.4em;text-align:center;font-weight:800}.seven{display:flex;flex-wrap:wrap;gap:8px;padding:0}.mc{flex:0 0 22%;margin:0;padding:6px;transform:none}.mc:hover{transform:none}.man{grid-template-columns:70px 1fr;padding:18px;gap:14px}.man img{width:70px}#page .room .how{min-height:2.8em}}
@media(max-height:760px) and (min-width:761px){.deck{width:33vh}#page .door{gap:12px}#page .g{font-size:17px}.evc{flex-basis:215px}.tr{grid-template-columns:repeat(3,minmax(0,190px))}}
@media(prefers-reduced-motion:reduce){.g *{animation:none!important}}
`;
