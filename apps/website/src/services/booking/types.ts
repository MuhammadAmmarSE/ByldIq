/** What Byld IQ's booking service answers with. Instants are ISO strings in UTC. */

export type BookingPlace = "google_meet" | "link" | "phone" | "in_person";

export interface BookingQuestion {
  key: string;
  label: string;
  type: "text" | "long" | "select" | "phone" | "url";
  required: boolean;
  help?: string;
  options?: string[];
}

export interface BookingType {
  slug: string;
  name: string;
  description: string;
  agenda: string[];
  minutes: number;
  place: BookingPlace;
  place_text: string;
  /** Whether the visitor may add other people to the invite. */
  guests: boolean;
  questions: BookingQuestion[];
}

export interface BookingSite {
  /** `false` means nothing can be booked right now: show another way to reach us. */
  open: boolean;
  host: string;
  types: BookingType[];
}

export interface BookingTimes {
  /** The last calendar day anyone can book, `YYYY-MM-DD`. */
  last_day: string;
  slots: string[];
}

export interface Booking {
  host: string;
  email: string;
  type: Pick<BookingType, "slug" | "name" | "minutes" | "place" | "place_text">;
  status: "confirmed" | "cancelled";
  /** The call has already taken place. */
  over: boolean;
  start: string;
  timezone: string;
  name: string;
  sent_to: string;
  join_url: string | null;
  can_change: boolean;
  cancelled_by: "guest" | "host" | null;
  cancel_reason: string | null;
  calendar: { google: string; outlook: string } | null;
}

/** A booking as it is answered once, to the person who just made it. */
export interface NewBooking extends Booking {
  /** Proves the call is theirs. Treat it like a password. */
  token: string;
}

/** Where a visit came from. Only sent when the browser allows measuring. */
export interface BookingReferral {
  visitor: string;
  source: string;
  medium: string;
  campaign: string;
}

export interface BookingRequest {
  start: string;
  timezone: string;
  name: string;
  email: string;
  answers: Record<string, string>;
  guests: string;
  /** Stays empty: only automated form fillers complete it. */
  trap: string;
  /** The same id twice is the same booking, so a retry never books two calls. */
  requestId: string;
  /** How long the form was open, in milliseconds. */
  openFor: number;
  page: string;
  referral?: BookingReferral;
}
