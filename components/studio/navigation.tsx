"use client";
import { useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  Menu,
  X,
  MessageCircle,
  Send,
  Search,
} from "lucide-react";
import { Logo, ContactLink, symbols } from "./shared";
import {
  divisions,
  divisionPath,
  services,
  servicePath,
} from "@/content/catalogue";
import { industries, faqs } from "@/content/editorial";
import { brand } from "@/content/brand";
export function Header({ name }: { name: string }) {
  const [opened, open] = useState(""),
    [mobile, setMobile] = useState(false),
    [scroll, setScroll] = useState(false);
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    function down(e: PointerEvent) {
      if (!ref.current?.contains(e.target as Node)) {
        open("");
        setMobile(false);
      }
    }
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") {
        open("");
        setMobile(false);
      }
    }
    function update() {
      setScroll(window.scrollY > 25);
    }
    update();
    document.addEventListener("pointerdown", down);
    document.addEventListener("keydown", key);
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("keydown", key);
      window.removeEventListener("scroll", update);
    };
  }, []);
  return (
    <header ref={ref} className={scroll || mobile || opened ? "solid" : ""}>
      <div className="wrap bar">
        <Logo name={name} />
        <nav aria-label="Main" className={mobile ? "nav open" : "nav"}>
          {["Solutions", "Industries"].map((name, i) => (
            <div key={name} className="dropdown">
              <button
                aria-expanded={opened === name}
                onClick={() => open(name === opened ? "" : name)}
              >
                {name}
                <ChevronDown size={14} />
              </button>
              {opened === name && (
                <div className="mega">
                  <div className="megaHead">
                    <strong>{name}</strong>
                    <a href={i ? "/industries" : "/solutions"}>
                      View all {i ? "industries" : "23 services"}
                    </a>
                  </div>
                  <div className="megaList">
                    {i
                      ? industries.map((item) => (
                          <a key={item.id} href={"/industries/" + item.id}>
                            {item.name}
                          </a>
                        ))
                      : divisions.map((d, j) => {
                          const I = symbols[j];
                          return (
                            <a key={j} href={divisionPath(j)}>
                              <I size={19} />
                              {d.name}
                            </a>
                          );
                        })}
                  </div>
                  {!i && (
                    <div className="megaFoot">
                      <a href="/department">Your AI department</a>
                      <a href="/finder">Opportunity finder</a>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
          <a href="/approach">Our approach</a>
          <a href="/work">Demos</a>
          <a href="/insights">Insights</a>
          <a href="/about">About</a>
        </nav>
        <div className="headActions">
          <ContactLink />
          <button
            className="burger"
            aria-label={mobile ? "Close navigation" : "Open navigation"}
            aria-expanded={mobile}
            onClick={() => {
              setMobile(!mobile);
              open("");
            }}
          >
            {mobile ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
const aliases: [RegExp, string, string, string][] = [
  [
    /price|cost|how much|fees|budget/,
    "Project costs",
    faqs[3][1],
    "/calculator",
  ],
  [
    /how long|duration|weeks|timeline/,
    "Implementation timeline",
    faqs[2][1],
    "/approach",
  ],
  [
    /security|private|access|safe|risk/,
    "Managing access",
    faqs[4][1],
    "/services/agent-security",
  ],
  [
    /demo|example|show me|see it/,
    "Workflow demos",
    "Run sample sales, operations and knowledge workflows. You can change an input to see when a human takes over.",
    "/work",
  ],
  [
    /start|unsure|help me|new to|recommend/,
    "Getting started",
    faqs[0][1],
    "/finder",
  ],
  [
    /contact|discovery|call me|book a/,
    "Discovery calls",
    "Send a brief and request a preferred day for a 30-minute conversation. The time is confirmed separately.",
    "/contact",
  ],
  [
    /zapier|n8n|crm|integrat|connect/,
    "Connect your software",
    "Explore an example that joins a form and a customer database, including how to handle duplicate requests.",
    "/services/automation",
  ],
  [
    /phone|reception|missed call/,
    "Telephone assistants",
    "Explore call handling, callback requests and handovers.",
    "/services/telephone",
  ],
  [
    /follow.up|quote|sales|leads/,
    "Sales follow-up",
    "See how to spot unanswered quotations and prepare timely reminders for review.",
    "/services/follow-up",
  ],
  [
    /admin|invoic|paperwork/,
    "Back-office AI",
    "See how to check invoices and escalate mismatches.",
    "/services/back-office",
  ],
  [
    /chatbot|chat bot/,
    "Customer support",
    "Use approved information to answer questions and route exceptions.",
    "/services/customer-support",
  ],
  [
    /managed|workforce|fleet|agent/,
    "Managed AI",
    "Start with a supervised task and named handover, then measure its performance.",
    "/department",
  ],
];
function answer(q: string) {
  const s = q.toLowerCase(),
    hit = aliases.find(([re]) => re.test(s));
  if (hit) return { title: hit[1], text: hit[2], path: hit[3] };
  const words = s
    .split(/[^a-z0-9]+/)
    .filter(
      (x) =>
        x.length > 2 &&
        ![
          "which",
          "for",
          "who",
          "our",
          "are",
          "what",
          "the",
          "your",
          "can",
          "have",
          "how",
          "does",
          "and",
          "from",
          "you",
          "with",
          "help",
          "business",
          "that",
          "about",
        ].includes(x),
    );
  const best = services
    .map((x) => ({
      x,
      score: words.reduce(
        (n, w) =>
          n +
          (x.name.toLowerCase().includes(w)
            ? 4
            : x.intro.toLowerCase().includes(w)
              ? 1
              : 0),
        0,
      ),
    }))
    .sort((a, b) => b.score - a.score)[0];
  if (best.score)
    return {
      title: best.x.name,
      text: best.x.intro,
      path: servicePath(best.x.id),
    };
  return {
    title: "Explore your options",
    text: "I couldn’t match that to a service. Try a task such as “follow up quotes” or use the opportunity finder.",
    path: "/finder",
  };
}
export function Guide({ name }: { name: string }) {
  const [show, toggle] = useState(false),
    [q, set] = useState(""),
    [asked, ask] = useState(""),
    [past, setPast] = useState(false);
  useEffect(() => {
    const check = () =>
      setPast(window.scrollY > 380 || window.location.pathname !== "/");
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") toggle(false);
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    document.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("scroll", check);
      document.removeEventListener("keydown", key);
    };
  }, []);
  const result = answer(asked);
  return past || show ? (
    <aside className="guide">
      {show && (
        <div className="guidePanel">
          <div className="between">
            <strong>{name} service guide</strong>
            <button aria-label="Close guide" onClick={() => toggle(false)}>
              <X size={19} />
            </button>
          </div>
          <p>
            What are you looking for? This guide searches our services and FAQs
            on your device.
          </p>
          {asked ? (
            <div aria-live="polite">
              <small>{asked}</small>
              <h3>{result.title}</h3>
              <p>{result.text}</p>
              <a href={result.path} className="underline">
                Explore this topic
              </a>
            </div>
          ) : (
            <div className="chips">
              {[
                "Where do I start?",
                "How much does it cost?",
                "Show me a demo",
              ].map((x) => (
                <button key={x} onClick={() => ask(x)}>
                  {x}
                </button>
              ))}
            </div>
          )}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (q.trim()) {
                ask(q);
                set("");
              }
            }}
          >
            <Search size={18} />
            <input
              aria-label="Ask the service guide"
              value={q}
              onChange={(e) => set(e.target.value)}
              maxLength={180}
              placeholder="Ask about a service"
            />
            <button aria-label="Search">
              <Send size={18} />
            </button>
          </form>
        </div>
      )}
      {!show && (
        <button
          className="chat"
          aria-label="Open service guide"
          onClick={() => toggle(true)}
        >
          <MessageCircle size={23} />
        </button>
      )}
    </aside>
  ) : null;
}
