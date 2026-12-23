import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { BookingPage } from "@/app/book/BookingPage";

/** Same as `BOOKING_REVALIDATE_SECONDS`; Next.js needs a literal here. */
export const revalidate = 300;

// A link we send to someone, for one kind of call. /book is the page to find.
export const metadata: Metadata = {
  title: "Book a call",
  alternates: { canonical: "/book" },
  robots: { index: false },
};

export default async function BookTypePage({ params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;
  if (!/^[a-z0-9-]{1,60}$/.test(type)) notFound();
  return <BookingPage type={type} />;
}
