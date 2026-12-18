import { Button } from "@/components/ui/button";
import { useVerifyEmail } from "../api/verify-email";
import { Heading4 } from "@/components/typography";
import { CircleCheck, CircleX, LoaderCircle } from "lucide-react";
import { useNavigate } from "react-router";
import { paths } from "@/config/paths";

type VerifyEmailProps = {
  token: string;
};

export const VerifyEmail = ({ token }: VerifyEmailProps) => {
  const navigate = useNavigate();
  const { session, verifyStatus } = useVerifyEmail(token);

  if (verifyStatus === "loading" || verifyStatus === "idle") {
    return (
      <div className="flex w-full flex-col items-center gap-5 rounded-lg border bg-card px-6 py-8 text-center">
        <Heading4>
          Menunggu verifikasi...
        </Heading4>
        <LoaderCircle className="size-8 animate-spin text-highlight" />
      </div>
    );
  }

  if (verifyStatus === "success") {
    return (
      <div className="flex w-full flex-col items-center gap-5 rounded-lg border bg-card px-6 py-8 text-center">
        <Heading4>Verifikasi Berhasil</Heading4>
        <CircleCheck aria-hidden="true" className="size-10 text-success" />
        <Button
          onClick={() => {
            navigate(paths.auth.register.complete.getHref(session), {
              replace: true,
            });
          }}
          className="cursor-pointer"
        >
          Lanjutkan
        </Button>
      </div>
    );
  }

  if (verifyStatus === "error") {
    return (
      <div className="flex w-full flex-col items-center gap-5 rounded-lg border bg-card px-6 py-8 text-center">
        <Heading4>Verifikasi Gagal</Heading4>
        <CircleX aria-hidden="true" className="size-10 text-destructive" />
        <Button
          onClick={() => {
            navigate(paths.auth.register.path, { replace: true });
          }}
          className="cursor-pointer"
        >
          Kembali
        </Button>
      </div>
    );
  }
};
