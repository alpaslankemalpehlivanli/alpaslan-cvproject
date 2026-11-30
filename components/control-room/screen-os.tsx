"use client";
/* eslint-disable @next/next/no-img-element */

import { Fragment, useState, type ReactNode } from "react";
import {
  asset, byId, t, tl, CONTACT, UI,
  type Channel, type Exhibit, type Lang, type LinkTuple,
} from "@/data/room";
import s from "./room.module.css";

/** "**phrase**" becomes bold, like on the main portfolio. */
function rich(text: string): ReactNode {
  return text.split(/\*\*(.+?)\*\*/g).map((part, i) =>
    i % 2 ? <strong key={i}>{part}</strong> : <Fragment key={i}>{part}</Fragment>,
  );
}

/** external links stay as they are; files in /public get their spaces encoded */
function hrefOf(raw: string) {
  return /^https?:/.test(raw) ? raw : encodeURI(raw);
}

function Links({ links, lang, onJump }: { links: LinkTuple[]; lang: Lang; onJump: (id: string) => void }) {
  if (!links.length) return null;
  return (
    <div className={s.links}>
      {links.map(([label, href, , jump], i) =>
        href ? (
          <a key={i} className={s.linkBtn} href={hrefOf(href)} target="_blank" rel="noreferrer">
            {t(label, lang)}
          </a>
        ) : jump ? (
          <button key={i} type="button" className={s.linkBtn} onClick={() => onJump(jump)}>
            {t(label, lang)}
          </button>
        ) : null,
      )}
    </div>
  );
}

function Gallery({ ex }: { ex: Exhibit }) {
  const [i, setI] = useState(0);
  const pics = ex.hero ?? [];
  if (!pics.length) return null;
  return (
    <figure className={s.gallery}>
      <div className={`${s.galleryMain} ${ex.fit ? s.fit : ""} ${ex.tall ? s.tall : ""}`}>
        <img key={pics[i]} src={asset(pics[i])} alt="" />
      </div>
      {pics.length > 1 && (
        <div className={s.thumbs}>
          {pics.map((p, j) => (
            <button
              key={p}
              type="button"
              className={s.thumb}
              aria-pressed={i === j}
              aria-label={`${j + 1} / ${pics.length}`}
              onClick={() => setI(j)}
            >
              <img src={asset(p)} alt="" />
            </button>
          ))}
        </div>
      )}
    </figure>
  );
}

function ExhibitView({ ex, lang, onJump }: { ex: Exhibit; lang: Lang; onJump: (id: string) => void }) {
  const u = UI[lang];
  const bullets = tl(ex.bullets, lang);
  const facts = tl(ex.facts, lang);
  return (
    <article className={s.file}>
      <header className={s.fileHead}>
        {ex.logo && (
          <span className={`${s.logoChip} ${ex.logoDark ? s.logoChipDark : ""}`}>
            <img src={asset(ex.logo)} alt="" />
          </span>
        )}
        <div>
          <h2 className={s.fileTitle}>{t(ex.title, lang)}</h2>
          {ex.meta && <p className={s.fileMeta}>{t(ex.meta, lang)}</p>}
          {ex.place && <p className={s.filePlace}>{t(ex.place, lang)}</p>}
        </div>
      </header>

      <Gallery key={ex.id} ex={ex} />

      {ex.body && <p className={s.body}>{rich(t(ex.body, lang))}</p>}

      {bullets.length > 0 && (
        <ul className={s.bullets}>
          {bullets.map((b, i) => <li key={i}>{rich(b)}</li>)}
        </ul>
      )}

      {ex.sections?.map(([key, list]) => {
        const items = tl(list as never, lang) as (string | [string, string])[];
        return (
          <section key={key} className={s.section}>
            <h3 className={s.sectionH}>{key === "langsH" ? u.langsH : u.skillsH}</h3>
            {typeof items[0] === "string" ? (
              <ul className={s.facts}>{(items as string[]).map((x) => <li key={x}>{x}</li>)}</ul>
            ) : (
              <dl className={s.langs}>
                {(items as [string, string][]).map(([name, lvl]) => (
                  <div key={name}><dt>{name}</dt><dd>{lvl}</dd></div>
                ))}
              </dl>
            )}
          </section>
        );
      })}

      {facts.length > 0 && (
        <ul className={s.facts}>{facts.map((f) => <li key={f}>{f}</li>)}</ul>
      )}

      <Links links={ex.links ?? []} lang={lang} onJump={onJump} />
    </article>
  );
}

function ContactView({ lang }: { lang: Lang }) {
  const u = UI[lang];
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked: the mailto link still works */
    }
  };
  return (
    <article className={`${s.file} ${s.contact}`}>
      <header className={s.fileHead}>
        <span className={s.portrait}><img src={asset("me.webp")} alt="" /></span>
        <div>
          <h2 className={s.fileTitle}>Alpaslan Kemal Pehlivanlı</h2>
          <p className={s.fileMeta}>{t(CONTACT.open, lang)}</p>
        </div>
      </header>
      <dl className={s.contactList}>
        <div>
          <dt>{u.email}</dt>
          <dd>
            <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
            <button type="button" className={s.linkBtn} onClick={copy}>{copied ? u.copied : u.copy}</button>
          </dd>
        </div>
        <div><dt>LinkedIn</dt><dd><a href={CONTACT.linkedin} target="_blank" rel="noreferrer">linkedin.com/in/alpaslankemal</a></dd></div>
        <div><dt>{u.based}</dt><dd>{t(CONTACT.place, lang)}</dd></div>
        <div><dt>{u.languages}</dt><dd>{t(CONTACT.langs, lang)}</dd></div>
      </dl>
      <div className={s.links}>
        <a className={s.linkBtn} href={hrefOf(CONTACT.cv)} target="_blank" rel="noreferrer">{u.cv}</a>
        <a className={s.linkBtn} href={CONTACT.site} target="_blank" rel="noreferrer">{u.mainSite}</a>
      </div>
    </article>
  );
}

type Props = {
  channel: Channel;
  item: number;
  setItem: (i: number) => void;
  lang: Lang;
  onJump: (exhibitId: string) => void;
};

/** The interactive screen: a file list on one side, the open file on the other. */
export function ScreenOS({ channel, item, setItem, lang, onJump }: Props) {
  const u = UI[lang];
  const isContact = channel.id === "contact";
  const files = channel.items.map((id) => t(byId[id].title, lang));
  const count = u.files(files.length);

  return (
    <div className={s.os}>
      <div className={s.osBar}>
        <span>CH {String(channel.ch).padStart(2, "0")}  {channel.name[lang]}</span>
        {!isContact && <span className={s.osDim}>{count}</span>}
      </div>

      <div className={`${s.osBody} ${isContact ? s.osSingle : ""}`}>
        {!isContact && (
          <nav className={s.fileList} aria-label={channel.name[lang]}>
            {files.map((name, i) => (
              <button
                key={i}
                type="button"
                className={s.fileRow}
                aria-current={i === item ? "true" : undefined}
                onClick={() => setItem(i)}
              >
                <span aria-hidden="true">{i === item ? "▸" : " "}</span>
                <span>{name}</span>
              </button>
            ))}
          </nav>
        )}

        <div className={s.fileView} key={`${channel.id}-${item}-${lang}`}>
          {isContact ? (
            <ContactView lang={lang} />
          ) : (
            <ExhibitView ex={byId[channel.items[item]]} lang={lang} onJump={onJump} />
          )}
        </div>
      </div>
    </div>
  );
}
