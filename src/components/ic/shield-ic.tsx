import { cn } from "@/lib/utils";

export function ShieldIC({ className, animated }: {
  className?: string;
  animated?: boolean;
}) {
  return (
    <svg
      aria-hidden="true"
      className={cn("size-7 text-highlight", animated && "shield-draw", className)}
      viewBox="0 0 32 32"
      fill="none"
    >
      <path
        d="M16 2.5 27 7v7.5c0 7-4.6 12-11 15-6.4-3-11-8-11-15V7Z"
        pathLength="1"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinejoin="round"
        fill="currentColor"
        fillOpacity=".12"
      />
      <path
        d="M14.6 16.2a3.2 3.2 0 1 1 2.8 0l1.1 5.3h-5Z"
        fill="currentColor"
      />
    </svg>
  );
}
