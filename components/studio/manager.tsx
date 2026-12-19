"use client";
import { useState } from "react";
import type { requests, counts } from "@/db/schema";
import type { editorial } from "@/lib/agency";
import { Label } from "./shared";
type Props = {
  leads: (typeof requests.$inferSelect)[];
  events: (typeof counts.$inferSelect)[];
  content: Awaited<ReturnType<typeof editorial>>;
};
export function Manager({ leads, events, content }: Props) {
  const [area, setArea] = useState("Enquiries"),
    [working, setWorking] = useState(false),
    [error, setError] = useState(""),
    [q, setQ] = useState("");
  async function save(payload: object) {
    setWorking(true);
    setError("");
    try {
      const res = await fetch("/api/manage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error();
      location.reload();
    } catch {
      setError("Changes could not be saved. Check your inputs and connection.");
      setWorking(false);
    }
  }
  return (
    <section className="toolPage light">
      <div className="wrap manager">
        <Label>Owner access</Label>
        <h1>Site management</h1>
        <div className="processTabs">
          {["Enquiries", "Activity", "Brand", "Articles"].map((t) => (
            <button
              key={t}
              aria-pressed={area === t}
              onClick={() => setArea(t)}
            >
              {t}
            </button>
          ))}
        </div>
        {error && <p role="alert">{error}</p>}
        {area === "Enquiries" && (
          <>
            <label className="search">
              <input
                type="search"
                placeholder="Search by name, company, email, reference or status"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </label>
            {leads.length === 0 && <p>New call requests will appear here.</p>}
            {leads
              .filter((l) =>
                Object.values(l)
                  .join(" ")
                  .toLowerCase()
                  .includes(q.toLowerCase()),
              )
              .map((l) => (
                <details key={l.id}>
                  <summary>
                    {l.company || l.name} · {l.status} ·{" "}
                    {l.created.slice(0, 10)}
                  </summary>
                  <p>
                    {l.name} · {l.email}
                  </p>
                  <p>
                    Reference {l.id.slice(0, 8).toUpperCase()} ·{" "}
                    {l.date || "Flexible"} · {l.time} (UK)
                  </p>
                  <p style={{ whiteSpace: "pre-wrap" }}>{l.brief}</p>
                  <label>
                    Status{" "}
                    <select
                      disabled={working}
                      value={l.status}
                      onChange={(e) =>
                        save({
                          kind: "status",
                          id: l.id,
                          status: e.target.value,
                        })
                      }
                    >
                      {["New", "Contacted", "Call arranged", "Closed"].map(
                        (s) => (
                          <option key={s}>{s}</option>
                        ),
                      )}
                    </select>
                  </label>
                </details>
              ))}
          </>
        )}
        {area === "Activity" && (
          <>
            <p>
              Aggregate interactions, including repeat visits. No visitor
              profiles.
            </p>
            {events.map((e) => (
              <p key={e.event} className="between">
                {e.event.replace(/[-_]/g, " ")} <strong>{e.count}</strong>
              </p>
            ))}
          </>
        )}
        {area === "Brand" && (
          <form
            className="paperForm"
            onSubmit={(e) => {
              e.preventDefault();
              save({
                kind: "name",
                name: new FormData(e.currentTarget).get("name"),
              });
            }}
          >
            <label>
              Website name
              <input
                name="name"
                required
                maxLength={32}
                defaultValue={content.name}
              />
            </label>
            <p>
              Updates the wordmark, site copy and page titles. The hosting
              address and project listing stay the same.
            </p>
            <button disabled={working} className="btn primary">
              Save website name
            </button>
          </form>
        )}
        {area === "Articles" &&
          content.articles.map((a) => (
            <details key={a.id}>
              <summary>{a.title}</summary>
              <form
                className="paperForm"
                onSubmit={(e) => {
                  e.preventDefault();
                  const f = new FormData(e.currentTarget);
                  save({
                    kind: "article",
                    id: a.id,
                    title: f.get("title"),
                    intro: f.get("intro"),
                    parts: f.getAll("part"),
                  });
                }}
              >
                <label>
                  Title
                  <input
                    required
                    minLength={3}
                    maxLength={120}
                    name="title"
                    defaultValue={a.title}
                  />
                </label>
                <label>
                  Introduction
                  <textarea
                    rows={3}
                    minLength={10}
                    maxLength={500}
                    name="intro"
                    required
                    defaultValue={a.intro}
                  />
                </label>
                {a.parts.map(([h, t]) => (
                  <label key={h}>
                    {h}
                    <textarea
                      required
                      minLength={10}
                      maxLength={4000}
                      rows={6}
                      name="part"
                      defaultValue={t}
                    />
                  </label>
                ))}
                <button className="btn primary" disabled={working}>
                  Save article
                </button>
              </form>
            </details>
          ))}
      </div>
    </section>
  );
}
