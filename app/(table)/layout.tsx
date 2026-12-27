import type { Metadata, Viewport } from "next";
import "./table.css";

const title = "Alpaslan Kemal Pehlivanlı — Game Design Portfolio";
const description =
  "Alpaslan Kemal Pehlivanlı'nın oyun tasarımı portfolyosu: bir sihirbazın masasında, seçtiğin karttan çıkan oyunlar. Demonologist, Trick or Admit, TUTSAK, MagTwin ve Project Ilunia; Clock Wizard Games ve TigerOne Studios deneyimi.";
const cover = { url: "/card-table/cover.jpg", width: 1200, height: 630, alt: "Sihirbaz kıyafetiyle masasında oturan Alpaslan Kemal Pehlivanlı" };

export const metadata: Metadata = {
  metadataBase: new URL("https://alpaslankemalpehlivanli.vercel.app"),
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: { title, description, url: "/", type: "profile", locale: "tr_TR", images: [cover] },
  twitter: { card: "summary_large_image", title, description, images: [cover] },
};

export const viewport: Viewport = { themeColor: "#0b0a12" };

/* Own root layout: the table styles <body> directly and must not mix with the Tailwind pages in (site). */
export default function TableLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="tr">
      <body data-s="masa" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
