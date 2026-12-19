export const demos = [
  {
    name: "Sales",
    title: "Follow up a quotation",
    input:
      "A customer requested a quote for a new studio. The quote went out five days ago.",
    metric: "Quote follow-up",
    normal: "No reply yet",
    exception: "Customer replied",
    steps: [
      ["Check the enquiry", "Quote Q-1042 · Studio installation · Open"],
      ["Check the inbox", "No reply recorded. A follow-up is due today."],
      [
        "Prepare a draft",
        "“Hi Sam, did you have any questions about the studio estimate? I can talk you through the options.”",
      ],
      [
        "Hand over to sales",
        "A sales colleague can review the draft and choose whether to send it.",
      ],
    ],
    stop: 1,
    change: [
      "Stop the reminder",
      "Sam has already replied about installation dates. The existing conversation goes to the account owner.",
    ],
    service: "follow-up",
  },
  {
    name: "Operations",
    title: "Check a supplier invoice",
    input:
      "A supplier sends invoice INV-031 for 12 acoustic panels at £75 each.",
    metric: "Invoice review",
    normal: "Matching order",
    exception: "Price mismatch",
    steps: [
      [
        "Read the invoice",
        "12 panels × £75 = £900 before VAT. Reference PO-814.",
      ],
      [
        "Find the purchase order",
        "PO-814 · 12 acoustic panels · £900 before VAT.",
      ],
      [
        "Compare the records",
        "Quantity, price and supplier agree. No duplicate invoice found.",
      ],
      [
        "Prepare for approval",
        "The finance team receives a draft with both documents attached. Payment requires separate approval.",
      ],
    ],
    stop: 1,
    change: [
      "Flag a £60 difference",
      "The order shows 12 panels at £70 each. Hold the draft and ask the buyer to check the £60 difference.",
    ],
    service: "back-office",
  },
  {
    name: "Knowledge",
    title: "Find a policy answer",
    input:
      "A colleague asks whether a customer can return an unopened item after 21 days.",
    metric: "Policy lookup",
    normal: "Current policy",
    exception: "Conflicting policies",
    steps: [
      [
        "Identify the question",
        "Topic · Returns. Condition · Unopened. Time since delivery · 21 days.",
      ],
      [
        "Find the approved source",
        "Customer handbook · Returns, section 4.2 · Current edition.",
      ],
      [
        "Check the conditions",
        "The sample policy allows 30 days for unopened standard items, with exclusions for custom orders.",
      ],
      [
        "Return a sourced answer",
        "“Yes, if this is a standard item. Check whether the item was made to order before confirming.” Source · Handbook §4.2.",
      ],
    ],
    stop: 2,
    change: [
      "Ask the policy owner",
      "Two documents marked current specify different return windows. Withhold the answer and flag the conflict to support.",
    ],
    service: "company-knowledge",
  },
];
export const goals = [
  [
    "Win more work",
    "Quotes go quiet and potential customers slip through the gaps.",
    "follow-up",
    "conversion-audits",
    "outreach",
  ],
  [
    "Reduce repetitive admin",
    "People spend hours moving the same details between systems.",
    "back-office",
    "automation",
    "bespoke-software",
  ],
  [
    "Answer customers faster",
    "Calls, messages and support requests are waiting for a response.",
    "customer-support",
    "telephone",
    "managed-agents",
  ],
  [
    "Find reliable information",
    "Important knowledge is spread across documents and people.",
    "company-knowledge",
    "training",
    "ai-stack",
  ],
  [
    "Improve our marketing",
    "We struggle to publish useful content or measure what brings in enquiries.",
    "content",
    "search",
    "websites",
  ],
  [
    "Review software costs",
    "Existing systems are expensive or difficult to adapt.",
    "modernisation",
    "industry-apps",
    "ai-stack",
  ],
  [
    "Plan AI across the business",
    "I need a clear plan for introducing and managing AI.",
    "ai-audits",
    "fractional-ai-leadership",
    "agent-security",
  ],
];
