import { divisions, services } from "./catalogue";
import { industries, articles } from "./editorial";
export const pages: Record<string, [string, string]> = {
  solutions: [
    "All AI services",
    "Explore the full range of services, from a first assessment to a managed AI department.",
  ],
  industries: [
    "AI by industry",
    "Explore sample workflows tailored to the people who use them, with clear handovers for decisions that need judgement.",
  ],
  approach: [
    "How we work",
    "Start with a real example, test the smallest useful change and measure what happens.",
  ],
  work: [
    "AI at work",
    "Try a workflow with sample records. Change one detail to see how an agent responds and when a colleague steps in.",
  ],
  insights: [
    "Field notes",
    "Practical guides to choosing, testing and managing AI systems.",
  ],
  about: [
    "About us",
    "We work with business owners and operations teams to improve the tasks that take up their day.",
  ],
  finder: [
    "AI opportunity finder",
    "Answer four questions to identify a first project.",
  ],
  calculator: [
    "What could you save?",
    "Estimate how much time one workflow could release. Set your own assumptions and include the cost of setup, ongoing support and review.",
  ],
  department: [
    "Your AI department",
    "A part-time AI lead, managed agents and ongoing technical support. Start with one responsibility and expand as the work proves its value.",
  ],
  contact: [
    "Book a discovery call",
    "Request a 30-minute call about one process you want to improve.",
  ],
  privacy: ["Privacy", "How the website handles your information."],
};
for (const d of divisions) pages["solutions/" + d.id] = [d.name, d.intro];
for (const s of services) pages["services/" + s.id] = [s.name, s.intro];
for (const i of industries) pages["industries/" + i.id] = [i.name, i.intro];
for (const a of articles) pages["insights/" + a.id] = [a.title, a.intro];
