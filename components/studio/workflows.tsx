"use client";
import { MotionArt } from "./motion-art";
import { useEffect, useState, useRef } from "react";
import {
  AudioLines,
  Brain,
  ClipboardCheck,
  Mouse,
  Play,
  Settings2,
  Check,
  RotateCcw,
  X,
  Pause,
  FileText,
  MessageSquare,
  CircleAlert,
  Scan,
  Plus,
  SlidersHorizontal,
  BookmarkCheck,
  Database,
  Layers,
  CircleUserRound,
  CheckCircle2,
  ChartNoAxesCombined,
} from "lucide-react";
import { demos } from "@/content/workflows";
import { servicePath } from "@/content/catalogue";
import { Label, ContactLink } from "./shared";
export function measure(event: string) {
  void fetch("/api/measure", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ event }),
    keepalive: true,
  }).catch(() => {});
}
export function Workflow({
  start = 0,
  auto = false,
}: {
  start?: number;
  auto?: boolean;
}) {
  const [index, select] = useState(start),
    [exception, setException] = useState(false),
    [progress, setProgress] = useState(auto ? 0 : 4),
    [running, setRunning] = useState(auto);
  const d = demos[index],
    rows = exception ? [...d.steps.slice(0, d.stop), d.change] : d.steps;
  const complete = progress >= rows.length;
  useEffect(() => {
    if (!running || complete) return;
    const id = setTimeout(() => setProgress((x) => x + 1), 1100);
    return () => clearTimeout(id);
  }, [running, progress, complete, index, exception]);
  function restart(idx: number, alt: boolean) {
    select(idx);
    setException(alt);
    setProgress(0);
    setRunning(true);
    measure("demo_" + demos[idx].name.toLowerCase());
  }
  return (
    <div className="workflow">
      <div className="demoTabs">
        {demos.map((demo, i) => (
          <button
            key={i}
            aria-pressed={index === i}
            onClick={() => restart(i, false)}
          >
            {demo.name}
          </button>
        ))}
      </div>
      <div className="flowBody">
        <div className="inputSide">
          <div className="mini">
            <span className="signal" />
            Interactive example
          </div>
          <h3>{d.title}</h3>
          <p>{d.input}</p>
          <div className="switches">
            <p>Try a scenario</p>
            {[d.normal, d.exception].map((name, i) => (
              <button
                key={name}
                aria-pressed={exception === !!i}
                onClick={() => restart(index, !!i)}
              >
                <i />
                {name}
              </button>
            ))}
          </div>
          <button
            className="btn primary"
            onClick={() => {
              if (complete) restart(index, exception);
              else setRunning(!running);
            }}
          >
            {complete ? <RotateCcw /> : running ? <Pause /> : <Play />}
            {complete ? "Replay workflow" : running ? "Pause" : "Resume"}
          </button>
        </div>
        <div className="flowSteps" aria-live="polite">
          {rows.map(([title, desc], i) => {
            const done = i < progress,
              warning = exception && i === rows.length - 1,
              I = warning
                ? CircleAlert
                : done
                  ? Check
                  : [FileText, Database, Layers, CircleUserRound][i];
            return (
              <div
                key={index + "-" + i}
                className={
                  "flowstep " +
                  (done ? "done " : i === progress ? "active " : "") +
                  (warning ? "warning" : "")
                }
              >
                <div className="stepicon">
                  <I size={17} />
                </div>
                <div>
                  <h4>{title}</h4>
                  <p>
                    {done
                      ? desc
                      : i === progress
                        ? running
                          ? "Working…"
                          : "Paused"
                        : "Waiting"}
                  </p>
                </div>
              </div>
            );
          })}
          <small>Sample records only. No external actions are taken.</small>
        </div>
      </div>
    </div>
  );
}
export function DemoButton({
  index = 0,
  kind = "",
  children,
}: {
  index?: number;
  kind?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null),
    [active, setActive] = useState(false);
  return (
    <>
      <button
        className={kind}
        aria-haspopup="dialog"
        onClick={() => {
          setActive(true);
          ref.current?.showModal();
          measure("demo_" + demos[index].name.toLowerCase());
        }}
      >
        {children}
      </button>
      <dialog
        className="demoDialog"
        aria-label="Interactive workflow example"
        ref={ref}
        onClose={() => setActive(false)}
        onClick={(e) => {
          if (e.target === ref.current) ref.current.close();
        }}
      >
        <div>
          <button
            className="close"
            aria-label="Close demonstration"
            onClick={() => ref.current?.close()}
          >
            <X />
          </button>
          {active && <Workflow start={index} auto />}
        </div>
      </dialog>
    </>
  );
}
export function Hero() {
  return (
    <div className="hero-track">
      <section className="hero">
        <div className="stage">
          <MotionArt art="architecture" priority />
          {["Sales agent", "Operations agent", "Knowledge agent"].map(
            (name, i) => {
              const I = [ChartNoAxesCombined, Settings2, Brain][i];
              return (
                <DemoButton key={name} index={i} kind={"marker marker" + i}>
                  <i className="node" />
                  <span className="callout">
                    <I size={16} />
                    {name}
                    <Plus size={13} />
                  </span>
                </DemoButton>
              );
            },
          )}
        </div>
        <div className="wrap heroInner">
          <div className="heroCopy">
            <Label>AI strategy & implementation</Label>
            <h1>
              <b>AI</b> that does
              <br />
              the work<span>.</span>
            </h1>
            <p>
              We build and manage AI systems that follow up leads, automate
              admin and put your business knowledge to work.
            </p>
            <div className="actions">
              <a className="btn primary" href="/finder">
                <span className="longCta">Find your AI opportunities</span>
                <span className="shortCta">Find opportunities</span>
              </a>
              <DemoButton kind="btn ghost">
                <Play size={15} fill="currentColor" />
                See it in action
              </DemoButton>
            </div>
          </div>
        </div>
        <div className="wrap heroBase">
          <a href="#solutions">
            <Mouse size={18} /> Scroll to explore
          </a>
          <span>
            <Scan size={17} />
            Select an agent to try a demo
          </span>
        </div>
      </section>
    </div>
  );
}
const agents = [
  {
    name: "Enquiry agent",
    note: "Checks the form for a location, job type and contact details.",
    out: "Sam’s request is complete. A quote can be prepared.",
    manual: "Sales checks each field and assigns the request.",
  },
  {
    name: "Knowledge agent",
    note: "Retrieves the current scope and approved exclusions.",
    out: "The estimator receives the studio specification and its source.",
    manual: "An estimator locates the latest approved specification.",
  },
  {
    name: "Sales agent",
    note: "Drafts a response and creates a follow-up task.",
    out: "A draft and reminder are waiting for the estimator to approve.",
    manual: "The estimator writes the response and sets a reminder.",
  },
];
export function Department() {
  const [enabled, change] = useState([true, true, false]);
  return (
    <div className="workforce">
      <Label>Interactive example</Label>
      <h3>One enquiry, three jobs</h3>
      <p>
        Switch individual agents on or off to see how your team’s work changes.
      </p>
      {agents.map((item, i) => (
        <div className="agentSwitch" key={item.name}>
          <button
            role="switch"
            aria-checked={enabled[i]}
            onClick={() => change(enabled.map((x, j) => (i === j ? !x : x)))}
          >
            <span>{item.name}</span>
            <i />
          </button>
          <p>{enabled[i] ? item.out : item.manual}</p>
        </div>
      ))}
      <div className="summaryLine" aria-live="polite">
        <ClipboardCheck size={20} />
        {enabled.filter(Boolean).length} of 3 steps assisted · Final approval
        stays with your team
      </div>
    </div>
  );
}
