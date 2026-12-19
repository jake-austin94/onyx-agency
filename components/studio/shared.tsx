import { brand } from "@/content/brand";
import {
  divisions,
  divisionPath,
  service,
  servicePath,
} from "@/content/catalogue";
import {
  AudioLines,
  ScanLine,
  Layers3,
  CodeXml,
  BookOpen,
  Aperture,
  Plus,
} from "lucide-react";
export const symbols = [
  ScanLine,
  Layers3,
  AudioLines,
  CodeXml,
  BookOpen,
  Aperture,
];
export function Mark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 42 42" fill="none" className="mark">
      <g transform="rotate(-34 21 21)" stroke="currentColor" strokeWidth="3.6">
        <ellipse cx="16" cy="21" rx="10" ry="17" />
        <ellipse cx="26" cy="21" rx="10" ry="17" />
      </g>
    </svg>
  );
}
export function Logo({ name }: { name: string }) {
  return (
    <a
      className={name.length > 10 ? "logo long" : "logo"}
      href="/"
      aria-label={name + " home"}
    >
      <Mark />
      {name}
    </a>
  );
}
export function Label({ children }: { children: React.ReactNode }) {
  return <div className="label">{children}</div>;
}
export function ContactLink({
  topic = "",
  children = "Book a call",
  style = "primary",
}: {
  topic?: string;
  children?: React.ReactNode;
  style?: string;
}) {
  return (
    <a
      className={"btn " + style}
      href={"/contact" + (topic ? "?topic=" + encodeURIComponent(topic) : "")}
    >
      {children}
    </a>
  );
}
export function Related({ ids }: { ids: string[] }) {
  return (
    <div className="linked">
      {ids.map((id) => {
        const s = service(id),
          I = symbols[s.group];
        return (
          <a key={id} href={servicePath(id)}>
            <I />
            <span>
              <strong>{s.name}</strong>
              <small>{s.title}</small>
            </span>
            <span className="view">View service</span>
          </a>
        );
      })}
    </div>
  );
}
export function CTA({ topic = "" }: { topic?: string }) {
  return (
    <section className="ending">
      <div className="wrap">
        <div>
          <Label>Start a conversation</Label>
          <h2>
            What’s slowing
            <br />
            your team down?
          </h2>
        </div>
        <div>
          <p>
            Bring one task you’d like to improve. We’ll look at how it works
            today and what a first project could involve.
          </p>
          <ContactLink topic={topic}>Book a discovery call</ContactLink>
        </div>
      </div>
    </section>
  );
}
export function Footer({ name }: { name: string }) {
  return (
    <footer>
      <div className="wrap">
        <div className="footmain">
          <div>
            <Logo name={name} />
            <p>{brand.descriptor}</p>
          </div>
          <div>
            <strong>Solutions</strong>
            {divisions.map((d, i) => (
              <a key={d.id} href={divisionPath(i)}>
                {d.name}
              </a>
            ))}
          </div>
          <div>
            <strong>Explore</strong>
            <a href="/industries">Industries</a>
            <a href="/work">Workflow demos</a>
            <a href="/approach">Our approach</a>
            <a href="/insights">Insights</a>
            <a href="/about">About us</a>
            <a href="/contact">Book a call</a>
          </div>
          <div>
            <strong>Tools</strong>
            <a href="/finder">Opportunity finder</a>
            <a href="/calculator">Savings calculator</a>
            <a href="/department">Your AI department</a>
            <a href="/solutions">All services</a>
          </div>
        </div>
        <div className="footend">
          <span>
            © {new Date().getFullYear()} {name}
          </span>
          <a href="/privacy">Privacy</a>
          <a href="#top">Back to top</a>
        </div>
      </div>
    </footer>
  );
}
export function Accordion({ items }: { items: string[][] }) {
  return (
    <div className="accordion">
      {items.map(([q, a]) => (
        <details key={q}>
          <summary>
            {q}
            <Plus size={20} />
          </summary>
          <p>{a}</p>
        </details>
      ))}
    </div>
  );
}
