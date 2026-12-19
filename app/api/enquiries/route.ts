import { z } from "zod";
import { requests } from "@/db/schema";
import { getDb } from "@/db";
import { possibleDate, windows } from "@/content/booking";
const schema = z.object({
  id: z.string().uuid(),
  name: z.string().trim().min(2).max(100),
  company: z.string().trim().max(120),
  email: z.string().trim().email().max(200),
  brief: z.string().trim().min(10).max(2000),
  date: z
    .string()
    .max(10)
    .refine((s) => !s || possibleDate(s)),
  time: z.string().refine((t) => windows.includes(t)),
  website: z.literal(""),
  consent: z.literal(true),
});
export async function POST(request: Request) {
  if (
    request.headers.get("sec-fetch-site") === "cross-site" ||
    !request.headers.get("content-type")?.includes("application/json")
  )
    return new Response(null, { status: 403 });
  if (Number(request.headers.get("content-length")) > 16000)
    return new Response(null, { status: 413 });
  const check = schema.safeParse(await request.json().catch(() => null));
  if (!check.success)
    return Response.json(
      {
        error: "Check the contact details, your brief and any preferred date.",
      },
      { status: 400 },
    );
  const { name, company, email, brief, date, time, id } = check.data;
  try {
    await getDb()
      .insert(requests)
      .values({
        id,
        created: new Date().toISOString(),
        name,
        company,
        email,
        brief,
        date,
        time,
      })
      .onConflictDoNothing();
    return Response.json({ id }, { status: 201 });
  } catch {
    return Response.json(
      { error: "Your request could not be saved. Please try again." },
      { status: 503 },
    );
  }
}
