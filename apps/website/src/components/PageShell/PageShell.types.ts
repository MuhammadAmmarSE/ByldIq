import type { ReactNode } from "react";

import type { FooterColumn } from "@/components/Footer";
import type { NavItem } from "@/types/navigation";

export interface PageShellProps {
  children: ReactNode;
  /** Composed by `app/layout.tsx` (Pages layer) since real nav content needs feature data — kept out of this Shared-layer component per CLAUDE.md Part 27's dependency direction. Defaults to none. */
  navItems?: NavItem[];
  /** The footer's link columns, composed by `app/layout.tsx` for the same reason. */
  footerColumns?: FooterColumn[];
}
