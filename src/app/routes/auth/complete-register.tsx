import { AuthPage } from "@/components/layouts/auth-layout";
import { Head } from "@/components/seo/head";
import { paths } from "@/config/paths";
import { CompleteRegister } from "@/features/auth/components/complete-register";
import { Navigate, useSearchParams } from "react-router";

export const CompleteRegisterRoute = () => {
  const [searchParams] = useSearchParams();

  const session = searchParams.get("session");

  if (!session) {
    return <Navigate to={paths.auth.register.getHref()} />;
  }

  return <AuthPage>
    <Head title="Registrasi" description="" />
    <CompleteRegister session={session} />
  </AuthPage>;
};
