"use client";

import { useMutation } from "@tanstack/react-query";

import { Button } from "@/components/Button";
import { Text } from "@/components/Text";
import { bookingClient, type Booking } from "@/services/booking";

/** Hands the calendar file to the browser, which opens it or saves it. */
async function saveInvite(token: string) {
  const file = new Blob([await bookingClient.invite(token)], { type: "text/calendar" });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = "byld-iq-call.ics";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export interface AddToCalendarProps {
  calendar: NonNullable<Booking["calendar"]>;
  token: string;
}

export function AddToCalendar({ calendar, token }: AddToCalendarProps) {
  const invite = useMutation({ mutationFn: () => saveInvite(token) });

  return (
    <div className="space-y-3">
      <Text variant="caption" id="add-to-calendar">
        Add it to your calendar
      </Text>
      <div role="group" aria-labelledby="add-to-calendar" className="flex flex-wrap gap-2">
        {[
          { name: "Google", href: calendar.google },
          { name: "Outlook", href: calendar.outlook },
        ].map(({ name, href }) => (
          <Button key={name} asChild variant="outline">
            <a href={href} target="_blank" rel="noopener noreferrer">
              {name}
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </Button>
        ))}
        <Button variant="outline" loading={invite.isPending} onClick={() => invite.mutate()}>
          Apple or other
        </Button>
      </div>
      {invite.error && (
        <Text variant="caption" role="alert" className="text-danger-text">
          {invite.error.message}
        </Text>
      )}
    </div>
  );
}
