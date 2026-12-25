"use client";

import { SpeedInsights as VercelSpeedInsights } from "@vercel/speed-insights/next";

/** Reports page speed to Vercel, without the guest's secret code from `/u/<code>`. */
export function SpeedInsights() {
  return (
    <VercelSpeedInsights
      beforeSend={(event) => ({ ...event, url: event.url.replace(/\/u\/[^/?#]+/, "/u/[token]") })}
    />
  );
}
