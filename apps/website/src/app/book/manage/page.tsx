import type { Metadata } from "next";

import { Container } from "@/components/Container";
import { Heading } from "@/components/Heading";
import { ManageCall, PRIVATE_LINK_SCRIPT } from "@/features/booking";

export const metadata: Metadata = {
  title: "Your call",
  robots: { index: false, follow: false },
};

export default function ManageBookingPage() {
  return (
    <Container className="max-w-3xl space-y-8 py-16">
      {/* First, so no other script on the page sees the private part of the link. */}
      <script dangerouslySetInnerHTML={{ __html: PRIVATE_LINK_SCRIPT }} />
      <Heading variant="h1">Your call</Heading>
      <ManageCall />
    </Container>
  );
}
