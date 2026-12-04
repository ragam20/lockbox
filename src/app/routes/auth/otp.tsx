import { AuthPage } from "@/components/layouts/auth-layout";
import { Head } from "@/components/seo/head";
import { OtpForm } from "@/features/auth/components/otp-form";

export const OtpRoute = () => {
  return <AuthPage>
    <Head
        title="Masuk"
        description="Masuk ke lockbox untuk mengatur password kamu."
      />
    <OtpForm />
  </AuthPage>;
};
