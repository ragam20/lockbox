import { ShieldIC } from "@/components/ic/shield-ic";
import { cn } from "@/lib/utils";
import type React from "react";

type LoadingScreenProps = {
  className?: string;
  label?: string;
  children?: React.ReactNode;
};

export const LoadingScreen = ({
  className,
  label = "Memuat...",
  children,
}: LoadingScreenProps) => {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={cn(
        "h-screen flex min-h-56 w-full flex-col items-center justify-center gap-3 rounded-md border border-border/60 bg-background px-6 py-10",
        className,
      )}
    >
      <ShieldIC
        className="size-12"
      />
      {children ? (
        children
      ) : (
        <p className="text-md font-semibold text-center text-white/70">
          {label}
        </p>
      )}
    </div>
  );
};
