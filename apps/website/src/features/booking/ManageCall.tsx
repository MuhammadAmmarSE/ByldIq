"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { Alert } from "@/components/Alert";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Heading } from "@/components/Heading";
import { Skeleton } from "@/components/Skeleton";
import { Text } from "@/components/Text";
import { bookingClient, BookingError, type Booking } from "@/services/booking";
import { cn } from "@/utils/cn";

import { CallDetails } from "./CallDetails";
import { CancelCall } from "./CancelCall";
import { MoveCall } from "./MoveCall";
import { NOT_RECORDED } from "./privacy";
import { takeToken } from "./private-link";

type View = "details" | "move" | "cancel";

/** "Move" and "Cancel" in our emails open that step: `?to=move`, `?to=cancel`. Once. */
function takeView(): View {
  const url = new URL(window.location.href);
  const to = url.searchParams.get("to");
  if (to === null) return "details";
  url.searchParams.delete("to");
  window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
  return to === "move" || to === "cancel" ? to : "details";
}

/** The meeting link is made a moment after the call is booked. */
const waitsForLink = (booking?: Booking) =>
  booking?.status === "confirmed" &&
  !booking.over &&
  !booking.join_url &&
  booking.type.place === "google_meet";

/** One person's own call, from the private link in their emails. */
export function ManageCall() {
  const queryClient = useQueryClient();
  const [token, setToken] = useState<string>();
  const [view, setView] = useState<View>("details");
  const [note, setNote] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const shouldFocus = useRef(false);

  useEffect(() => {
    function readLink() {
      const taken = takeToken();
      setToken((current) => taken || current || "");
      setView(takeView());
      setNote("");
    }
    readLink();
    // Another private link opened in this tab changes nothing but the `#` part.
    window.addEventListener("hashchange", readLink);
    return () => window.removeEventListener("hashchange", readLink);
  }, []);

  const key = ["my-booking", token];
  const { data, error, refetch } = useQuery({
    queryKey: key,
    queryFn: () => bookingClient.mine(token ?? ""),
    enabled: Boolean(token),
    retry: false,
    refetchInterval: ({ state }) => (waitsForLink(state.data) ? 15_000 : false),
  });

  useEffect(() => {
    if (!shouldFocus.current) return;
    shouldFocus.current = false;
    heading.current?.focus();
  }, [view]);

  function show(next: View, message = "") {
    shouldFocus.current = true;
    setView(next);
    setNote(message);
  }

  function handleChanged(booking: Booking, message: string) {
    queryClient.setQueryData(key, booking);
    show("details", message);
  }

  const notTheirs =
    token === "" || (error instanceof BookingError && error.code === "NOT_FOUND" && !data);

  if (notTheirs) {
    return (
      <Card className="space-y-4 p-6">
        <Heading variant="h5" as="h2">
          We can&apos;t find that call
        </Heading>
        <Text className="text-muted">
          Open this page from the link in your confirmation email. It&apos;s how we know the call is
          yours. The link stops working some time after the call.
        </Text>
        <Button asChild>
          <Link href="/book">Choose a time</Link>
        </Button>
      </Card>
    );
  }

  if (error && !data) {
    return (
      <Alert variant="danger" title="We couldn't load your call">
        {error.message}{" "}
        <Button variant="link" onClick={() => refetch()}>
          Try again
        </Button>
      </Alert>
    );
  }

  if (!token || !data) {
    return (
      <Card className="space-y-4 p-6" aria-busy="true">
        <span role="status" className="sr-only">
          Loading your call
        </span>
        <Skeleton className="h-7 w-48" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-10 w-40" />
      </Card>
    );
  }

  const step = data.can_change ? view : "details";
  const shared = { booking: data, token, headingRef: heading };

  return (
    <Card {...NOT_RECORDED} className={cn(NOT_RECORDED.className, "space-y-6 p-4 sm:p-6")}>
      {note && step === "details" && <Alert variant="success" title={note} />}
      {step === "move" ? (
        <MoveCall
          {...shared}
          onMoved={(booking) =>
            handleChanged(
              booking,
              "Your call has a new time. We've emailed you the updated invite.",
            )
          }
          onBack={() => show("details")}
          onTooLate={() => refetch()}
        />
      ) : step === "cancel" ? (
        <CancelCall
          {...shared}
          onCancelled={(booking) =>
            handleChanged(booking, "The call is canceled. Thank you for letting us know.")
          }
          onBack={() => show("details")}
          onTooLate={() => refetch()}
        />
      ) : (
        <CallDetails {...shared} onMove={() => show("move")} onCancel={() => show("cancel")} />
      )}
    </Card>
  );
}
