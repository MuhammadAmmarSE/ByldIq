# EmailCard

The inbox (`siteConfig.contactEmail`) as an email link and as text to copy,
because many visitors have no mail app set up. If the browser blocks
copying, the message shows the address.

Every email link on the site is built by `utils/mailto.ts`, which also keeps
long messages short enough for mail apps to accept.
