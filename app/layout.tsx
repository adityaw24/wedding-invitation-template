import type { Metadata, Viewport } from "next";
import { Jost, Playfair_Display } from "next/font/google";
import { SpeedInsights } from "@/components/speed-insights";
import { siteUrl } from "@/lib/guests";
import { formatDate } from "@/lib/format";
import { coupleNames, wedding } from "@/lib/wedding";
import "./globals.css";

// Only the couple's names use Playfair. Everything else is Jost.
const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  style: "italic",
});
const jost = Jost({ variable: "--font-jost", subsets: ["latin"] });

const title = `Pernikahan ${coupleNames}`;
const description = formatDate(wedding.events[0].start);

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title,
  description,
  robots: { index: false, follow: false },
  openGraph: { type: "website", locale: "id_ID", title, description },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#2a0710" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={`${playfair.variable} ${jost.variable} antialiased`}>
      <body className="font-sans">
        {children}
        <SpeedInsights />
      </body>
    </html>
  );
}
