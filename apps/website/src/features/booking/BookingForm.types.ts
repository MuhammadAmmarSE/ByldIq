import type { BookingType } from "@/services/booking";

/** What the visitor typed, by field: `name`, `email`, `guests`, `answers.<key>`. */
export type BookingValues = Readonly<Record<string, string>>;

export interface FieldProblem {
  /** The field to look at. Without one, the problem is about the whole form. */
  field?: string;
  text: string;
}

export interface BookingFormProps {
  type: Pick<BookingType, "questions" | "guests">;
  /** Kept by the parent, so going back to change the time loses nothing. */
  values: BookingValues;
  onChange: (field: string, value: string) => void;
  onSubmit: () => void;
  submitLabel: string;
  busy: boolean;
  /** A problem the booking service found. */
  problem?: FieldProblem;
}
