import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { formatDate, formatTime } from "@/lib/format";
import { findGuest, guestUrl } from "@/lib/guests";
import { qrPng } from "@/lib/qr";
import { isQrShown } from "@/lib/settings";
import { coupleNames, wedding } from "@/lib/wedding";

/** The check-in ticket as a PNG download, for guests who said they are coming. */
export async function GET(_request: Request, { params }: RouteContext<"/u/[token]/tiket">) {
  const { token } = await params;
  const [guest, shown] = await Promise.all([findGuest(token), isQrShown()]);
  if (!shown || guest?.rsvpStatus !== "attending") return new Response("Tiket tidak ditemukan", { status: 404 });

  const [names, text, qr] = await Promise.all([
    readFile(join(process.cwd(), "assets/PlayfairDisplay-Italic.ttf")),
    readFile(join(process.cwd(), "assets/Jost-Regular.ttf")),
    qrPng(guestUrl(token)),
  ]);
  const [event] = wedding.events;
  const slug = guest.name.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          padding: 36,
          background: "linear-gradient(155deg, #8a2540, #5a1024 50%, #38091a)",
          color: "#fbf4ec",
          fontFamily: "Jost",
        }}
      >
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "0 60px",
            border: "2px solid rgba(226, 195, 145, 0.6)",
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: 104, fontFamily: "Playfair", fontStyle: "italic", color: "#e2c391" }}>
            {coupleNames}
          </div>
          <div style={{ display: "block", marginTop: 36, fontSize: 56, lineHeight: 1.2, lineClamp: 2, wordBreak: "break-word" }}>
            {guest.name}
          </div>
          <div style={{ marginTop: 12, fontSize: 36, color: "#e8c9c4" }}>{`Berlaku untuk ${guest.rsvpCount} orang`}</div>
          <div style={{ display: "flex", marginTop: 48, padding: 20, borderRadius: 28, background: "#ffffff" }}>
            {/* eslint-disable-next-line jsx-a11y/alt-text, @next/next/no-img-element */}
            <img src={qr} width={600} height={600} />
          </div>
          <div style={{ marginTop: 48, fontSize: 46 }}>{formatDate(event.start)}</div>
          <div style={{ marginTop: 8, fontSize: 36, color: "#e8c9c4" }}>
            {`${event.name} ${formatTime(event.start)} ${wedding.timeZoneLabel}, ${event.venue}`}
          </div>
          <div style={{ marginTop: 32, fontSize: 32, color: "#e2c391" }}>Tunjukkan kode ini ke penerima tamu</div>
        </div>
      </div>
    ),
    {
      width: 1080,
      height: 1620,
      fonts: [
        { name: "Playfair", data: names, style: "italic" },
        { name: "Jost", data: text },
      ],
      headers: {
        "Cache-Control": "private, no-store",
        "Content-Disposition": `attachment; filename="tiket-${slug || "undangan"}.png"`,
      },
    },
  );
}
