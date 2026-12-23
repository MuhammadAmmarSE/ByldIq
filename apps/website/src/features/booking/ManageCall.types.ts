import type { RefObject } from "react";

import type { Booking } from "@/services/booking";

interface CallStepProps {
  booking: Booking;
  token: string;
  /** Focused when this step replaces another one. */
  headingRef: RefObject<HTMLHeadingElement | null>;
}

export interface CallDetailsProps extends CallStepProps {
  onMove: () => void;
  onCancel: () => void;
}

interface ChangeCallProps extends CallStepProps {
  onBack: () => void;
  /** The call came too close to change while this step was open. */
  onTooLate: () => void;
}

export interface MoveCallProps extends ChangeCallProps {
  onMoved: (booking: Booking) => void;
}

export interface CancelCallProps extends ChangeCallProps {
  onCancelled: (booking: Booking) => void;
}
