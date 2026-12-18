import { Skeleton } from "../ui/skeleton";
import { cn } from "@/lib/utils";

type SkeletonLoadingProps = {
  className?: string;
  count?: number;
};

export const SkeletonLoading = ({
  className,
  count = 4,
}: SkeletonLoadingProps) => {
  return (
    <div className={cn("divide-y rounded-lg border bg-card", className)} aria-hidden="true">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="flex h-16 w-full items-center gap-3 px-4"
        >
          <Skeleton className="size-9 shrink-0 rounded-md bg-secondary/60" />
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <Skeleton
              className={cn(
                "h-3 rounded-full bg-secondary/30",
                index % 2 === 0 ? "w-3/5" : "w-1/2",
              )}
            />
          </div>
          <Skeleton className="size-9 shrink-0 rounded-md bg-secondary/30" />
        </div>
      ))}
    </div>
  );
};
