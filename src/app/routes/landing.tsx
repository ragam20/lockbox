import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { Head } from "@/components/seo/head";
import { Button } from "@/components/ui/button";
import { PasswordGeneratorBox } from "@/components/ui/password-generator-box";
import { AppTitle } from "@/components/ui/text/title";
import { paths } from "@/config/paths";

export function LandingRoute() {
  return (
    <div className="flex min-h-svh flex-col">
      <Head
        title=""
        description="Kelola password dan catatan pribadi dengan LockBox."
      />
      <header className="border-b">
        <nav className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4 md:px-6">
          <AppTitle />
          <div className="flex gap-2">
            <Button asChild variant="ghost">
              <Link to={paths.auth.otp.path}>Masuk</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to={paths.auth.register.path}>Daftar</Link>
            </Button>
          </div>
        </nav>
      </header>
      <main className="fading-grid flex-1">
        <div className="mx-auto w-full max-w-3xl px-4 pb-12 md:px-6">
          <section className="mx-auto flex max-w-xl flex-col items-center gap-4 py-12 text-center">
            <h1 className="type-heading-1">Pusing mikirin banyak password?</h1>
            <p className="max-w-md leading-relaxed text-muted-foreground">
              LockBox membantu kamu mengelola password dengan aman dan praktis
              tanpa perlu repot mengingat semuanya.
            </p>
            <Button asChild>
              <Link to={paths.auth.otp.path}>
                Mulai <ArrowRight />
              </Link>
            </Button>
          </section>
          <PasswordGeneratorBox />
        </div>
      </main>
      <footer className="border-t p-4 text-center text-xs text-muted-foreground">
        © 2026 LockBox. All Rights Reserved.
      </footer>
    </div>
  );
}
