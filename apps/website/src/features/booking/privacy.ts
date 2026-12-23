/**
 * Spread on anything that shows who booked and when: keeps it out of session
 * recordings and click capture (Clarity reads the attribute, PostHog the class).
 */
export const NOT_RECORDED = {
  className: "ph-no-capture",
  "data-clarity-mask": "true",
} as const;
