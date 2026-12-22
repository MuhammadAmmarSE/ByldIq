"use client";

import { Copy, Mail } from "lucide-react";

import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Heading } from "@/components/Heading";
import { Icon } from "@/components/Icon";
import { useToast } from "@/components/Toast";
import { siteConfig } from "@/config/site";
import { useAnalytics } from "@/providers/AnalyticsProvider";
import { cn } from "@/utils/cn";
import { mailto } from "@/utils/mailto";

import "./analytics";

import type { EmailCardProps } from "./EmailCard.types";

/** The inbox, as a link and as text to copy for visitors without a mail app set up. */
export function EmailCard({ className }: EmailCardProps) {
  const analytics = useAnalytics();
  const { toast } = useToast();

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(siteConfig.contactEmail);
      toast({ title: "Email address copied", variant: "success" });
      analytics.track("contact_email_copied", {});
    } catch {
      toast({
        title: "Couldn't copy the address",
        description: `It's ${siteConfig.contactEmail}`,
        variant: "danger",
      });
    }
  }

  return (
    <Card className={cn("flex flex-col items-start gap-4 p-6", className)}>
      <Icon icon={Mail} className="text-accent" />
      <Heading variant="h4" as="h2">
        Email us
      </Heading>
      <p className="text-foreground text-lg font-medium break-all">{siteConfig.contactEmail}</p>
      <div className="mt-auto flex flex-wrap gap-3">
        <Button asChild onClick={() => analytics.track("contact_email_opened", {})}>
          <a href={mailto()}>Write an email</a>
        </Button>
        <Button variant="outline" iconLeft={Copy} onClick={handleCopy}>
          Copy address
        </Button>
      </div>
    </Card>
  );
}
