import { Container } from "@/components/Container";
import { Heading } from "@/components/Heading";
import { Text } from "@/components/Text";
import { BookingWidget } from "@/features/booking";
import { BookingCard, EmailCard } from "@/features/contact";
import { getBookingSite } from "@/services/booking/site";

/** `/book` and `/book/<kind>`: the calendar, or how to reach us while there is none. */
export async function BookingPage({ type }: { type?: string }) {
  const booking = await getBookingSite(type);

  return (
    <Container className="space-y-10 py-16">
      <header className="max-w-2xl space-y-4">
        <Heading variant="h1">Book a call</Heading>
        <Text variant="subtitle">
          {booking
            ? "Choose a day and a time that suit you. You'll get the invite by email."
            : "Online booking isn't open right now. Email us and we'll find a time together."}
        </Text>
      </header>
      {booking ? (
        <BookingWidget site={booking} only={type} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          <EmailCard />
          <BookingCard />
        </div>
      )}
    </Container>
  );
}
