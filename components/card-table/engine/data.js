// Metinler mevcut portfolyo, TigerOne ve HiddenFox sitelerinden
export const SUITS = {
  maca: {
    g: "♠",
    n: "Oyunlar",
    c: "#17121c"
  },
  kupa: {
    g: "♥",
    n: "Deneyim",
    c: "#b3202a"
  },
  sinek: {
    g: "♣",
    n: "Başarılar",
    c: "#17121c"
  },
  karo: {
    g: "♦",
    n: "Profil",
    c: "#b3202a"
  }
};
export const CARDS = [{
  s: "maca",
  v: "10",
  id: "tutsak",
  n: "TUTSAK",
  k: "AyazJam üçüncüsü",
  d: "Bir avukatsın ve dava ölüm kalım davası. Kanıtlarla oyna, mahkemenin kararı değişsin. Her küçük değişiklik başka bir sona gider.",
  r: "Kanıt değiştirme mekaniğini ve dallanan sonuç mantığını sıfırdan tasarladım."
}, {
  s: "maca",
  v: "J",
  id: "mag",
  n: "MagTwin",
  k: "İki oyuncu, iki zıt kutup",
  d: "Biriniz çeker, biriniz iter. Nesneleri hareket ettirmek ve mekanizmaları çalıştırmak için ikiniz de gereklisiniz.",
  r: "Kutup kuralı sistemini ve birbirine bağlı co-op bulmaca yapısını yazdım."
}, {
  s: "maca",
  v: "Q",
  id: "ilunia",
  n: "Project Ilunia",
  k: "İki oyunculu iletişim bulmacası",
  d: "Biriniz odanın içinde, bulmacaları görüyor. Diğeriniz kılavuzu tutuyor, odayı görmüyor. Konuşmadan hiçbir kapı açılmaz.",
  r: "Asimetrik algıyı ve iletişimi zorunlu kılan bilgi boşluklarını tasarladım."
}, {
  s: "maca",
  v: "K",
  id: "trick",
  n: "Trick or Admit",
  k: "Global Game Jam birincisi, 48 saatte yapıldı",
  d: "Cadılar Bayramı partisinin kapısındaki güvenliksin. Kimin gireceğine az ipucuyla karar verirsin. Tek bir hata gecenin sonunu değiştirir.",
  r: "Tasarıma liderlik ettim: ana fikir, oyuncu akışı ve kanıta dayalı diyalog sistemi."
}, {
  s: "maca",
  v: "A",
  id: "demo",
  n: "Demonologist",
  k: "1–4 oyunculu korku, 1,5 milyondan fazla satış",
  d: "Clock Wizard Games'in co-op korku oyunu. Son 3 haritasının oyun tasarımına liderlik ediyorum.",
  r: "",
  l: ["Steam sayfası", "https://store.steampowered.com/app/1929610/Demonologist"]
}, {
  s: "kupa",
  v: "9",
  id: "cwg",
  n: "Clock Wizard Games",
  im: ["cwg", "demo"],
  k: "Oyun tasarımcısı, 07/2026'dan beri",
  d: "Demonologist'in son 3 haritasının oyun tasarımına liderlik ediyorum.",
  r: "Yeni oynanış mekanikleri, bulmacalar ve şeytan çıkarma sistemleri."
}, {
  s: "kupa",
  v: "6",
  id: "tiger",
  n: "TigerOne Studios",
  im: ["tiger", "mag"],
  k: "6 ayda 6 prototip",
  d: "Ortak kurduğum bağımsız oyun stüdyosu. 6 ayda 6 oynanabilir prototip çıkardık.",
  r: "Kurucu ortağım, oyun tasarımına liderlik ettim."
}, {
  s: "kupa",
  v: "8",
  id: "ose",
  n: "OSE",
  im: ["ose", "ose2"],
  k: "8 sektör röportajı",
  d: "Türkiye'deki halka açık oyun sektörü etkinliklerini tek adreste topluyor.",
  r: "İş geliştirmeyi ve OSE App'in ürün tarafını yürütüyorum."
}, {
  s: "sinek",
  v: "A",
  id: "ggj",
  n: "Global Game Jam",
  im: ["ggj", "trick"],
  k: "60 takım arasında birinci",
  d: "Trick or Admit'i 48 saatte bitirip oynanabilir halde teslim ettik.",
  r: "Tasarım lideriydim."
}, {
  s: "sinek",
  v: "2",
  id: "loreal",
  n: "L'Oréal Brandstorm",
  im: ["loreal"],
  k: "200 takım arasında ikinci",
  d: "Sanal ortamda kişiye özel bakım deneyimi sunan bir VR öneri sistemi.",
  r: "İstanbul finalindeki dört takımdan biriydik."
}, {
  s: "sinek",
  v: "3",
  id: "ayaz",
  n: "AyazJam 2025",
  im: ["ayaz", "tutsak"],
  k: "50 takım arasında üçüncü",
  d: "Mahkeme oyunu TUTSAK'ı zaman baskısı altında prototipleyip teslim ettik.",
  r: "Çekirdek mekanikleri ve seviyeleri tasarladım."
}];
export const VALE = {
  s: "karo",
  v: "J",
  id: "vale",
  n: "Alpaslan Kemal Pehlivanlı",
  im: ["me"],
  k: "Oyun tasarımcısı, Ankara",
  d: "ODTÜ Endüstri Mühendisliği 4. sınıf öğrencisiyim. Clock Wizard Games'te Demonologist için harita tasarlıyorum, kurucu ortağı olduğum TigerOne Studios'ta 6 ayda 6 oynanabilir prototip geliştirdik.",
  r: "ODTÜ'de 3 yıl EESTEC LC Ankara'da yer aldım, yönetim kuruluna girdim ve 5 uluslararası etkinlik düzenledim. Eskrim takımında antrenman yaptım. Türkçe, İngilizce (C1) ve biraz Çince (HSK 2) konuşuyorum.",
  l: ["E-posta gönder", "mailto:alpkemalpehlivanli@gmail.com"]
};
