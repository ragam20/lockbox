import { BodyText } from "@/components/typography";
import { Button, SubmitButton } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Form, FormField } from "@/components/ui/form/form";
import { Input } from "@/components/ui/input";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { paths } from "@/config/paths";
import { cn } from "@/lib/utils";
import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import z from "zod";
import { useVerifyOTP } from "../api/verify-otp";
import { useRequestOTP } from "../api/request-otp";
import { useAppStore } from "@/lib/store";
import { queryClient } from "@/lib/react-query";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/errors/messages";

const requestOtpSchema = z.object({
  email: z.email("Masukkan alamat email yang valid."),
});
type RequestOtpData = z.infer<typeof requestOtpSchema>;

const verifyOtpSchema = z.object({
  code: z.string().regex(/^\d{6}$/, "Kode OTP harus terdiri dari 6 angka."),
});
type Step = "request" | "verify";

export const OtpForm = () => {
  const [step, setStep] = useState<Step>("request");
  const [email, setEmail] = useState("");
  const [expiresIn, setExpiresIn] = useState(0);

  const navigate = useNavigate();

  const verifyOTP = useVerifyOTP();
  const requestOTP = useRequestOTP();

  const appStore = useAppStore();

  useEffect(() => {
    if (step !== "verify" || expiresIn <= 0) {
      return;
    }

    const timerId = window.setInterval(() => {
      setExpiresIn((current) => Math.max(current - 1, 0));
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [expiresIn, step]);

  const handleRequestOtp = async (data: RequestOtpData) => {
    const resp = await requestOTP.mutateAsync({ email: data.email });

    verifyOTP.reset();

    setEmail(data.email);
    setExpiresIn(resp.expiresIn);
    setStep("verify");
  };

  const handleVerifyOtp = async (otp: string) => {
    const resp = await verifyOTP.mutateAsync({ email: email, otp: otp });

    if (!resp.isVerified) {
      toast.error("OTP tidak valid");
      return;
    }

    queryClient.clear();
    appStore.appCrypto.clear();
    appStore.auth.setAuth({ email: resp.email, isAuthenticated: true });

    navigate(paths.unlock.path, { replace: true });
  };

  const restartSession = () => {
    requestOTP.reset();
    verifyOTP.reset();
    setStep("request");
    setEmail("");
    setExpiresIn(0);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h1 className="type-heading-1">
            {step === "verify" ? "Verifikasi OTP" : "Masuk ke LockBox"}
          </h1>
        </CardTitle>
        <CardDescription>
          {step === "verify" ? (
            <>
              Masukkan kode yang dikirim ke{" "}
              <span className="font-medium text-foreground">{email}</span>.
            </>
          ) : (
            "Kami akan mengirim kode sekali pakai ke email kamu."
          )}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {step === "request" ? (
          <RequestOtp
            isLoading={requestOTP.isPending}
            isError={requestOTP.isError}
            errorMessage={requestOTP.error?.code}
            onSubmit={handleRequestOtp}
          />
        ) : (
          <VerifyOtp
            isLoading={verifyOTP.isPending}
            isError={verifyOTP.isError}
            errorMessage={verifyOTP.error?.code}
            email={email}
            expiresIn={expiresIn}
            onBack={restartSession}
            onResetError={verifyOTP.reset}
            onSubmit={handleVerifyOtp}
          />
        )}
      </CardContent>
    </Card>
  );
};

type RequestOtpProps = {
  isLoading: boolean;
  isError: boolean;
  errorMessage?: string;
  onSubmit: (data: RequestOtpData) => void;
};

const RequestOtp = ({
  isLoading,
  isError,
  errorMessage,
  onSubmit,
}: RequestOtpProps) => {
  useEffect(() => {
    if (isError) {
      toast.error("Gagal mengirim OTP. Silakan coba lagi.");
    }
  }, [isError]);

  return (
    <>
      {errorMessage && (
        <BodyText className="text-xs text-destructive">
          {getErrorMessage(errorMessage)}
        </BodyText>
      )}

      <Form id="request-otp-form" schema={requestOtpSchema} onSubmit={onSubmit}>
        {({ register, errors }) => (
          <FormField label="Email" error={errors.email}>
            <Input
              type="email"
              placeholder="user@gmail.com"
              className="rounded-md"
              {...register("email")}
            />
          </FormField>
        )}
      </Form>

      <SubmitButton
        loading={isLoading}
        type="submit"
        form="request-otp-form"
        className="w-full"
      >
        Kirim kode OTP
      </SubmitButton>

      <BodyText className="text-muted-foreground text-center">
        Belum punya akun?{" "}
        <Link to={paths.auth.register.path}>
          <span className="text-highlight cursor-pointer">Daftar</span>
        </Link>
      </BodyText>
    </>
  );
};

type VerifyOtpProps = {
  email: string;
  expiresIn: number;
  isLoading: boolean;
  isError: boolean;
  errorMessage?: string;
  onBack: () => void;
  onResetError: () => void;
  onSubmit: (code: string) => void;
};

const VerifyOtp = ({
  isLoading,
  isError,
  errorMessage,
  expiresIn,
  onBack,
  onResetError,
  onSubmit,
}: VerifyOtpProps) => {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const isExpired = expiresIn === 0;

  useEffect(() => {
    if (isError && errorMessage) {
      toast.error(getErrorMessage(errorMessage));
      return;
    }
  }, [errorMessage, isError]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = verifyOtpSchema.safeParse({ code });

    if (!validation.success) {
      setError(validation.error.issues[0]?.message ?? "Invalid OTP");
      return;
    }

    setError("");
    onSubmit(code);
  };

  return (
    <>
      <div className="text-center tabular-nums">
        <BodyText className={cn("text-xs", isExpired && "text-destructive")}>
          {isExpired ? "Kode OTP kedaluwarsa" : `Kode berlaku selama ${expiresIn} detik`}
        </BodyText>
      </div>

      <form
        id="verify-otp-form"
        onSubmit={handleSubmit}
        className="flex flex-col items-center gap-3"
      >
        <label htmlFor="otp-code">Kode OTP</label>
        <InputOTP
          id="otp-code"
          autoComplete="one-time-code"
          aria-invalid={Boolean(error || isError)}
          aria-describedby={error ? "otp-error" : undefined}
          maxLength={6}
          value={code}
          onChange={(value) => {
            setCode(value.replace(/\D/g, ""));
            setError("");
            onResetError();
          }}
          inputMode="numeric"
          pattern="[0-9]*"
          disabled={isExpired}
          containerClassName="justify-center"
        >
          <InputOTPGroup className="flex items-center gap-1">
            {Array.from({ length: 6 }).map((_, index) => (
              <InputOTPSlot
                key={index}
                index={index}
                aria-invalid={Boolean(error || isError)}
              />
            ))}
          </InputOTPGroup>
        </InputOTP>

        {error && (
          <BodyText
            id="otp-error"
            role="alert"
            className="text-xs text-destructive"
          >
            {error}
          </BodyText>
        )}
      </form>

      {isExpired ? (
        <Button
          type="button"
          onClick={onBack}
          className="w-full rounded-md cursor-pointer"
        >
          Kembali
        </Button>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onBack}
            className="rounded-md cursor-pointer"
          >
            Kembali
          </Button>
          <SubmitButton
            loading={isLoading}
            type="submit"
            form="verify-otp-form"
            disabled={code.length !== 6}
            className="rounded-md cursor-pointer"
          >
            Verifikasi
          </SubmitButton>
        </div>
      )}
    </>
  );
};
