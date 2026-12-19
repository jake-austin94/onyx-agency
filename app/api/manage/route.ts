import { eq } from "drizzle-orm";
import { z } from "zod";
import { isOwner } from "@/lib/agency";
import { getDb } from "@/db";
import { requests, settings } from "@/db/schema";
import { articles } from "@/content/editorial";
const status = z.object({
  kind: z.literal("status"),
  id: z.string().uuid(),
  status: z.enum(["New", "Contacted", "Call arranged", "Closed"]),
});
const name = z.object({
  kind: z.literal("name"),
  name: z.string().trim().min(1).max(32),
});
const article = z.object({
  kind: z.literal("article"),
  id: z.string(),
  title: z.string().trim().min(3).max(120),
  intro: z.string().trim().min(10).max(500),
  parts: z.array(z.string().trim().min(10).max(4000)).length(3),
});
export async function POST(req: Request) {
  if (
    req.headers.get("sec-fetch-site") !== "same-origin" ||
    !req.headers.get("content-type")?.includes("application/json") ||
    !(await isOwner())
  )
    return new Response(null, { status: 403 });
  const parsed = z
    .discriminatedUnion("kind", [name, status, article])
    .safeParse(await req.json().catch(() => null));
  if (!parsed.success) return new Response(null, { status: 400 });
  const p = parsed.data,
    db = getDb();
  function put(key: string, value: string) {
    return db
      .insert(settings)
      .values({ key, value })
      .onConflictDoUpdate({ target: settings.key, set: { value } });
  }
  if (p.kind === "name") await put("name", p.name);
  if (p.kind === "status")
    await db
      .update(requests)
      .set({ status: p.status })
      .where(eq(requests.id, p.id));
  if (p.kind === "article") {
    if (!articles.find((a) => a.id === p.id))
      return new Response(null, { status: 400 });
    await db.batch([
      put(p.id + "-title", p.title),
      put(p.id + "-intro", p.intro),
      ...p.parts.map((v, i) => put(p.id + "-" + i, v)),
    ]);
  }
  return Response.json(
    { ok: true },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
