# SolutionFinalCta

CLAUDE.md Part 20's final CTA — the last section of the shared solution
page template.

## Philosophy

Offers three real next steps — BuildPath, Contact, Talk to Byld — plus a
link back to `/solutions`, per Part 19's philosophy of multiple next steps
instead of a single forced action.

"Contact us" opens `/contact`, where the inbox and the booking card live.
It replaced an availability grid that promised a follow-up email without
asking for an address.

## Analytics

Fires `solution_cta_selected` (tagged `cta: "final-primary"`,
`"final-contact"`, or `"final-ai"`) and `solution_buildpath_started`
on the primary CTA — see `analytics.ts`. Distinct tags from
`SolutionHero`'s `hero-primary`/`ai` let analytics distinguish which CTA
a visitor acted on.
