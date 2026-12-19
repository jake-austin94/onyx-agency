import { Examples } from "@/components/studio/examples";
import { notFound } from "next/navigation";
import { editorial } from "@/lib/agency";
import { pages } from "@/content/pages";
import { brand } from "@/content/brand";
import {
  services,
  service,
  divisions,
  divisionPath,
} from "@/content/catalogue";
import { articles, industries, steps } from "@/content/editorial";
import {
  Label,
  Related,
  ContactLink,
  CTA,
  Accordion,
} from "@/components/studio/shared";
import {
  Banner,
  Sectors,
  FAQ,
  Reads,
  Tools,
  Pitch,
} from "@/components/studio/sections";
import {
  Department,
  DemoButton,
  Workflow,
} from "@/components/studio/workflows";
import { Directory } from "@/components/studio/explorer";
import {
  Calculator,
  Contact,
  Finder,
  ServiceVisit,
} from "@/components/studio/tools";
type Props = { params: Promise<{ slug: string[] }> };
export async function generateMetadata({ params }: Props) {
  const path = (await params).slug.join("/"),
    data = pages[path];
  if (!Object.hasOwn(pages, path))
    return { title: "Page not found", robots: { index: false } };
  const edit = await editorial(),
    field = edit.articles.find((a) => path === "insights/" + a.id);
  const title = (field?.title || data[0]) + " | " + edit.name,
    description = field?.intro || data[1];
  return {
    title,
    description,
    alternates: { canonical: brand.origin + "/" + path },
    openGraph: {
      title,
      description,
      url: brand.origin + "/" + path,
      images: ["/architecture.webp"],
    },
  };
}
function Topic({ intro, items }: { intro: string; items: string[][] }) {
  return (
    <section className="section light">
      <div className="wrap split">
        <h2>{intro}</h2>
        <div className="facts">
          {items.map(([k, v]) => (
            <div key={k}>
              <h3>{k}</h3>
              <p>{v}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
export default async function Page({ params }: Props) {
  const segments = (await params).slug,
    [area, id] = segments,
    path = segments.join("/");
  if (!Object.hasOwn(pages, path)) notFound();
  const edit = await editorial(),
    [title, intro] = pages[path],
    generic = <CTA topic={title} />;
  if (area === "services") {
    const item = service(id),
      d = divisions[item.group];
    const other = services
      .filter((x) => x.id !== id && x.group === item.group)
      .slice(0, 3);
    return (
      <>
        <ServiceVisit id={item.id} />
        <Banner
          label={item.name}
          title={item.title}
          intro={item.intro}
          art={d.art}
        >
          <div className="actions">
            <ContactLink topic={"I’m interested in " + item.name + ". "}>
              Discuss this service
            </ContactLink>
            <DemoButton index={item.demo} kind="btn ghost">
              Try a related demo
            </DemoButton>
          </div>
        </Banner>
        <section className="section light">
          <div className="wrap split">
            <div>
              <a
                className="underline breadcrumb"
                href={divisionPath(item.group)}
              >
                {d.name}
              </a>
              <h2>How it could work.</h2>
              <p className="example">{item.example}</p>
              <small>Illustrative use case</small>
            </div>
            <div className="facts">
              {[
                ["First project", item.first],
                ["What to measure", item.metric + "."],
                ["Ongoing support", item.ongoing],
              ].map(([k, v]) => (
                <div key={k}>
                  <h3>{k}</h3>
                  <p>{v}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
        <section className="section light">
          <div className="wrap split">
            <h2>Related services.</h2>
            <Related ids={other.map((x) => x.id)} />
          </div>
        </section>
        {generic}
      </>
    );
  }
  if (area === "solutions" && id) {
    const index = divisions.findIndex((d) => d.id === id),
      d = divisions[index];
    return (
      <>
        <Banner label="Solutions" title={title} intro={intro} art={d.art}>
          <ContactLink topic={d.name}>Discuss your project</ContactLink>
        </Banner>
        <section className="section light">
          <div className="wrap split">
            <div>
              <Label>First steps</Label>
              <h2>{d.question}</h2>
              <p className="example">{d.deliverable}</p>
              <a className="underline" href="/solutions">
                All services
              </a>
            </div>
            <Related
              ids={services.filter((s) => s.group === index).map((x) => x.id)}
            />
          </div>
        </section>
        {index === 1 ? <Pitch /> : <Tools />}
        {generic}
      </>
    );
  }
  if (area === "industries" && id) {
    const x = industries.find((i) => i.id === id)!;
    return (
      <>
        <Banner
          title={title}
          intro={intro}
          label="Industries"
          art={divisions[service(x.related[0]).group].art}
        >
          <ContactLink topic={title} />
        </Banner>
        <Topic
          intro="A typical scenario."
          items={[
            ["The task", x.problem],
            ["What the system could do", x.solution],
            ["Where people step in", x.person],
            ["What to measure", x.measure + "."],
          ]}
        />
        <section className="section light">
          <div className="wrap split">
            <h2>Services to consider.</h2>
            <Related ids={x.related} />
          </div>
        </section>
        {generic}
      </>
    );
  }
  if (area === "insights" && id) {
    const x = edit.articles.find((i) => i.id === id)!;
    return (
      <>
        <Banner label={x.tag} title={x.title} intro={x.intro} art={x.art} />
        <article className="section light">
          <div className="wrap article">
            <a className="underline" href="/insights">
              All insights
            </a>
            {x.parts.map(([heading, text]) => (
              <div key={heading}>
                <h2>{heading}</h2>
                <p>{text}</p>
              </div>
            ))}
            <h3>Related services</h3>
            <Related ids={x.related} />
          </div>
        </article>
        <CTA />
      </>
    );
  }
  const top = (label: string, art?: string) => (
    <Banner label={label} title={title} intro={intro} art={art} />
  );
  switch (area) {
    case "solutions":
      return (
        <>
          {top("Solutions", "glass")}
          <Directory />
          <Tools />
          <CTA />
        </>
      );
    case "industries":
      return (
        <>
          {top("Use cases", "metal")}
          <Sectors />
          <CTA />
        </>
      );
    case "insights":
      return (
        <>
          {top("Insights")}
          <Reads items={edit.articles} />
          <Tools />
          <CTA />
        </>
      );
    case "finder":
      return <Finder />;
    case "calculator":
      return (
        <>
          {top("Savings calculator")}
          <Calculator />
          <CTA />
        </>
      );
    case "contact":
      return <Contact />;
    case "work":
      return (
        <>
          {top("Interactive demonstrations")}
          <section className="demoPage">
            <div className="wrap">
              <Workflow />
            </div>
          </section>
          <section className="section light">
            <div className="wrap split">
              <div>
                <Label>Managed AI</Label>
                <h2>Build a sample team.</h2>
                <p className="example">
                  Try different combinations of agents and see how their
                  responsibilities fit together.
                </p>
                <a href="/department" className="underline">
                  Explore your AI department
                </a>
              </div>
              <Department />
            </div>
          </section>
          <Examples />
          <Tools />
          <CTA />
        </>
      );
    case "approach":
      return (
        <>
          {top("Our approach", "glass")}
          <section className="section light">
            <div className="wrap">
              <Label>The process</Label>
              {steps.map(([name, h, body, out]) => (
                <div key={name} className="group">
                  <h3>{name}</h3>
                  <div className="facts">
                    <h3>{h}</h3>
                    <p>{body}</p>
                    <strong>{out}</strong>
                  </div>
                </div>
              ))}
            </div>
          </section>
          <FAQ />
          <CTA />
        </>
      );
    case "department":
      return (
        <>
          <Banner title={title} label="Managed AI" intro={intro} art="sphere">
            <ContactLink topic="I’m interested in ongoing AI management.">
              Discuss managed AI
            </ContactLink>
          </Banner>
          <section className="section light">
            <div className="wrap split">
              <div>
                <Label>How teams work together</Label>
                <h2>A clear role for every agent.</h2>
                <p className="example">
                  We agree on a task, an access limit and a named person to
                  handle exceptions. Try switching roles in this sample
                  quotation process.
                </p>
              </div>
              <Department />
            </div>
          </section>
          <section className="section light">
            <div className="wrap split">
              <div>
                <h2>What’s included?</h2>
                <p className="example">
                  Your monthly scope can cover leadership, system maintenance
                  and improvements. Bespoke model work begins with a separate
                  feasibility check.
                </p>
              </div>
              <Related
                ids={[
                  "fractional-ai-leadership",
                  "managed-agents",
                  "agent-security",
                  "custom-models",
                ]}
              />
            </div>
          </section>
          <FAQ />
          {generic}
        </>
      );
    case "about":
      return (
        <>
          <Banner
            title={"About " + edit.name}
            intro={intro}
            label="Applied AI agency"
            art="metal"
          >
            <a href="/approach" className="btn primary">
              Our approach
            </a>
          </Banner>
          <Topic
            intro="How we make decisions."
            items={[
              [
                "Start with the work",
                "We ask the people doing the job to show us a recent example. That gives us a way to test whether a change is useful.",
              ],
              [
                "Keep responsibility clear",
                "Every live workflow needs an owner, a limit on its permissions and a way for a person to step in.",
              ],
              [
                "Share the evidence",
                "We agree what to measure before building. You see where the system succeeds, where it struggles and how much time review takes.",
              ],
            ]}
          />
          <Pitch />
          <CTA />
        </>
      );
    case "privacy":
      return (
        <>
          {top("Website information")}
          <Topic
            intro="Your information."
            items={[
              [
                "Call requests",
                "Submitting a request saves your name, email, company if supplied, brief and scheduling preferences in the site database for the agency to review. Please leave out confidential customer details. A request does not automatically send a message or reserve calendar time.",
              ],
              [
                "Demos and planning tools",
                "Examples use fictional data. The service guide, calculator and opportunity finder run in your browser. Choosing to discuss a result transfers the summary to the enquiry form using the page address. You can edit it before submitting.",
              ],
              [
                "Activity counts",
                "The site records aggregate counts of service visits, demonstration runs and completed tools. These counters contain no names, search text or contact details. The site host may separately process technical requests and sign-in details.",
              ],
              [
                "Corrections and removal",
                "Use the contact form to request a correction or removal. Include the reference for your original request if you have it.",
              ],
            ]}
          />
          <CTA />
        </>
      );
    default:
      notFound();
  }
}
