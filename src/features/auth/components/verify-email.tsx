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
      <div className="p-6 w-full bg-card border border-border rounded-md flex flex-col items-center gap-4 justify-center">
        <Heading4 className="text-center text-sm">
          Menunggu verifikasi...
        </Heading4>
        <LoaderCircle className="size-12 animate-spin" />
      </div>
    );
  }

  if (verifyStatus === "success") {
    return (
      <div className="p-6 w-full bg-card border border-border rounded-md flex flex-col items-center gap-4 justify-center">
        <Heading4 className="text-sm">Verifikasi Berhasil</Heading4>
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
      <div className="p-6 w-full bg-card border border-border rounded-md flex flex-col items-center gap-4 justify-center">
        <Heading4 className="text-sm">Verifikasi Gagal</Heading4>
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
