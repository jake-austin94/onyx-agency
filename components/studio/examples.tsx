"use client";
import { useState } from "react";
import { Label } from "./shared";
import { RotateCcw } from "lucide-react";
const quotes = [
  {
    id: "1042",
    project: "Studio installation",
    value: 3200,
    reason: "No reply in five days",
    proposal: "Draft a follow-up",
    change: "Draft ready for review",
  },
  {
    id: "1058",
    project: "Meeting room fittings",
    value: 1400,
    reason: "Customer replied today",
    proposal: "Cancel reminder",
    change: "Reminder cancelled",
  },
  {
    id: "1064",
    project: "Acoustic panels",
    value: 850,
    reason: "Pricing expired",
    proposal: "Ask for a new estimate",
    change: "Assigned to estimator",
  },
];
const formats = [
  [
    "Customer FAQ",
    "Can we keep using the office during installation?",
    "Yes, in this example the installers work one room at a time. Allow two working days per room and arrange a temporary desk for the people who usually work there.",
  ],
  [
    "Social post",
    "One room at a time",
    "An acoustic upgrade can fit around a working office. We schedule two days for each room so the rest of the space can stay open. Which room would you start with?",
  ],
  [
    "Video outline",
    "A two-day installation in 30 seconds",
    "Open with a wide shot of the busy office. Show one room being cleared, the panels going in and the finished space. Close on the team returning while the next room is prepared.",
  ],
];
export function Examples() {
  const [mode, select] = useState(0),
    [done, mark] = useState<number[]>([]),
    [post, pick] = useState(0);
  return (
    <section className="section light exampleSection">
      <div className="wrap">
        <Label>Interactive samples</Label>
        <h2>Try the tools.</h2>
        <div className="processTabs">
          {["Quote dashboard", "Content studio"].map((s, i) => (
            <button key={s} aria-pressed={i === mode} onClick={() => select(i)}>
              {s}
            </button>
          ))}
        </div>
        {mode === 0 ? (
          <div className="sample">
            <div className="between">
              <div aria-live="polite">
                <h3>
                  £
                  {quotes
                    .reduce(
                      (n, x, i) => n + (done.includes(i) ? 0 : x.value),
                      0,
                    )
                    .toLocaleString("en-GB")}{" "}
                  awaiting review
                </h3>
                <p>
                  {3 - done.length} of 3 sample quotes still need a decision.
                </p>
              </div>
              <button className="reset" onClick={() => mark([])}>
                <RotateCcw size={16} /> Reset
              </button>
            </div>
            {quotes.map((q, i) => (
              <div className="quote" key={i}>
                <div>
                  <strong>{q.project}</strong>
                  <p>
                    Q-{q.id} · £{q.value.toLocaleString("en-GB")}
                  </p>
                </div>
                <p>{q.reason}</p>
                <button
                  className="btn outline"
                  disabled={done.includes(i)}
                  onClick={() => mark([...done, i])}
                >
                  {done.includes(i) ? q.change : q.proposal}
                </button>
              </div>
            ))}
            <small>
              Decisions affect this example only. No messages are sent.
            </small>
          </div>
        ) : (
          <div className="sample split">
            <div>
              <Label>Original interview note</Label>
              <h3>
                “We install acoustic panels one room at a time. Each room takes
                two working days and the rest of the office stays open.”
              </h3>
              <div className="formats">
                {formats.map(([name], i) => (
                  <button
                    aria-pressed={post === i}
                    key={name}
                    onClick={() => pick(i)}
                  >
                    {name}
                  </button>
                ))}
              </div>
            </div>
            <div aria-live="polite">
              <Label>Sample draft</Label>
              <h3>{formats[post][1]}</h3>
              <p>{formats[post][2]}</p>
              <small>
                Prepared examples show how an editor could reuse one source.
                Review all claims before publication.
              </small>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
