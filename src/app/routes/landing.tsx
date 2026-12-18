import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { ShieldIC } from "@/components/ic/shield-ic";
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
        <nav className="mx-auto flex h-18 max-w-6xl items-center justify-between gap-2 px-4 md:px-6">
          <AppTitle />
          <div className="flex gap-1 max-sm:[&_a]:px-2 sm:gap-3">
            <Button asChild variant="ghost">
              <Link to={paths.auth.otp.path}>Masuk</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to={paths.auth.register.path}>Daftar</Link>
            </Button>
          </div>
        </nav>
      </header>
      <main className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 content-center items-center gap-10 px-4 py-10 md:px-6 lg:grid-cols-[1fr_1.1fr] lg:gap-16 lg:py-16">
        <section className="mx-auto w-full max-w-xl">
          <div className="relative mb-6 grid size-20 place-items-center lg:size-28">
            <svg
              aria-hidden="true"
              viewBox="0 0 112 112"
              className="absolute inset-0 size-full text-secondary"
              fill="none"
              stroke="currentColor"
            >
              <circle cx="56" cy="56" r="46" />
              <circle cx="56" cy="56" r="52" strokeWidth="5" strokeDasharray="1 5.8" />
              <path d="M56 0v12m0 88v12M0 56h12m88 0h12" strokeWidth="2" className="text-highlight" />
            </svg>
            <ShieldIC animated className="size-1/2" />
          </div>
          <h1 className="type-display-xl max-w-[17ch] text-balance">
            Pusing mikirin banyak password?
          </h1>
          <p className="mt-5 max-w-md text-base leading-7 text-muted-foreground">
            Simpan password, API key, dan catatan pribadi di satu brankas.
            Kamu cukup mengingat satu password utama.
          </p>
          <Button asChild size="lg" className="mt-8 gap-3 px-6">
            <Link to={paths.auth.otp.path}>
              Mulai <ArrowRight />
            </Link>
          </Button>
        </section>
        <div className="mx-auto w-full max-w-xl min-w-0">
          <PasswordGeneratorBox />
        </div>
      </main>
      <footer className="border-t p-4 text-center text-xs text-muted-foreground">
        © 2026 LockBox. All Rights Reserved.
      </footer>
    </div>
  );
}
