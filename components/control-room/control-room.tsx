"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { asset, channelOf, CHANNELS, UI, type ChannelId, type Lang } from "@/data/room";
import { ScreenOS } from "./screen-os";
import { keyClick, slurp } from "./sounds";
import s from "./room.module.css";

/* ── what is on the wall ──────────────────────────────────────────── */

type Box = { x: number; y: number; w: number; h: number };
type Screen =
  | { kind: "ch"; key: ChannelId; id: ChannelId; tape: { en: string; tr: string } }
  | { kind: "feed"; key: string; cam: string; pics: string[]; jump?: string };

const SCREENS: Screen[] = [
  { kind: "feed", key: "cam1", cam: "CAM 01", pics: ["demo-lobby.webp", "demo-class.webp", "demo-cap.webp"], jump: "demonologist-game" },
  { kind: "ch", key: "experience", id: "experience", tape: { en: "Experience", tr: "Deneyim" } },
  { kind: "feed", key: "cam2", cam: "CAM 02", pics: ["tutsak-1.webp", "tutsak-2.webp", "tutsak-main.webp"], jump: "tutsak" },
  { kind: "feed", key: "cam3", cam: "CAM 03", pics: ["magtwin-1.webp", "magtwin-3.webp", "magtwin-main.webp"], jump: "magtwin" },
  { kind: "ch", key: "contact", id: "contact", tape: { en: "Contact", tr: "İletişim" } },
  { kind: "feed", key: "cam4", cam: "CAM 04", pics: ["trick-1.webp", "trick-2.webp", "trick-main.webp"], jump: "trick" },
  { kind: "ch", key: "games", id: "games", tape: { en: "Games", tr: "Oyunlar" } },
  { kind: "ch", key: "profile", id: "profile", tape: { en: "Profile", tr: "Profil" } },
  { kind: "ch", key: "achievements", id: "achievements", tape: { en: "Achievements", tr: "Başarılar" } },
  { kind: "feed", key: "cam6", cam: "CAM 06", pics: ["ayaz-photo.webp", "ayaz-team.webp"], jump: "ayazjam" },
  { kind: "feed", key: "cam5", cam: "CAM 05", pics: ["ilunia-hall.webp", "ilunia-chess.webp", "ilunia-mask.webp"], jump: "ilunia" },
];

type Pos = { left: number; top: number; width?: number; height?: number };
type Layout = {
  W: number;
  H: number;
  boxes: Record<string, Box>;
  shelves: Pos[];
  pipe: Pos;
  pipeV: Pos;
  clock: Pos;
  desk: number;
  edge: number;
  glow: Pos;
  note: Pos;
  keyboard: { x: number; y: number; w: number };
  mug: Pos;
  plate: Pos;
  sw: Pos;
  tapes: Pos;
};

/** Wide screens: one long wall with a desk in front. */
const WIDE: Layout = {
  W: 1600,
  H: 900,
  boxes: {
    cam1: { x: 52, y: 86, w: 250, h: 196 },
    experience: { x: 314, y: 66, w: 290, h: 216 },
    cam2: { x: 616, y: 110, w: 210, h: 172 },
    cam3: { x: 838, y: 110, w: 210, h: 172 },
    contact: { x: 1060, y: 72, w: 270, h: 210 },
    cam4: { x: 1342, y: 112, w: 200, h: 170 },
    games: { x: 40, y: 338, w: 440, h: 330 },
    profile: { x: 494, y: 296, w: 500, h: 372 },
    achievements: { x: 1008, y: 368, w: 400, h: 300 },
    cam6: { x: 1420, y: 318, w: 168, h: 170 },
    cam5: { x: 1420, y: 498, w: 168, h: 170 },
  },
  shelves: [{ top: 282, left: 20, width: 1560 }],
  pipe: { top: 18, left: -400, width: 1780 },
  pipeV: { left: 1300, top: -400, height: 470 },
  clock: { left: 1452, top: -6 },
  desk: 668,
  edge: 222,
  glow: { left: 100, top: 672, width: 1400 },
  note: { left: 300, top: 704, width: 210 },
  keyboard: { x: 560, y: 724, w: 440 },
  mug: { left: 1050, top: 690 },
  plate: { left: 1150, top: 760 },
  sw: { left: 1478, top: 708 },
  tapes: { left: 70, top: 748 },
};

/** Phones held upright: the monitors stacked on shelves, everything on one screen. */
const TALL: Layout = {
  W: 900,
  H: 1760,
  boxes: {
    cam1: { x: 30, y: 140, w: 250, h: 190 },
    experience: { x: 292, y: 70, w: 330, h: 260 },
    cam2: { x: 634, y: 140, w: 236, h: 190 },
    contact: { x: 30, y: 346, w: 320, h: 270 },
    cam3: { x: 362, y: 406, w: 250, h: 210 },
    cam4: { x: 624, y: 406, w: 246, h: 210 },
    games: { x: 30, y: 632, w: 420, h: 318 },
    achievements: { x: 462, y: 632, w: 408, h: 318 },
    profile: { x: 30, y: 966, w: 610, h: 452 },
    cam6: { x: 652, y: 966, w: 218, h: 220 },
    cam5: { x: 652, y: 1198, w: 218, h: 220 },
  },
  shelves: [
    { top: 330, left: 14, width: 872 },
    { top: 616, left: 14, width: 872 },
    { top: 950, left: 14, width: 872 },
  ],
  pipe: { top: 18, left: -400, width: 1100 },
  pipeV: { left: 680, top: -400, height: 440 },
  clock: { left: 760, top: 22 },
  desk: 1418,
  edge: 300,
  glow: { left: 0, top: 1422, width: 900 },
  note: { left: 26, top: 1452, width: 236 },
  keyboard: { x: 286, y: 1476, w: 390 },
  mug: { left: 734, top: 1448 },
  plate: { left: 218, top: 1626 },
  sw: { left: 722, top: 1636 },
  tapes: { left: 34, top: 1640 },
};

const ORDER = CHANNELS.map((c) => c.id);
const at = (p: Pos): CSSProperties => ({ left: p.left, top: p.top, width: p.width, height: p.height });

type Phase = "room" | "in" | "screen" | "out";

/* ── small pieces ─────────────────────────────────────────────────── */

/** The room runs on Türkiye time (Europe/Istanbul), wherever the visitor is. */
const trClock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Istanbul",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});
type Time = { h: number; m: number; s: number };
function turkeyTime(d: Date): Time {
  const part = (type: string) => Number(trClock.formatToParts(d).find((p) => p.type === type)?.value ?? 0);
  return { h: part("hour"), m: part("minute"), s: part("second") };
}

function useNow(every = 1000) {
  const [now, setNow] = useState<Time | null>(null);
  useEffect(() => {
    const tick = () => setNow(turkeyTime(new Date()));
    const first = setTimeout(tick, 0); // after hydration, so server and client markup match
    const id = setInterval(tick, every);
    return () => { clearTimeout(first); clearInterval(id); };
  }, [every]);
  return now;
}

const pad = (n: number) => String(n).padStart(2, "0");

function Feed({ m, seed, still, onOpen }: { m: Extract<Screen, { kind: "feed" }>; seed: number; still: boolean; onOpen?: () => void }) {
  const [i, setI] = useState(0);
  const [flick, setFlick] = useState(false);
  const now = useNow();
  useEffect(() => {
    if (still || m.pics.length < 2) return;
    const id = setInterval(() => {
      setFlick(true);
      setTimeout(() => { setI((v) => (v + 1) % m.pics.length); setFlick(false); }, 160);
    }, 6500 + seed * 400);
    return () => clearInterval(id);
  }, [still, m.pics.length, seed]);
  const stamp = now ? `${pad(now.h)}:${pad(now.m)}:${pad(now.s)}` : "--:--:--";
  return (
    <div className={`${s.feed} ${flick ? s.flick : ""}`}>
      <img src={asset(m.pics[i])} alt="" />
      <span className={s.feedTint} />
      <span className={`${s.osd} ${s.osdTL}`}>{m.cam}</span>
      <span className={`${s.osd} ${s.osdTR} ${s.rec}`}>● REC</span>
      <span className={`${s.osd} ${s.osdBL}`}>{stamp}</span>
      {onOpen && <button type="button" className={s.feedHit} onClick={onOpen} aria-label={m.cam} tabIndex={-1} />}
    </div>
  );
}

function Crt({ box, children, tape, big }: { box: Box; children: React.ReactNode; tape?: string; big?: boolean }) {
  return (
    <div className={`${s.crt} ${big ? s.crtBig : ""}`} style={{ left: box.x, top: box.y, width: box.w, height: box.h }}>
      <div className={s.glass}>{children}</div>
      <span className={s.knobs} aria-hidden="true"><i /><i /><b /></span>
      {tape && <span className={s.tape}>{tape}</span>}
    </div>
  );
}

function Clock({ pos }: { pos: Pos }) {
  const now = useNow(15000);
  const h = now ? (now.h % 12) * 30 + now.m * 0.5 : 300;
  const mi = now ? now.m * 6 : 60;
  return (
    <div className={s.clock} style={at(pos)} aria-hidden="true">
      {Array.from({ length: 12 }, (_, k) => <i key={k} style={{ transform: `rotate(${k * 30}deg)` }} />)}
      <b className={s.hourHand} style={{ transform: `rotate(${h}deg)` }} />
      <b className={s.minHand} style={{ transform: `rotate(${mi}deg)` }} />
    </div>
  );
}

/* keyboard keys, laid out once */
const KEY_ROWS = [14, 14, 13, 12];
const KEYS = KEY_ROWS.flatMap((n, r) => {
  const inset = 22 + r * 6;
  const span = (440 - inset * 2) / n;
  return Array.from({ length: n }, (_, k) => ({ id: `${r}-${k}`, x: inset + k * span + 2, y: 26 + r * 18, w: span - 5, h: 13 }));
});
KEYS.push({ id: "space", x: 130, y: 98, w: 180, h: 8 });

function Keyboard({ x, y, w, down, onKey, label }: { x: number; y: number; w: number; down: string | null; onKey: (id: string) => void; label: string }) {
  return (
    <svg
      className={s.keyboard}
      style={{ left: x, top: y, width: w }}
      viewBox="0 0 440 120"
      role="img"
      aria-label={label}
      onPointerDown={(e) => {
        const id = (e.target as SVGElement).getAttribute("data-k");
        onKey(id ?? KEYS[Math.floor(Math.random() * KEYS.length)].id);
      }}
    >
      <path d="M14 18 H426 L438 108 H2 Z" fill="var(--putty)" stroke="var(--ink)" strokeWidth="4" strokeLinejoin="round" />
      <path d="M2 108 H438 L436 118 H4 Z" fill="var(--putty-shade)" stroke="var(--ink)" strokeWidth="3" strokeLinejoin="round" />
      {KEYS.map((k) => (
        <rect
          key={k.id}
          data-k={k.id}
          className={`${s.key} ${down === k.id ? s.keyDown : ""}`}
          x={k.x}
          y={k.y}
          width={k.w}
          height={k.h}
          rx="2"
        />
      ))}
    </svg>
  );
}

/* ── the room ─────────────────────────────────────────────────────── */

export function ControlRoom() {
  const [lang, setLang] = useState<Lang>("en");
  const [focus, setFocus] = useState<ChannelId | null>(null);
  const [phase, setPhase] = useState<Phase>("room");
  const [items, setItems] = useState<Record<ChannelId, number>>({ profile: 0, experience: 0, games: 0, achievements: 0, contact: 0 });
  const [view, setView] = useState({ vw: 1440, vh: 900, sc: 0.9, offX: 0, offY: 0, tall: false });
  const [cam, setCam] = useState<CSSProperties>({});
  const [zap, setZap] = useState(0);
  const [reduced, setReduced] = useState(false);
  const [keyDown, setKeyDown] = useState<string | null>(null);
  const [sipping, setSipping] = useState(false);
  const [mugTrip, setMugTrip] = useState<CSSProperties>({});
  const lastOpener = useRef<HTMLElement | null>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const u = UI[lang];
  const L = view.tall ? TALL : WIDE;

  /* language: remembered per visitor */
  useEffect(() => {
    // read after hydration, so server and client markup match
    const id = setTimeout(() => {
      try { const v = localStorage.getItem("akp-room-lang"); if (v === "tr" || v === "en") setLang(v); } catch { /* storage blocked */ }
      setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    }, 0);
    return () => clearTimeout(id);
  }, []);
  const chooseLang = (l: Lang) => {
    setLang(l);
    try { localStorage.setItem("akp-room-lang", l); } catch { /* storage blocked */ }
  };
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);

  /* fit the whole board in the window, upright or wide */
  useLayoutEffect(() => {
    const fit = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const tall = vw < vh;
      const B = tall ? TALL : WIDE;
      const sc = Math.min(vw / B.W, vh / B.H);
      setView({ vw, vh, sc, offX: (vw - B.W * sc) / 2, offY: (vh - B.H * sc) / 2, tall });
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  /** camera transform that brings a monitor to the middle of the window */
  const aim = (id: ChannelId): CSSProperties => {
    const b = L.boxes[id];
    const k = Math.min((view.vw * 0.94) / (b.w * view.sc), (view.vh * 0.94) / (b.h * view.sc));
    const px = view.offX + (b.x + b.w / 2) * view.sc;
    const py = view.offY + (b.y + b.h / 2) * view.sc;
    return { transform: `translate(${view.vw / 2 - k * px}px, ${view.vh / 2 - k * py}px) scale(${k})` };
  };

  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const open = (id: ChannelId, opener?: HTMLElement | null) => {
    lastOpener.current = opener ?? (document.activeElement as HTMLElement);
    setFocus(id);
    setCam(aim(id));
    if (reduced) { setPhase("screen"); return; }
    setPhase("in");
    later(() => setPhase("screen"), 720);
  };

  const close = () => {
    if (reduced) { setPhase("room"); setFocus(null); setCam({}); lastOpener.current?.focus(); return; }
    setPhase("out");
    later(() => setCam({}), 180);
    later(() => { setPhase("room"); setFocus(null); lastOpener.current?.focus(); }, 900);
  };

  /** change channel while looking at a screen */
  const tune = (id: ChannelId) => {
    setFocus(id);
    setCam(aim(id));
    setZap((z) => z + 1);
  };

  const step = (dir: 1 | -1) => {
    if (!focus) return;
    const i = ORDER.indexOf(focus);
    tune(ORDER[(i + dir + ORDER.length) % ORDER.length]);
  };

  const setItem = (i: number) => focus && setItems((v) => ({ ...v, [focus]: i }));

  /** jump to a file on another channel, e.g. from a game to its award */
  const jump = (exhibitId: string) => {
    const ch = channelOf(exhibitId);
    if (!ch) return;
    const idx = CHANNELS.find((c) => c.id === ch)!.items.indexOf(exhibitId);
    setItems((v) => ({ ...v, [ch]: Math.max(0, idx) }));
    if (phase === "screen") tune(ch);
    else open(ch);
  };

  /* desk: a key press (on the desk keyboard or a real one) clicks */
  const pressKey = (id: string) => {
    keyClick();
    setKeyDown(id);
    later(() => setKeyDown((k) => (k === id ? null : k)), 110);
  };
  /** the mug comes up toward you, you drink, it goes back down */
  const drink = (mug: HTMLElement) => {
    if (sipping) return;
    const r = mug.getBoundingClientRect();
    const k = Math.min((view.vh * 0.55) / r.height, (view.vw * 0.5) / r.width);
    // the mug lives on the scaled board, so the move is in board units
    const dx = (view.vw / 2 - (r.left + r.width / 2)) / view.sc;
    const dy = (view.vh * 0.56 - (r.top + r.height / 2)) / view.sc;
    setMugTrip({ ["--dx" as string]: `${dx}px`, ["--dy" as string]: `${dy}px`, ["--k" as string]: k });
    slurp();
    setSipping(true);
    // the animation's end puts the mug down; this is only a fallback (reduced motion, no animation)
    later(() => setSipping(false), reduced ? 900 : 4000);
  };

  /* keyboard: one listener, always calling the latest handler */
  const onKeyRef = useRef<(e: KeyboardEvent) => void>(() => {});
  useEffect(() => {
    onKeyRef.current = (e: KeyboardEvent) => {
      if (!e.repeat) pressKey(KEYS[(e.code.length * 7 + e.key.charCodeAt(0)) % KEYS.length].id);
      if (phase !== "screen" || !focus) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "Escape") { e.preventDefault(); close(); }
      else if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
      else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        const ch = CHANNELS.find((c) => c.id === focus)!;
        const n = ch.items.length;
        if (!n) return;
        e.preventDefault();
        setItems((v) => ({ ...v, [focus]: (v[focus] + (e.key === "ArrowDown" ? 1 : -1) + n) % n }));
      }
    };
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => onKeyRef.current(e);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => { if (phase === "screen") screenRef.current?.focus(); }, [phase]);

  const channel = focus ? CHANNELS.find((c) => c.id === focus)! : null;
  const zoomed = phase !== "room";

  return (
    <div className={`${s.room} ${zoomed ? s.locked : ""}`} data-phase={phase}>
      <div className={s.cam} style={cam}>
        <div
          className={`${s.stage} ${view.tall ? s.tallBoard : ""}`}
          style={{ left: view.offX, top: view.offY, width: L.W, height: L.H, transform: `scale(${view.sc})` }}
          inert={zoomed}
        >
          {/* back wall */}
          <div className={s.wall} aria-hidden="true" />
          <div className={s.pipe} style={at(L.pipe)} aria-hidden="true" />
          <div className={s.pipeV} style={at(L.pipeV)} aria-hidden="true" />
          <Clock pos={L.clock} />
          {L.shelves.map((p, i) => <div key={i} className={s.shelf} style={at(p)} aria-hidden="true" />)}

          {SCREENS.map((m, idx) => {
            const box = L.boxes[m.key];
            if (m.kind === "feed") {
              const target = m.jump;
              return (
                <Crt key={m.key} box={box}>
                  <Feed m={m} seed={idx} still={reduced || zoomed} onOpen={target ? () => jump(target) : undefined} />
                </Crt>
              );
            }
            const ch = CHANNELS.find((c) => c.id === m.id)!;
            const n = ch.items.length;
            return (
              <Crt key={m.key} box={box} tape={m.tape[lang]} big={box.w > 300}>
                <button
                  type="button"
                  className={s.idle}
                  aria-label={`${u.open}: ${ch.name[lang]}`}
                  onClick={(e) => open(ch.id, e.currentTarget)}
                >
                  {ch.idle && <img className={s.idlePic} src={asset(ch.idle)} alt="" />}
                  <span className={`${s.osd} ${s.osdTL}`}>CH {pad(ch.ch)}</span>
                  <span className={s.idleTitle}>{ch.name[lang]}</span>
                  {n > 0 && <span className={s.idleSub}>{u.files(n)}</span>}
                  <span className={s.idleCta}>▶ {u.open}<i className={s.cursor} /></span>
                </button>
              </Crt>
            );
          })}

          {/* desk */}
          <div className={s.desk} style={{ top: L.desk, ["--edge" as string]: `${L.edge}px` }} aria-hidden="true" />
          <div className={s.glow} style={at(L.glow)} aria-hidden="true" />
          <div className={s.tapes} style={at(L.tapes)} aria-hidden="true"><i /><i /><i /></div>
          <div className={s.note} style={at(L.note)}>
            <p>{u.pick}</p>
            {!view.tall && <p className={s.noteSmall}>{u.keys}</p>}
          </div>
          <Keyboard {...L.keyboard} down={keyDown} onKey={pressKey} label={u.keyboard} />
          <button
            type="button"
            className={`${s.mug} ${sipping ? s.sipping : ""}`}
            style={{ ...at(L.mug), ...mugTrip }}
            onClick={(e) => drink(e.currentTarget)}
            onAnimationEnd={() => setSipping(false)}
            aria-label={u.coffee}
          >
            <i />
          </button>
          <div className={s.nameplate} style={at(L.plate)}>
            <h1>Alpaslan Kemal Pehlivanlı</h1>
            <p>{u.role}</p>
          </div>
          <div className={s.switch} style={at(L.sw)} role="group" aria-label="Language">
            {(["en", "tr"] as const).map((l) => (
              <button key={l} type="button" aria-pressed={lang === l} onClick={() => chooseLang(l)}>{l.toUpperCase()}</button>
            ))}
          </div>
        </div>
      </div>

      {/* the focused monitor, drawn crisp at window size */}
      {channel && (phase === "screen" || phase === "out") && (
        <div
          className={`${s.monitor} ${phase === "out" ? s.monitorOut : ""}`}
          role="dialog"
          aria-modal="true"
          aria-label={channel.name[lang]}
        >
          <div className={s.monGlass} ref={screenRef} tabIndex={-1}>
            <div key={zap} className={s.zap}>
              <ScreenOS channel={channel} item={items[channel.id]} setItem={setItem} lang={lang} onJump={jump} />
            </div>
          </div>
          <div className={s.panel}>
            <span className={s.chDisplay} aria-label={`${u.channel} ${channel.ch}`}>{pad(channel.ch)}</span>
            <button type="button" className={s.hwBtn} onClick={() => step(-1)} aria-label={u.prev}>◀</button>
            <button type="button" className={s.hwBtn} onClick={() => step(1)} aria-label={u.next}>▶</button>
            <button type="button" className={`${s.hwBtn} ${s.hwWide}`} onClick={close}>{u.room}</button>
            <span className={s.panelGap} />
            <div className={s.switch} role="group" aria-label="Language">
              {(["en", "tr"] as const).map((l) => (
                <button key={l} type="button" aria-pressed={lang === l} onClick={() => chooseLang(l)}>{l.toUpperCase()}</button>
              ))}
            </div>
            <span className={s.power} aria-hidden="true" />
          </div>
        </div>
      )}
    </div>
  );
}
