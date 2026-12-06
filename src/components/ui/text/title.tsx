import { ShieldCheck } from "lucide-react";
import { Link } from "react-router";
import { cn } from "@/lib/utils";

export function AppTitle({
  canNavigate,
  icSize = "md",
  classname,
  labelClassName,
}: {
  canNavigate?: boolean;
  icSize?: "xs" | "md" | "xl";
  classname?: string;
  labelClassName?: string;
}) {
  const mark = (
    <>
      <ShieldCheck
        aria-hidden="true"
        className={cn(
          "text-highlight",
          { xs: "size-4", md: "size-7", xl: "size-16" }[icSize],
        )}
      />
      <span className={labelClassName}>LockBox</span>
    </>
  );
  const style = cn(
    "inline-flex items-center gap-2 rounded-sm text-xl font-semibold tracking-tight",
    classname,
  );
  return canNavigate ? (
    <Link to="/" className={style}>
      {mark}
    </Link>
  ) : (
    <span className={style}>{mark}</span>
  );
}
