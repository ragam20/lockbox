import { BodyText } from "@/components/typography";
import { PasswordTuning } from "@/features/tools/component/set-tuning-argon";
export const TuningArgon = () => {
  return (
    <div className="w-full max-w-xl rounded-md border bg-card p-4 md:p-6">
      <BodyText>Argon2id</BodyText>
      <p className="text-muted-foreground text-sm">
        Atur argon2id agar password lebih kuat
      </p>
      <PasswordTuning />
    </div>
  );
};
