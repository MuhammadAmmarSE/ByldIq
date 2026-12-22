import type { Metadata } from "next";
import type { ReactNode } from "react";

// The page itself is a client component, which can't export metadata.
export const metadata: Metadata = {
  title: "Your BuildPath plan",
  // A print view of the visitor's own answers: empty for everyone else.
  robots: { index: false, follow: false },
};

export default function BuildPathPrintLayout({ children }: Readonly<{ children: ReactNode }>) {
  return children;
}
