import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { formatShortDate } from "@/lib/format";
import { coupleNames, wedding } from "@/lib/wedding";

export const alt = `Undangan pernikahan ${coupleNames}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const [names, text, photo] = await Promise.all([
    readFile(join(process.cwd(), "assets/PlayfairDisplay-Italic.ttf")),
    readFile(join(process.cwd(), "assets/Jost-Regular.ttf")),
    readFile(join(process.cwd(), "public/photos/utama.jpg")).then((data) =>
      sharp(data).resize(size.width, size.height, { fit: "cover" }).jpeg().toBuffer(),
    ),
  ]);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative" }}>
        {/* eslint-disable-next-line jsx-a11y/alt-text */}
        <img src={`data:image/jpeg;base64,${photo.toString("base64")}`} {...size} style={{ position: "absolute" }} />
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            background: "rgba(42, 7, 16, 0.62)",
            color: "#fbf4ec",
            fontFamily: "Jost",
          }}
        >
          <div style={{ fontSize: 150, fontFamily: "Playfair", fontStyle: "italic" }}>{coupleNames}</div>
          <div style={{ fontSize: 60, color: "#e2c391" }}>{formatShortDate(wedding.events[0].start)}</div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Playfair", data: names, style: "italic" },
        { name: "Jost", data: text },
      ],
    },
  );
}
