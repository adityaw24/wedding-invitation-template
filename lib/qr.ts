import "server-only";
import QRCode from "qrcode";

const look = {
  margin: 2,
  errorCorrectionLevel: "M",
  color: { dark: "#241013", light: "#ffffff" },
} as const;

export const qrSvg = (text: string) => QRCode.toString(text, { ...look, type: "svg" });

/** A PNG data URL, for drawing the code into another image. */
export const qrPng = (text: string) => QRCode.toDataURL(text, { ...look, width: 600 });
