import { env } from "cloudflare:workers";
import { getChatGPTUser } from "@/app/chatgpt-auth";
import { brand } from "@/content/brand";
import { articles } from "@/content/editorial";
import { getDb } from "@/db";
import { settings } from "@/db/schema";
import { cache } from "react";

export async function isOwner() {
  const visitor = await getChatGPTUser();
  return (
    !!visitor?.email &&
    !!env.SITE_MANAGER &&
    visitor.email.trim().toLowerCase() === env.SITE_MANAGER.trim().toLowerCase()
  );
}
export const editorial = cache(async () => {
  const values: Map<string, string> = new Map();
  try {
    const rows = await getDb().select().from(settings);
    for (const row of rows) values.set(row.key, row.value);
  } catch {
    /* The bundled content also works before database provisioning. */
  }
  const name = values.get("name") || brand.name;
  return {
    name,
    articles: articles.map((a) => ({
      ...a,
      title: values.get(a.id + "-title") || a.title,
      intro: values.get(a.id + "-intro") || a.intro,
      parts: a.parts.map(([heading, text], i) => [
        heading,
        values.get(a.id + "-" + i) || text,
      ]),
    })),
  };
});
