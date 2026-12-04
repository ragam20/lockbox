import { AuthPage } from "@/components/layouts/auth-layout";
import { Head } from "@/components/seo/head";
import { paths } from "@/config/paths";
import { VerifyEmail } from "@/features/auth/components/verify-email";
import { Navigate, useSearchParams } from "react-router";

export const VerifyEmailRoute = () => {
  const [searchParams] = useSearchParams();

  const token = searchParams.get("token");

  if (!token) {
    return <Navigate to={paths.auth.register.getHref()} replace />;
  }

  return <AuthPage>
    <Head title="Verfikasi Email" description="" />
    <VerifyEmail token={token} />
  </AuthPage>;
};
