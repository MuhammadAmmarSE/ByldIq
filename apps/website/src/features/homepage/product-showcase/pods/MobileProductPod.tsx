"use client";

import { useState } from "react";
import { Check, ListChecks, Search, User, type LucideIcon } from "lucide-react";

import { Icon } from "@/components/Icon";
import { Input } from "@/components/Input";
import { Switch } from "@/components/Switch";
import { cn } from "@/utils/cn";

export interface MobileProductPodProps {
  onInteraction?: (action: string) => void;
}

type TabId = "jobs" | "search" | "profile";

const TABS: { id: TabId; label: string; icon: LucideIcon }[] = [
  { id: "jobs", label: "Jobs", icon: ListChecks },
  { id: "search", label: "Search", icon: Search },
  { id: "profile", label: "Profile", icon: User },
];

interface Job {
  id: string;
  time: string;
  title: string;
  place: string;
}

const JOBS: Job[] = [
  { id: "boiler", time: "9:00 AM", title: "Boiler service", place: "12 Oak Street" },
  { id: "leak", time: "11:30 AM", title: "Fix kitchen leak", place: "48 Mill Road" },
  { id: "meter", time: "2:00 PM", title: "Meter replacement", place: "7 Harbor View" },
];

/**
 * A field-service app in a phone frame (CLAUDE.md Part 14: "Mobile
 * Experience"): finish a job and the day's progress moves, search the
 * list, go off duty. All local state over fictional data.
 */
export function MobileProductPod({ onInteraction }: MobileProductPodProps) {
  const [activeTab, setActiveTab] = useState<TabId>("jobs");
  const [doneIds, setDoneIds] = useState<string[]>(["boiler"]);
  const [query, setQuery] = useState("");
  const [onDuty, setOnDuty] = useState(true);

  const matches = JOBS.filter((job) =>
    `${job.title} ${job.place}`.toLowerCase().includes(query.trim().toLowerCase()),
  );

  function toggleJob(id: string) {
    setDoneIds((current) =>
      current.includes(id) ? current.filter((doneId) => doneId !== id) : [...current, id],
    );
    onInteraction?.("toggle_job");
  }

  return (
    <div className="flex justify-center">
      <div className="border-border bg-surface flex h-[27rem] w-72 flex-col overflow-hidden rounded-[2rem] border-8 shadow-lg">
        <div className="flex-1 overflow-y-auto p-4">
          {activeTab === "jobs" && (
            <div className="space-y-4">
              <div className="space-y-2">
                <p className="text-foreground font-medium">Today</p>
                <div
                  aria-hidden="true"
                  className="bg-surface-raised h-2 overflow-hidden rounded-full"
                >
                  <div
                    className="bg-accent h-full origin-left rounded-full transition-transform duration-300 motion-reduce:transition-none"
                    style={{ transform: `scaleX(${doneIds.length / JOBS.length})` }}
                  />
                </div>
                <p className="text-muted text-xs" aria-live="polite">
                  {doneIds.length === JOBS.length
                    ? "All done. Nice work."
                    : `${doneIds.length} of ${JOBS.length} jobs done`}
                </p>
              </div>
              <ul className="space-y-2">
                {JOBS.map((job) => {
                  const done = doneIds.includes(job.id);
                  return (
                    <li key={job.id}>
                      <button
                        type="button"
                        aria-pressed={done}
                        onClick={() => toggleJob(job.id)}
                        className="border-border hover:border-accent/50 flex w-full items-center gap-3 rounded-lg border p-3 text-left transition-colors"
                      >
                        <span
                          aria-hidden="true"
                          className={cn(
                            "flex size-6 shrink-0 items-center justify-center rounded-full border transition-colors",
                            done
                              ? "bg-accent border-accent text-accent-foreground"
                              : "border-border text-transparent",
                          )}
                        >
                          <Icon icon={Check} size="xs" />
                        </span>
                        <span className="min-w-0">
                          <span className="text-foreground block text-sm font-medium">
                            {job.title}
                          </span>
                          <span className="text-muted block text-xs">
                            {job.time}, {job.place}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {activeTab === "search" && (
            <div className="space-y-3">
              <Input
                aria-label="Search jobs"
                placeholder="Street or job"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
              <ul className="space-y-2" aria-live="polite">
                {matches.map((job) => (
                  <li key={job.id} className="border-border rounded-lg border p-3">
                    <span className="text-foreground block text-sm font-medium">{job.title}</span>
                    <span className="text-muted block text-xs">{job.place}</span>
                  </li>
                ))}
                {matches.length === 0 && (
                  <li className="text-muted text-sm">No jobs match. Try a street name.</li>
                )}
              </ul>
            </div>
          )}

          {activeTab === "profile" && (
            <div className="space-y-4">
              <p className="text-foreground font-medium">Sam, field technician</p>
              <label className="border-border flex items-center justify-between rounded-lg border p-3">
                <span className="text-foreground text-sm">Available for jobs</span>
                <Switch
                  checked={onDuty}
                  onCheckedChange={(checked) => {
                    setOnDuty(checked);
                    onInteraction?.("toggle_duty");
                  }}
                />
              </label>
              <p className="text-muted text-xs" aria-live="polite">
                {onDuty ? "The office can send you new jobs." : "You won't get new jobs for now."}
              </p>
            </div>
          )}
        </div>

        <nav aria-label="Phone demo" className="border-border flex border-t">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                onInteraction?.("switch_tab");
              }}
              aria-current={activeTab === tab.id ? "page" : undefined}
              className={cn(
                "flex flex-1 flex-col items-center gap-1 py-3 text-xs transition-colors",
                activeTab === tab.id ? "text-accent" : "text-muted hover:text-foreground",
              )}
            >
              <Icon icon={tab.icon} size="sm" />
              {tab.label}
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}
