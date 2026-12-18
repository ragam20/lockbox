import { cn } from "@/lib/utils";
import { LoaderCircle } from "lucide-react";

type LoadingScreenProps = {
  className?: string;
  label?: string;
};

export const LoadingScreen = ({
  className,
  label = "Memuat...",
}: LoadingScreenProps) => {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={cn(
        "flex min-h-56 w-full flex-col items-center justify-center gap-4 px-6 py-10",
        className,
      )}
    >
      <LoaderCircle aria-hidden="true" className="size-8 animate-spin text-highlight" />
      <p className="text-center text-muted-foreground">{label}</p>
    </div>
  );
};
