"use client";

import { memo, useEffect, useState } from "react";

const CV = "/Alpaslan%20Kemal%20Game%20Design%20CV.pdf";

/* Shown when the scene cannot run: no JavaScript or no WebGL. */
function Plain() {
  return (
    <div id="plain">
      <h1>Alpaslan Kemal Pehlivanlı</h1>
      <p>Oyun tasarımcısı. Bu tarayıcı kart masasını açamadı; portfolyonun düz hali burada.</p>
      <ul>
        <li>
          <a href="/classic">Oyunlar ve deneyim</a>
        </li>
        <li>
          <a href={CV}>Özgeçmiş (PDF)</a>
        </li>
        <li>
          <a href="mailto:alpkemalpehlivanli@gmail.com">E-posta gönder</a>
        </li>
        <li>
          <a href="https://www.linkedin.com/in/alpaslankemal/">LinkedIn</a>
        </li>
      </ul>
    </div>
  );
}

/* Empty nodes below are filled by engine/start.js, so React must render them only once. */
const Shell = memo(function Shell() {
  return (
    <>
      <div id="gl" />
      <h1 id="me">
        Alpaslan Kemal Pehlivanlı<span>Oyun tasarımcısı</span>
      </h1>
      <div id="tr">
        <button id="vale" className="nv">
          Telefon: iletişim ve ses
        </button>
      </div>
      <div id="suits" className="nv" />
      <div id="tabs" className="nv" />
      <p id="hint" aria-live="polite" hidden />
      <p id="say" aria-live="polite" />
      <div id="page" hidden />
      <dialog id="ph" aria-label="Telefon">
        <div className="scr">
          <div className="bar">
            <time />
            <i />
            <svg viewBox="0 0 46 14" aria-hidden="true">
              <path
                fillRule="evenodd"
                d="M0 9h3v4H0zM5 7h3v6H5zM10 4h3v9h-3zM15 1h3v12h-3zM25 1h16a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H25a3 3 0 0 1-3-3V4a3 3 0 0 1 3-3zm0 1.5A1.5 1.5 0 0 0 23.5 4v6a1.5 1.5 0 0 0 1.5 1.5h16a1.5 1.5 0 0 0 1.5-1.5V4A1.5 1.5 0 0 0 41 2.5zM25 4h12v6H25z"
              />
            </svg>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element -- already sized, also drawn on the card */}
          <img src="/card-table/img/me.webp" alt="Alpaslan Kemal Pehlivanlı" />
          <h2>Alpaslan Kemal Pehlivanlı</h2>
          <p>Oyun tasarımcısı, Ankara</p>
          <ul />
          <button id="phs" role="switch" aria-checked="true">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 9.5v5h3.5l5 4v-13l-5 4zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11" />
            </svg>
            Ses
            <i />
          </button>
          <button className="x">Masaya bırak</button>
        </div>
      </dialog>
    </>
  );
});

let started = false;

export function CardTable() {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (started) return;
    started = true;
    import("./engine/start.js")
      .then((m) => m.start(() => setFailed(true)))
      .catch((e) => {
        console.error(e);
        setFailed(true);
      });
  }, []);

  if (failed) return <Plain />;
  return (
    <>
      <Shell />
      <noscript>
        <Plain />
      </noscript>
    </>
  );
}
