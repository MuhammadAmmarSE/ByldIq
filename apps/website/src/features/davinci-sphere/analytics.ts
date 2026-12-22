/** Davinci Sphere showcase analytics events. */
declare module "@/types/analytics" {
  interface AnalyticsEventMap {
    davinci_sphere_screen_viewed: { screen: string };
    davinci_sphere_link_clicked: { target: "website" | "case-study"; from: string };
  }
}

export {};
