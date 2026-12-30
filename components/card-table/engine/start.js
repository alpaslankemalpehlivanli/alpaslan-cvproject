import { renderer, resize, render, stepAnims, compile, slim, setSound, setLow, RM } from "./lib.js";
import { buildMasa, telWall } from "./masa.js";
import { PAGES, CSS, setSv } from "./pages.js";
import { PAGES2, CSS2, LINKS, more } from "./pages2.js";
import { need, needAll } from "./art.js";
import { SUITS, CARDS } from "./data.js";
import { IMAGES } from "./images.js";
import { loadBaked } from "./hazir.js";

Object.assign(PAGES, PAGES2);

const $ = (s) => document.querySelector(s);
const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;");

const SUIT_PATHS = {
  "♠": "M0-10C3.5-4.5 10-2 10 3.2 10 8.5 3 8.5 1 4.2 1.4 8.5 3.8 10 3.8 10H-3.8S-1.4 8.5-1 4.2C-3 8.5-10 8.5-10 3.2-10-2-3.5-4.5 0-10Z",
  "♦": "M0-10Q3-4 7.6 0 3 4 0 10-3 4-7.6 0-3-4 0-10Z",
  "♥": "M0 10C-3.5 4.5-10 1.5-10-4-10-10.5-1.5-10.5 0-4.2 1.5-10.5 10-10.5 10-4 10 1.5 3.5 4.5 0 10Z",
  "♣": "M-1.2 0H1.2Q1.2 8 3.8 10H-3.8Q-1.2 8-1.2 0ZM4.6-5.2A4.6 4.6 0 1 1-4.6-5.2 4.6 4.6 0 0 1 4.6-5.2ZM-.6 2.2A4.6 4.6 0 1 1-9.8 2.2 4.6 4.6 0 0 1-.6 2.2ZM9.8 2.2A4.6 4.6 0 1 1 .6 2.2 4.6 4.6 0 0 1 9.8 2.2Z",
};
const suitSvg = (g, color) =>
  `<svg viewBox="-11 -11 22 22" aria-hidden="true"><path fill="${color}" d="${SUIT_PATHS[g]}"/></svg>`;

const CONTACT_ICONS = [
  '<path d="M3 5.5h18v13H3zM3.5 6l8.5 7 8.5-7"/>',
  '<path d="M5 9.5v9.5M5 5v.1M10.5 19V9.5M10.5 14c0-6 8.5-6 8.5 0v5"/>',
  '<path d="M6 2.5h8.5l4 4v15H6zM14 3v4.5h4.5M9 12h6.5M9 16h6.5"/>',
];

// Tuvaldeki yazılar da bu fontlarla çizildiği için sahneden önce yüklenmeleri gerekir
const FONTS = [
  '100px "Rozha One"',
  '500 20px "Alegreya Sans"',
  '800 20px "Alegreya Sans"',
  '900 100px "Sofia Sans Extra Condensed"',
  '500 40px "Sofia Sans"',
  '800 40px "Sofia Sans"',
  '60px "Caveat Brush"',
  "700 60px Almendra",
  "60px Anton",
  '60px "Pirata One"',
  '60px "Bowlby One"',
  "600 60px Cinzel",
  "700 60px Philosopher",
  '500 20px "IBM Plex Mono"',
];

let table;
let onPhoneClose;
let sayTimer;
let pageTimer;

function setSoundOn(on) {
  setSound(on);
  $("#phs").setAttribute("aria-checked", on);
  table.ses(on);
}

const ui = {
  say(text, seconds = 2.4) {
    const e = $("#say");
    e.textContent = text;
    e.classList.add("on");
    clearTimeout(sayTimer);
    sayTimer = setTimeout(() => e.classList.remove("on"), seconds * 1000);
  },
  hint(text) {
    $("#hint").textContent = text;
    $("#hint").hidden = !text;
  },
  nav(on) {
    document.body.classList.toggle("nav", !!on);
  },
  tab(suit) {
    document.querySelectorAll("#tabs [data-k]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.k === suit));
  },
  // Masadaki kartların klavye ve ekran okuyucu karşılığı
  cards(list) {
    document.body.classList.toggle("top", !!list);
    if (list) ui.tab(list[0].s);
    $("#suits").innerHTML = list
      ? list.map((c) => `<button data-c="${c.id}">${c.n}</button>`).join("")
      : Object.entries(SUITS)
          .map(([k, s]) => `<button data-k="${k}">${s.n} kartını seç</button>`)
          .join("");
  },
  phone(onClose) {
    const screen = $("#ph .scr");
    screen.style.backgroundImage ||= `url(${telWall()})`;
    $("#ph time").textContent = new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
    onPhoneClose = onClose;
    $("#ph").showModal();
  },
  page(card, onClose) {
    const p = $("#page");
    clearTimeout(pageTimer);
    if (!card) {
      p.classList.remove("on");
      pageTimer = setTimeout(() => {
        p.hidden = true;
        p.innerHTML = "";
      }, 260);
      return;
    }
    const details = more(card.id, IMAGES);
    p.classList.add("gm");
    p.innerHTML = PAGES[card.id].html(IMAGES, card) + details;

    const back = p.querySelector(".gback");
    const own = p.querySelector(".gt .glink.go");
    const bar = document.createElement("div");
    bar.className = "gbar";
    back.before(bar);
    bar.innerHTML =
      (LINKS[card.id] || [])
        .map(([t, u]) => `<a class="glink" href="${esc(u)}" target="_blank" rel="noopener">${t}</a>`)
        .join("") + (details ? `<button class="gmore">Oyunun detayları</button>` : "");
    if (own) bar.append(own);

    const suit = CARDS.filter((c) => c.s === card.s);
    const next = suit[(suit.findIndex((c) => c.id === card.id) + 1) % suit.length];
    if (next && next.id !== card.id) {
      const b = document.createElement("button");
      b.className = "gmore nx";
      b.textContent = "Sonraki: " + next.n;
      b.onclick = () => ui.page(next, onClose);
      bar.append(b);
    }
    bar.append(back);

    p.hidden = false;
    PAGES[card.id].init(p, IMAGES, (id) =>
      ui.page(
        CARDS.find((c) => c.id === id),
        onClose,
      ),
    );
    void p.offsetWidth; // geçişin baştan oynaması için
    p.classList.add("on");
    p.scrollTop = 0;
    if (details)
      p.querySelector(".gmore").onclick = () =>
        p.querySelector(".more").scrollIntoView({ behavior: RM ? "auto" : "smooth" });
    back.onclick = () => onClose();
    back.focus({ preventScroll: true });
  },
};

function wireControls() {
  $("#suits").onclick = (e) => {
    const d = e.target.dataset;
    if (d.k) table.play(d.k);
    else if (d.c) table.openCard(d.c);
  };

  $("#tabs").innerHTML =
    `<div role="group" aria-label="Başka bir karta geç">${Object.entries(SUITS)
      .map(([k, s]) => `<button data-k="${k}">${suitSvg(s.g, "currentColor")}${s.n}</button>`)
      .join("")}</div>` +
    `<button class="tp" aria-label="Kartları topla"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5 3 11l6 6M4 11h10a6 6 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="3" transform="translate(0 -2)"/></svg><span>Kartları topla</span><i>Topla</i></button>`;
  $("#tabs").onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (!b.dataset.k) table.gather();
    else if (b.getAttribute("aria-pressed") !== "true") table.play(b.dataset.k);
  };

  const phone = $("#ph");
  $("#vale").onclick = () => table.phone();
  $("#ph ul").innerHTML = LINKS.vale
    .map(
      ([t, u], i) =>
        `<li><a href="${esc(u)}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true">${CONTACT_ICONS[i]}</svg>${t}</a></li>`,
    )
    .join("");
  phone.onclick = (e) => {
    if (e.target === phone || e.target.className === "x") phone.close();
  };
  phone.onclose = () => {
    onPhoneClose?.();
    onPhoneClose = null;
  };
  $("#phs").onclick = () => setSoundOn($("#phs").getAttribute("aria-checked") !== "true");

  const canvas = renderer.domElement;
  const toScene = (e) => [(e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2];
  canvas.addEventListener("pointermove", (e) => {
    canvas.style.cursor = table.move(...toScene(e)) ? "pointer" : "default";
  });
  canvas.addEventListener("click", (e) => table.down(...toScene(e)));
  addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || phone.open) return;
    if (table.state() === "page") table.close();
    else if (table.state() === "spread") table.gather();
  });
}

function layout() {
  resize();
  table.layout(innerWidth, innerHeight);
}

function loop() {
  const first = performance.now();
  let last = first;
  let prev = first;
  let t = 0;
  let slow = 0;
  let steps = 0;
  const frame = (now) => {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    t += dt;
    // İlk saniyelerde kare hızı düşükse çözünürlüğü azalt
    if (t < 9 + steps * 6 && !document.hidden) {
      const gap = now - prev;
      // arka plandaki sekme saniyede bir kare alır, o yavaşlık sayılmaz
      if (gap < 300) slow = Math.max(0, slow + (gap > 30 ? 1 : -1));
      if (slow > 60 && steps < 2) {
        steps++;
        slow = 0;
        setLow();
        layout();
      }
    }
    prev = now;
    stepAnims(dt);
    table.tick(dt);
    // Açık sayfa sahneyi örterken neredeyse hiç çizme
    const covered = table.state() === "page" && $("#page").classList.contains("on");
    if (!covered || t % 0.5 <= 0.04) render(table.sc, table.cam, t);
  };
  frame(first);
}

export async function start(onFail) {
  // Ekran kartı belleği tükenirse bir kez yeniden açmayı dene, olmazsa düz sayfaya geç
  renderer.domElement.addEventListener("webglcontextlost", () => {
    const last = +sessionStorage.getItem("kayip") || 0;
    if (Date.now() - last < 60000) return onFail();
    sessionStorage.setItem("kayip", Date.now());
    location.reload();
  });
  setSv(suitSvg);
  document.head.append(Object.assign(document.createElement("style"), { textContent: CSS + CSS2 }));
  $("#gl").append(renderer.domElement);
  await Promise.all([loadBaked(), need(["hand", "trick", "ilunia"]), ...FONTS.map((f) => document.fonts.load(f, "Aşğı♠"))]);

  table = buildMasa(ui);
  layout();
  table.tick(0);
  slim(table.sc);
  await compile(table.sc, table.cam);
  render(table.sc, table.cam, 0);
  addEventListener("resize", layout);
  ui.cards(null);
  wireControls();
  if (process.env.NODE_ENV !== "production") {
    // Sekme arka plandayken sahneyi elle ilerletmek için: await X.skip(saniye)
    window.X = {
      bake: async () => (await import("./yont.js")).bake(),
      table,
      r: () => render(table.sc, table.cam, 1),
      async skip(s) {
        for (let i = 0; i < s * 20; i++) {
          stepAnims(0.05);
          table.tick(0.05);
          for (let j = 0; j < 6; j++) await 0;
        }
      },
    };
  }
  document.body.classList.add("ready");
  table.enter();
  loop();
  // öbür kartların görselleri, açılış bittikten sonra
  setTimeout(needAll, 2500);
}
