import { Skeleton } from "@/components/Skeleton";

/** The calendar's outline, at its real size, while it loads. */
export function TimePickerSkeleton() {
  return (
    <div className="w-full max-w-md space-y-4 max-md:mx-auto" aria-busy="true">
      <span role="status" className="sr-only">
        Loading the calendar
      </span>
      <Skeleton className="h-10 w-40" />
      <Skeleton className="aspect-[7/6] w-full" />
      <Skeleton className="h-11 w-full" />
    </div>
  );
}
