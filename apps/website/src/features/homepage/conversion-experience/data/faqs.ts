export interface Faq {
  id: string;
  question: string;
  answer: string;
}

/** CLAUDE.md Part 19's FAQ examples, answered directly. */
export const FAQS: Faq[] = [
  {
    id: "technical-knowledge",
    question: "Do I need technical knowledge?",
    answer:
      "No. We explain trade-offs in plain language and translate technical decisions into what they mean for your business.",
  },
  {
    id: "nda",
    question: "Can you sign an NDA?",
    answer: "Yes — happy to sign one before any detailed discussion of your product.",
  },
  {
    id: "existing-teams",
    question: "Can you work with existing teams?",
    answer: "Yes. We can add capacity, review architecture, or lead one specific piece of work.",
  },
  {
    id: "audit-existing-systems",
    question: "Can you audit existing systems?",
    answer:
      "Yes. Architecture, performance, accessibility, and security audits are common starting points, especially for enterprise modernization.",
  },
];
