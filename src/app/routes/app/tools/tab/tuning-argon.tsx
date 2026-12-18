import { PasswordTuning } from "@/features/tools/component/set-tuning-argon";

export const TuningArgon = () => (
  <section className="w-full max-w-xl rounded-lg border bg-card p-4 md:p-6">
    <header className="mb-6 border-b pb-5">
      <h2 className="type-heading-2">Argon2id</h2>
      <p className="mt-2 text-muted-foreground">
        Atur memori, jumlah iterasi, dan paralelisme untuk pemrosesan password utama.
      </p>
    </header>
    <PasswordTuning />
  </section>
);
