import type { BookingType } from "@/services/booking";

import type { BookingValues, FieldProblem } from "./BookingForm.types";

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

/**
 * The first thing to fix, in reading order. It only saves a round trip: the
 * booking service checks everything again.
 */
export function firstProblem(
  { questions }: Pick<BookingType, "questions">,
  values: BookingValues,
): FieldProblem | undefined {
  if ((values.name ?? "").trim().length < 2) {
    return { field: "name", text: "Please tell us your name." };
  }
  if (!EMAIL.test((values.email ?? "").trim())) {
    return {
      field: "email",
      text: "We couldn't read that email address. Please check the spelling.",
    };
  }
  const missing = questions.find(
    ({ key, required }) => required && !values[`answers.${key}`]?.trim(),
  );
  if (!missing) return undefined;
  return {
    field: `answers.${missing.key}`,
    text:
      missing.type === "select"
        ? "Please choose the one that fits best."
        : "Please fill this in so we can prepare.",
  };
}
