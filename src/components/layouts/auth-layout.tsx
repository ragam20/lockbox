import type { ReactNode } from "react";
import { AppTitle } from "../ui/text/title";

export function AuthPage({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col">
      <main className="mx-auto grid w-full max-w-md flex-1 grid-cols-1 content-center gap-8 px-4 py-10">
        <AppTitle canNavigate classname="justify-self-center" />
        {children}
      </main>
      <footer className="p-4 text-center text-xs text-muted-foreground">
        © 2026 LockBox. All Rights Reserved.
      </footer>
    </div>
  );
}
