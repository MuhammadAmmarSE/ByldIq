/** Contact page analytics events. */
declare module "@/types/analytics" {
  interface AnalyticsEventMap {
    contact_email_opened: Record<string, never>;
    contact_email_copied: Record<string, never>;
    /** `email` while there is no booking page, `calendar` once there is. */
    contact_booking_selected: { via: "email" | "calendar" };
  }
}

export {};
