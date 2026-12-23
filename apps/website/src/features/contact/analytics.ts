/** Contact page analytics events. Booking a call has its own, in `features/booking`. */
declare module "@/types/analytics" {
  interface AnalyticsEventMap {
    contact_email_opened: Record<string, never>;
    contact_email_copied: Record<string, never>;
    /** Asked for a call by email, because the calendar wasn't shown. */
    contact_call_requested: Record<string, never>;
  }
}

export {};
