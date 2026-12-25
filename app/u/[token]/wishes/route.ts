import type { NextRequest } from "next/server";
import { z } from "zod";
import { findGuest, listVisibleWishes } from "@/lib/guests";

/** One page of wishes, newest first. `after` is the id of the last wish already shown. */
export async function GET(request: NextRequest, { params }: RouteContext<"/u/[token]/wishes">) {
  const { token } = await params;
  const after = z.uuid().nullable().safeParse(request.nextUrl.searchParams.get("after"));
  if (!after.success) return Response.json({ error: "Invalid cursor" }, { status: 400 });
  if (!(await findGuest(token))) return Response.json({ error: "Not found" }, { status: 404 });

  return Response.json(await listVisibleWishes(after.data), {
    headers: { "Cache-Control": "private, no-store" },
  });
}
