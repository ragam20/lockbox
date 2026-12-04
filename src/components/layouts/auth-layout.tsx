import type { ReactNode } from "react";
import { AppTitle } from "../ui/text/title";

export function AuthPage({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col">
      <header className="border-b px-4 py-4 md:px-6">
        <AppTitle canNavigate />
      </header>
      <main className="fading-grid grid flex-1 content-center">
        <div className="mx-auto grid w-full max-w-md px-4 py-8">{children}</div>
      </main>
      <footer className="border-t p-4 text-center text-xs text-muted-foreground">
        © 2026 LockBox. All Rights Reserved.
      </footer>
    </div>
  );
}
