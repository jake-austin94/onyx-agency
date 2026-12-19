import { desc } from "drizzle-orm";
import { getDb } from "@/db";
import { requests, counts } from "@/db/schema";
import { isOwner, editorial } from "@/lib/agency";
import { chatGPTSignInPath, getChatGPTUser } from "@/app/chatgpt-auth";
import { Manager } from "@/components/studio/manager";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Site management",
  robots: { index: false, follow: false },
};
export default async function Manage() {
  if (!(await isOwner()))
    return (
      <section className="banner">
        <div className="wrap">
          <div>
            <h1>Owner access only.</h1>
            {!(await getChatGPTUser()) ? (
              <a
                className="btn primary"
                target="_top"
                href={chatGPTSignInPath("/manage")}
              >
                Sign in with ChatGPT
              </a>
            ) : (
              <p>Only the configured site owner can review enquiries.</p>
            )}
          </div>
        </div>
      </section>
    );
  const db = getDb();
  const [leads, events, content] = await Promise.all([
    db.select().from(requests).orderBy(desc(requests.created)),
    db.select().from(counts).orderBy(desc(counts.count)),
    editorial(),
  ]);
  return <Manager leads={leads} events={events} content={content} />;
}
