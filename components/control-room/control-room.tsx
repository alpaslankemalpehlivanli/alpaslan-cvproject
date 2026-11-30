"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { asset, channelOf, CHANNELS, UI, type ChannelId, type Lang } from "@/data/room";
import { ScreenOS } from "./screen-os";
import s from "./room.module.css";

/* ── Stage: everything in the room is laid out on a 1600 × 900 board ── */
const W = 1600;
const H = 900;

type Box = { x: number; y: number; w: number; h: number };
type Screen =
  | ({ kind: "ch"; id: ChannelId; tape: { en: string; tr: string } } & Box)
  | ({ kind: "feed"; cam: string; pics: string[]; jump?: string } & Box);

const SCREENS: Screen[] = [
  // top shelf
  { kind: "feed", cam: "CAM 01", pics: ["demo-lobby.webp", "demo-class.webp", "demo-cap.webp"], jump: "demonologist-game", x: 52, y: 86, w: 250, h: 196 },
  { kind: "ch", id: "experience", tape: { en: "Experience", tr: "Deneyim" }, x: 314, y: 66, w: 290, h: 216 },
  { kind: "feed", cam: "CAM 02", pics: ["tutsak-1.webp", "tutsak-2.webp", "tutsak-main.webp"], jump: "tutsak", x: 616, y: 110, w: 210, h: 172 },
  { kind: "feed", cam: "CAM 03", pics: ["magtwin-1.webp", "magtwin-3.webp", "magtwin-main.webp"], jump: "magtwin", x: 838, y: 110, w: 210, h: 172 },
  { kind: "ch", id: "contact", tape: { en: "Contact", tr: "İletişim" }, x: 1060, y: 72, w: 270, h: 210 },
  { kind: "feed", cam: "CAM 04", pics: ["trick-1.webp", "trick-2.webp", "trick-main.webp"], jump: "trick", x: 1342, y: 112, w: 200, h: 170 },
  // on the desk
  { kind: "ch", id: "games", tape: { en: "Games", tr: "Oyunlar" }, x: 40, y: 338, w: 440, h: 330 },
  { kind: "ch", id: "profile", tape: { en: "Profile", tr: "Profil" }, x: 494, y: 296, w: 500, h: 372 },
  { kind: "ch", id: "achievements", tape: { en: "Achievements", tr: "Başarılar" }, x: 1008, y: 368, w: 400, h: 300 },
  { kind: "feed", cam: "CAM 06", pics: ["ayaz-photo.webp", "ayaz-team.webp"], jump: "ayazjam", x: 1420, y: 318, w: 168, h: 170 },
  { kind: "feed", cam: "CAM 05", pics: ["ilunia-hall.webp", "ilunia-chess.webp", "ilunia-mask.webp"], jump: "ilunia", x: 1420, y: 498, w: 168, h: 170 },
];

const boxOf = (id: ChannelId) => SCREENS.find((m) => m.kind === "ch" && m.id === id) as Box;
const ORDER = CHANNELS.map((c) => c.id);

type Phase = "room" | "in" | "screen" | "out";

/* ── small pieces ─────────────────────────────────────────────────── */

function useNow(every = 1000) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    const first = setTimeout(tick, 0); // after hydration, so server and client markup match
    const id = setInterval(tick, every);
    return () => { clearTimeout(first); clearInterval(id); };
  }, [every]);
  return now;
}

const pad = (n: number) => String(n).padStart(2, "0");

function Feed({ m, still, onOpen }: { m: Extract<Screen, { kind: "feed" }>; still: boolean; onOpen?: () => void }) {
  const [i, setI] = useState(0);
  const [flick, setFlick] = useState(false);
  const now = useNow();
  useEffect(() => {
    if (still || m.pics.length < 2) return;
    const id = setInterval(() => {
      setFlick(true);
      setTimeout(() => { setI((v) => (v + 1) % m.pics.length); setFlick(false); }, 160);
    }, 6500 + (m.x % 7) * 400);
    return () => clearInterval(id);
  }, [still, m.pics.length, m.x]);
  const stamp = now ? `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}` : "--:--:--";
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

function Clock() {
  const now = useNow(15000);
  const h = now ? (now.getHours() % 12) * 30 + now.getMinutes() * 0.5 : 300;
  const mi = now ? now.getMinutes() * 6 : 60;
  return (
    <div className={s.clock} aria-hidden="true">
      {Array.from({ length: 12 }, (_, k) => <i key={k} style={{ transform: `rotate(${k * 30}deg)` }} />)}
      <b className={s.hourHand} style={{ transform: `rotate(${h}deg)` }} />
      <b className={s.minHand} style={{ transform: `rotate(${mi}deg)` }} />
    </div>
  );
}

function Keyboard({ x, y, w }: { x: number; y: number; w: number }) {
  const rows = [14, 14, 13, 12];
  return (
    <svg className={s.keyboard} style={{ left: x, top: y, width: w }} viewBox="0 0 440 120" aria-hidden="true">
      <path d="M14 18 H426 L438 108 H2 Z" fill="var(--putty)" stroke="var(--ink)" strokeWidth="4" strokeLinejoin="round" />
      <path d="M2 108 H438 L436 118 H4 Z" fill="var(--putty-shade)" stroke="var(--ink)" strokeWidth="3" strokeLinejoin="round" />
      {rows.map((n, r) =>
        Array.from({ length: n }, (_, k) => {
          const inset = 22 + r * 6;
          const span = (440 - inset * 2) / n;
          return <rect key={`${r}-${k}`} x={inset + k * span + 2} y={26 + r * 18} width={span - 5} height={13} rx="2" fill="var(--putty-hi)" stroke="var(--ink)" strokeWidth="1.6" />;
        }),
      )}
      <rect x="130" y="98" width="180" height="8" rx="2" fill="var(--putty-hi)" stroke="var(--ink)" strokeWidth="1.6" />
    </svg>
  );
}

/* ── the room ─────────────────────────────────────────────────────── */

export function ControlRoom() {
  const [lang, setLang] = useState<Lang>("en");
  const [focus, setFocus] = useState<ChannelId | null>(null);
  const [phase, setPhase] = useState<Phase>("room");
  const [items, setItems] = useState<Record<ChannelId, number>>({ profile: 0, experience: 0, games: 0, achievements: 0, contact: 0 });
  const [view, setView] = useState({ vw: 1440, vh: 900, sc: 0.9, offX: 0, offY: 0, camW: 1440, narrow: false });
  const [cam, setCam] = useState<CSSProperties>({});
  const [zap, setZap] = useState(0);
  const [reduced, setReduced] = useState(false);
  const roomRef = useRef<HTMLDivElement>(null);
  const lastOpener = useRef<HTMLElement | null>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const u = UI[lang];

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

  /* fit the board to the window */
  useLayoutEffect(() => {
    const fit = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const narrow = vw < vh * 1.05;
      const sc = narrow ? Math.min(vh / H, (vw * 2.3) / W) : Math.min(vw / W, vh / H);
      const camW = Math.max(vw, W * sc);
      setView({ vw, vh, sc, offX: (camW - W * sc) / 2, offY: (vh - H * sc) * (narrow ? 0.55 : 0.5), camW, narrow });
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  /* on phones, start looking at the profile screen */
  useEffect(() => {
    const room = roomRef.current;
    if (!room || !view.narrow) return;
    const p = boxOf("profile");
    room.scrollLeft = view.offX + (p.x + p.w / 2) * view.sc - view.vw / 2;
  }, [view.narrow, view.offX, view.sc, view.vw]);

  /** camera transform that brings a monitor to the middle of the window */
  const aim = (id: ChannelId): CSSProperties => {
    const b = boxOf(id);
    const scrollX = roomRef.current?.scrollLeft ?? 0;
    const k = Math.min((view.vw * 0.94) / (b.w * view.sc), (view.vh * 0.94) / (b.h * view.sc));
    const px = view.offX + (b.x + b.w / 2) * view.sc - scrollX;
    const py = view.offY + (b.y + b.h / 2) * view.sc;
    const ox = -scrollX;
    const tx = view.vw / 2 - ox - k * (px - ox);
    const ty = view.vh / 2 - k * py;
    return { transform: `translate(${tx}px, ${ty}px) scale(${k})` };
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

  /* keyboard: one listener, always calling the latest handler */
  const onKeyRef = useRef<(e: KeyboardEvent) => void>(() => {});
  useEffect(() => {
    onKeyRef.current = (e: KeyboardEvent) => {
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
    <div
      ref={roomRef}
      className={`${s.room} ${view.narrow ? s.narrow : ""} ${zoomed ? s.locked : ""}`}
      data-phase={phase}
    >
      <div className={s.cam} style={{ width: view.camW, ...cam }}>
        <div
          className={s.stage}
          style={{ left: view.offX, top: view.offY, transform: `scale(${view.sc})` }}
          inert={zoomed}
        >
          {/* back wall */}
          <div className={s.wall} aria-hidden="true" />
          <div className={s.pipe} style={{ top: 18, left: -400, width: 1780 }} aria-hidden="true" />
          <div className={s.pipeV} style={{ left: 1300, top: -400, height: 470 }} aria-hidden="true" />
          <Clock />
          <div className={s.shelf} style={{ top: 282, left: 20, width: 1560 }} aria-hidden="true" />

          {SCREENS.map((m) => {
            if (m.kind === "feed") {
              const target = m.jump;
              return (
                <Crt key={m.cam} box={m}>
                  <Feed m={m} still={reduced || zoomed} onOpen={target ? () => jump(target) : undefined} />
                </Crt>
              );
            }
            const ch = CHANNELS.find((c) => c.id === m.id)!;
            const n = ch.items.length;
            return (
              <Crt key={m.id} box={m} tape={m.tape[lang]} big={m.w > 300}>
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
          <div className={s.desk} aria-hidden="true" />
          <div className={s.glow} aria-hidden="true" />
          <div className={s.tapes} aria-hidden="true"><i /><i /><i /></div>
          <div className={s.note}>
            <p>{u.pick}</p>
            {!view.narrow && <p className={s.noteSmall}>{u.keys}</p>}
          </div>
          <Keyboard x={560} y={724} w={440} />
          <div className={s.mug} aria-hidden="true"><i /></div>
          <div className={s.nameplate}>
            <h1>Alpaslan Kemal Pehlivanlı</h1>
            <p>{u.role}</p>
          </div>
          <div className={s.switch} role="group" aria-label="Language">
            {(["en", "tr"] as const).map((l) => (
              <button key={l} type="button" aria-pressed={lang === l} onClick={() => chooseLang(l)}>{l.toUpperCase()}</button>
            ))}
          </div>
        </div>
      </div>

      {view.narrow && phase === "room" && <p className={s.swipe}>{u.swipe}</p>}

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
