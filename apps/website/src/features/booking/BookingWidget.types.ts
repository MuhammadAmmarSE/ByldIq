import type { BookingSite } from "@/services/booking";

export interface BookingWidgetProps {
  site: BookingSite;
  /** Offer this kind of call only: its own link, `/book/<slug>`. */
  only?: string;
  className?: string;
}
