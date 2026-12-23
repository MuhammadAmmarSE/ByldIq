import type { Metadata } from "next";

import { BookingPage } from "@/app/book/BookingPage";
import { sharedOpenGraph } from "@/lib/metadata";
import { getBookingSite } from "@/services/booking/site";

/** Same as `BOOKING_REVALIDATE_SECONDS`; Next.js needs a literal here. */
export const revalidate = 300;

const title = "Book a call";
const description =
  "Choose a day and a time to talk with Byld IQ about the product you want to build or improve. You'll get the invite by email.";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title,
    description,
    alternates: { canonical: "/book" },
    // Without a calendar the page says no more than /contact does.
    ...(!(await getBookingSite()) && { robots: { index: false } }),
    openGraph: { ...sharedOpenGraph, title, description, url: "/book" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default function BookPage() {
  return <BookingPage />;
}
