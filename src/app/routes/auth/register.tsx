import { AuthPage } from "@/components/layouts/auth-layout";
import { Head } from "@/components/seo/head";
import { RegisterForm } from "@/features/auth/components/register-form";

export const RegisterRoute = () => {
  return <AuthPage>
    <Head
        title="Daftar"
        description="Bergabung bersama lockbox untuk menyimpan dan mengatur password dan catatan kamu secara aman."
      />
    <RegisterForm />
  </AuthPage>;
};
