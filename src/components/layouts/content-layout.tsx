import type { ReactNode } from "react";
import { LockKeyhole } from "lucide-react";
import { Link } from "react-router";
import { paths } from "@/config/paths";
import { useAppStore } from "@/lib/store";
import { Button } from "../ui/button";
import { SidebarTrigger } from "../ui/sidebar";

export function ContentLayout({ children }: { children: ReactNode }) {
  const lock = useAppStore((state) => state.appCrypto.clear);
  return (
    <div className="min-h-svh min-w-0">
      <header className="flex h-16 items-center gap-2 border-b px-4 md:px-6">
        <SidebarTrigger aria-label="Buka atau tutup navigasi" />
        <Button asChild variant="ghost" className="ml-auto">
          <Link to={paths.pricing.path}>Upgrade</Link>
        </Button>
        <Button variant="outline" onClick={lock}>
          <LockKeyhole /> Kunci
        </Button>
      </header>
      {children}
    </div>
  );
}
