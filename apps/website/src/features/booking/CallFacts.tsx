import { Calendar, Clock, MapPin, Phone, User, Video, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { Icon } from "@/components/Icon";
import type { BookingPlace, BookingType } from "@/services/booking";

import { longDay, timeText, zoneLong } from "./time";

const PLACE_ICON: Record<BookingPlace, LucideIcon> = {
  google_meet: Video,
  link: Video,
  phone: Phone,
  in_person: MapPin,
};

function Fact({ icon, children }: { icon: LucideIcon; children: ReactNode }) {
  return (
    <li className="flex gap-3">
      <Icon icon={icon} size="sm" className="text-muted mt-0.5 shrink-0" />
      <span>{children}</span>
    </li>
  );
}

export interface CallFactsProps {
  type: Pick<BookingType, "minutes" | "place" | "place_text">;
  host: string;
  /** The chosen or booked time, once there is one. */
  at?: { start: string; timeZone: string };
}

/** Who, how long, where and when. */
export function CallFacts({ type, host, at }: CallFactsProps) {
  return (
    <ul className="text-foreground space-y-3 text-sm">
      {host && <Fact icon={User}>With {host}</Fact>}
      <Fact icon={Clock}>{type.minutes} minutes</Fact>
      <Fact icon={PLACE_ICON[type.place]}>
        {type.place === "phone" ? "Phone call. We'll call you." : type.place_text}
      </Fact>
      {at && (
        <Fact icon={Calendar}>
          <strong className="font-semibold">{longDay(at.start, at.timeZone)}</strong>
          <br />
          {timeText(at.start, at.timeZone)} to{" "}
          {timeText(Date.parse(at.start) + type.minutes * 60_000, at.timeZone)}
          <br />
          <span className="text-muted">{zoneLong(at.start, at.timeZone)}</span>
        </Fact>
      )}
    </ul>
  );
}
