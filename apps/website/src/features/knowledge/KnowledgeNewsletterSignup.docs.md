# KnowledgeNewsletterSignup

CLAUDE.md Part 18's Knowledge Center newsletter, at the bottom of
`/knowledge` through `KnowledgeExplorer`.

## Subscribing is an email

No mailing list service is connected, so the button opens an email to
`siteConfig.contactEmail` asking to be added. Earlier versions had a form
that said "subscribed" and discarded the address. When a service exists,
replace the link with a form that sends to it, and only show success after
the service confirms.

`knowledge_newsletter_signup` fires when the email is opened, so it counts
intent, not subscribers.
