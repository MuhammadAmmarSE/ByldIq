/** Booking analytics events. Never the visitor's own answers. */
declare module "@/types/analytics" {
  interface AnalyticsEventMap {
    booking_time_picked: { type: string; page: string };
    booking_completed: { type: string; page: string };
    booking_moved: { type: string };
    booking_cancelled: { type: string };
  }
}

export {};
