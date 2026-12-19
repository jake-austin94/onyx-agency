import { getDb } from "@/db";
import { counts } from "@/db/schema";
import { sql } from "drizzle-orm";
import { divisions, services } from "@/content/catalogue";
const allowed = new Set([
  "demo_sales",
  "demo_operations",
  "demo_knowledge",
  "finder_completed",
  "request_saved",
  "calculator_used",
  ...divisions.map((d) => "division_" + d.id),
  ...services.map((s) => "service_" + s.id),
]);
export async function POST(req: Request) {
  if (
    req.headers.get("sec-fetch-site") === "cross-site" ||
    !req.headers.get("content-type")?.includes("application/json") ||
    Number(req.headers.get("content-length")) > 256
  )
    return new Response(null, { status: 400 });
  const { event } = ((await req.json().catch(() => null)) || {}) as {
    event: string;
  };
  if (!allowed.has(event)) return new Response(null, { status: 400 });
  try {
    await getDb()
      .insert(counts)
      .values({ event, count: 1 })
      .onConflictDoUpdate({
        target: counts.event,
        set: { count: sql`${counts.count}+1` },
      });
    return new Response(null, { status: 204 });
  } catch {
    return new Response(null, { status: 503 });
  }
}
