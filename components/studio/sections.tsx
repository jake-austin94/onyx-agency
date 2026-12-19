import { MotionArt } from "./motion-art";
import { Label, ContactLink, Accordion, CTA } from "./shared";
import { industries, faqs, articles } from "@/content/editorial";
import { Workflow } from "./workflows";
import { brand } from "@/content/brand";
export function Pitch() {
  return (
    <section className="pitch">
      <div className="wrap">
        <div>
          <Label>Managed AI services</Label>
          <h2>
            Your AI
            <br />
            department<span>.</span>
          </h2>
          <p>
            Get a part-time AI lead and ongoing support for the systems your
            team depends on. We review results, fix issues and help you decide
            what to improve next.
          </p>
          <a href="/department" className="btn primary">
            Explore managed AI
          </a>
        </div>
        <MotionArt art="sphere" />
      </div>
    </section>
  );
}
export function DemoSection() {
  return (
    <section className="section night" id="demos">
      <div className="wrap">
        <div className="sectionHead">
          <div>
            <Label>Workflow demos</Label>
            <h2>See the handover.</h2>
          </div>
          <p>
            Try a routine task. Then change one detail and see when the agent
            calls in a colleague.
          </p>
        </div>
        <Workflow />
      </div>
    </section>
  );
}
export function Sectors() {
  return (
    <section className="section light">
      <div className="wrap">
        <div className="sectionHead">
          <div>
            <Label>Industries</Label>
            <h2>AI in your industry.</h2>
          </div>
          <a href="/industries" className="underline">
            All industries
          </a>
        </div>
        <div className="sectorGrid">
          {industries.map((x) => (
            <a key={x.id} href={"/industries/" + x.id}>
              <h3>{x.name}</h3>
              <p>{x.intro}</p>
              <span className="underline">Explore use case</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
export function FAQ() {
  return (
    <section className="section light faq">
      <div className="wrap split">
        <div>
          <Label>Common questions</Label>
          <h2>Before we start.</h2>
        </div>
        <Accordion items={faqs} />
      </div>
    </section>
  );
}
export function Reads({ items = articles }: { items?: typeof articles }) {
  return (
    <section className="section light">
      <div className="wrap reads">
        {items.map((x) => (
          <a key={x.id} href={"/insights/" + x.id}>
            <MotionArt art={x.art} />
            <Label>{x.tag}</Label>
            <h3>{x.title}</h3>
            <p>{x.intro}</p>
            <span className="underline">Read article</span>
          </a>
        ))}
      </div>
    </section>
  );
}
export function Tools() {
  return (
    <section className="section tools light">
      <div className="wrap">
        <Label>Planning tools</Label>
        <div className="toolGrid">
          <a href="/finder">
            <h3>Find your first project</h3>
            <p>
              Tell us about a bottleneck and explore services that could help.
            </p>
            <span className="underline">Start the opportunity finder</span>
          </a>
          <a href="/calculator">
            <h3>Estimate the time saved</h3>
            <p>
              Try different scenarios with your own workload, hourly rate and
              costs.
            </p>
            <span className="underline">Open the calculator</span>
          </a>
        </div>
      </div>
    </section>
  );
}
export function Banner({
  label,
  title,
  intro,
  art,
  children,
}: {
  label: string;
  title: string;
  intro: string;
  art?: string;
  children?: React.ReactNode;
}) {
  return (
    <section className={"banner " + (art ? "withArt" : "")}>
      <div className="wrap">
        <div>
          <Label>{label}</Label>
          <h1>
            {title}
            {!/[.?!]$/.test(title) && <span>.</span>}
          </h1>
          <p>{intro}</p>
          {children}
        </div>
        {art && <MotionArt art={art} priority />}
      </div>
    </section>
  );
}
