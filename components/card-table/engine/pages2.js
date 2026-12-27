import { sfx, RM } from "./lib.js";
import { kc } from "./pages.js";
import { artURL } from "./art.js";
import { cardTex } from "./masa.js";
import { VALE } from "./data.js";
let JU;
const jackURL = () => JU ??= cardTex(VALE).image.toDataURL("image/webp", .92);
const $ = (e, s) => e.querySelector(s),
  $$ = (e, s) => [...e.querySelectorAll(s)];
const back = `<button class="gback">Masaya dön</button>`,
  K = "#17121c",
  R = "#b3202a";
// Her kartın bağlantıları: ilki ana düğme
const D = "https://drive.google.com/",
  T1 = "https://www.tigeronestudios.com/";
export const LINKS = {
  trick: [["Demoyu oyna", "https://globalgamejam.org/games/2026/trick-or-admit-2"], ["Oyun sayfası", T1 + "trick-or-admit"], ["Proje dosyaları", D + "drive/folders/1kcMAYxH8025gZR8k08pMghBtJq86JE1e?usp=sharing"]],
  tutsak: [["Demoyu oyna", "https://fiuby.com/games/tutsak"], ["Fragmanı izle", D + "file/d/1fyNzq8WzzS_4O_7iytkbRZSmbBNRMkZG/view"], ["Oynanışı izle", D + "file/d/19v6xlY8YQ_Qs3_BSc5y-lPItE4TtaV6J/view"], ["Oyun sayfası", T1 + "tutsak"]],
  mag: [["Fragmanı izle", "https://youtu.be/3yoQEc8ZdeA"], ["Oyun sayfası", T1 + "magtwin"]],
  ilunia: [["Oynanışı izle", D + "file/d/1Q3pJTGQmIhLe-6M33GN-pFGF_WGWgrOr/view?usp=sharing"], ["Oyun sayfası", T1 + "ilunia"]],
  demo: [["Steam'de aç, fragmanları izle", "https://store.steampowered.com/app/1929610/Demonologist"], ["Stüdyonun sitesi", "https://www.clockwizardgames.com/"]],
  cwg: [["Steam'de aç, fragmanları izle", "https://store.steampowered.com/app/1929610/Demonologist"], ["clockwizardgames.com", "https://www.clockwizardgames.com/"]],
  tiger: [["tigeronestudios.com", T1], ["LinkedIn", "https://www.linkedin.com/company/tigerone-studios"]],
  ose: [["OSE App'i aç", "https://app.oyunsektoruetkinlikleri.com/"], ["Röportajları izle", "https://www.youtube.com/@OSE-OyunSektoruEtkinlikleri"], ["Etkinlik sitesi", "https://oyunsektoruetkinlikleri.com/"]],
  ggj: [["Demoyu oyna", "https://globalgamejam.org/games/2026/trick-or-admit-2"]],
  loreal: [["Ürün videosunu izle", "https://www.youtube.com/watch?v=Ab5HMRR4nso"]],
  ayaz: [["Demoyu oyna", "https://fiuby.com/games/tutsak"], ["Jam dosyaları", D + "drive/folders/1xOfnskt10NkJDBH6teDkln__hK0jMGYF?usp=sharing"]],
  vale: [["E-posta gönder", "mailto:alpkemalpehlivanli@gmail.com"], ["LinkedIn", "https://www.linkedin.com/in/alpaslankemal/"], ["Özgeçmiş (PDF)", "/Alpaslan%20Kemal%20Game%20Design%20CV.pdf"]]
};
// Oyun sayfalarının ikinci perdesi: nasıl oynanır, ne yaptım, görüntüler
const M = {
  trick: {
    p: ["Partinin güvenlik görevlisisin. Her misafiri sorgular, kimin içeri gireceğine karar verirsin.", "Misafirler yalan söyleyebilir. Cevaplardaki ve davranışlardaki çelişkileri yakalamak oyunun özü."],
    d: ["Tasarıma liderlik ettim: ana fikir, oyuncu akışı ve kanıta dayalı diyalog sistemi.", "Asimetrik kimlik doğrulama yapısını ve şüphenin nasıl ilerlediğini kurdum.", "Gerilimi rastgelelikle değil, yapılandırılmış diyalog ve kanıt kontrolüyle artırdım."],
    f: [["Tür", "Asimetrik çıkarım oyunu"], ["Motor", "Unreal Engine 5"], ["Nerede", "Global Game Jam, GGConvention, 12/2025"], ["Süre", "48 saat"], ["Sonuç", "60 takım arasında birinci"]],
    i: ["s-trick1", "s-trick2", "toa"]
  },
  mag: {
    p: ["İki oyuncu zıt manyetik kuvvetlere sahip iki karakteri yönetir.", "Nesneleri taşımak, mekanizmaları çalıştırmak ve bulmacaları çözmek için birlikte çeker ve itersiniz."],
    d: ["Kutup kuralı sistemini ve birbirine bağlı co-op bulmaca yapısını yazdım.", "İlerleme, çekme ve itmenin aynı anda düşünülmesini gerektiriyor.", "Hızlı öğrenilen, mekanik odaklı sistemler tasarladım."],
    f: [["Tür", "Asimetrik co-op bulmaca nişancı"], ["Oyuncu", "2"], ["Motor", "Unreal Engine 5"], ["Stüdyo", "TigerOne Studios"]],
    i: ["s-mag1", "s-mag3", "mag"]
  },
  tutsak: {
    p: ["Bir mahkeme kararını değiştirmeye dayalı, anlatı odaklı bir bulmaca oyunu.", "Sonucu değiştirmek için fotoğrafları, kayıtları ve ifadeleri düzenlersin. Küçük değişiklikler büyük sonuçlar doğurur."],
    d: ["Kanıt değiştirme mekaniğini ve dallanan sonuç mantığını sıfırdan tasarladım.", "Kelebek etkisi kurdum: küçük bir kanıt bambaşka bir hikâyeye çıkıyor.", "Seviyeleri, oyuncunun bilgiyi yeniden yorumlaması üzerine kurdum."],
    f: [["Tür", "Anlatı odaklı mahkeme bulmacası"], ["Motor", "Unreal Engine 5"], ["Nerede", "AyazJam 2025, 12/2025"], ["Sonuç", "50 takım arasında üçüncü"]],
    i: ["s-tut1", "s-tut2", "tutsak"]
  },
  demo: {
    p: ["Bir ila dört kişi lanetli bir yere girer, içerideki varlığın ne olduğunu bulur ve onu kovar.", "Clock Wizard Games'in Steam'deki oyunu, 1,5 milyondan fazla sattı."],
    d: ["Son 3 haritanın oyun tasarımına liderlik ediyorum.", "Yeni oynanış mekanikleri ve harita bulmacaları tasarladım.", "Şeytan çıkarma sistemlerini kurdum."],
    f: [["Tür", "Co-op korku"], ["Oyuncu", "1–4"], ["Platform", "Steam, PC"], ["Rolüm", "Oyun tasarımcısı, 07/2026'dan beri"], ["Stüdyo", "Clock Wizard Games"]],
    i: ["s-demo2", "s-demo3", "s-demo1"]
  },
  ilunia: {
    p: ["İki oyuncu dünyayı farklı görür. Her biri bilginin yalnızca bir parçasını alır.", "Çıkmak için gördüğünüzü anlatmak, sembolleri ve ipuçlarını birlikte çözmek zorundasınız."],
    d: ["Asimetrik algıyı tasarladım: iki oyuncu farklı gerçeklikler görür ve bunları uzlaştırır.", "Bilgi boşlukları iletişimi zorunlu kılıyor, her sembol sesli anlatılmalı.", "Atmosferi iş birliği, algı uyuşmazlığı ve ortak keşif üzerine kurdum."],
    f: [["Tür", "Co-op psikolojik bulmaca"], ["Oyuncu", "2"], ["Motor", "Unreal Engine 5"], ["Stüdyo", "TigerOne Studios"]],
    i: ["s-il1", "s-il2", "s-il3"]
  }
};
export const more = (id, I) => {
  const m = M[id];
  if (!m) return "";
  return `<section class="more m-${id}" tabindex="-1"><div class="mi"><div class="ms">${m.i.map((k, i) => `<figure style="--i:${i}"><img src="${I[k]}" alt="Oyundan görüntü ${i + 1}" loading="lazy"></figure>`).join("")}</div><div class="mt"><div><h2>Nasıl oynanır</h2>${m.p.map(t => `<p>${t}</p>`).join("")}</div><div><h2>Ne yaptım</h2><ul>${m.d.map(t => `<li>${t}</li>`).join("")}</ul></div></div><dl>${m.f.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl></div></section>`;
};
const li = a => `<ul class="pl">${a.map(t => `<li>${t}</li>`).join("")}</ul>`;
const ROM = ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
export const PAGES2 = {
  // ------------------------------------------------ Clock Wizard Games: saat kadranı
  cwg: {
    html: I => `<div class="g g-cwg"><div class="gx"><div class="gt"><h1 lang="en">Clock Wizard Games</h1><p class="lead">Oyun tasarımcısı, 07/2026'dan beri.</p><p>Demonologist'in son 3 haritasının oyun tasarımına liderlik ediyorum. 1–4 oyunculu co-op korku oyunu 1,5 milyondan fazla sattı. Uzaktan çalışıyorum.</p>${back}</div>
<div class="clk"><div class="dial"><svg viewBox="0 0 400 400" aria-hidden="true"><circle cx="200" cy="200" r="194" fill="#0d1230" stroke="#d6ad5a" stroke-width="6"/><circle cx="200" cy="200" r="182" fill="none" stroke="#d6ad5a" stroke-width="1.5"/><circle cx="200" cy="200" r="112" fill="none" stroke="#d6ad5a" stroke-width="1.5"/>${Array.from({
      length: 60
    }, (_, i) => `<path d="M200 24v${i % 5 ? 5 : 13}" stroke="#d6ad5a" stroke-width="${i % 5 ? 1.2 : 3}" transform="rotate(${i * 6} 200 200)"/>`).join("")}${ROM.map((r, i) => i % 4 ? `<text x="200" y="66" text-anchor="middle" font-size="25" fill="#d6ad5a" transform="rotate(${i * 30} 200 200)">${r}</text>` : "").join("")}</svg><img class="lg" src="${I["l-cwg"]}" alt=""><svg class="hands" viewBox="0 0 400 400" aria-hidden="true"><g class="hm"><path d="M200 214 193 190 200 46 207 190Z" fill="#f3e3b8"/></g><g class="hh"><path d="M200 216 190 188 200 104 210 188Z" fill="#d6ad5a"/></g><circle cx="200" cy="200" r="9" fill="#f3e3b8"/></svg>
${[["XII", "Mekanikler", 0], ["IV", "Bulmacalar", 4], ["VIII", "Şeytan çıkarma", 8]].map(([r, n, h], i) => `<button class="hr" data-h="${h}" style="--h:${i}"><b>${r}</b>${n}</button>`).join("")}</div><p class="cwt" aria-live="polite"></p></div></div></div>`,
    init(e) {
      const g = $(e, ".g"),
        t = $(e, ".cwt"),
        B = $$(e, ".hr"),
        S = new Set(),
        TX = {
          0: "Oyuna yeni oynanış mekanikleri tasarladım.",
          4: "Haritaların bulmacalarını tasarladım.",
          8: "Şeytan çıkarma sistemlerini tasarladım."
        };
      let a = 0;
      t.textContent = "Bir saate dokun, akrep oraya gitsin.";
      B.forEach(b => b.onclick = () => {
        const h = +b.dataset.h;
        let d = h * 30 - (a % 360 + 360) % 360;
        if (d <= 0) d += 360;
        a += d;
        g.style.setProperty("--a", a + "deg");
        g.style.setProperty("--m", a * 12 + "deg");
        for (let i = 0; i < 4; i++) setTimeout(sfx.tick, RM ? 0 : i * 140);
        B.forEach(x => x.setAttribute("aria-pressed", x == b));
        S.add(h);
        t.textContent = TX[h] + (S.size == 3 ? " Üç harita, üç saat, tur tamam." : "");
        if (S.size == 3 && !g.classList.contains("mid")) {
          g.classList.add("mid");
          setTimeout(sfx.bell, RM ? 0 : 650);
        }
      });
    }
  },
  // ------------------------------------------------ TigerOne: dört oyun kartı
  tiger: {
    html: I => `<div class="g g-t1"><div class="sl" aria-hidden="true"><i></i><i></i><i></i></div><div class="gx"><div class="gt"><h1 lang="en"><img src="${I["l-t1"]}" alt="TigerOne Studios"></h1><p class="lead">Kurucu ortak ve oyun tasarımcısı, 07/2025'ten beri.</p><p>Bağımsız bir oyun stüdyosunu ortak kurdum. 6 ayda 6 oynanabilir prototip çıkardık, dördü burada. Tasarıma sprint ve game jam takvimleriyle liderlik ettim.</p>${li(["Güçlü çekirdek döngüler ve ölçeklenebilir ilerleme sunan sistemler tasarladım.", "Tasarım dokümanlarını etkileşim netliği ve sürtünme analizi üzerine kurdum.", "Oyun testleriyle akışı, tempoyu ve tekrar oynanabilirliği geliştirdim."])}${back}</div>
<div class="sixw"><p class="how">Bir oyuna dokun, kendi kartı açılsın.</p><div class="six">${[["mag", "MagTwin", "mag", "J"], ["ilunia", "Project Ilunia", "ilkey", "Q"], ["trick", "Trick or Admit", "toa", "K"], ["tutsak", "TUTSAK", "tutsak", "10"]].map(([id, n, k, v], i) => kc(v, `<img src="${artURL(id)}" alt="">`, "t1c", "♠", K, "button", `aria-label="${n}" data-id="${id}" style="--i:${i}"`)).join("")}</div></div></div></div>`,
    init(e, I, open) {
      const g = $(e, ".g");
      setTimeout(() => {
        g.classList.add("on");
        sfx.flick();
      }, RM ? 0 : 260);
      $$(e, "[data-id]").forEach(b => b.onclick = () => {
        sfx.flick();
        open(b.dataset.id);
      });
    }
  },
  // ------------------------------------------------ OSE: bilet koçanı ve QR okutma
  ose: {
    html: I => `<div class="g g-ose"><div class="gx"><div class="gt"><h1>Oyun Sektörü Etkinlikleri</h1><p class="lead">İş geliştirme ve OSE App'in ürün tarafı, 05/2026'dan beri.</p><p>OSE, Türkiye'deki tüm halka açık oyun sektörü etkinliklerini tek adreste topluyor. Ben katıldıktan sonra çıkan OSE App'in ürününü yönetiyorum.</p><p class="nums"><span><b>3.000+</b> duyurulan etkinlik</span><span><b>8</b> sektör röportajı</span><span><b>2</b> yatırımcı etkinliği</span></p>${back}</div>
<div class="tks"><p class="how" aria-live="polite">Uygulamanın beş özelliği, beş bilet. Birini okut.</p>${[["Keşif", "Liste, takvim, filtreler, puanlama ve yorumlar."], ["Radarlar", "Seçtiğin şehir ve etkinlik türü için e-posta uyarısı."], ["QR ile katılım", "Organizatör okutur, katılım profile işlenir."], ["Rozetler ve sosyal", "Rozetler, takip, akış ve hatırlatıcılar."], ["Organizatör akışı", "İnceleme ve moderasyonla etkinlik başvurusu."]].map(([n, t], i) => `<button class="tkt" aria-pressed="false"><span class="tb"><strong>${n}</strong><em>${t}</em></span><span class="qr" aria-hidden="true">${qr(i)}</span><i class="bm"></i><b class="oku">Okundu</b></button>`).join("")}</div></div>
<div class="pics">${[["ose3", "Sektör röportajı"], ["ose4", "Masa başı görüşme"], ["ose5", "Etkinlikten"], ["ose6", "GIST 2026"]].map(([k, a]) => `<img src="${I[k]}" alt="${a}">`).join("")}</div></div>`,
    init(e) {
      const B = $$(e, ".tkt"),
        H = $(e, ".how");
      let n = 0;
      B.forEach(b => b.onclick = () => {
        if (b.getAttribute("aria-pressed") == "true") return;
        b.setAttribute("aria-pressed", "true");
        n++;
        setTimeout(sfx.bell, RM ? 0 : 420);
        H.textContent = n < 5 ? `${n} bilet okundu, ${5 - n} kaldı.` : "Beş bilet de okundu. İçeridesin.";
      });
    }
  },
  // ------------------------------------------------ Global Game Jam: 48 saatlik kart
  ggj: {
    html: I => `<div class="g g-ggj"><div class="gx"><div class="gt"><h1 lang="en">Global Game Jam</h1><p class="lead">60 takım arasında birinci. GGConvention, 12/2025.</p><p>Kanıta dayalı diyalog üzerine kurulu Trick or Admit'in tasarımına liderlik ettim. Yapılandırılmış bir blöf mekaniği geliştirdim. 48 saat içinde eksiksiz, oynanabilir bir sürüm teslim ettik.</p><button class="glink go" data-id="trick">Oyunun kartını aç</button>${back}</div>
<div class="jam"><div class="tm" aria-hidden="true"><span>48</span>:<span>00</span></div>${kc("A", `<span class="lay sk"><img src="${I.toa}" alt=""></span><span class="lay co"><img src="${I.toa}" alt="Trick or Admit"></span><i class="ln"></i><span class="seal"><b>1.</b>60 takım</span>`, "jc", "♣")}<label><span class="stg" aria-live="polite"></span><input type="range" min="0" max="100" value="0" aria-label="48 saatlik üretim süresi"></label></div></div>
<div class="pics one"><img src="${I.ggj1}" alt="Trick or Admit'i jüriye anlatırken"></div></div>`,
    init(e, I, open) {
      const g = $(e, ".g"),
        r = $(e, "input"),
        [h, m] = $$(e, ".tm span"),
        s = $(e, ".stg"),
        ST = ["Sürgüyü çek, süre başlasın.", "Ana fikir", "Oyuncu akışı", "Diyalog sistemi ve blöf", "Teslim ettik."];
      let win = false,
        lh = 48;
      const upd = () => {
        const v = +r.value,
          t = Math.round((100 - v) / 100 * 2880);
        h.textContent = String(t / 60 | 0).padStart(2, "0");
        m.textContent = String(t % 60).padStart(2, "0");
        if ((t / 60 | 0) != lh) {
          lh = t / 60 | 0;
          sfx.tick();
        }
        g.style.setProperty("--p", v + "%");
        s.textContent = ST[v == 0 ? 0 : v < 34 ? 1 : v < 67 ? 2 : v < 100 ? 3 : 4];
        if (v == 100 && !win) {
          win = true;
          g.classList.add("win");
          sfx.slam();
        }
        if (v < 100) {
          win = false;
          g.classList.remove("win");
        }
      };
      r.oninput = upd;
      upd();
      $(e, ".go").onclick = () => open("trick");
    }
  },
  // ------------------------------------------------ L'Oréal: 200 karttan dörde
  loreal: {
    html: I => `<div class="g g-lor"><div class="ring" aria-hidden="true"></div><div class="gx"><div class="gt"><h1 lang="fr">L'Oréal Brandstorm</h1><p class="lead">200 takım arasında ikinci. İstanbul finali, 2025.</p><p>Virtual Grooming League: kullanıcıya sanal ortamda kişiye özel bakım deneyimi sunan, VR tabanlı bir öneri sistemi tasarladım. 11/2024'ten 05/2025'e kadar sürdü, son dört takımdan biriydik.</p>${back}</div>
<div class="elm"><p class="how" aria-live="polite">Masada 200 takım var. Kartlara dokunup sen ele.</p><div class="grid">${Array.from({
      length: 200
    }, (_, i) => `<i></i>`).join("")}</div><button class="glink el">Finale kadar ele</button></div></div>
<div class="gog"><div class="gv"><img class="re" src="${I.lor2}" alt="İstanbul finalinde takım"><img class="vr" src="${I.lor1}" alt="Virtual Grooming League afişi"><i class="mask"></i></div><div class="gs"><h2>Sahnede ve sanalda</h2><p>Erkek bakımında kararları neyin yönlendirdiğini araştırıp jüriye sunduk.</p><button class="glink vb" aria-pressed="false">Gözlüğü tak</button></div><img class="pit" src="${I.lor3}" alt="Araştırma sunumu"></div></div>`,
    init(e) {
      const C = $$(e, ".grid i"),
        G = $(e, ".grid"),
        H = $(e, ".how"),
        b = $(e, ".el"),
        us = 87,
        fin = new Set([us, 34, 112, 166]),
        out = new Set();
      let run = 0,
        end = false,
        busy = false;
      const kill = i => {
          out.add(i);
          C[i].className = "x";
        },
        left = () => 200 - out.size,
        fini = () => {
          const id = ++run;
          end = true;
          busy = false;
          b.textContent = "Baştan başla";
          fin.forEach(i => C[i].className = "f");
          setTimeout(() => {
            if (id != run || !H.isConnected) return;
            C[us].className = "f us";
            H.textContent = "Son dört takım. İkinci olan biziz.";
            sfx.slam();
          }, RM ? 0 : 700);
        };
      // tek tek: dokunulan kart elenir, finalistler masada kalır; fareyle basılı tutup sürüklemek de eler
      const hit = i => {
        if (i < 0 || end || busy || out.has(i)) return;
        if (fin.has(i)) {
          if (C[i].className != "f") {
            C[i].className = "f";
            sfx.pick();
          }
          H.textContent = i == us ? "Bu bizim takım. Elenmiyoruz." : "Bu takım son dörtte, elenmiyor.";
          return;
        }
        kill(i);
        sfx.flick();
        H.textContent = `Masada ${left()} takım kaldı.`;
        if (left() == 4) fini();
      };
      const at = v => {
        const r = G.getBoundingClientRect(),
          n = getComputedStyle(G).gridTemplateColumns.split(" ").length,
          m = Math.ceil(200 / n),
          x = Math.floor((v.clientX - r.left) / r.width * n),
          y = Math.floor((v.clientY - r.top) / r.height * m),
          i = y * n + x;
        return x < 0 || x >= n || y < 0 || i > 199 ? -1 : i;
      };
      let lx = -1;
      G.onpointerdown = v => {
        if (v.pointerType == "mouse") {
          v.preventDefault();
          hit(lx = at(v));
        }
      };
      G.onpointermove = v => {
        if (v.pointerType == "mouse" && v.buttons & 1) {
          const i = at(v);
          if (i != lx) hit(lx = i);
        }
      };
      G.onclick = v => {
        if (v.pointerType != "mouse") hit(at(v));
      };
      b.onclick = () => {
        const id = ++run;
        if (end || busy) {
          end = busy = false;
          out.clear();
          C.forEach(c => c.className = "");
          H.textContent = "Masada 200 takım var. Kartlara dokunup sen ele.";
          b.textContent = "Finale kadar ele";
          return;
        }
        busy = true;
        b.textContent = "Baştan başla";
        const o = C.map((_, i) => i).filter(i => !fin.has(i) && !out.has(i)).sort((a, b) => Math.sin(a * 91.7) - Math.sin(b * 91.7));
        let k = 0;
        const step = () => {
          if (id != run || !H.isConnected) return;
          for (let j = 0; j < 7 && k < o.length; j++) kill(o[k++]);
          H.textContent = `Masada ${left()} takım kaldı.`;
          if (k % 14 == 0) sfx.tick();
          if (k < o.length) setTimeout(step, RM ? 0 : 52);else fini();
        };
        step();
      };
      const v = $(e, ".vb"),
        g = $(e, ".gog");
      v.onclick = () => {
        const q = v.getAttribute("aria-pressed") != "true";
        v.setAttribute("aria-pressed", q);
        g.classList.toggle("on", q);
        v.textContent = q ? "Gözlüğü çıkar" : "Gözlüğü tak";
        sfx.pick();
      };
      $(e, ".gv").onpointermove = x => {
        const r = x.currentTarget.getBoundingClientRect();
        g.style.setProperty("--gx", ((x.clientX - r.left) / r.width - .5) * -22 + "px");
      };
    }
  },
  // ------------------------------------------------ AyazJam: buz içindeki kart
  ayaz: {
    html: I => `<div class="g g-ayz"><div class="gx"><div class="gt"><h1>AyazJam 2025</h1><p class="lead">50 takım arasında üçüncü, TUTSAK ile. 12/2025.</p><p>Disiplinler arası bir ekiple, zaman baskısı altında eksiksiz bir oyun prototipleyip teslim ettik. Çekirdek oyun ve seviye mekaniklerini kanıt değiştirme ve oyuncu seçimi üzerine tasarladım.</p><button class="glink go" data-id="tutsak">Oyunun kartını aç</button>${back}</div>
<div class="ice"><button class="blk" data-n="0" aria-label="Buza vur">${kc("3", `<img src="${I.ayz1}" alt="Takım, AyazJam ödül sahnesinde"><span class="cap">AyazJam 2025</span>`, "ic", "♣", "#123048")}<svg viewBox="0 0 300 400" preserveAspectRatio="none" aria-hidden="true"><path class="c1" d="M150 172 118 120 126 82 96 30M150 172l58-44 20-52 44-22M118 120 70 112 30 78"/><path class="c2" d="M150 172 92 216 60 214 14 262M150 172l70 54 52 6M92 216l-8 62 20 44M208 128l54 22"/><path class="c3" d="M150 172l8 92-26 58 12 74M158 264l60 44 14 62M220 226l12 54 50 34M84 278l-54 40-16 62"/></svg>${Array.from({
      length: 14
    }, (_, i) => `<i class="sh" style="--k:${i};--sx:${Math.round(Math.cos(i * .9) * 170)}px;--sy:${Math.round(Math.sin(i * .9) * 150 + 90)}px;left:${10 + i * 37 % 78}%;top:${6 + i * 53 % 84}%"></i>`).join("")}</button><p class="how" aria-live="polite">Kart buz tutmuş. Üç kere vur.</p></div></div>
<div class="pics two"><img src="${I.ayz2}" alt="Takım, AyazJam sahnesinde"><img src="${I["s-tut1"]}" alt="TUTSAK'tan görüntü"><img src="${I["s-tut2"]}" alt="TUTSAK'ta kanıt masası"></div></div>`,
    init(e, I, open) {
      const b = $(e, ".blk"),
        H = $(e, ".how");
      let n = 0;
      b.onclick = () => {
        if (n >= 3) return;
        n++;
        b.dataset.n = n;
        b.classList.remove("hit");
        void b.offsetWidth;
        b.classList.add("hit");
        n < 3 ? sfx.knock() : (sfx.door(), sfx.bell());
        H.textContent = ["", "Çatladı. İki kere daha.", "Bir kere daha.", "50 takım arasında üçüncü."][n];
        if (n == 3) b.setAttribute("aria-label", "AyazJam kartı");
      };
      $(e, ".go").onclick = () => open("tutsak");
    }
  },
  // ------------------------------------------------ Profil: iki başlı vale
  vale: {
    html: I => `<div class="g g-val"><div class="gx"><div class="jw"><div class="jk"><img src="${jackURL()}" alt="Karo valesi: bir yanda Alpaslan'ın çizimi, öbür yanda fotoğrafı"></div><button class="glink fl">Kartı çevir</button></div>
<div class="gt"><h1>Alpaslan Kemal Pehlivanlı</h1><div class="sd" data-s="0"><p class="lead">Oyun tasarımcısı, Ankara.</p><p>Clock Wizard Games'te Demonologist için harita tasarlıyorum. Kurucu ortağı olduğum TigerOne Studios'ta 6 ayda 6 oynanabilir prototip geliştirdik. OSE ile Türkiye oyun sektörünü bir araya getiriyorum, CineMention'ın da kurucu ortağıyım.</p><h2>Çalıştığım alanlar</h2><ul class="yet">${["Oyun tasarımı", "Seviye tasarımı", "Sistem tasarımı", "Ürün yönetimi", "Unreal Engine 5", "Veri analizi", "KPI ve A/B testi", "Elde tutma", "Mobil ve PC oyunları"].map(t => `<li>${t}</li>`).join("")}</ul></div>
<div class="sd" data-s="1"><p class="lead">ODTÜ Endüstri Mühendisliği, 4. sınıf.</p><p>ODTÜ'de 3 yıl EESTEC LC Ankara'da yer aldım, yönetim kuruluna girdim ve 5 uluslararası etkinlik düzenledim. Eskrim takımında antrenman yaptım.</p><h2>Diller</h2><ul class="yet">${["Türkçe, ana dil", "İngilizce, C1", "Çince, HSK 2 (180 puan)"].map(t => `<li>${t}</li>`).join("")}</ul></div>${back}</div></div></div>`,
    init(e) {
      const g = $(e, ".g"),
        S = $$(e, ".sd");
      let r = 0;
      const set = () => {
        g.style.setProperty("--r", r * 180 + "deg");
        g.classList.toggle("mv", r % 2 == 1);
        S.forEach(s => {
          const on = +s.dataset.s == r % 2;
          s.classList.toggle("on", on);
          s.inert = !on;
        });
      };
      $(e, ".fl").onclick = $(e, ".jk").onclick = () => {
        r++;
        sfx.flick();
        set();
      };
      set();
    }
  }
};
const dia = `<svg viewBox="-11 -11 22 22" aria-hidden="true"><path fill="${R}" d="M0-10Q3-4 7.6 0 3 4 0 10-3 4-7.6 0-3-4 0-10Z"/></svg>`;
function qr(s) {
  let r = s * 97 + 13,
    o = "";
  const f = () => (r = r * 16807 % 2147483647) / 2147483647;
  for (let y = 0; y < 11; y++) for (let x = 0; x < 11; x++) {
    const c = (a, b) => x >= a && x < a + 4 && y >= b && y < b + 4;
    if (c(0, 0) || c(7, 0) || c(0, 7)) continue;
    if (f() > .5) o += `M${x} ${y}h1v1h-1z`;
  }
  return `<svg viewBox="0 0 11 11"><path d="${o}"/><path fill-rule="evenodd" d="M0 0h3v3H0zM1 1v1h1V1zM8 0h3v3H8zM9 1v1h1V1zM0 8h3v3H0zM1 9v1h1V9z"/></svg>`;
}
export const CSS2 = `
.gbar{display:flex;flex-wrap:wrap;gap:10px;margin-top:20px;align-items:center}#page .gbar .gback{margin:0}.glink,.gmore{display:inline-block;padding:12px 18px;font-weight:800;border-radius:6px;border:2px solid currentColor;line-height:1.2;text-decoration:none}.gbar .glink:first-child{background:var(--p,#fff);color:var(--pt,#111);border-color:var(--p,#fff)}.glink:hover,.gmore:hover{background:var(--pt,#111);color:var(--p,#fff);border-color:var(--p,#fff)}.gbar .gback{border:2px solid transparent;line-height:1.2}
#page .g h2,#page .more h2{margin:0 0 .4em;font-size:1.5em;line-height:1.1}#page .pl{margin:0 0 .4em;padding-left:1.1em;max-width:46ch;list-style:disc}#page .pl li{margin-bottom:.35em}
.g-trick{--p:#2c9a35;--pt:#fff}.g-trick .gback{background:#f5a63b}.g-mag{--p:#fff;--pt:#0b0a0f}.g-tut{--p:#b3202a;--pt:#fff}.g-demo{--p:#a3201a;--pt:#fff}.g-ilu{--p:#d9b25c;--pt:#0f2a1a}#page .g-ilu .gback{background:none;color:inherit;border-color:currentColor}#page .g-demo .gback{border-color:#ddd2cb80}
.g-mag .gbar{position:absolute;z-index:5;left:var(--sp);bottom:5vh;max-width:36vw;margin:0;text-align:left}.g-mag .gbar .gback{position:static}#page .g-mag .half{--w:min(22vw,31vh);top:45%}#page .g-mag .gt{top:43%}#page .g-mag .pole{bottom:3.4vh}.g-mag .gbar{bottom:3.4vh}
/* ikinci perde */
#page .more{--sp:clamp(20px,5vw,84px);position:relative;padding:clamp(48px,8vh,96px) var(--sp);font-size:19px;outline:0}#page .more p{font-size:inherit;margin:0 0 .7em;max-width:48ch}.mi{display:grid;gap:clamp(28px,5vh,56px);max-width:1280px;margin:auto}.mt{display:grid;grid-template-columns:1fr 1fr;gap:clamp(24px,5vw,80px)}#page .more ul{margin:0;padding-left:1.1em;max-width:50ch;list-style:disc}#page .more li{margin-bottom:.5em}
.ms{display:grid;grid-template-columns:repeat(3,1fr);gap:clamp(12px,2vw,28px);align-items:center}.ms figure{margin:0}.ms img{display:block;width:100%;aspect-ratio:16/10;object-fit:cover}
#page .more dl{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:18px 28px;margin:0}.more dt{opacity:.78;font-size:.86em}.more dd{margin:2px 0 0;font-weight:800}
.m-trick{background:repeating-linear-gradient(90deg,#3a0608 0,#5b0d0f 30px,#430809 54px);color:#f0ddbb;font-family:"Alegreya Sans",sans-serif}#page .m-trick h2{font:700 38px/1 Almendra,serif;color:#f5a63b}.m-trick figure{background:#f7f0e0;padding:10px 10px 34px;border-radius:8px;box-shadow:0 14px 30px #0008;transform:rotate(calc((var(--i) - 1)*2.4deg))}.m-trick figure::before{content:"";position:absolute;left:50%;top:-26px;width:16px;height:34px;margin-left:-8px;background:#f5a63b;border-radius:4px}.m-trick figure{position:relative}
.m-mag{background:linear-gradient(90deg,#d9531f 50%,#2f9d9e 50%);color:#fff;font-family:"Sofia Sans",sans-serif;font-weight:500}#page .m-mag h2{font:900 52px/.9 "Sofia Sans Extra Condensed",sans-serif}.m-mag .mt{gap:0}.m-mag .mt>div:first-child{padding-right:9%}.m-mag .mt>div+div{padding-left:9%}.m-mag figure{border:7px solid #f7f0e0;border-radius:14px;overflow:hidden}.m-mag figure:nth-child(2){transform:scale(1.08);z-index:1}.m-mag dl{background:#0b0a0f;border-radius:14px;padding:22px 28px}
.m-tutsak{background:linear-gradient(#030c0f,#0b262c);color:#dcebea;font-family:"IBM Plex Mono",monospace}#page .m-tutsak{font-size:16.5px}#page .m-tutsak h2{font:400 32px/1 Anton,sans-serif;letter-spacing:.04em}.m-tutsak figure{position:relative;background:#ece6d6;padding:9px;transform:rotate(calc((1 - var(--i))*1.8deg));box-shadow:0 12px 26px #000a}.m-tutsak figure::after{content:"";position:absolute;left:50%;top:-8px;width:18px;height:18px;margin-left:-9px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ff7a70,#a3141c 60%)}.m-tutsak img{filter:brightness(1.25)}.m-tutsak dl{border:1px solid #dcebea55;padding:22px 26px}
.m-demo{background:#050505;color:#ddd2cb;font-family:"Alegreya Sans",sans-serif}#page .m-demo h2{font:400 42px/1 "Pirata One",serif;color:#d23a30}.m-demo img{filter:brightness(1.7);transition:filter .5s}.m-demo figure:hover img{filter:brightness(2.6)}.m-demo figure{border:1px solid #a8322a;padding:7px;border-radius:8px}.m-demo img{border-radius:3px}
.m-ilunia{background:#dcc899;color:#2b2110;font-family:"Alegreya Sans",sans-serif;font-weight:500}#page .m-ilunia h2{font:600 32px/1.1 Cinzel,serif;color:#1c4a30}.m-ilunia figure{border:3px solid #1c4a30;padding:6px}.m-ilunia figure:nth-child(3) img{object-position:50% 30%}.m-ilunia dl{border-top:3px double #1c4a30;padding-top:24px}
.how{margin:0}
/* fotoğraf şeridi */
.pics{position:relative;display:grid;grid-template-columns:repeat(4,1fr);gap:clamp(8px,1.4vw,20px);padding:0 var(--sp) clamp(40px,7vh,80px)}.pics img{width:100%;aspect-ratio:4/3;object-fit:cover;display:block}.pics.two{grid-template-columns:repeat(3,1fr)}.pics.one{grid-template-columns:min(860px,100%);justify-content:center}.pics.one img{aspect-ratio:16/9}
/* Clock Wizard */
.g-cwg{--p:#d6ad5a;--pt:#0a0e26;--a:0deg;--m:0deg;background:radial-gradient(60% 70% at 70% 45%,#2a2f6b,#12163c 55%,#080a1e);color:#e9e2cf;font-family:"Alegreya Sans",sans-serif}#page .g-cwg h1{font:700 clamp(44px,5.6vw,92px)/.98 Philosopher,serif;color:#e7c477}.clk{display:grid;justify-items:center;gap:22px}.dial{position:relative;width:min(560px,66vh,88vw);aspect-ratio:1;filter:drop-shadow(0 24px 50px #000a)}.dial svg{position:absolute;inset:0;width:100%;height:100%;font-family:Philosopher,serif}.lg{position:absolute;left:29%;top:29%;width:42%;opacity:.42;transition:opacity 1s,filter 1s}.mid .lg{opacity:1;filter:drop-shadow(0 0 14px #ffbf5c)}.hh,.hm{transform-origin:200px 200px;transition:transform .9s cubic-bezier(.5,0,.2,1)}.hh{transform:rotate(var(--a))}.hm{transform:rotate(var(--m));transition-duration:1s}.mid .dial{filter:drop-shadow(0 0 40px #e9a83c80)}
.hr{position:absolute;width:23%;aspect-ratio:5/6.4;display:grid;align-content:center;justify-items:center;gap:6px;background:#f7f0e0;color:#17121c;border-radius:9px;font-weight:800;font-size:clamp(12px,1.15vw,17px);line-height:1.05;text-align:center;padding:4px;box-shadow:0 10px 22px #0009;transform:translate(-50%,-50%);left:calc(50% + 39%*var(--cx));top:calc(50% + 39%*var(--cy));transition:scale .2s}.hr b{font:700 clamp(22px,2.4vw,38px)/1 Philosopher,serif;color:#8a5a12}.hr:nth-of-type(1){--cx:0;--cy:-1}.hr:nth-of-type(2){--cx:.866;--cy:.5}.hr:nth-of-type(3){--cx:-.866;--cy:.5}.hr:hover{scale:1.06}.hr[aria-pressed=true]{background:#e7c477}#page .cwt{font-size:22px;font-weight:700;text-align:center;min-height:2.6em;max-width:36ch}
/* TigerOne */
.g-t1{--p:#0c0b0d;--pt:#ff6a1a;background:#ff6a1a;color:#0c0b0d;font-family:"Sofia Sans",sans-serif;font-weight:500}#page .g-t1 h1{margin-bottom:18px;background:#fff3df;padding:5% 8%;max-width:430px;clip-path:polygon(0 0,100% 0,94% 100%,0 100%)}.g-t1 h1 img{display:block;width:100%;margin:-16% 0}.g-t1 .gback{background:none;border-color:#0c0b0d}.sl i{position:absolute;top:-20%;width:9vw;height:150%;background:#0c0b0d;transform:skewX(-24deg) scaleY(0);transform-origin:50% 0;transition:transform .28s cubic-bezier(.7,0,1,.6);clip-path:polygon(35% 0,75% 0,100% 45%,60% 100%,38% 60%)}.g-t1 .gx{position:relative;z-index:1}.sl i:nth-child(1){left:62%}.sl i:nth-child(2){left:76%;transition-delay:.07s}.sl i:nth-child(3){left:90%;transition-delay:.14s}.g-t1 .sl{position:absolute;inset:0;overflow:hidden}.g-t1.on .sl i{transform:skewX(-24deg)}
.sixw{display:grid;gap:18px}.sixw .how{font:900 34px/1 "Sofia Sans Extra Condensed",sans-serif;justify-self:center;background:#ff6a1a;padding:6px 14px}.six{display:grid;grid-template-columns:repeat(2,minmax(0,min(230px,27vh)));gap:18px;justify-content:center}.t1c{width:100%;transition:transform .2s}.t1c:not(.mob):hover{transform:translateY(-8px) rotate(-1.5deg)}#page .t1c .nm{position:absolute;left:3.4%;right:3.4%;bottom:3%;padding:30% 20% 7% 8%;background:linear-gradient(#0c0b0d00,#0c0b0d 62%);color:#fff;font:900 clamp(20px,1.9vw,30px)/.95 "Sofia Sans Extra Condensed",sans-serif;text-align:left}.mob{background:repeating-linear-gradient(45deg,#0c0b0d 0 12px,#26201d 12px 24px);border:7px solid #f7f0e0}#page .mob .nm{inset:auto 0 0;padding:8%;background:#f7f0e0;color:#0c0b0d}
/* OSE */
.g-ose{--p:#1c1a17;--pt:#fff;background:#f7a823;color:#1c1a17;font-family:"Sofia Sans",sans-serif;font-weight:500}#page .g-ose h1{font:400 clamp(44px,5.4vw,88px)/.96 "Rozha One",serif}.g-ose .gback{background:none;border-color:#1c1a17}#page .nums{display:flex;flex-wrap:wrap;gap:8px 26px;max-width:none}.nums span{display:flex;align-items:baseline;gap:8px}.nums b{font:400 38px/1 "Rozha One",serif}
.tks{display:grid;gap:12px}#page .tks .how{font-weight:800;font-size:20px;max-width:none}.tkt{position:relative;display:grid;grid-template-columns:1fr 104px;text-align:left;background:#fff8ea;color:#1c1a17;overflow:hidden;box-shadow:0 8px 18px #7a4a0055;-webkit-mask:radial-gradient(circle 10px at calc(100% - 104px) 0,#0000 98%,#000) 0 0/100% 51% no-repeat,radial-gradient(circle 10px at calc(100% - 104px) 100%,#0000 98%,#000) 0 100%/100% 51% no-repeat;mask:radial-gradient(circle 10px at calc(100% - 104px) 0,#0000 98%,#000) 0 0/100% 51% no-repeat,radial-gradient(circle 10px at calc(100% - 104px) 100%,#0000 98%,#000) 0 100%/100% 51% no-repeat;transition:transform .2s}.tkt:hover{transform:translateX(-8px)}.tb{padding:16px 22px}.tb strong{display:block;font:400 26px/1.05 "Rozha One",serif}.tb em{font-style:normal;font-size:16.5px}.qr{border-left:3px dashed #1c1a1755;display:grid;place-items:center}.qr svg{width:62px;height:62px;fill:#1c1a17}.bm{position:absolute;right:14px;width:76px;top:0;height:4px;background:#ff3b1f;box-shadow:0 0 12px #ff3b1f;opacity:0}.tkt[aria-pressed=true] .bm{animation:scan .45s linear}@keyframes scan{0%{top:8%;opacity:1}99%{top:90%;opacity:1}}.oku{position:absolute;right:118px;top:50%;font:900 30px/1 "Sofia Sans Extra Condensed",sans-serif;color:#1f8a3b;border:4px solid;border-radius:6px;padding:4px 10px 2px;transform:translateY(-50%) rotate(-8deg) scale(1.6);opacity:0;background:#fff8ea}.tkt[aria-pressed=true] .oku{opacity:1;transform:translateY(-50%) rotate(-8deg);transition:.16s .42s ease-in}.g-ose .pics img{border:6px solid #fff8ea}
/* Global Game Jam */
.g-ggj{--p:#f6c445;--pt:#1a0a33;--p2:0%;background:radial-gradient(70% 80% at 70% 40%,#5a2bb0,#2b1266 55%,#14082f);color:#efe6ff;font-family:"Sofia Sans",sans-serif}#page .g-ggj h1{font:900 clamp(64px,8vw,132px)/.82 "Sofia Sans Extra Condensed",sans-serif;color:#f6c445}.g-ggj .gback{background:none;border-color:currentColor}.jam{display:grid;justify-items:center;gap:16px}.tm{font:500 clamp(48px,5.4vw,84px)/1 "IBM Plex Mono",monospace;color:#ff6b5a;text-shadow:0 0 24px #ff3b1f88}.jc{width:min(330px,42vh);overflow:visible}.lay{position:absolute;inset:3.4%;overflow:hidden;border-radius:2%}.lay img{width:100%;height:100%;object-fit:cover}.sk{background:#1d3fa8}.sk img{filter:grayscale(1) invert(1) contrast(1.7);mix-blend-mode:screen;opacity:.55}.co{clip-path:inset(0 calc(100% - var(--p)) 0 0)}
.g-ggj{--p:0%}.g-ggj .gbar{--p:#f6c445}.ln{position:absolute;top:3.4%;bottom:3.4%;left:calc(3.4% + 93.2%*var(--k,0));width:3px;background:#f6c445;opacity:0}.jam label{width:min(420px,84vw);display:grid;gap:10px;text-align:center}.stg{font-weight:800;font-size:22px;min-height:1.3em}.jam input{width:100%;height:34px;accent-color:#f6c445}.seal{position:absolute;right:-13%;top:-7%;width:44%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffe9a8,#f0b429 55%,#b87a10);color:#3a2000;display:grid;place-content:center;font-weight:800;line-height:1;opacity:0;transform:scale(2) rotate(20deg);box-shadow:0 10px 24px #0008}.seal b{font:400 clamp(44px,5vw,72px)/.9 "Rozha One",serif}.win .seal{opacity:1;transform:rotate(-10deg);transition:.2s ease-in}.win .tm{color:#9dff9a;text-shadow:0 0 24px #3bff6a77}
/* L'Oréal */
.g-lor{--p:#fff;--pt:#14062c;background:radial-gradient(50% 60% at 20% 20%,#4a1a8f,#14062c 70%),#14062c;color:#f1e8ff;font-family:"Sofia Sans",sans-serif}#page .g-lor h1{font:400 clamp(46px,5.8vw,94px)/.95 "Rozha One",serif}.g-lor .gback{background:none;border-color:currentColor}.ring{position:absolute;right:-12vw;top:-18vh;width:70vw;aspect-ratio:1;border-radius:50%;border:5px solid #e9c8ff;box-shadow:0 0 40px #b45cff,inset 0 0 60px #7a35ff;opacity:.5}.elm{display:grid;gap:18px;justify-items:center}#page .elm .how{font-size:26px;font-weight:800}.grid{display:grid;grid-template-columns:repeat(20,1fr);gap:5px;width:min(640px,100%)}.grid i{position:relative;aspect-ratio:5/7;background:#f7f0e0;border-radius:3px;transition:transform .35s,opacity .35s,background .3s}.grid i{cursor:pointer}.grid i:not(.x,.f):hover{background:#ffd34d;transform:translateY(-4px) scale(1.18);z-index:1}.grid .x{pointer-events:none;transform:translateY(16px) rotate(18deg);opacity:0}.grid .f{background:#d9a8ff;box-shadow:0 0 14px #b45cff;transform:scale(1.35)}#page .grid .us{background:#fff;transform:scale(4.4);z-index:2;border-radius:2px;box-shadow:0 0 9px #ff7ae0;transition:transform .4s cubic-bezier(.2,1.6,.4,1)}.us::after{content:"2";position:absolute;inset:0;display:grid;place-items:center;font:400 18px/1 "Rozha One",serif;color:#7a1fd6;font-style:normal}
.gog{position:relative;display:grid;grid-template-columns:1.5fr 1fr .9fr;gap:clamp(20px,3vw,48px);align-items:center;padding:0 var(--sp) clamp(40px,7vh,80px)}.gv{position:relative;aspect-ratio:16/9.6;overflow:hidden;border-radius:22px;border:8px solid #f7f0e0}.gv img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 30%}.gv .vr{opacity:0;transform:translateX(var(--gx,0)) scale(1.08);transition:opacity .4s}.mask{position:absolute;inset:0;opacity:0;transform:scale(1.9);transition:.45s;background:radial-gradient(ellipse 27% 44% at 27% 50%,#0000 97%,#08030f),#0000;}.gog.on .vr{opacity:1}.gog.on .mask{opacity:1;transform:none;background:none;box-shadow:inset 0 0 0 26px #08030f,inset 0 0 70px 40px #08030f;border-radius:20px}.pit{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:8px}
/* AyazJam */
.g-ayz{--p:#0d3a5c;--pt:#e9f7ff;background:radial-gradient(70% 80% at 70% 40%,#f2fbff,#a9d8ef 50%,#5da6cf);color:#0a2a42;font-family:"Sofia Sans",sans-serif;font-weight:500}#page .g-ayz h1{font:900 clamp(60px,7.6vw,124px)/.84 "Sofia Sans Extra Condensed",sans-serif;color:#0d3a5c}.g-ayz .gback{background:none;border-color:currentColor}.ice{display:grid;justify-items:center;gap:18px}.ice .how{font-weight:800;font-size:22px}.blk{position:relative;width:min(400px,50vh,78vw);aspect-ratio:3/4;display:grid;place-items:center;padding:0;cursor:pointer}.ic{width:80%;transform:rotate(-4deg)}.ic>img{height:66.6%;object-position:39% 50%}#page .cap{position:absolute;left:0;right:18%;bottom:6%;height:20%;display:grid;place-items:center;font:900 clamp(26px,3.2vw,46px)/1 "Sofia Sans Extra Condensed",sans-serif;color:#0d3a5c}.blk::after{content:"";position:absolute;inset:0;border-radius:26px;background:linear-gradient(130deg,#ffffffd0,#bfe6f7a0 30%,#8fcbe8b0 60%,#ffffffc0);backdrop-filter:blur(7px);border:3px solid #ffffffd0;box-shadow:inset 0 0 60px #fff,0 26px 50px #0d3a5c66;transition:opacity .25s}.blk svg{position:absolute;inset:0;z-index:2;width:100%;height:100%;fill:none;stroke:#fff;stroke-width:3;filter:drop-shadow(1px 1px 0 #2f7ea8)}.blk path{opacity:0}.blk[data-n="1"] .c1,.blk[data-n="2"] :is(.c1,.c2){opacity:1}.blk[data-n="1"]::after{backdrop-filter:blur(4px)}.blk[data-n="2"]::after{backdrop-filter:blur(2px)}.blk[data-n="3"]::after{opacity:0}.blk.hit{animation:no .22s}.sh{position:absolute;z-index:3;width:58px;height:70px;opacity:0;background:linear-gradient(130deg,#fff,#a6d9f0);clip-path:polygon(20% 0,100% 30%,70% 100%,0 70%)}.blk[data-n="3"] .sh{animation:shr .8s ease-in both}@keyframes shr{0%{opacity:1}100%{opacity:0;transform:translate(var(--sx),calc(var(--sy) + 160px)) rotate(200deg)}}.blk[data-n="3"] .ic{transform:rotate(-2deg) scale(1.16);transition:transform .4s cubic-bezier(.2,1.6,.4,1)}.g-ayz .pics img{border:6px solid #f2fbff;border-radius:6px}.g-ayz .pics img:first-child{object-position:50% 45%}
/* Profil */
.g-val{--p:#f3e7cb;--pt:#7a0f1a;--r:0deg;background:radial-gradient(60% 70% at 28% 50%,#b3202a,#7a0f1a 60%,#4a0710);color:#f8ecd6;font-family:"Alegreya Sans",sans-serif}#page .g-val .gx{grid-template-columns:minmax(280px,.8fr) 1fr}#page .g-val h1{font:400 clamp(42px,5vw,82px)/.96 "Rozha One",serif}.g-val .gback{background:none;border-color:currentColor}.jw{display:grid;justify-items:center;gap:22px}.jk{position:relative;width:min(430px,54vh,76vw);aspect-ratio:714/1000;background:#f8f0dc;border-radius:6.5%/4.6%;box-shadow:0 24px 60px #0009;transform:rotate(var(--r));transition:transform .7s cubic-bezier(.6,0,.2,1.15);cursor:pointer}.jk img{display:block;width:100%;height:100%;border-radius:inherit}.g-val{isolation:isolate}.g-val::before{content:"";position:absolute;inset:0;z-index:-1;background:radial-gradient(60% 70% at 28% 50%,#2c5aa8,#142d62 60%,#081430);opacity:0;transition:opacity .6s}.g-val.mv::before{opacity:1}.g-val.mv .yet li{color:#142d62}
.sd{display:none}.sd.on{display:block}#page .yet{display:flex;flex-wrap:wrap;gap:8px;list-style:none;padding:0;margin:0;max-width:560px}.yet li{background:#f3e7cb;color:#7a0f1a;font-weight:800;padding:6px 13px;border-radius:4px}#page .g-val h2{font:400 26px/1 "Rozha One",serif;margin-top:18px}
@media(max-width:760px),(max-aspect-ratio:1/1){#page .g-mag .half{--w:min(76vw,44vh)}#page .g-mag .half.a{top:auto}#page .g-mag .half.b{top:46%}#page .more{font-size:17.5px;padding:44px 22px}.mt{grid-template-columns:1fr}.ms{grid-template-columns:1fr 1fr}.ms figure:first-child{grid-column:1/-1}.m-mag{background:linear-gradient(#d9531f 56%,#2f9d9e 56%)}.m-mag .mt{gap:30px}.m-mag .mt>div:first-child,.m-mag .mt>div+div{padding:0}.m-mag figure:nth-child(2){transform:none}#page .more dl{grid-template-columns:1fr 1fr}.glink,.gmore,#page .gbar .gback{padding:11px 14px;font-size:16px}
#page .g-mag{height:auto;min-height:100dvh}.g-mag .gbar{left:14px;right:14px;bottom:18px;max-width:none;justify-content:center;gap:7px}#page .g-mag .gbar>*{padding:10px 9px;font-size:14px}#page .g-mag .pole{left:50%;right:auto;transform:translateX(-50%);bottom:128px}#page .g-mag .pole button{width:74px;height:74px;font-size:26px}
.pics,.pics.two{grid-template-columns:1fr 1fr;padding:0 22px 40px}.pics.two img:first-child{grid-column:1/-1}.six{grid-template-columns:1fr 1fr;gap:12px}.six .ci{font-size:15px}#page .t1c .nm{font-size:18px;padding:30% 8% 7%}#page .mob .nm{padding:6%}.mob{border-width:4px}.sixw .how{font-size:25px;text-align:center}.sl i{width:20vw}.tkt{grid-template-columns:1fr 84px;-webkit-mask:none;mask:none;border-radius:6px}.tb{padding:12px 14px}.tb strong{font-size:21px}.tb em{font-size:15px}.qr svg{width:50px;height:50px}.oku{right:5px;font-size:21px;padding:4px 7px 2px}.g-t1 .sl{height:440px;bottom:auto}.gog{grid-template-columns:1fr;padding:0 22px 40px}.grid{gap:4px;grid-template-columns:repeat(16,1fr)}#page .elm .how{font-size:21px}#page .grid .us{transform:scale(3.6)}.us::after{font-size:12px}#page .g-val .gx .jw{order:0}.jk{width:min(58vw,40vh)}.hr{font-size:12px;width:25%}.jc{width:min(52vw,34vh)}.blk{width:min(66vw,42vh)}#page .g-t1 h1{max-width:270px}}

@media(min-width:761px) and (min-aspect-ratio:1/1){.g-mag .gbar{left:14px;right:14px;bottom:14px;max-width:none;justify-content:center;gap:8px}#page .g-mag .gbar>*{padding:10px 12px;font-size:15px}#page .g-mag .pole{bottom:74px}#page .g-mag .pole button{width:84px;height:84px;font-size:30px}#page .g-mag .half{--w:min(21vw,calc((100dvh - 250px)/2.16));top:calc(28px + (100dvh - 170px)/2)}#page .g-mag .gt{top:calc(28px + (100dvh - 170px)/2)}}
@media(max-aspect-ratio:1/1),(max-width:760px){#page .g-mag{--av:calc(100dvh - 282px);--mid:calc(58px + var(--av)/2);--gap:calc(var(--av)*.16)}#page .g-mag.on{--gap:0px}#page .g-mag .half{--w:min(76vw,calc(var(--av)*.33/.62))}#page .g-mag .half.a{top:auto;bottom:calc(100dvh - var(--mid))}#page .g-mag .half.b{top:var(--mid)}#page .g-mag .gt,#page .g-mag h1{top:var(--mid)}}`;
