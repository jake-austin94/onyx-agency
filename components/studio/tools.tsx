"use client";
import { useState, useEffect, useRef } from "react";
import { Label, ContactLink, Related } from "./shared";
import { measure } from "./workflows";
import { goals } from "@/content/workflows";
import { service, servicePath } from "@/content/catalogue";
import { windows, possibleDate, londonDay } from "@/content/booking";
import {
  Check,
  CalendarDays,
  ChartNoAxesColumn,
  Clock,
  RotateCcw,
  PanelTop,
  Copy,
} from "lucide-react";
const levels = [
  "Mostly manual",
  "Several tools, with gaps between them",
  "AI is already in use",
  "I’m unsure",
];
const priorities = [
  "Save staff time",
  "Increase revenue",
  "Reduce errors",
  "Improve response times",
];
const staff = [
  "Just me",
  "2–10 people",
  "11–50 people",
  "51–250 people",
  "More than 250 people",
];
const questions = [
  "What do you want to improve?",
  "How do you handle this today?",
  "How large is your team?",
  "What matters most in a first project?",
];
const choices = [goals.map((g) => g[0]), levels, staff, priorities];
export function Finder() {
  const [stage, step] = useState(0),
    [answers, pick] = useState([-1, -1, -1, -1]),
    [copied, copy] = useState(false),
    ref = useRef<HTMLDivElement>(null);
  const goal = goals[Math.max(0, answers[0])];
  const ids = goal.slice(2),
    candidate = [
      ids[0],
      [
        "automation",
        "conversion-audits",
        "company-knowledge",
        "customer-support",
      ][answers[3]],
      answers[1] === 2
        ? "agent-security"
        : answers[1] === 1
          ? "automation"
          : answers[1] === 3
            ? "ai-audits"
            : ids[1],
    ];
  const first = service(ids[0]);
  const others = Array.from(new Set([...candidate, ...ids])).slice(1, 3);
  function move(n: number) {
    step(n);
    copy(false);
    if (n === 4) measure("finder_completed");
    ref.current?.scrollIntoView({ block: "start", behavior: "instant" });
  }
  const brief =
    stage === 4
      ? [
          ...answers.map((a, i) => choices[i][a]),
          "Suggested pilot: " + first.name,
          first.first,
          "Measure: " + first.metric,
        ].join("\n")
      : "";
  return (
    <section className="light toolPage">
      <div className="wrap" ref={ref}>
        {stage < 4 ? (
          <div className="questionnaire">
            <div className="progress">
              {questions.map((q, i) => (
                <i key={q} className={i <= stage ? "filled" : ""} />
              ))}
            </div>
            <Label>Opportunity finder · {stage + 1} of 4</Label>
            <h1>{questions[stage]}</h1>
            <div className="options" key={stage}>
              {choices[stage].map((x, i) => (
                <button
                  key={x}
                  aria-pressed={answers[stage] === i}
                  onClick={() =>
                    pick(answers.map((a, j) => (stage === j ? i : a)))
                  }
                >
                  <span>
                    <strong>{x}</strong>
                    {stage === 0 && <small>{goals[i][1]}</small>}
                  </span>
                  <i>{answers[stage] === i && <Check size={16} />}</i>
                </button>
              ))}
            </div>
            <div className="between">
              {stage > 0 ? (
                <button className="underline" onClick={() => move(stage - 1)}>
                  Back
                </button>
              ) : (
                <a href="/solutions" className="underline">
                  Browse services
                </a>
              )}
              <button
                className="btn primary"
                onClick={() => move(stage + 1)}
                disabled={answers[stage] < 0}
              >
                {stage === 3 ? "See my results" : "Continue"}
              </button>
            </div>
          </div>
        ) : (
          <div className="results">
            <Label>Your suggested first project</Label>
            <h1>{first.name}</h1>
            <p>{first.intro}</p>
            <div className="split">
              <div>
                <h3>Start here</h3>
                <p>{first.first}</p>
                <p>
                  {answers[2] < 2
                    ? "Run the pilot with one person and a short weekly review."
                    : "Choose a representative team, a process owner and a separate reviewer."}{" "}
                  {
                    [
                      "Record handling time including review.",
                      "Compare qualified opportunities with your starting point.",
                      "Log exceptions and corrections.",
                      "Compare time to a useful reply.",
                    ][answers[3]]
                  }
                </p>
                <a className="underline" href={servicePath(first.id)}>
                  View service
                </a>
              </div>
              <div>
                <h3>Also worth exploring</h3>
                <Related ids={others} />
              </div>
            </div>
            <div className="actions">
              <ContactLink topic={brief}>Discuss this project</ContactLink>
              <button
                className="btn outline"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(brief);
                    copy(true);
                  } catch {
                    window.prompt("Copy your brief", brief);
                  }
                }}
              >
                <Copy />
                {copied ? "Brief copied" : "Copy brief"}
              </button>
              <button
                className="underline"
                onClick={() => {
                  pick([-1, -1, -1, -1]);
                  move(0);
                }}
              >
                Start over
              </button>
              <button className="underline" onClick={() => move(3)}>
                Edit answers
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
const pounds = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
  maximumFractionDigits: 0,
});
export function Calculator() {
  const [values, set] = useState([60, 15, 50, 28, 150, 1200]),
    tracked = useRef(false);
  const [jobs, mins, percent, cost, fees, setup] = values;
  const hours = ((((jobs * mins) / 60) * percent) / 100) * 48,
    annual = hours * cost,
    net = annual - fees * 12 - setup;
  const lines: [string, number, number, string][] = [
    ["Tasks per week", 1000, 1, ""],
    ["Minutes per task", 180, 1, " min"],
    ["Time saved after review", 100, 1, "%"],
    ["Value per staff hour", 250, 1, "£"],
    ["Monthly running cost", 5000, 5, "£"],
    ["One-off setup cost", 30000, 50, "£"],
  ];
  return (
    <section className="section light">
      <div className="wrap calcGrid">
        <div className="ranges">
          {lines.map(([label, max, step, suffix], i) => (
            <label key={i}>
              <span>
                {label}
                <b>
                  {suffix === "£"
                    ? pounds.format(values[i])
                    : values[i] + suffix}
                </b>
              </span>
              <input
                type="range"
                min="0"
                max={max}
                step={step}
                value={values[i]}
                onChange={(e) => {
                  if (!tracked.current) {
                    measure("calculator_used");
                    tracked.current = true;
                  }
                  set(
                    values.map((v, j) =>
                      i === j ? Number(e.target.value) : v,
                    ),
                  );
                }}
              />
            </label>
          ))}
          <button
            className="underline"
            onClick={() => set([60, 15, 50, 28, 150, 1200])}
          >
            Reset example
          </button>
        </div>
        <div className="calcOut" aria-live="polite">
          <Label>Estimated first year</Label>
          <h2>
            {hours.toLocaleString("en-GB", { maximumFractionDigits: 1 })} hours
          </h2>
          <p>of staff capacity released</p>
          <div>
            <span>Estimated value of time</span>
            <b>{pounds.format(annual)}</b>
          </div>
          <div>
            <span>Running and setup costs</span>
            <b>{pounds.format(fees * 12 + setup)}</b>
          </div>
          <div>
            <span>Net value in year one</span>
            <b>{pounds.format(net)}</b>
          </div>
          <small>
            Assumes 48 working weeks. Released hours have a value only if you
            can use that capacity. Actual cash savings may differ.
          </small>
          <ContactLink
            topic={
              "I’d like to assess a workflow with " +
              jobs +
              " tasks per week at " +
              mins +
              " minutes each. Our working estimate is " +
              percent +
              "% time saved after review."
            }
          >
            Discuss these estimates
          </ContactLink>
        </div>
      </div>
    </section>
  );
}
export function Contact() {
  const [brief, change] = useState(""),
    [date, preferred] = useState(""),
    [busy, sending] = useState(false),
    [error, fail] = useState(""),
    [receipt, saved] = useState(""),
    id = useRef("");
  useEffect(() => {
    change(
      (new URLSearchParams(location.search).get("topic") || "").slice(0, 1800),
    );
    id.current = crypto.randomUUID();
  }, []);
  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (date && !possibleDate(date)) {
      fail("Choose a future weekday or leave the date blank.");
      return;
    }
    const data = Object.fromEntries(new FormData(e.currentTarget));
    if (String(data.name).trim().length < 2 || brief.trim().length < 10) {
      fail(
        "Please include your name and at least 10 characters describing the project.",
      );
      return;
    }
    sending(true);
    fail("");
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          consent: data.consent === "on",
          id: id.current,
        }),
      });
      const body = (await res.json()) as { id?: string; error?: string };
      if (!res.ok || !body.id) {
        fail(body.error || "Please check the details and try again.");
        return;
      }
      saved(body.id);
      measure("request_saved");
      window.scrollTo(0, 0);
    } catch {
      fail(
        "We couldn’t confirm your request. Check your connection and try again.",
      );
    } finally {
      sending(false);
    }
  }
  return (
    <section className="contact">
      <div className="wrap split">
        <div>
          <Label>Discovery call</Label>
          <h1>
            What could work better<span>?</span>
          </h1>
          <p>
            Tell us about one task you’d like to change. We’ll use a 30-minute
            call to understand the work and explore a first project.
          </p>
          <div className="callDetails">
            <span>
              <Clock />
              30 minutes
            </span>
            <span>
              <CalendarDays />
              Time agreed by email
            </span>
          </div>
        </div>
        {receipt ? (
          <div className="paperForm" role="status">
            <Check />
            <h3>Request received</h3>
            <p>
              We’ve saved your request. The call still needs to be confirmed by
              email. No calendar invitation has been sent.
            </p>
            <strong>Reference · {receipt.slice(0, 8).toUpperCase()}</strong>
            <a href="/" className="btn primary">
              Back to home
            </a>
          </div>
        ) : (
          <form className="paperForm" onSubmit={send}>
            <h3>Request a call</h3>
            <label>
              Your name
              <input
                name="name"
                required
                minLength={2}
                maxLength={100}
                autoComplete="name"
              />
            </label>
            <label>
              Email address
              <input
                name="email"
                required
                type="email"
                autoComplete="email"
                maxLength={200}
              />
            </label>
            <label>
              Company (optional)
              <input
                name="company"
                autoComplete="organization"
                maxLength={120}
              />
            </label>
            <label>
              What would you like to improve?
              <textarea
                name="brief"
                rows={4}
                value={brief}
                onChange={(e) => change(e.target.value)}
                minLength={10}
                required
                maxLength={2000}
                placeholder="Describe the task or problem in a sentence or two."
              />
            </label>
            <div className="times">
              <label>
                Preferred weekday (optional)
                <input
                  aria-label="Preferred weekday"
                  name="date"
                  type="date"
                  min={londonDay()}
                  value={date}
                  onChange={(e) => preferred(e.target.value)}
                />
              </label>
              <label>
                Preferred time (UK)
                <select name="time">
                  {windows.map((w) => (
                    <option key={w}>{w}</option>
                  ))}
                </select>
              </label>
            </div>
            <input
              aria-hidden="true"
              tabIndex={-1}
              autoComplete="off"
              hidden
              name="website"
              defaultValue=""
            />
            <label className="agree">
              <input type="checkbox" required name="consent" />
              <span>
                I agree to my details being stored and used to respond to this
                request.{" "}
                <a href="/privacy" target="_blank" rel="noopener">
                  Privacy information
                </a>
              </span>
            </label>
            {error && <div role="alert">{error}</div>}
            <button className="btn primary" disabled={busy}>
              {busy ? "Saving…" : "Request a discovery call"}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
export function ServiceVisit({ id }: { id: string }) {
  useEffect(() => measure("service_" + id), [id]);
  return null;
}
