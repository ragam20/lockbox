import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Form, PasswordFormField } from "@/components/ui/form/form";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/button";
import { LockKeyhole } from "lucide-react";
import { useState } from "react";
import { z } from "zod";
import {
  useGetVaultQuery,
  useGetArgonConfigQuery,
  useGetUserQuery,
  useLogout,
} from "@/lib/auth";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/errors/messages";
import { useUnlock } from "../api/unlock";
import { Navigate, useNavigate } from "react-router";
import { paths } from "@/config/paths";
import { LoadingScreen } from "@/components/effects/loading-screen";

const loginSchema = z.object({
  password: z.string().min(1, "password tidak boleh kosong"),
});
type LoginFormValues = z.infer<typeof loginSchema>;

export const UnlockForm = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const argonConfigQuery = useGetArgonConfigQuery();
  const userQuery = useGetUserQuery();
  const vaultQuery = useGetVaultQuery();

  const unlock = useUnlock();
  const { logout } = useLogout();

  const onSubmitForm = async ({ password }: LoginFormValues) => {
    if (!userQuery.data || !argonConfigQuery.data || !vaultQuery.data) return;
    const result = await unlock.submit(
      password,
      userQuery.data,
      argonConfigQuery.data,
    );
    if (result === "reauth") {
      toast.error(getErrorMessage("AUTH_REAUTH_REQUIRED"));
      navigate(paths.auth.otp.path, { replace: true, state: { reauth: true } });
    } else if (result === "unlocked") {
      toast.success("Berhasil membuka brankas");
      navigate(paths.app.root.path, { replace: true });
    }
  };

  const queries = [userQuery, argonConfigQuery, vaultQuery];
  if (queries.some((query) => query.isPending)) {
    return <LoadingScreen className="h-auto border-0 bg-transparent" />;
  }

  if (queries.some((query) => query.error?.status === 401)) {
    return <Navigate to={paths.auth.otp.path} state={{ reauth: true }} replace />;
  }

  if (queries.some((query) => query.isError)) {
    return (
      <div className="flex flex-col gap-5">
        <p role="alert">Gagal memuat konfigurasi brankas.</p>
        <SubmitButton
          type="button"
          loading={queries.some((query) => query.isFetching)}
          onClick={() => queries.forEach((query) => void query.refetch())}
        >
          Coba lagi
        </SubmitButton>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <Card>
        <CardHeader>
          <LockKeyhole className="mb-2 size-8 justify-self-center text-highlight" />
          <CardTitle>
            <h1 className="type-heading-1">Buka brankas</h1>
          </CardTitle>
          <CardDescription>{userQuery.data?.email}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          <Form id="unlock-form" schema={loginSchema} onSubmit={onSubmitForm}>
            {({ register, errors }) => (
              <>
                <PasswordFormField
                  label="Password utama"
                  error={errors.password}
                  showPassword={showPassword}
                  setShowPassword={setShowPassword}
                >
                  <Input
                    type={showPassword ? "text" : "password"}
                    disabled={unlock.isPending}
                    placeholder="masukkan password"
                    {...register("password")}
                  />
                </PasswordFormField>
              </>
            )}
          </Form>
          <SubmitButton
            loading={unlock.isPending}
            type="submit"
            form="unlock-form"
            className="w-full rounded-md cursor-pointer"
          >
            Buka brankas
          </SubmitButton>

          {unlock.error && (
            <p role="alert" className="my-4 text-destructive">
              {unlock.error}
            </p>
          )}
        </CardContent>
      </Card>

      <button
        type="button"
        disabled={unlock.isPending}
        className="min-h-11 text-highlight text-center cursor-pointer"
        onClick={() => logout()}
      >
        Keluar
      </button>
    </div>
  );
};
