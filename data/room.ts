/*
 * Content for the control-room game portfolio.
 * The copy comes from the main portfolio (alpaslankemalpehlivanli.com),
 * trimmed to the game-related parts in room-content.json. The edits for
 * this site (game-focused profile, Demonologist as a game, cross-links)
 * are applied below so they stay easy to find.
 */
import content from "./room-content.json";

export type Lang = "en" | "tr";
/** A string, or one string per language. */
export type T = string | { en: string; tr: string };
/** A list, or one list per language. */
export type TL = string[] | { en: string[]; tr: string[] };

/** [label, href | null, secondary?, jump-to exhibit id?] */
export type LinkTuple = [T, string | null, (number | undefined)?, string?];

export type Exhibit = {
  id: string;
  group: string | null;
  tab?: T;
  title: T;
  meta?: T;
  place?: T;
  logo?: string;
  logoDark?: boolean;
  hero?: string[];
  fit?: boolean;
  tall?: boolean;
  body?: T;
  bullets?: TL;
  facts?: TL;
  links?: LinkTuple[];
  sections?: [string, TL | { en: [string, string][]; tr: [string, string][] }][];
};

export const CONTACT = {
  email: "alpkemalpehlivanli@gmail.com",
  linkedin: "https://www.linkedin.com/in/alpaslankemal/",
  site: "https://alpaslankemalpehlivanli.com/",
  cv: "/Alpaslan Kemal Game Design CV.pdf",
  place: { en: "Ankara, Türkiye", tr: "Ankara, Türkiye" },
  langs: { en: "Turkish, English and Chinese (A2)", tr: "Türkçe, İngilizce ve Çince (A2)" },
  open: { en: "Open to game design roles", tr: "Oyun tasarımı rollerine açık" },
};

const OPEN_GAME = { en: "Open the game file", tr: "Oyun dosyasını aç" };

/** Changes to the main portfolio's copy for the game portfolio. */
const EDITS: Record<string, Partial<Exhibit>> = {
  subject: {
    meta: { en: "Game Designer", tr: "Oyun Tasarımcısı" },
    body: {
      en: "I'm a game designer and an industrial engineering student at METU. I design maps for Demonologist at Clock Wizard Games, and I co-founded TigerOne Studios, where we built 6 playable prototypes in 6 months.",
      tr: "Oyun tasarımcısı ve ODTÜ Endüstri Mühendisliği öğrencisiyim. Clock Wizard Games'te Demonologist için harita tasarlıyorum; kurucu ortağı olduğum TigerOne Studios'ta 6 ayda 6 oynanabilir prototip geliştirdik.",
    },
    facts: {
      en: ["Game design", "Level design", "Systems design", "Unreal Engine 5"],
      tr: ["Oyun tasarımı", "Seviye tasarımı", "Sistem tasarımı", "Unreal Engine 5"],
    },
    links: [
      ["LinkedIn", CONTACT.linkedin],
      [{ en: "Game design CV (PDF)", tr: "Oyun tasarımı özgeçmişi (PDF)" }, CONTACT.cv],
      [{ en: "Main portfolio", tr: "Ana portfolyo" }, CONTACT.site],
    ],
  },
  skills: {
    sections: [
      ["skillsH", {
        en: ["Game design", "Level design", "Systems design", "Unreal Engine 5", "Mobile and PC games"],
        tr: ["Oyun tasarımı", "Seviye tasarımı", "Sistem tasarımı", "Unreal Engine 5", "Mobil ve PC oyunları"],
      }],
      ["langsH", {
        en: [["Turkish", "Native"], ["English", "C1"], ["Chinese", "A2, HSK2 180"]],
        tr: [["Türkçe", "Ana dil"], ["İngilizce", "C1"], ["Çince", "A2, HSK2 180"]],
      }],
    ],
  },
  tigerone: {
    body: {
      en: "I co-founded an indie game studio and led the design of 6 playable prototypes in 6 months, 4 for PC and 2 for mobile, under sprint and game-jam timelines. MagTwin and Project Ilunia are on the Games screen.",
      tr: "Bağımsız bir oyun stüdyosunu ortak kurdum ve 6 ayda 6 oynanabilir prototipin (4 PC, 2 mobil) tasarımına sprint ve game jam takvimleriyle liderlik ettim. MagTwin ve Project Ilunia, Oyunlar ekranında.",
    },
  },
};

/** Extra links appended to an exhibit. */
const MORE_LINKS: Record<string, LinkTuple[]> = {
  demonologist: [[OPEN_GAME, null, 1, "demonologist-game"]],
  tigerone: [
    [{ en: "Open MagTwin", tr: "MagTwin'i aç" }, null, 1, "magtwin"],
    [{ en: "Open Project Ilunia", tr: "Project Ilunia'yı aç" }, null, 1, "ilunia"],
  ],
};

/** Demonologist as a game, from the facts on the Clock Wizard Games file. */
const DEMONOLOGIST_GAME: Exhibit = {
  id: "demonologist-game",
  group: "games",
  tab: { en: "Game", tr: "Oyun" },
  title: "Demonologist",
  meta: { en: "Co-op horror game for 1–4 players", tr: "1–4 oyunculu co-op korku oyunu" },
  place: { en: "Clock Wizard Games, game designer on the 3 latest maps", tr: "Clock Wizard Games, son 3 haritanın oyun tasarımcısı" },
  hero: ["demo-cap.webp", "demo-1.webp", "demo-lobby.webp", "demo-class.webp"],
  body: {
    en: "A co-op horror game for 1–4 players with more than 1.5 million copies sold. I lead game design for its 3 latest maps, and introduced new gameplay mechanics, puzzles and exorcism systems.",
    tr: "1,5 milyondan fazla satan, 1–4 oyunculu co-op bir korku oyunu. Son 3 haritasının oyun tasarımına liderlik ediyorum; yeni oynanış mekanikleri, bulmacalar ve şeytan çıkarma sistemleri tasarladım.",
  },
  facts: {
    en: ["3 latest maps", "1.5M+ copies sold", "Puzzles", "Exorcism systems"],
    tr: ["Son 3 harita", "1,5M+ satış", "Bulmacalar", "Şeytan çıkarma sistemleri"],
  },
  links: [
    [{ en: "Steam page and trailers", tr: "Steam sayfası ve fragmanlar" }, "https://store.steampowered.com/app/1929610/Demonologist"],
    [{ en: "Open the studio file", tr: "Stüdyo dosyasını aç" }, null, 1, "demonologist"],
  ],
};

export const EXHIBITS: Exhibit[] = [
  ...(content.exhibits as unknown as Exhibit[]).map((e) => {
    const ex = { ...e, ...EDITS[e.id] };
    if (MORE_LINKS[e.id]) ex.links = [...(ex.links ?? []), ...MORE_LINKS[e.id]];
    return ex;
  }),
  DEMONOLOGIST_GAME,
];
export const byId = Object.fromEntries(EXHIBITS.map((e) => [e.id, e])) as Record<string, Exhibit>;

export const t = (v: T | undefined, lang: Lang): string =>
  v == null ? "" : typeof v === "string" ? v : v[lang] ?? v.en;
export const tl = <X,>(v: X[] | { en: X[]; tr: X[] } | undefined, lang: Lang): X[] =>
  v == null ? [] : Array.isArray(v) ? v : v[lang] ?? v.en;

export const asset = (f: string) => `/room/${f}`;

export type ChannelId = "profile" | "experience" | "games" | "achievements" | "contact";

export type Channel = {
  id: ChannelId;
  ch: number;
  name: { en: string; tr: string };
  /** exhibit ids shown as files on this channel */
  items: string[];
  /** a picture shown faintly on the idle screen in the room */
  idle?: string;
};

export const CHANNELS: Channel[] = [
  { id: "profile", ch: 1, name: { en: "Profile", tr: "Profil" }, items: ["subject", "skills"], idle: "me.webp" },
  { id: "experience", ch: 2, name: { en: "Experience", tr: "Deneyim" }, items: ["demonologist", "tigerone", "ose"], idle: "tiger-trick.webp" },
  { id: "games", ch: 3, name: { en: "Games", tr: "Oyunlar" }, items: ["demonologist-game", "trick", "tutsak", "magtwin", "ilunia"], idle: "demo-cap.webp" },
  { id: "achievements", ch: 4, name: { en: "Achievements", tr: "Başarılar" }, items: ["ggj", "ayazjam", "loreal"], idle: "ggj-photo.webp" },
  { id: "contact", ch: 5, name: { en: "Contact", tr: "İletişim" }, items: [] },
];

export const channelOf = (exhibitId: string): ChannelId | undefined =>
  CHANNELS.find((c) => c.items.includes(exhibitId))?.id;

export const UI = {
  en: {
    pick: "Pick a screen to look closer.",
    keys: "Arrow keys switch screens, Esc steps back.",
    room: "Room",
    prev: "Previous channel",
    next: "Next channel",
    files: (n: number) => `${n} files`,
    open: "Open",
    email: "Email",
    copy: "Copy",
    copied: "Copied",
    cv: "Game design CV (PDF)",
    mainSite: "Main portfolio",
    based: "Based in",
    languages: "Languages",
    role: "Game Designer",
    keyboard: "Keyboard: tap a key",
    coffee: "Take a sip of coffee",
    skillsH: "Game design skills",
    langsH: "Languages",
    channel: "Channel",
  },
  tr: {
    pick: "Yakından bakmak için bir ekran seç.",
    keys: "Ok tuşları ekran değiştirir, Esc geri çıkar.",
    room: "Oda",
    prev: "Önceki kanal",
    next: "Sonraki kanal",
    files: (n: number) => `${n} dosya`,
    open: "Aç",
    email: "E-posta",
    copy: "Kopyala",
    copied: "Kopyalandı",
    cv: "Oyun tasarımı özgeçmişi (PDF)",
    mainSite: "Ana portfolyo",
    based: "Konum",
    languages: "Diller",
    role: "Oyun Tasarımcısı",
    keyboard: "Klavye: bir tuşa bas",
    coffee: "Kahveden bir yudum al",
    skillsH: "Oyun tasarımı yetenekleri",
    langsH: "Diller",
    channel: "Kanal",
  },
};
