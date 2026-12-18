import { Inbox } from "lucide-react";
import type { ReactNode } from "react";

export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <div role="status" className="grid justify-items-center gap-4 rounded-lg border bg-card px-4 py-16 text-center">
      <Inbox aria-hidden="true" className="size-8 text-highlight" />
      <p className="text-muted-foreground">{children}</p>
    </div>
  );
}
