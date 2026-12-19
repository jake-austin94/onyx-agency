export const industries = [
  [
    "trades",
    "Trades & home services",
    "Keep enquiries moving while the team is on site.",
    "A homeowner asks for a quotation but leaves out the postcode and property photos.",
    "Capture the enquiry, request missing details for review and schedule a reminder once a quote goes out.",
    "Your estimator signs off the price and confirms the job date.",
    "Time from enquiry to complete quote",
    "follow-up",
    "telephone",
    "automation",
  ],
  [
    "property",
    "Property management",
    "Give repair requests a clear owner.",
    "A resident emails photographs of a fault while an inspection report about the same issue is already open.",
    "Match the property, surface the related report and prepare a work order. Route potential emergencies straight to a person.",
    "The property manager decides the priority, approves spend and instructs the contractor.",
    "Duplicate jobs and requests waiting for an owner",
    "industry-apps",
    "back-office",
    "company-knowledge",
  ],
  [
    "professional-services",
    "Professional services",
    "Make specialist knowledge easier to use across the firm.",
    "A consultant preparing a proposal needs an approved scope, pricing assumptions and the latest terms.",
    "Search authorised documents, show the source of each recommendation and prepare a draft with missing information highlighted.",
    "An engagement lead checks the scope, fees and contractual wording.",
    "Drafting time and revisions before approval",
    "company-knowledge",
    "training",
    "bespoke-software",
  ],
  [
    "ecommerce",
    "E-commerce",
    "Resolve common customer questions while keeping unusual cases visible.",
    "A customer wants to exchange a product outside the standard returns window.",
    "Find the relevant policy and order, then prepare a summary of the exception for customer support.",
    "A colleague approves any discretionary return or refund.",
    "Response time and reopened tickets",
    "customer-support",
    "automation",
    "content",
  ],
  [
    "recruitment",
    "Recruitment",
    "Give candidates timely updates throughout the hiring process.",
    "Interviews move at short notice and several people need new arrangements.",
    "Suggest available times, draft individual updates and flag missing confirmations for the recruiter.",
    "Recruiters own selection decisions, agree times and approve candidate communications.",
    "Coordination time per interview",
    "automation",
    "follow-up",
    "training",
  ],
  [
    "manufacturing",
    "Manufacturing",
    "Get complete information to the people preparing estimates.",
    "A request for parts arrives with a drawing revision that differs from the one on file.",
    "Extract the order details, compare document references and direct discrepancies to an engineer.",
    "An engineer checks specifications and approves the manufacturing instructions.",
    "Orders returned for clarification",
    "industry-apps",
    "modernisation",
    "custom-models",
  ],
].map(([id, name, intro, problem, solution, person, measure, ...related]) => ({
  id,
  name,
  intro,
  problem,
  solution,
  person,
  measure,
  related,
}));
export const articles = [
  {
    id: "first-workflow",
    tag: "Strategy",
    title: "Choosing your first AI workflow",
    intro:
      "Start with a task you can observe from beginning to end. The right first project teaches you something useful even if the trial ends there.",
    art: "metal",
    parts: [
      [
        "Follow five real examples",
        "Pick five recent instances of the same job. Include one that went wrong. Write down what arrived, who touched it, which systems they opened and what counted as finished. You’ll often find the delay in the wait between people.",
      ],
      [
        "Find a decision you can check",
        "A quote follow-up is a useful example. You can check whether the customer replied, whether the quote is still valid and whether a reminder is due. If the information is missing, the correct action is to ask a colleague.",
      ],
      [
        "Agree on a stopping rule",
        "Set a target for time saved and an acceptable level of corrections. Agree which errors would stop the trial immediately. Run on old examples first, then compare drafts with the work your team would have done. Include the time it takes to review them.",
      ],
    ],
    related: ["ai-audits", "revenue-pilots"],
  },
  {
    id: "knowledge",
    tag: "Knowledge",
    title: "An answer is only as good as its source",
    intro:
      "A useful company knowledge system tells staff where an answer came from, when it was approved and who can change it.",
    art: "glass",
    parts: [
      [
        "Start with recurring questions",
        "Ask a team lead to list the ten questions people bring to them most often. For each answer, identify the document they would trust today. Missing documents are a useful finding. Assign someone to write or approve them.",
      ],
      [
        "Resolve contradictions",
        "If an old returns policy says 14 days and a newer one says 30, make the current version explicit. Separate superseded material from the live collection. Test that restricted documents stay out of answers for people without access.",
      ],
      [
        "Test the difficult questions",
        "Include a question with no answer and a case that needs an exception. A good response names the uncertainty and the person to ask. Keep a short register of unanswered questions and use it to prioritise updates.",
      ],
    ],
    related: ["company-knowledge", "training"],
  },
  {
    id: "supervision",
    tag: "Operations",
    title: "What happens when an agent gets stuck?",
    intro:
      "Before a system takes its first action, decide who will notice if it fails and what happens to the unfinished work.",
    art: "sphere",
    parts: [
      [
        "Design the handover first",
        "Consider an invoice with a purchase order mismatch. The person reviewing it needs the original invoice, the order, the conflicting amounts and a link to the decision. Provide those together, with a named owner and a deadline.",
      ],
      [
        "Make retries safe",
        "A dropped connection can leave a record saved in one system and missing in another. Give the job a unique reference. Check the destination for that reference before repeating an action and flag uncertain outcomes for review.",
      ],
      [
        "Review outcomes regularly",
        "Sample successful runs as well as visible failures. Track how often people correct a draft, what they change and how long review takes. Test revised instructions on a fixed set of past examples before releasing them.",
      ],
    ],
    related: ["managed-agents", "agent-security"],
  },
];
export const steps = [
  [
    "Discover",
    "Identify a bottleneck",
    "We walk through one recent example with the people who handled it. Together we record where it slowed down and agree on a useful measure of success.",
    "A process map and a baseline.",
  ],
  [
    "Demonstrate",
    "Try a working example",
    "We use sample or approved data to build a small demonstration. Your team tries an ordinary case, an exception and a case where the system should stop.",
    "A prototype and a decision on scope.",
  ],
  [
    "Implement",
    "Put the first workflow to work",
    "For a focused pilot we aim for 30 days. We connect tools, test the handovers and train the people who will run it. Larger builds follow agreed milestones.",
    "A working system, documentation and a fallback plan.",
  ],
  [
    "Manage",
    "Review what happens",
    "We watch for errors, review samples with your team and keep permissions and instructions current. You can choose ongoing support or a documented handover.",
    "A named owner and a review schedule.",
  ],
  [
    "Scale",
    "Extend what works",
    "We compare results with the baseline, including the cost of review. Only then do we agree whether to improve this workflow or introduce another one.",
    "A decision backed by the results of the pilot.",
  ],
];
export const faqs = [
  [
    "Where do we start if we’re new to AI?",
    "Bring an example of work that takes longer than it should. A discovery call helps identify what to investigate, who needs to be involved and how you could measure a first improvement.",
  ],
  [
    "Can you work with our existing software?",
    "We review your current tools, permissions and export options before proposing a connection. If there’s no reliable integration, we scope a manual handover or a separate pilot first.",
  ],
  [
    "How long will implementation take?",
    "A well-defined workflow can be scoped as a 30-day pilot. Data preparation, specialist development and integration approvals can extend that timeline. We agree milestones before the build.",
  ],
  [
    "How much does a project cost?",
    "We scope assessments and implementations as individual projects. Ongoing management is priced monthly based on the number of workflows, support requirements and usage. We outline expected running costs separately.",
  ],
  [
    "Who controls what an agent can do?",
    "Your team approves its responsibilities and access. We identify decisions that require review, test exceptions and agree how to pause the system and switch back to the manual process.",
  ],
];
