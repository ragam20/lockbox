import type { ReactNode } from "react";

export function EmptyState({ children }: { children: ReactNode }) {
  return <p role="status" className="rounded-md border bg-card p-6 text-muted-foreground">{children}</p>;
}
